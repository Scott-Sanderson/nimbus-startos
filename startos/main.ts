import { sdk } from './sdk'
import { i18n } from './i18n'
import { storeJson } from './fileModels/store.json'
import {
  BEACON_API_PORT,
  LOCAL_STORAGE_ID,
  PEER_RANGE_HOST_ID,
  asObject,
  beaconApi,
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
} from './sync'
import { BeaconSessionStatsTracker } from './explorer'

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

export const main = sdk.setupMain(async ({ effects }) =>
  sdk.Daemons.dynamic(effects, async ({ effects }) => {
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
          fn: async () => ({
            result: 'failure',
            message: i18n('Waiting for the execution engine'),
          }),
        },
        requires: [],
      })

    const startPort = config.consensusPort
    const threads = numThreads()
    console.info(
      `Nimbus resources: num-threads=${threads}, max-peers=${config.consensusPeers}`,
    )

    let fullySynced =
      (await storeJson.read((s) => s.fullySynced).once()) ?? false

    const base = sdk.Mounts.of()
      .mountVolume({
        volumeId: 'config',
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
    const sessionStats = new BeaconSessionStatsTracker()
    let apiEverReady = false
    let apiVersionLabel: string | null = null
    let apiConsecutiveErrors = 0
    let syncConsecutiveErrors = 0
    let peersConsecutiveErrors = 0
    void sessionStats.persist(true)
    const startedAt = Date.now()

    // Read once, never const: a gateway switch must not restart Nimbus.
    let startupExtIp: string | null = null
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
        startupExtIp =
          gw.addresses.find((e) => e.gateway === gw.outbound)?.address ?? null
      }
    } catch {}

    const command: [string, ...string[]] = [
      '/home/user/nimbus_beacon_node',
      '--network=mainnet',
      '--data-dir=/chain/nimbus',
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
      startupExtIp ? `--nat=extip:${startupExtIp}` : '--nat=none',
      '--enr-auto-update=true',
      '--history=prune',
    ]
    const checkpointCommand: [string, ...string[]] | null = config.checkpointUrl
      ? [
          'sh',
          '-c',
          'test -d /chain/nimbus/db || exec "$@"',
          'sh',
          '/home/user/nimbus_beacon_node',
          'trustedNodeSync',
          '--network=mainnet',
          '--data-dir=/chain/nimbus',
          '--non-interactive',
          `--trusted-node-url=${config.checkpointUrl}`,
          '--backfill=false',
          ...(config.trustedBlockRoot
            ? [`--trusted-block-root=${config.trustedBlockRoot}`]
            : []),
        ]
      : null

    return sdk.Daemons.of(effects)
      .addOneshot('prepare-nimbus', {
        subcontainer: consensus,
        exec: {
          command: [
            'sh',
            '-c',
            'test ! -L /chain/nimbus && mkdir -p /chain/nimbus /config/nimbus && chown user:user /chain/nimbus /config/nimbus && chmod 700 /chain/nimbus /config/nimbus',
          ],
          user: 'root',
        },
        requires: [],
      })
      .addOneshot('checkpoint-sync', {
        subcontainer: consensus,
        exec: { command: checkpointCommand ?? ['true'], user: 'user' },
        requires: ['prepare-nimbus'],
      })
      .addDaemon('nimbus', {
        subcontainer: consensus,
        exec: {
          command,
          onStdout: (chunk) => {
            process.stdout.write(chunk)
            logTracker.feed(chunk)
            sessionStats.feed(chunk)
            void sessionStats.persist()
          },
          onStderr: (chunk) => {
            process.stderr.write(chunk)
            logTracker.feed(chunk)
            sessionStats.feed(chunk)
          },
          sigtermTimeout: 60_000,
        },
        ready: {
          display: i18n('Consensus API'),
          gracePeriod: 120_000,
          fn: async () => {
            try {
              const label = parseNimbusVersionLabel(
                (await beaconApi('/eth/v1/node/version')).data,
              )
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
          fn: async () => {
            try {
              const status = asObject(
                (await beaconApi('/eth/v1/node/syncing')).data,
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
          trigger: sdk.trigger.statusTrigger(30_000, {
            starting: 5_000,
            loading: 10_000,
            failure: 10_000,
          }),
          fn: async () => {
            try {
              const status = (await beaconApi('/eth/v1/node/syncing')).data
              const state = consensusSyncState(status)
              if (state === 'unknown') throw new Error('Invalid status')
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
              if (!fullySynced) {
                fullySynced = true
                void sdk.notification
                  .create(effects, {
                    level: 'success',
                    title: i18n('Consensus Sync Complete'),
                    message: i18n(
                      'Nimbus has finished syncing the Ethereum beacon chain and now follows the chain head. No action is needed; the Consensus Sync health check shows the current slot.',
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
          trigger: peerNetworkTrigger(effects),
          fn: async () => {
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

            let advertisedIp: string | null = null
            try {
              const identity = asObject(
                (await beaconApi('/eth/v1/node/identity')).data,
              )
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
            } catch {}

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
          fn: async () => {
            try {
              const peers = (
                await beaconApi('/eth/v1/node/peers?state=connected')
              ).data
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
  }),
)
