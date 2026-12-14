import type { Writable } from 'node:stream'
import { sdk } from './sdk'
import { i18n } from './i18n'
import { claimSyncNotification, storeJson } from './fileModels/store.json'
import { CheckpointSync } from './checkpoint'
import {
  BEACON_API_PORT,
  LineSplitter,
  NIMBUS_DATA_DIR,
  PEER_RANGE_HOST_ID,
  asObject,
  beaconApi,
  chainMounts,
  formatDuration,
  numThreads,
  publicIpv4s,
  quicPort,
  storageReady,
} from './utils'
import {
  consensusHeadSlot,
  ConsensusLogTracker,
  consensusSlotProgress,
  consensusSyncState,
  parseNimbusVersionLabel,
  SyncEstimate,
  SyncedHold,
} from './sync'
import {
  BeaconSessionStatsTracker,
  parseMultiaddr,
  type ParsedMultiaddr,
} from './explorer'

const nimbusBinary = '/home/user/nimbus_beacon_node'
const SYNC_POLL_MS = 30_000

// Wakes on peer host or outbound gateway changes without making them restart Nimbus.
function peerNetworkTrigger(
  effects: Parameters<typeof sdk.getOutboundGateway>[0],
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
    sdk.host.getOwn(effects, PEER_RANGE_HOST_ID).onChange(() => {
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

export const main = sdk.setupMain(async ({ effects }) => {
  // Recomputing the flag for an unchanged configuration would restart Nimbus.
  let nat: { key: string; flag: string } | null = null

  return sdk.Daemons.dynamic(effects, async ({ effects }) => {
    const config = await storeJson
      .read((s) => ({
        storage: s.storage,
        consensusPort: s.consensusPort,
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
          display: i18n('Engine API'),
          trigger: sdk.trigger.onceTrigger,
          gracePeriod: 0,
          fn: async () => ({
            result: 'failure',
            message: i18n('Waiting for the execution engine'),
          }),
        },
        requires: [],
      })

    const { storage, consensusPort: startPort } = config
    const threads = numThreads()
    console.info(
      `Nimbus resources: num-threads=${threads}, max-peers=${config.consensusPeers}`,
    )

    let fullySynced =
      (await storeJson
        .read((s) => s.storage === storage && s.fullySynced)
        .once()) ?? false

    const mounts = chainMounts(storage)
      .mountVolume({
        volume: sdk.volumes.config,
        subpath: null,
        mountpoint: '/config',
        readonly: false,
      })
      .mountDependency({
        dependencyId: 'nethermind',
        volumeId: 'engine-auth',
        subpath: null,
        mountpoint: '/run/engine-auth',
        readonly: true,
      })
    const consensus = sdk.SubContainer.of(
      effects,
      { imageId: 'nimbus' },
      mounts,
      'nimbus',
    )
    const syncEstimate = new SyncEstimate()
    const syncedHold = new SyncedHold(SYNC_POLL_MS * 1.5)
    const logTracker = new ConsensusLogTracker()
    const checkpoint = new CheckpointSync(config)
    const sessionStats = new BeaconSessionStatsTracker()
    const trackOutput = (stream: Writable) => {
      const lines = new LineSplitter()
      return (chunk: string | Buffer) => {
        stream.write(chunk)
        for (const line of lines.feed(chunk)) {
          logTracker.feedLine(line)
          sessionStats.feedLine(line)
        }
        void sessionStats.persist()
      }
    }
    let apiEverReady = false
    let apiVersionLabel: string | null = null
    let apiConsecutiveErrors = 0
    let syncConsecutiveErrors = 0
    let peersConsecutiveErrors = 0
    void sessionStats.persist(true)

    // Read once, never const: a gateway switch must not restart Nimbus.
    const natKey = JSON.stringify([config, engine])
    let natFlag = nat?.key === natKey ? nat.flag : null
    if (natFlag === null) {
      let extIp: string | null = null
      natFlag = '--nat=none'
      try {
        const enabledIps = await sdk.host
          .getOwn(effects, PEER_RANGE_HOST_ID, (h) => {
            const range = h?.bindingRanges[startPort]
            return range?.enabled ? publicIpv4s(range.addresses.effective) : []
          })
          .once()
        if (enabledIps && enabledIps.length > 0) {
          const gw = await sdk.host.getAddressGateways(
            effects,
            PEER_RANGE_HOST_ID,
            enabledIps,
          )
          extIp =
            gw.addresses.find((e) => e.gateway === gw.outbound)?.address ?? null
        }
        if (extIp) natFlag = `--nat=extip:${extIp}`
      } catch {}
      // Kept even when the lookup failed: --enr-auto-update still finds the address.
      nat = { key: natKey, flag: natFlag }
    }

    const command: [string, ...string[]] = [
      nimbusBinary,
      '--network=mainnet',
      `--data-dir=${NIMBUS_DATA_DIR}`,
      '--netkey-file=/config/nimbus/netkey',
      '--insecure-netkey-password',
      '--non-interactive',
      '--status-bar=false',
      `--num-threads=${threads}`,
      `--tcp-port=${config.consensusPort}`,
      `--udp-port=${config.consensusPort}`,
      `--quic-port=${quicPort(config.consensusPort)}`,
      `--max-peers=${config.consensusPeers}`,
      `--el=http://${engine}`,
      '--jwt-secret=/run/engine-auth/jwt.hex',
      '--rest',
      '--rest-address=127.0.0.1',
      `--rest-port=${BEACON_API_PORT}`,
      '--rest-statecache-size=3',
      '--rest-statecache-ttl=60',
      natFlag,
      '--enr-auto-update=true',
      '--history=prune',
    ]

    return sdk.Daemons.of(effects)
      .addOneshot('prepare-nimbus', {
        subcontainer: consensus,
        exec: {
          command: [
            'sh',
            '-c',
            'test ! -L "$1" && mkdir -p -- "$@" && chown -- user:user "$@" && chmod -- 700 "$@"',
            'prepare-nimbus',
            NIMBUS_DATA_DIR,
            '/config/nimbus',
          ],
          user: 'root',
        },
        requires: [],
      })
      .addOneshot('checkpoint-sync', {
        subcontainer: consensus,
        exec: {
          command: checkpoint.command(nimbusBinary),
          user: 'user',
          onStdout: (chunk) => {
            process.stdout.write(chunk)
            checkpoint.feed(chunk)
          },
        },
        requires: ['prepare-nimbus'],
      })
      .addDaemon('nimbus', {
        subcontainer: consensus,
        exec: {
          command,
          onStdout: trackOutput(process.stdout),
          onStderr: trackOutput(process.stderr),
          sigtermTimeout: 60_000,
        },
        ready: {
          display: i18n('Consensus API'),
          gracePeriod: 120_000,
          fn: async (signal) => {
            try {
              const label = parseNimbusVersionLabel(
                (await beaconApi('/eth/v1/node/version', signal)).data,
              )
              if (signal.aborted) return { result: 'starting', message: null }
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
              // A stopped check's result is discarded; it must not count as a failure.
              if (signal.aborted) return { result: 'starting', message: null }
              apiConsecutiveErrors++
              // Once ready, one timeout with the port still listening is not a failure.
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
        requires: ['checkpoint-sync'],
      })
      .addHealthCheck('execution-connection', {
        ready: {
          display: i18n('Engine API'),
          trigger: sdk.trigger.statusTrigger(30_000, {
            starting: 5_000,
            loading: 5_000,
            failure: 10_000,
          }),
          fn: async (signal) => {
            try {
              const status = asObject(
                (await beaconApi('/eth/v1/node/syncing', signal)).data,
              )
              if (status?.el_offline === false)
                return {
                  result: 'success',
                  message: i18n('Engine API connected (${endpoint})', {
                    endpoint: engine,
                  }),
                }
              if (status?.el_offline === true)
                return {
                  result: 'loading',
                  waiting: true,
                  message: i18n('Engine API offline — waiting for Nethermind'),
                }
            } catch {}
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
          trigger: sdk.trigger.statusTrigger(SYNC_POLL_MS, {
            starting: 5_000,
            loading: 10_000,
            failure: 10_000,
          }),
          fn: async (signal) => {
            try {
              const status = (await beaconApi('/eth/v1/node/syncing', signal))
                .data
              if (signal.aborted) return { result: 'starting', message: null }
              const reported = consensusSyncState(status)
              if (reported === 'unknown') throw new Error('Invalid status')
              const state = syncedHold.apply(reported, status)
              syncConsecutiveErrors = 0
              const logSync = logTracker.current()
              const telemetry = logTracker.telemetry()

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
                    message: i18n(
                      'At head (waiting for execution); backfilling history: ${percent}% (${rate} slots/s, ~${eta} remaining)',
                      {
                        percent: logSync.percent,
                        rate: logSync.rate,
                        eta: logSync.eta,
                      },
                    ),
                  }
                }
                if (logSync?.stage === 'backfill-preparing') {
                  return {
                    result: 'loading',
                    waiting: true,
                    message: i18n(
                      'At head (waiting for execution); preparing historical backfill',
                    ),
                  }
                }
                const head = consensusHeadSlot(status)
                return {
                  result: 'loading',
                  waiting: true,
                  message: head
                    ? i18n(
                        'At head (slot ${slot}); waiting for execution sync',
                        { slot: head.toLocaleString('en-US') },
                      )
                    : i18n('Consensus is at head; waiting for execution sync'),
                }
              }
              if (state === 'syncing') {
                const progress = consensusSlotProgress(status)
                if (logSync?.stage === 'forward') {
                  return {
                    result: 'loading',
                    message: progress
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
                        ),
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
                      message: i18n(
                        'Forward sync: initializing and calculating progress',
                      ),
                    }
                  return {
                    result: 'loading',
                    message: i18n(
                      'Forward sync: catching up to beacon chain head',
                    ),
                  }
                }
                const seconds = syncEstimate.update(progress.remaining)
                const duration =
                  seconds === null ? null : formatDuration(seconds)
                const vars = {
                  percent: progress.percent,
                  remaining: progress.remaining.toLocaleString('en-US'),
                }
                return {
                  result: 'loading',
                  message: duration
                    ? i18n(
                        'Forward sync: ${percent}% (${remaining} slots behind; about ${duration} remaining)',
                        { ...vars, duration },
                      )
                    : i18n(
                        'Forward sync: ${percent}% (${remaining} slots behind)',
                        vars,
                      ),
                }
              }
              if (!fullySynced && reported === 'synced') {
                const claimed = await claimSyncNotification(
                  effects,
                  storage,
                  signal,
                ).catch(() => null)
                if (claimed !== null) fullySynced = true
                if (claimed)
                  void sdk.notification
                    .create(effects, {
                      level: 'success',
                      title: i18n('Consensus Sync Complete'),
                      message: i18n(
                        'Nimbus has finished syncing the Ethereum beacon chain and now follows the chain head. No action is needed; the Consensus Sync health check shows the current slot.',
                      ),
                    })
                    .catch(() => {})
              }
              const head = consensusHeadSlot(status) ?? telemetry?.slot ?? null
              if (logSync?.stage === 'backfill') {
                return {
                  result: 'success',
                  message: head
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
                      ),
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
              // A stopped check's result is discarded; it must not count as a failure.
              if (signal.aborted) return { result: 'starting', message: null }
              syncedHold.reset()
              const bootstrap = checkpoint.health()
              if (bootstrap) return bootstrap

              // On a stop Nimbus exits before this check does: report that, not a failure.
              const listening = await sdk.healthCheck.checkPortListening(
                effects,
                BEACON_API_PORT,
                {
                  successMessage: '',
                  errorMessage: i18n('Waiting for the consensus API'),
                },
              )
              if (signal.aborted) return { result: 'starting', message: null }
              if (listening.result !== 'success') {
                syncConsecutiveErrors = 0
                return {
                  result: 'starting',
                  message: i18n('Waiting for the consensus API'),
                }
              }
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
        requires: ['prepare-nimbus'],
      })
      .addHealthCheck('peer-ports', {
        ready: {
          display: i18n('Peer Network'),
          trigger: peerNetworkTrigger(effects),
          fn: async (signal) => {
            const range = await sdk.host
              .getOwn(
                effects,
                PEER_RANGE_HOST_ID,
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
            const enabledPublicIps = publicIpv4s(range.addresses.effective)

            if (enabledPublicIps.length === 0)
              return {
                result: 'success',
                message: i18n(
                  'Outbound only on ports ${peerPort}/${quicPort}. Enable a public IP on Peer Network for inbound peers.',
                  {
                    peerPort: String(config.consensusPort),
                    quicPort: String(quicPort(config.consensusPort)),
                  },
                ),
              }

            const gw = await sdk.host.getAddressGateways(
              effects,
              PEER_RANGE_HOST_ID,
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

            let advertised: ParsedMultiaddr | undefined
            try {
              const identity = asObject(
                (await beaconApi('/eth/v1/node/identity', signal)).data,
              )
              if (Array.isArray(identity?.discovery_addresses)) {
                advertised = identity.discovery_addresses
                  .map(parseMultiaddr)
                  .find(
                    (address) =>
                      address.ipVersion === 'IPv4' &&
                      address.transport === 'UDP',
                  )
              }
            } catch {}

            if (!advertised)
              return {
                result: 'loading',
                waiting: true,
                message: i18n('Waiting for a public discovery address'),
              }

            const { ip, port } = advertised
            if (
              port !== String(startPort) ||
              !matchingOutbound.some((entry) => entry.address === ip)
            )
              return {
                result: 'loading',
                message: i18n(
                  'Advertising ${advertised} instead of ${expected}. Waiting for ENR update or restart Nimbus.',
                  {
                    advertised: advertised.display,
                    expected: `${matchingOutbound[0].address}:${startPort}`,
                  },
                ),
              }

            const other = enabledPublicIps.filter((a) => a !== ip).length
            return {
              result: 'success',
              message: other
                ? i18n(
                    'Inbound and outbound ready on ${ip}:${peerPort}/${quicPort}; ${count} other public address(es) enabled',
                    {
                      ip,
                      peerPort: String(config.consensusPort),
                      quicPort: String(quicPort(config.consensusPort)),
                      count: String(other),
                    },
                  )
                : i18n(
                    'Inbound and outbound ready on ${ip}:${peerPort}/${quicPort}',
                    {
                      ip,
                      peerPort: String(config.consensusPort),
                      quicPort: String(quicPort(config.consensusPort)),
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
          fn: async (signal) => {
            try {
              const peers = (
                await beaconApi('/eth/v1/node/peers?state=connected', signal)
              ).data
              if (signal.aborted) return { result: 'starting', message: null }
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
                    max: String(config.consensusPeers),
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
                      max: String(config.consensusPeers),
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
                    max: String(config.consensusPeers),
                    inbound: String(inbound),
                    outbound: String(outbound),
                  },
                ),
              }
            } catch {
              // A stopped check's result is discarded; it must not count as a failure.
              if (signal.aborted) return { result: 'starting', message: null }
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
  })
})
