import { sdk } from './sdk'
import { i18n } from './i18n'
import { storeJson } from './fileModels/store.json'
import {
  BEACON_API_PORT,
  DISK_CRITICAL_FREE_BYTES,
  DISK_LOW_FREE_BYTES,
  LEGACY_PEER_HOST_ID,
  LEGACY_QUIC_HOST_ID,
  LOCAL_STORAGE_ID,
  PEER_RANGE_HOST_ID,
  adjacentPeerPorts,
  computeResourceBudget,
  formatStorageSize,
  localDiskUsage,
  parseDfBytes,
  peerRangeStart,
  storageReady,
} from './utils'
import {
  asObject,
  consensusHeadSlot,
  ConsensusLogTracker,
  consensusSlotProgress,
  consensusSyncState,
  parseNimbusVersionLabel,
  SyncEstimate,
} from './sync'
import { LogHealthMonitor, LogIssueCategory } from './logHealth'
import {
  HOST_PROC_SAMPLE_COMMAND,
  RESOURCE_THRESHOLDS,
  SystemResourceSampler,
  SystemResourceSnapshot,
  ThermalController,
  ThrottleDiagnostics,
  buildThrottleShellCommand,
  formatTempSummary,
  parseHostProcBundle,
  readOnlineCpus,
  readThermalSensors,
} from './systemMonitor'
import { BeaconSessionStatsTracker } from './explorer'

async function beacon(path: string): Promise<unknown> {
  const response = await fetch(`http://127.0.0.1:${BEACON_API_PORT}${path}`, {
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error('Beacon API unavailable')
  const body = (await response.json()) as { data?: unknown }
  if (body.data === undefined) throw new Error('Invalid beacon response')
  return body.data
}

/**
 * Reactive health-check trigger for Peer Network: wakes immediately when
 * the peer host bindings/addresses or the service's outbound gateway change
 * (via `.onChange()`, so adjusting StartTunnel / local WAN never restarts
 * Nimbus), with a fallback polling interval for live ENR identity updates.
 */
function peerNetworkTrigger(
  effects: Parameters<typeof sdk.getOutboundGateway>[0],
  peerHostId: string,
) {
  return async function* (getInput: () => { lastResult?: string }) {
    let done = false
    let pending = false
    let wake: (() => void) | null = null

    const notify = () => {
      if (wake) {
        const resolve = wake
        wake = null
        resolve()
      } else {
        pending = true
      }
    }

    sdk.getOutboundGateway(effects).onChange(() => {
      if (done) return { cancel: true }
      notify()
      return { cancel: false }
    })
    sdk.host.getOwn(effects, peerHostId).onChange(() => {
      if (done) return { cancel: true }
      notify()
      return { cancel: false }
    })

    const intervals: Record<string, number> = {
      starting: 5_000,
      loading: 5_000,
      failure: 15_000,
    }

    try {
      while (true) {
        if (pending) {
          pending = false
        } else {
          const { lastResult } = getInput()
          const ms = lastResult
            ? (intervals[lastResult] ?? 30_000)
            : intervals.starting
          await new Promise<void>((resolve) => {
            const timer = setTimeout(() => {
              wake = null
              resolve()
            }, ms)
            wake = () => {
              clearTimeout(timer)
              resolve()
            }
          })
        }
        yield
      }
    } finally {
      done = true
    }
  }
}

/**
 * Reactive health-check trigger for Temperature & Thermal Protection: wakes
 * immediately when the user changes `thermalProtection` in Settings (so mode
 * changes apply live without restarting Nimbus), and otherwise polls every
 * 15s (10s when warm/throttled).
 */
function thermalTrigger(effects: Parameters<typeof sdk.getOutboundGateway>[0]) {
  return async function* (getInput: () => { lastResult?: string }) {
    let done = false
    let pending = false
    let wake: (() => void) | null = null

    const notify = () => {
      if (wake) {
        const resolve = wake
        wake = null
        resolve()
      } else {
        pending = true
      }
    }

    storeJson
      .read((s) => s.thermalProtection)
      .onChange(effects, () => {
        if (done) return { cancel: true }
        notify()
        return { cancel: false }
      })

    const intervals: Record<string, number> = {
      starting: 5_000,
      loading: 10_000,
      failure: 10_000,
      disabled: 120_000,
    }

    try {
      while (true) {
        if (pending) {
          pending = false
        } else {
          const { lastResult } = getInput()
          const ms = lastResult
            ? (intervals[lastResult] ?? 15_000)
            : intervals.starting
          await new Promise<void>((resolve) => {
            const timer = setTimeout(() => {
              wake = null
              resolve()
            }, ms)
            wake = () => {
              clearTimeout(timer)
              resolve()
            }
          })
        }
        yield
      }
    } finally {
      done = true
    }
  }
}

export const main = sdk.setupMain(async ({ effects }) =>
  sdk.Daemons.dynamic(effects, async ({ effects }) => {
    // Watch only startup-relevant settings so changing thermalProtection or
    // recording fullySynced never triggers a daemon restart.
    const config = await storeJson
      .read((s) => ({
        storage: s.storage,
        consensusPort: s.consensusPort,
        quicPort: s.quicPort,
        consensusPeers: s.consensusPeers,
        checkpointUrl: s.checkpointUrl,
        trustedBlockRoot: s.trustedBlockRoot,
      }))
      .const(effects)
    const grants = await sdk.getSharedVolumes(effects).const()
    const engine = await sdk.host
      .getBridgeAddress(effects, {
        packageId: 'nethermind',
        hostId: 'engine-api',
        internalPort: 8551,
      })
      .const()
    if (!config?.storage || !storageReady(config.storage, grants))
      return sdk.Daemons.of(effects)
    if (!engine)
      return sdk.Daemons.of(effects).addHealthCheck('execution-connection', {
        ready: {
          display: i18n('Execution RPC'),
          fn: async () => ({
            result: 'failure',
            message: i18n('Waiting for the execution engine'),
          }),
        },
        requires: [],
      })

    const grouped = adjacentPeerPorts(config.consensusPort, config.quicPort)
    const startPort = peerRangeStart(config.consensusPort, config.quicPort)
    const peerHostId = grouped ? PEER_RANGE_HOST_ID : LEGACY_PEER_HOST_ID

    const budget = computeResourceBudget()
    const effectivePeers = Math.min(config.consensusPeers, budget.maxPeersLimit)
    console.info(
      `Nimbus resource budget: container RAM ${formatStorageSize(budget.containerRamBytes)}, ${budget.cpuCount} CPUs, num-threads=${budget.numThreads}, rest-statecache-size=${budget.restStatecacheSize}, max-peers=${effectivePeers}`,
    )

    let fullySynced =
      (await storeJson.read((s) => s.fullySynced).once()) ?? false

    const base = sdk.Mounts.of().mountDependency({
      dependencyId: 'nethermind',
      volumeId: 'engine-auth',
      subpath: null,
      mountpoint: '/run/engine-auth',
      readonly: true,
    })
    const mounts =
      config.storage === LOCAL_STORAGE_ID
        ? base.mountVolume({
            volumeId: 'chain',
            subpath: null,
            mountpoint: '/chain',
            readonly: false,
          })
        : base.mountSharedVolume({
            id: config.storage,
            subpath: null,
            mountpoint: '/chain',
            readonly: false,
          })
    const consensus = sdk.SubContainer.of(
      effects,
      { imageId: 'nimbus' },
      mounts,
      'nimbus',
    )
    const syncEstimate = new SyncEstimate()
    const logTracker = new ConsensusLogTracker()
    const logHealth = new LogHealthMonitor()
    const sessionStats = new BeaconSessionStatsTracker()
    const thermalController = new ThermalController()
    const resourceSampler = new SystemResourceSampler()
    let latestThrottleDiag: ThrottleDiagnostics | undefined
    let latestResourcesSnap: SystemResourceSnapshot | undefined
    let lastLogStatus: 'clean' | 'warning' | 'failure' = 'clean'
    let apiEverReady = false
    let apiVersionLabel: string | null = null
    let apiConsecutiveErrors = 0
    let syncConsecutiveErrors = 0
    let peersConsecutiveErrors = 0
    let lastDiskUsage: { total: number; available: number } | null = null
    let lastDiskCriticalNotifyAt = 0
    let lastDiskLowNotifyAt = 0
    let lastMemCriticalNotifyAt = 0
    void logHealth.persist(Date.now(), true)
    void sessionStats.persist(true)
    const startedAt = Date.now()

    // One-time (.once(), never .const()) lookup of a matching public IP so
    // Nimbus advertises its external IP in both discv5 ENR and libp2p Identify
    // at t=0s without ever forcing restarts on StartTunnel <-> WAN switches.
    let startupExtIp: string | null = null
    try {
      const enabledIps = grouped
        ? await sdk.host
            .getOwn(effects, peerHostId, (h) => {
              const range = h?.bindingRanges[startPort]
              if (!range?.enabled) return []
              return [
                ...new Set(
                  range.addresses.effective
                    .filter((a) => a.public && a.metadata.kind === 'ipv4')
                    .map((a) => a.hostname),
                ),
              ]
            })
            .once()
        : await sdk.host
            .getOwn(effects, LEGACY_PEER_HOST_ID, (h) => {
              const binding = h?.bindings[config.consensusPort]
              if (!binding) return []
              return [
                ...new Set(
                  binding.addresses.effective
                    .filter((a) => a.public && a.metadata.kind === 'ipv4')
                    .map((a) => a.hostname),
                ),
              ]
            })
            .once()
      if (enabledIps && enabledIps.length > 0) {
        const gw = await sdk.host.getAddressGateways(
          effects,
          peerHostId,
          enabledIps,
        )
        const matching = gw.addresses.find((e) => e.gateway === gw.outbound)
        if (matching) startupExtIp = matching.address
      }
    } catch {
      // Fall back to --nat=none + --enr-auto-update=true.
    }

    const command: [string, ...string[]] = [
      '/home/user/nimbus_beacon_node',
      '--network=mainnet',
      '--data-dir=/chain/nimbus',
      // Persist the libp2p/discv5 network key across restarts so Ethereum peers
      // do not reject inbound connections due to a changed Peer ID.
      '--netkey-file=/chain/nimbus/netkey',
      '--insecure-netkey-password',
      '--non-interactive',
      '--status-bar=false',
      `--num-threads=${budget.numThreads}`,
      `--tcp-port=${config.consensusPort}`,
      `--udp-port=${config.consensusPort}`,
      `--quic-port=${config.quicPort}`,
      `--max-peers=${effectivePeers}`,
      `--el=http://${engine}`,
      '--jwt-secret=/run/engine-auth/jwt.hex',
      '--rest',
      '--rest-address=0.0.0.0',
      `--rest-port=${BEACON_API_PORT}`,
      `--rest-statecache-size=${budget.restStatecacheSize}`,
      `--rest-statecache-ttl=${budget.restStatecacheTtl}`,
      // Seed --nat=extip:<ip> when a public IP matches the outbound gateway at
      // boot (read with .once(), never .const()), and keep --enr-auto-update=true
      // so switching StartTunnel <-> local WAN updates ENR without restarting.
      startupExtIp ? `--nat=extip:${startupExtIp}` : '--nat=none',
      '--enr-auto-update=true',
      '--history=prune',
    ]
    if (config.checkpointUrl) {
      command.push(`--external-beacon-api-url=${config.checkpointUrl}`)
      if (config.trustedBlockRoot)
        command.push(`--trusted-block-root=${config.trustedBlockRoot}`)
    }

    const formatDiskStatus = (
      usage: { total: number; available: number },
      allowNotify: boolean,
    ): { result: 'success' | 'failure'; message: string } => {
      const free = formatStorageSize(usage.available)
      const total = formatStorageSize(usage.total)
      const usedPct = String(
        Math.min(
          100,
          Math.max(
            0,
            Math.round(((usage.total - usage.available) / usage.total) * 100),
          ),
        ),
      )
      const now = Date.now()
      if (usage.available < DISK_CRITICAL_FREE_BYTES) {
        const msg = i18n(
          'Critically low disk space: ${free} free of ${total} (${usedPct}% used). Free space or switch to a larger volume.',
          { free, total, usedPct },
        )
        if (allowNotify && now - lastDiskCriticalNotifyAt >= 6 * 60 * 60_000) {
          lastDiskCriticalNotifyAt = now
          void sdk.notification
            .create(effects, {
              level: 'error',
              title: i18n('Nimbus Disk Space Critical'),
              message: msg,
            })
            .catch(() => {})
        }
        return { result: 'failure', message: msg }
      }
      if (usage.available < DISK_LOW_FREE_BYTES) {
        const msg = i18n(
          '${free} free of ${total} (${usedPct}% used — low; consider freeing space or moving to a larger volume)',
          { free, total, usedPct },
        )
        if (allowNotify && now - lastDiskLowNotifyAt >= 24 * 60 * 60_000) {
          lastDiskLowNotifyAt = now
          void sdk.notification
            .create(effects, {
              level: 'warning',
              title: i18n('Nimbus Disk Space Low'),
              message: msg,
            })
            .catch(() => {})
        }
        return { result: 'success', message: msg }
      }
      return {
        result: 'success',
        message: i18n('${free} free of ${total} (${usedPct}% used)', {
          free,
          total,
          usedPct,
        }),
      }
    }

    return sdk.Daemons.of(effects)
      .addOneshot('prepare-nimbus', {
        subcontainer: consensus,
        exec: {
          command: [
            'sh',
            '-c',
            'test ! -L /chain/nimbus && mkdir -p /chain/nimbus && chown user:user /chain/nimbus',
          ],
          user: 'root',
        },
        requires: [],
      })
      .addDaemon('nimbus', {
        subcontainer: consensus,
        exec: {
          command,
          onStdout: (chunk) => {
            process.stdout.write(chunk)
            logTracker.feed(chunk)
            logHealth.feed(chunk)
            sessionStats.feed(chunk)
            void sessionStats.persist()
          },
          onStderr: (chunk) => {
            process.stderr.write(chunk)
            logTracker.feed(chunk)
            logHealth.feed(chunk)
            sessionStats.feed(chunk)
          },
          // Give Nimbus time to flush SQLite/chaindag state cleanly on stop.
          sigtermTimeout: 60_000,
        },
        ready: {
          display: i18n('Consensus API'),
          gracePeriod: 120_000,
          fn: async () => {
            try {
              const versionData = await beacon('/eth/v1/node/version')
              const label = parseNimbusVersionLabel(versionData)
              if (label) apiVersionLabel = label
              apiEverReady = true
              apiConsecutiveErrors = 0
              return {
                result: 'success',
                message: apiVersionLabel
                  ? i18n('Consensus API ready (${version})', {
                      version: apiVersionLabel,
                    })
                  : i18n('Consensus API is ready'),
              }
            } catch {
              apiConsecutiveErrors++
              // Require real HTTP readiness on startup, but once ready tolerate
              // a single transient timeout while port 5052 is still listening
              // so a brief host I/O pause does not tear down dependent checks.
              if (apiEverReady && apiConsecutiveErrors < 2) {
                const listening = await sdk.healthCheck.checkPortListening(
                  effects,
                  BEACON_API_PORT,
                  {
                    successMessage: apiVersionLabel
                      ? i18n('Consensus API ready (${version})', {
                          version: apiVersionLabel,
                        })
                      : i18n('Consensus API is ready'),
                    errorMessage: i18n('Waiting for the consensus API'),
                  },
                )
                if (listening.result === 'success') return listening
              }
              return {
                result: 'failure',
                message: i18n('Waiting for the consensus API'),
              }
            }
          },
        },
        requires: ['prepare-nimbus'],
      })
      .addHealthCheck('execution-connection', {
        ready: {
          display: i18n('Execution RPC'),
          trigger: sdk.trigger.statusTrigger(30_000, {
            starting: 5_000,
            loading: 5_000,
            failure: 10_000,
          }),
          fn: async () => {
            try {
              const status = asObject(await beacon('/eth/v1/node/syncing'))
              if (status?.el_offline === false)
                return {
                  result: 'success',
                  message: i18n('Execution API connected (${endpoint})', {
                    endpoint: engine,
                  }),
                }
              if (status?.el_offline === true)
                return {
                  result: 'loading',
                  waiting: true,
                  message: i18n(
                    'Execution engine offline — waiting for Nethermind',
                  ),
                }
            } catch {
              // Nimbus has not reported its connection status yet.
            }
            return {
              result: 'loading',
              waiting: true,
              message: i18n('Waiting for the execution engine'),
            }
          },
        },
        requires: ['nimbus'],
      })
      .addHealthCheck('consensus-sync', {
        ready: {
          display: i18n('Consensus Sync'),
          trigger: sdk.trigger.statusTrigger(30_000, {
            starting: 5_000,
            loading: 10_000,
            failure: 10_000,
          }),
          fn: async () => {
            try {
              const status = await beacon('/eth/v1/node/syncing')
              const state = consensusSyncState(status)
              if (state === 'unknown') throw new Error('Invalid status')
              syncConsecutiveErrors = 0
              const logSync = logTracker.current()
              const telemetry = logTracker.telemetry()
              const throttleSuffix =
                thermalController.currentLevel > 0
                  ? ` • ${i18n('thermally throttled')}`
                  : ''

              if (state === 'waiting-execution')
                return {
                  result: 'loading',
                  waiting: true,
                  message: i18n('Consensus is waiting for execution'),
                }
              if (state === 'optimistic') {
                if (logSync?.stage === 'backfill') {
                  return {
                    result: 'loading',
                    message:
                      i18n(
                        'At head (waiting for execution); backfilling history: ${percent}% (${rate} slots/s, ~${eta} remaining)',
                        {
                          percent: logSync.percent,
                          rate: logSync.rate,
                          eta: logSync.eta,
                        },
                      ) + throttleSuffix,
                  }
                }
                if (logSync?.stage === 'backfill-preparing') {
                  return {
                    result: 'loading',
                    waiting: true,
                    message:
                      i18n(
                        'At head (waiting for execution); preparing historical backfill',
                      ) + throttleSuffix,
                  }
                }
                const head = consensusHeadSlot(status)
                return {
                  result: 'loading',
                  waiting: true,
                  message:
                    (head
                      ? i18n(
                          'At head (slot ${slot}); waiting for execution sync',
                          { slot: head.toLocaleString('en-US') },
                        )
                      : i18n(
                          'Consensus is at head; waiting for execution sync',
                        )) + throttleSuffix,
                }
              }
              if (state === 'syncing') {
                const progress = consensusSlotProgress(status)
                if (logSync?.stage === 'forward') {
                  return {
                    result: 'loading',
                    message:
                      (progress
                        ? i18n(
                            'Forward sync: ${percent}% (${remaining} slots behind, ${rate} slots/s, ~${eta} remaining)',
                            {
                              percent: logSync.percent,
                              remaining:
                                progress.remaining.toLocaleString('en-US'),
                              rate: logSync.rate,
                              eta: logSync.eta,
                            },
                          )
                        : i18n(
                            'Forward sync: ${percent}% (${rate} slots/s, ~${eta} remaining)',
                            {
                              percent: logSync.percent,
                              rate: logSync.rate,
                              eta: logSync.eta,
                            },
                          )) + throttleSuffix,
                  }
                }
                if (!progress) {
                  if (logSync?.stage === 'pending')
                    return {
                      result: 'loading',
                      waiting: true,
                      message: i18n('Forward sync: waiting for peers'),
                    }
                  if (
                    logSync?.stage === 'initializing' ||
                    logSync?.stage === 'calculating'
                  )
                    return {
                      result: 'loading',
                      message:
                        i18n(
                          'Forward sync: initializing and calculating progress',
                        ) + throttleSuffix,
                    }
                  return {
                    result: 'loading',
                    message:
                      i18n('Forward sync: catching up to beacon chain head') +
                      throttleSuffix,
                  }
                }
                const seconds = syncEstimate.update(progress.remaining)
                const duration =
                  seconds === null
                    ? null
                    : seconds >= 86400
                      ? i18n('${days}d ${hours}h', {
                          days: String(Math.floor(seconds / 86400)),
                          hours: String(Math.floor((seconds % 86400) / 3600)),
                        })
                      : i18n('${hours}h ${minutes}m', {
                          hours: String(Math.floor(seconds / 3600)),
                          minutes: String(Math.floor((seconds % 3600) / 60)),
                        })
                const vars = {
                  percent: progress.percent,
                  remaining: progress.remaining.toLocaleString('en-US'),
                }
                return {
                  result: 'loading',
                  message:
                    (duration
                      ? i18n(
                          'Forward sync: ${percent}% (${remaining} slots behind; about ${duration} remaining)',
                          { ...vars, duration },
                        )
                      : i18n(
                          'Forward sync: ${percent}% (${remaining} slots behind)',
                          vars,
                        )) + throttleSuffix,
                }
              }
              if (!fullySynced) {
                fullySynced = true
                void sdk.notification
                  .create(effects, {
                    level: 'success',
                    title: i18n('Consensus Sync Complete'),
                    message: i18n(
                      'Nimbus has finished syncing the Ethereum beacon chain. Finalized — don’t trust, verify. ⧫',
                    ),
                  })
                  .catch(() => {})
                await storeJson
                  .merge(
                    effects,
                    { fullySynced: true },
                    { allowWriteAfterConst: true },
                  )
                  .catch(() => {})
              }
              const head = consensusHeadSlot(status) ?? telemetry?.slot ?? null
              if (logSync?.stage === 'backfill') {
                return {
                  result: 'success',
                  message:
                    (head
                      ? i18n(
                          'Synced at slot ${slot} (backfilling history: ${percent}%, ~${eta} remaining)',
                          {
                            slot: head.toLocaleString('en-US'),
                            percent: logSync.percent,
                            eta: logSync.eta,
                          },
                        )
                      : i18n(
                          'Consensus is synced (backfilling history: ${percent}%, ~${eta} remaining)',
                          { percent: logSync.percent, eta: logSync.eta },
                        )) + throttleSuffix,
                }
              }
              if (head !== null) {
                const epoch = telemetry?.epoch ?? Math.floor(head / 32)
                const finalized = telemetry?.finalizedEpoch ?? null
                return {
                  result: 'success',
                  message:
                    finalized !== null
                      ? i18n(
                          'Synced at slot ${slot} (epoch ${epoch} • finalized ${finalized})',
                          {
                            slot: head.toLocaleString('en-US'),
                            epoch: epoch.toLocaleString('en-US'),
                            finalized: finalized.toLocaleString('en-US'),
                          },
                        )
                      : i18n('Synced at slot ${slot} (epoch ${epoch})', {
                          slot: head.toLocaleString('en-US'),
                          epoch: epoch.toLocaleString('en-US'),
                        }),
                }
              }
              return {
                result: 'success',
                message: i18n('Consensus is synced'),
              }
            } catch {
              syncConsecutiveErrors++
              if (syncConsecutiveErrors < 2) {
                return {
                  result: 'loading',
                  message: i18n('Consensus API is busy; retrying…'),
                }
              }
              return {
                result: 'failure',
                message: i18n('Consensus API is unavailable'),
              }
            }
          },
        },
        requires: ['nimbus'],
      })
      .addHealthCheck('peer-ports', {
        ready: {
          display: i18n('Peer Network'),
          trigger: peerNetworkTrigger(effects, peerHostId),
          fn: async () => {
            let enabledPublicIps: string[] = []
            if (grouped) {
              const range = await sdk.host
                .getOwn(
                  effects,
                  peerHostId,
                  (host) => host?.bindingRanges[startPort] ?? null,
                )
                .once()
              if (!range?.enabled)
                return {
                  result: 'loading',
                  waiting: true,
                  message: i18n('Waiting for peer port assignments'),
                }
              if (
                range.externalStartPort !== startPort ||
                range.numberOfPorts !== 2
              )
                return {
                  result: 'failure',
                  message: i18n(
                    'Peer port was reassigned to ${assigned} (configured ${configured}). Set the external port on Peer Network to match.',
                    {
                      assigned: String(range.externalStartPort),
                      configured: String(startPort),
                    },
                  ),
                }
              enabledPublicIps = [
                ...new Set(
                  range.addresses.effective
                    .filter((a) => a.public && a.metadata.kind === 'ipv4')
                    .map((a) => a.hostname),
                ),
              ]
            } else {
              const [peerBinding, quicBinding] = await Promise.all([
                sdk.host
                  .getOwn(
                    effects,
                    LEGACY_PEER_HOST_ID,
                    (h) => h?.bindings[config.consensusPort] ?? null,
                  )
                  .once(),
                sdk.host
                  .getOwn(
                    effects,
                    LEGACY_QUIC_HOST_ID,
                    (h) => h?.bindings[config.quicPort] ?? null,
                  )
                  .once(),
              ])
              if (
                peerBinding?.net.assignedPort == null ||
                quicBinding?.net.assignedPort == null
              )
                return {
                  result: 'loading',
                  waiting: true,
                  message: i18n('Waiting for peer port assignments'),
                }
              if (peerBinding.net.assignedPort !== config.consensusPort)
                return {
                  result: 'failure',
                  message: i18n(
                    'Peer port was reassigned to ${assigned} (configured ${configured}). Set the external port on Peer Network to match.',
                    {
                      assigned: String(peerBinding.net.assignedPort),
                      configured: String(config.consensusPort),
                    },
                  ),
                }
              if (quicBinding.net.assignedPort !== config.quicPort)
                return {
                  result: 'failure',
                  message: i18n(
                    'Peer port was reassigned to ${assigned} (configured ${configured}). Set the external port on Peer Network to match.',
                    {
                      assigned: String(quicBinding.net.assignedPort),
                      configured: String(config.quicPort),
                    },
                  ),
                }
              enabledPublicIps = [
                ...new Set(
                  peerBinding.addresses.effective
                    .filter((a) => a.public && a.metadata.kind === 'ipv4')
                    .map((a) => a.hostname),
                ),
              ]
            }

            if (enabledPublicIps.length === 0)
              return {
                result: 'success',
                message: i18n(
                  'Outbound only on ports ${peerPort}/${quicPort}. Enable a public IP on Peer Network for inbound peers.',
                  {
                    peerPort: String(config.consensusPort),
                    quicPort: String(config.quicPort),
                  },
                ),
              }

            // Compare enabled inbound gateways against the service's outbound
            // gateway using .once() reads so switching between StartTunnel and
            // local WAN never forces intermediate restarts.
            const gw = await sdk.host.getAddressGateways(
              effects,
              peerHostId,
              enabledPublicIps,
            )
            const matchingOutbound = gw.addresses.filter(
              (entry) => entry.gateway === gw.outbound,
            )

            if (matchingOutbound.length === 0)
              return {
                result: 'loading',
                waiting: true,
                message: i18n(
                  'Inbound Peer Network gateway does not match Outbound Gateway. Finish switching both to the same gateway.',
                ),
              }

            let advertisedIp: string | null = null
            try {
              const identity = asObject(await beacon('/eth/v1/node/identity'))
              if (Array.isArray(identity?.discovery_addresses)) {
                advertisedIp =
                  identity.discovery_addresses
                    .filter(
                      (entry): entry is string => typeof entry === 'string',
                    )
                    .map(
                      (entry) => /^\/ip4\/([^/]+)\/udp\/\d+\//.exec(entry)?.[1],
                    )
                    .find(Boolean) ?? null
              }
            } catch {
              // Fall through if Beacon API is temporarily unavailable.
            }

            if (!advertisedIp && Date.now() - startedAt < 120_000)
              return {
                result: 'loading',
                message: i18n('Waiting for a public discovery address'),
              }

            if (
              advertisedIp &&
              !matchingOutbound.some((entry) => entry.address === advertisedIp)
            )
              return {
                result: 'loading',
                message: i18n(
                  'Advertising ${advertised} instead of ${expected}. Waiting for ENR update or restart Nimbus.',
                  {
                    advertised: advertisedIp,
                    expected: matchingOutbound[0].address,
                  },
                ),
              }

            const ip = advertisedIp ?? matchingOutbound[0].address
            const other = enabledPublicIps.filter((a) => a !== ip).length
            return {
              result: 'success',
              message: other
                ? i18n(
                    'Inbound and outbound ready on ${ip}:${peerPort}/${quicPort}; ${count} other public address(es) enabled',
                    {
                      ip,
                      peerPort: String(config.consensusPort),
                      quicPort: String(config.quicPort),
                      count: String(other),
                    },
                  )
                : i18n(
                    'Inbound and outbound ready on ${ip}:${peerPort}/${quicPort}',
                    {
                      ip,
                      peerPort: String(config.consensusPort),
                      quicPort: String(config.quicPort),
                    },
                  ),
            }
          },
        },
        requires: ['nimbus'],
      })
      .addHealthCheck('peers', {
        ready: {
          display: i18n('Peers'),
          trigger: sdk.trigger.statusTrigger(30_000, {
            starting: 5_000,
            loading: 10_000,
            failure: 10_000,
          }),
          fn: async () => {
            try {
              const peers = await beacon('/eth/v1/node/peers?state=connected')
              if (!Array.isArray(peers)) throw new Error('Invalid peer list')
              peersConsecutiveErrors = 0
              let inbound = 0
              let outbound = 0
              for (const peer of peers) {
                const direction = asObject(peer)?.direction
                if (direction === 'inbound') inbound++
                else if (direction === 'outbound') outbound++
              }
              const total = inbound + outbound
              if (total === 0) {
                return {
                  result: 'loading',
                  message: i18n('0 / ${max} peers — searching for peers', {
                    max: String(effectivePeers),
                  }),
                }
              }
              if (total < 10) {
                return {
                  result: 'success',
                  message: i18n(
                    '${total} / ${max} (inbound: ${inbound}, outbound: ${outbound} — low peer count)',
                    {
                      total: String(total),
                      max: String(effectivePeers),
                      inbound: String(inbound),
                      outbound: String(outbound),
                    },
                  ),
                }
              }
              return {
                result: 'success',
                message: i18n(
                  '${total} / ${max} (inbound: ${inbound}, outbound: ${outbound})',
                  {
                    total: String(total),
                    max: String(effectivePeers),
                    inbound: String(inbound),
                    outbound: String(outbound),
                  },
                ),
              }
            } catch {
              peersConsecutiveErrors++
              if (peersConsecutiveErrors < 2) {
                return {
                  result: 'loading',
                  message: i18n(
                    'Peer counts temporarily unavailable; retrying…',
                  ),
                }
              }
              return {
                result: 'failure',
                message: i18n('Peer counts are unavailable'),
              }
            }
          },
        },
        requires: ['nimbus'],
      })
      .addHealthCheck('thermals', {
        ready: {
          display: i18n('Temperature'),
          trigger: thermalTrigger(effects),
          fn: async () => {
            const [mode, reading, onlineCpus] = await Promise.all([
              storeJson
                .read((s) => s.thermalProtection)
                .once()
                .then((m) => m ?? 'auto'),
              readThermalSensors(),
              readOnlineCpus(),
            ])

            const assessment = thermalController.evaluate(
              reading,
              mode,
              onlineCpus,
            )

            latestThrottleDiag = {
              mode: assessment.mode,
              level: assessment.level,
              cpuList: assessment.plan.cpuList,
              allowedCores: assessment.plan.allowedCores,
              totalCores: assessment.plan.totalCores,
              critical: assessment.critical,
            }

            if (assessment.needsApply) {
              // Run as the image's default user (uid 1000) to match
              // nimbus_beacon_node's owner so both taskset and ionice succeed
              // without needing CAP_SYS_NICE across UIDs.
              const res = await consensus
                .exec(buildThrottleShellCommand(assessment.plan), {
                  timeout: 10_000,
                })
                .catch(() => null)
              if (res && res.exitCode === 0) {
                thermalController.markApplied(assessment.level)
                if (assessment.levelChanged) {
                  const tempDesc =
                    formatTempSummary(reading) ?? 'no sensor reading'
                  const ioDesc =
                    assessment.plan.ioClass === 3
                      ? 'ionice idle'
                      : `ionice be:${assessment.plan.ioPriority ?? 4}`
                  console.warn(
                    `Nimbus thermal throttle level -> ${assessment.level} (${assessment.plan.allowedCores}/${assessment.plan.totalCores} cores [${assessment.plan.cpuList}], ${ioDesc}, mode=${mode}, ${tempDesc})`,
                  )
                  void logHealth.persist(Date.now(), true, latestThrottleDiag)
                }
              }
            }

            const tempSummary = formatTempSummary(reading)
            if (!tempSummary) {
              if (mode === 'quiet') {
                return {
                  result: 'success',
                  message: i18n(
                    'Sensors unavailable • Low Heat mode active (${allowed}/${total} cores)',
                    {
                      allowed: String(assessment.plan.allowedCores),
                      total: String(assessment.plan.totalCores),
                    },
                  ),
                }
              }
              return {
                result: 'disabled',
                message: i18n(
                  'Temperature sensors unavailable on this hardware',
                ),
              }
            }

            if (assessment.shouldNotifyCritical) {
              const notifyMsg =
                mode === 'off'
                  ? i18n(
                      'Server overheating (${temps}). Enable Automatic thermal protection in Settings or improve cooling.',
                      { temps: tempSummary },
                    )
                  : i18n(
                      'Server overheating (${temps}). Nimbus is heavily throttled (${allowed}/${total} cores, idle I/O). Check airflow and cooling.',
                      {
                        temps: tempSummary,
                        allowed: String(assessment.plan.allowedCores),
                        total: String(assessment.plan.totalCores),
                      },
                    )
              void sdk.notification
                .create(effects, {
                  level: 'error',
                  title: i18n('Server Overheating'),
                  message: notifyMsg,
                  data: [
                    '## Server Overheating Detected',
                    '',
                    notifyMsg,
                    '',
                    '### Recommended steps',
                    '- Ensure the server has clear airflow, unobstructed vents, and working fans.',
                    '- Keep **Thermal protection** set to **Automatic** or **Low Heat / Quiet** in **Actions → Configuration → Settings**.',
                    '- Consider temporarily stopping other heavy services until initial Ethereum sync completes.',
                    '- Run **Actions → Maintenance → System & Log Summary** to inspect every hardware sensor.',
                  ].join('\n'),
                })
                .catch(() => {})
            }

            if (assessment.critical) {
              return {
                result: 'failure',
                message:
                  mode === 'off'
                    ? i18n(
                        'Overheating! ${temps} — Enable Automatic thermal protection in Settings or check cooling',
                        { temps: tempSummary },
                      )
                    : i18n(
                        'Overheating! ${temps} — Heavy throttle (${allowed}/${total} cores, idle I/O); check airflow/cooling',
                        {
                          temps: tempSummary,
                          allowed: String(assessment.plan.allowedCores),
                          total: String(assessment.plan.totalCores),
                        },
                      ),
              }
            }

            if (assessment.level === 2) {
              return {
                result: 'loading',
                message: i18n(
                  '${temps} — Heavy thermal throttle (${allowed}/${total} cores, idle I/O) to cool down',
                  {
                    temps: tempSummary,
                    allowed: String(assessment.plan.allowedCores),
                    total: String(assessment.plan.totalCores),
                  },
                ),
              }
            }

            if (assessment.level === 1 && mode === 'auto') {
              return {
                result: 'loading',
                message: i18n(
                  '${temps} — Auto-throttled (${allowed}/${total} cores, low priority) to cool down',
                  {
                    temps: tempSummary,
                    allowed: String(assessment.plan.allowedCores),
                    total: String(assessment.plan.totalCores),
                  },
                ),
              }
            }

            if (assessment.warmWarning) {
              return {
                result: 'loading',
                message: i18n(
                  '${temps} — Running hot (auto-throttling disabled in Settings)',
                  { temps: tempSummary },
                ),
              }
            }

            if (mode === 'quiet') {
              return {
                result: 'success',
                message: i18n(
                  '${temps} • Low Heat mode (${allowed}/${total} cores)',
                  {
                    temps: tempSummary,
                    allowed: String(assessment.plan.allowedCores),
                    total: String(assessment.plan.totalCores),
                  },
                ),
              }
            }

            return {
              result: 'success',
              message: tempSummary,
            }
          },
        },
        requires: ['nimbus'],
      })
      .addHealthCheck('resources', {
        ready: {
          display: i18n('System Resources'),
          trigger: sdk.trigger.statusTrigger(20_000, {
            starting: 5_000,
            loading: 10_000,
            failure: 10_000,
          }),
          fn: async () => {
            try {
              const res = await consensus
                .exec(HOST_PROC_SAMPLE_COMMAND, { timeout: 5_000 })
                .catch(() => null)
              const snap =
                res && res.exitCode === 0 && typeof res.stdout === 'string'
                  ? resourceSampler.sampleFromRaw(
                      parseHostProcBundle(res.stdout),
                    )
                  : await resourceSampler.sample()
              latestResourcesSnap = snap
              const cpuPart =
                snap.cpuUsedPct !== null
                  ? `CPU ${Math.round(snap.cpuUsedPct)}% (load ${snap.load1m.toFixed(1)}/${snap.cpuCount})`
                  : `Load ${snap.load1m.toFixed(1)}/${snap.cpuCount}`

              let ramPart = ''
              if (snap.memUsedPct !== null && snap.memAvailableBytes !== null) {
                const freeStr = formatStorageSize(snap.memAvailableBytes)
                const rssStr = snap.nimbusRssBytes
                  ? `; Nimbus ${formatStorageSize(snap.nimbusRssBytes)}`
                  : ''
                ramPart = `RAM ${Math.round(snap.memUsedPct)}% (${freeStr} free${rssStr})`
              }

              const summary = ramPart ? `${cpuPart} • ${ramPart}` : cpuPart

              const criticalMem =
                (snap.memUsedPct !== null &&
                  snap.memAvailableBytes !== null &&
                  snap.memUsedPct >= RESOURCE_THRESHOLDS.criticalMemUsedPct &&
                  snap.memAvailableBytes <
                    RESOURCE_THRESHOLDS.criticalMemAvailableBytes) ||
                (snap.memPsi !== null &&
                  snap.memPsi.fullAvg60 >=
                    RESOURCE_THRESHOLDS.criticalMemPsiFullAvg60)

              if (criticalMem) {
                const now = Date.now()
                const msg = i18n(
                  'Critically low RAM: ${summary}. Stop other heavy services or lower peer limit in Settings.',
                  { summary },
                )
                if (now - lastMemCriticalNotifyAt >= 2 * 60 * 60_000) {
                  lastMemCriticalNotifyAt = now
                  void sdk.notification
                    .create(effects, {
                      level: 'warning',
                      title: i18n('Critically Low Server Memory'),
                      message: msg,
                      data: [
                        '## Critically Low Server Memory',
                        '',
                        msg,
                        '',
                        '### Recommended steps',
                        '- Stop other memory-heavy services temporarily while Ethereum finishes syncing.',
                        '- Lower **Target consensus peers** in **Actions → Configuration → Settings**.',
                        '- Run **Actions → Maintenance → System & Log Summary** to inspect memory usage and PSI pressure.',
                      ].join('\n'),
                    })
                    .catch(() => {})
                }
                return { result: 'failure', message: msg }
              }

              const highMem =
                (snap.memUsedPct !== null &&
                  snap.memUsedPct >= RESOURCE_THRESHOLDS.highMemUsedPct) ||
                (snap.memAvailableBytes !== null &&
                  snap.memAvailableBytes <
                    RESOURCE_THRESHOLDS.lowMemAvailableBytes) ||
                (snap.memPsi !== null &&
                  snap.memPsi.someAvg60 >=
                    RESOURCE_THRESHOLDS.highMemPsiSomeAvg60)

              if (highMem) {
                return {
                  result: 'loading',
                  message: i18n('High memory usage: ${summary}', { summary }),
                }
              }

              const highIowait =
                snap.cpuIowaitPct !== null &&
                snap.cpuIowaitPct >= RESOURCE_THRESHOLDS.highIowaitPct
              const highIoPsi =
                snap.ioPsi !== null &&
                snap.ioPsi.fullAvg60 >= RESOURCE_THRESHOLDS.highIoPsiAvg60

              if (highIowait || highIoPsi) {
                const ioDetail = highIowait
                  ? `${Math.round(snap.cpuIowaitPct!)}% I/O wait`
                  : `${Math.round(snap.ioPsi!.fullAvg60)}% I/O stall`
                return {
                  result: 'success',
                  message: i18n('High disk load (${io}): ${summary}', {
                    io: ioDetail,
                    summary,
                  }),
                }
              }

              const maxedCpu =
                snap.sustainedHighCpu || snap.load1m > snap.cpuCount * 1.25

              if (maxedCpu) {
                return {
                  result: 'success',
                  message: i18n('High CPU load: ${summary}', { summary }),
                }
              }

              return {
                result: 'success',
                message: summary,
              }
            } catch {
              return {
                result: 'loading',
                message: i18n('Reading system resources'),
              }
            }
          },
        },
        requires: ['nimbus'],
      })
      .addHealthCheck('storage', {
        ready: {
          display: i18n('Disk Space'),
          trigger: sdk.trigger.statusTrigger(300_000, {
            starting: 10_000,
            loading: 15_000,
            failure: 60_000,
          }),
          fn: async () => {
            try {
              let usage: { total: number; available: number } | null = null
              if (config.storage === LOCAL_STORAGE_ID) {
                usage = await localDiskUsage()
              } else {
                const res = await consensus.exec(['df', '-PB1', '/chain'], {
                  timeout: 15_000,
                })
                if (res.exitCode !== 0 || typeof res.stdout !== 'string')
                  throw new Error('df failed')
                usage = parseDfBytes(res.stdout)
              }
              if (!usage) throw new Error('Unable to read disk usage')
              lastDiskUsage = usage
              return formatDiskStatus(usage, true)
            } catch {
              if (lastDiskUsage) {
                return formatDiskStatus(lastDiskUsage, false)
              }
              return {
                result: 'loading',
                message: i18n('Checking disk space'),
              }
            }
          },
        },
        requires: ['nimbus'],
      })
      .addHealthCheck('log-health', {
        ready: {
          display: i18n('Log Health'),
          trigger: sdk.trigger.statusTrigger(30_000, {
            starting: 10_000,
            loading: 15_000,
            failure: 15_000,
          }),
          fn: async () => {
            const now = Date.now()
            const assessment = logHealth.assess(now)
            const statusChanged = assessment.kind !== lastLogStatus
            lastLogStatus = assessment.kind
            await logHealth.persist(
              now,
              statusChanged,
              latestThrottleDiag,
              latestResourcesSnap,
            )

            if (assessment.kind === 'clean') {
              return {
                result: 'success',
                message:
                  assessment.minorWarnings15m > 0
                    ? i18n(
                        'No issues detected (${count} minor warning(s) in last 15m)',
                        { count: String(assessment.minorWarnings15m) },
                      )
                    : i18n('No issues detected'),
              }
            }

            const notify = async (
              category: LogIssueCategory,
              level: 'warning' | 'error',
              title: string,
              message: string,
              steps: string[],
            ) => {
              if (!logHealth.shouldNotify(category)) return
              await sdk.notification
                .create(effects, {
                  level,
                  title,
                  message,
                  data: [
                    `## ${title}`,
                    '',
                    message,
                    '',
                    '### Recommended steps',
                    ...steps.map((s) => `- ${s}`),
                    '',
                    '### Latest matching log line',
                    '```',
                    assessment.latestLine,
                    '```',
                  ].join('\n'),
                })
                .catch(() => {})
            }

            switch (assessment.category) {
              case 'db-disk': {
                const msg = i18n(
                  'Database or disk error detected. Check Disk Space and drive health, or run Maintenance → Checkpoint Sync if the database is corrupted.',
                )
                await notify(
                  'db-disk',
                  'error',
                  i18n('Nimbus Database or Disk Error'),
                  msg,
                  [
                    'Check the Disk Space health check and verify your selected drive is healthy and mounted read/write.',
                    'If the drive is healthy and has free space, stop Nimbus and run Maintenance → Checkpoint Sync to rebuild the consensus database.',
                    'Run Maintenance → System & Log Summary to copy details for troubleshooting.',
                  ],
                )
                return { result: 'failure', message: msg }
              }
              case 'fatal-oom': {
                const msg = i18n(
                  'Critical or out-of-memory error detected in Nimbus logs. Check server RAM and run Maintenance → System & Log Summary.',
                )
                await notify(
                  'fatal-oom',
                  'error',
                  i18n('Nimbus Critical Error'),
                  msg,
                  [
                    'Check server RAM usage in System Resources and lower Target consensus peers in Settings if needed.',
                    'Avoid running other memory-heavy services alongside Nimbus and Nethermind.',
                    'Run Maintenance → System & Log Summary to inspect the latest error lines.',
                  ],
                )
                return { result: 'failure', message: msg }
              }
              case 'jwt-auth': {
                const msg = i18n(
                  'Execution engine rejected authentication (JWT mismatch). Restart Nimbus or Nethermind to reconnect.',
                )
                await notify(
                  'jwt-auth',
                  'warning',
                  i18n('Nimbus Execution Auth Error'),
                  msg,
                  [
                    'Restart Nimbus so it reloads Nethermind’s JWT secret.',
                    'If the issue persists after a backup restore, restart Nethermind first, then restart Nimbus.',
                  ],
                )
                return { result: 'failure', message: msg }
              }
              case 'clock-drift': {
                const msg = i18n(
                  'System clock drift detected in Nimbus logs (${count} recent warnings). Check StartOS NTP time sync.',
                  { count: String(assessment.count) },
                )
                await notify(
                  'clock-drift',
                  'warning',
                  i18n('Nimbus System Clock Drift'),
                  msg,
                  [
                    'Verify your StartOS server clock is synchronized via NTP (`timedatectl timesync-status` over SSH).',
                    'Ensure your router or firewall allows outbound NTP (UDP port 123).',
                  ],
                )
                return { result: 'failure', message: msg }
              }
              case 'high-load':
                return {
                  result: 'loading',
                  message: i18n(
                    'High server load detected (${count} delayed slots in 5m). Check CPU or disk I/O load.',
                    { count: String(assessment.count) },
                  ),
                }
              case 'engine-api':
                return {
                  result: assessment.kind === 'failure' ? 'failure' : 'loading',
                  message: i18n(
                    'Repeated errors communicating with Nethermind (${count} in 5m). Check Nethermind’s health or run Maintenance → System & Log Summary.',
                    { count: String(assessment.count) },
                  ),
                }
              case 'other-error':
                return {
                  result: assessment.kind === 'failure' ? 'failure' : 'loading',
                  message: i18n(
                    '${count} recurring errors in the last 15 minutes. Run Maintenance → System & Log Summary for details.',
                    { count: String(assessment.count) },
                  ),
                }
            }
          },
        },
        requires: ['nimbus'],
      })
  }),
)
