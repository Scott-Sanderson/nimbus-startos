import { totalmem } from 'node:os'
import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { storeJson } from '../fileModels/store.json'
import {
  BEACON_API_PORT,
  CHECKPOINT_PROVIDERS,
  CHECKPOINT_PROVIDER_VALUES,
  DEFAULT_CHECKPOINT_PROVIDER,
  DEFAULT_P2P_PORT,
  DEFAULT_PEERS,
  LOCAL_STORAGE_ID,
  MAX_PEERS,
  NIMBUS_MIN_DISK_BYTES,
  PEER_RANGE_HOST_ID,
  PREFERRED_RAM_BYTES,
  UNAVAILABLE_CHECKPOINT_PROVIDERS,
  findCheckpointProviderKey,
  isUnreachableCheckpointUrl,
  formatStorageSize,
  localDiskUsage,
  quicPort,
  supportsChainData,
  validateBlockRoot,
  validateCheckpointUrl,
} from '../utils'

const { InputSpec, Value, Variants } = sdk
const unset = '__choose__'

const trustedBlockRootField = Value.text({
  name: i18n('Trusted block root (optional)'),
  description: i18n(
    'Optional 32-byte finalized block root (0x...) from an independent source. Nimbus verifies the downloaded checkpoint against it, so this beacon API must serve light-client data for that root.',
  ),
  required: false,
  default: null,
})

const inputSpec = InputSpec.of({
  storage: Value.dynamicSelect(async ({ effects }) => {
    const [grants, disk] = await Promise.all([
      sdk.getSharedVolumes(effects).once(),
      localDiskUsage(),
    ])
    const writableGrants = grants.filter((v) => !v.readonly)
    const localLabel = disk
      ? i18n('StartOS data drive (${free} free / ${total})', {
          free: formatStorageSize(disk.available),
          total: formatStorageSize(disk.total),
        })
      : i18n('StartOS data drive')
    const values: Record<string, string> = {
      [unset]: i18n('Choose storage'),
      [LOCAL_STORAGE_ID]: localLabel,
    }
    const selected = await storeJson.read((s) => s.storage).once()
    // Labels are the volumes' own unique names: StartOS maps a label back to its id.
    // The volume already in use stays selectable; a save still needs it to be available.
    const unusable: string[] = []
    for (const grant of writableGrants) {
      values[grant.id] = grant.name
      if (
        grant.id !== selected &&
        (!supportsChainData(grant) || grant.availability === 'unavailable')
      )
        unusable.push(grant.id)
    }
    if (selected && selected !== LOCAL_STORAGE_ID && !values[selected])
      values[selected] = i18n('Previously selected volume is unavailable')
    return {
      name: i18n('Blockchain storage'),
      description: i18n(
        'Grant read/write access to a shared volume in System Shared Volumes before selecting it. Network volumes and volumes that are currently unavailable are greyed out: blockchain data needs a local disk. Mainnet pruned consensus needs at least 150 GiB (2 TB+ SSD recommended for the full stack with Nethermind). Changing storage does not move existing data.',
      ),
      warning:
        totalmem() >= PREFERRED_RAM_BYTES
          ? null
          : i18n(
              'This server has about ${total} of RAM and runs without swap. Nimbus uses about 5 GiB on its own; 32 GB of RAM is the recommended minimum alongside its execution client (64 GB if you also run Bitcoin, Mempool, or other heavy services), with a fast 2 TB+ SSD for the full Ethereum stack (150 GiB+ for Nimbus alone).',
              { total: formatStorageSize(totalmem() + 1024 ** 3) },
            ),
      default: unset,
      values,
      disabled: unusable.length ? unusable : false,
    }
  }),

  checkpointSync: Value.union({
    name: i18n('Initial checkpoint sync'),
    description: i18n(
      'Used when initializing an empty consensus database so Nimbus syncs in minutes instead of weeks. To re-sync an existing database from a checkpoint, stop Nimbus and run Maintenance → Reset Consensus Database.',
    ),
    default: 'provider',
    variants: Variants.of({
      provider: {
        name: i18n('Community checkpoint endpoint (recommended)'),
        spec: InputSpec.of({
          endpoint: Value.dynamicSelect(async () => ({
            name: i18n('Endpoint'),
            description: i18n(
              'Public HTTPS endpoints from Ethereum’s community-maintained checkpoint sync list. A greyed-out endpoint requires TLS 1.3, which Nimbus does not support yet; it becomes selectable again in a later Nimbus update.',
            ),
            default: DEFAULT_CHECKPOINT_PROVIDER,
            values: {
              ...CHECKPOINT_PROVIDER_VALUES,
              ...Object.fromEntries(
                UNAVAILABLE_CHECKPOINT_PROVIDERS.map((key) => [
                  key,
                  i18n(
                    '${name}: temporarily unavailable until Nimbus supports TLS 1.3',
                    {
                      name: CHECKPOINT_PROVIDER_VALUES[key],
                    },
                  ),
                ]),
              ),
            },
            disabled: [...UNAVAILABLE_CHECKPOINT_PROVIDERS],
          })),
        }),
      },
      custom: {
        name: i18n('Custom beacon API URL'),
        spec: InputSpec.of({
          url: Value.text({
            name: i18n('Trusted beacon API URL'),
            description: i18n(
              'HTTP or HTTPS URL of a trusted Ethereum mainnet beacon API.',
            ),
            required: true,
            default: null,
          }),
          trustedBlockRoot: trustedBlockRootField,
        }),
      },
      genesis: {
        name: i18n('Sync from genesis (2–3+ weeks)'),
        spec: InputSpec.of({}),
      },
    }),
  }),

  consensusPort: Value.number({
    name: i18n('Consensus peer port'),
    description: i18n(
      'TCP and UDP port for Peer Network; QUIC uses the next port (+1). Nimbus advertises these ports to peers, so change them only if another service already uses them. Changing the port resets the public address selection on Peer Network and restarts Nimbus.',
    ),
    required: true,
    default: DEFAULT_P2P_PORT,
    min: 1025,
    max: 65534,
    integer: true,
    step: 1,
    units: null,
  }),

  consensusPeers: Value.number({
    name: i18n('Target consensus peers'),
    description: i18n('Higher peer limits use more RAM and bandwidth.'),
    required: true,
    default: DEFAULT_PEERS,
    min: 50,
    max: MAX_PEERS,
    integer: true,
    step: 1,
    units: null,
  }),
})

export const configure = sdk.Action.withInput(
  'configure',
  async () => ({
    name: i18n('Settings'),
    description: i18n(
      'Choose storage, checkpoint sync, the peer port, and the peer limit.',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: i18n('Configuration'),
    visibility: 'enabled',
  }),
  inputSpec,
  async () => {
    const store = await storeJson.read().once()
    if (!store) return undefined
    const trustedBlockRoot = store.trustedBlockRoot || null
    // A trusted block root exists only on the custom variant.
    const preset =
      store.checkpointUrl && !trustedBlockRoot
        ? findCheckpointProviderKey(store.checkpointUrl)
        : null
    // An empty checkpointUrl means genesis once storage has been chosen.
    const checkpointSync = preset
      ? { selection: 'provider' as const, value: { endpoint: preset } }
      : store.checkpointUrl
        ? {
            selection: 'custom' as const,
            value: { url: store.checkpointUrl, trustedBlockRoot },
          }
        : store.storage === null
          ? {
              selection: 'provider' as const,
              value: { endpoint: DEFAULT_CHECKPOINT_PROVIDER },
            }
          : { selection: 'genesis' as const, value: {} }

    return {
      storage: store.storage ?? unset,
      checkpointSync,
      consensusPort: store.consensusPort,
      consensusPeers: store.consensusPeers,
    }
  },
  async ({ effects, input }) => {
    if (input.storage === unset)
      throw new Error(i18n('Choose a storage location.'))

    const previous = await storeJson.read().once()

    if (input.storage === LOCAL_STORAGE_ID) {
      const disk = await localDiskUsage()
      if (
        previous?.storage !== LOCAL_STORAGE_ID &&
        disk &&
        disk.available < NIMBUS_MIN_DISK_BYTES
      ) {
        throw new Error(
          i18n(
            'The StartOS data drive has only ${free} free; Ethereum Mainnet consensus needs at least 150 GiB. Free up space, or grant and select a larger shared volume instead.',
            { free: formatStorageSize(disk.available) },
          ),
        )
      }
    } else {
      const grant = (await sdk.getSharedVolumes(effects).once()).find(
        (v) => v.id === input.storage,
      )
      if (!grant || grant.readonly || grant.availability === 'unavailable')
        throw new Error(
          i18n('Grant read/write access to an available volume and try again.'),
        )
      if (!supportsChainData(grant) && previous?.storage !== input.storage)
        throw new Error(
          i18n(
            'Network volumes cannot hold blockchain data. Choose the StartOS data drive or a volume on a local disk.',
          ),
        )
    }

    const consensusPort = input.consensusPort
    if (
      consensusPort === BEACON_API_PORT ||
      quicPort(consensusPort) === BEACON_API_PORT
    )
      throw new Error(
        i18n('Peer and QUIC ports cannot use the internal API port.'),
      )

    let checkpointUrl = ''
    let trustedBlockRoot = ''
    if (input.checkpointSync.selection === 'provider') {
      const endpoint = input.checkpointSync.value.endpoint
      if (UNAVAILABLE_CHECKPOINT_PROVIDERS.includes(endpoint))
        throw new Error(
          i18n(
            'Nimbus cannot connect to that endpoint until it supports TLS 1.3. Choose another one.',
          ),
        )
      checkpointUrl = CHECKPOINT_PROVIDERS[endpoint].url
    } else if (input.checkpointSync.selection === 'custom') {
      try {
        checkpointUrl = validateCheckpointUrl(input.checkpointSync.value.url)
      } catch {
        throw new Error(i18n('Enter a valid HTTP or HTTPS beacon API URL.'))
      }
      if (isUnreachableCheckpointUrl(checkpointUrl))
        throw new Error(
          i18n(
            'Nimbus cannot connect to that endpoint until it supports TLS 1.3. Choose another one.',
          ),
        )
      try {
        trustedBlockRoot = validateBlockRoot(
          input.checkpointSync.value.trustedBlockRoot,
        )
      } catch {
        throw new Error(
          i18n(
            'Enter a valid 32-byte hex block root (64 hexadecimal characters, optional 0x prefix).',
          ),
        )
      }
    }

    // The interface watcher cannot bind a new range over the old one.
    if (previous && previous.consensusPort !== consensusPort)
      await sdk.MultiHost.of(effects, PEER_RANGE_HOST_ID).retirePort(
        previous.consensusPort,
      )

    await storeJson.merge(effects, {
      storage: input.storage,
      consensusPort,
      consensusPeers: input.consensusPeers,
      checkpointUrl,
      trustedBlockRoot,
      ...(previous?.storage !== input.storage ? { fullySynced: false } : {}),
    })
  },
)
