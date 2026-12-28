import { statfs } from 'node:fs/promises'
import { availableParallelism } from 'node:os'
import { StringDecoder } from 'node:string_decoder'
import { sdk } from './sdk'
import { i18n } from './i18n'

export const BEACON_API_PORT = 5052
export const DEFAULT_P2P_PORT = 9000

export const PEER_RANGE_HOST_ID = 'peer-network'
export const LOCAL_STORAGE_ID = '__local__'

const chainMountpoint = '/chain'
export const NIMBUS_DATA_DIR = `${chainMountpoint}/nimbus`
export const NIMBUS_DB_DIR = `${NIMBUS_DATA_DIR}/db`

export const DEFAULT_PEERS = 120
export const MAX_PEERS = 250

export const quicPort = (consensusPort: number) => consensusPort + 1

// Mainnet entries from https://eth-clients.github.io/checkpoint-sync-endpoints/.
export const CHECKPOINT_PROVIDERS = {
  sigp: {
    name: 'Sigma Prime (mainnet.checkpoint.sigp.io)',
    url: 'https://mainnet.checkpoint.sigp.io',
  },
  beaconchain: {
    name: 'beaconcha.in (sync-mainnet.beaconcha.in)',
    url: 'https://sync-mainnet.beaconcha.in',
  },
  chainsafe: {
    name: 'Lodestar / ChainSafe (beaconstate-mainnet.chainsafe.io)',
    url: 'https://beaconstate-mainnet.chainsafe.io',
  },
  attestant: {
    name: 'Attestant (mainnet-checkpoint-sync.attestant.io)',
    url: 'https://mainnet-checkpoint-sync.attestant.io',
  },
  stakely: {
    name: 'Stakely (mainnet-checkpoint-sync.stakely.io)',
    url: 'https://mainnet-checkpoint-sync.stakely.io',
  },
  ethstaker: {
    name: 'EthStaker (beaconstate.ethstaker.cc)',
    url: 'https://beaconstate.ethstaker.cc',
  },
} as const

export type CheckpointProviderKey = keyof typeof CHECKPOINT_PROVIDERS

export const DEFAULT_CHECKPOINT_PROVIDER: CheckpointProviderKey = 'sigp'

// Temporarily unavailable: listed in Settings, greyed out. EthStaker accepts only TLS 1.3 with
// the X25519MLKEM768 key exchange; Nimbus's TLS library stops at TLS 1.2. Remove a key when the
// packaged Nimbus can connect to it again; add one when an endpoint stops accepting TLS 1.2.
export const UNAVAILABLE_CHECKPOINT_PROVIDERS: readonly CheckpointProviderKey[] =
  ['ethstaker']

export const normalizeCheckpointUrl = (url: string) =>
  url.trim().replace(/\/+$/, '')

export function assertCheckpointAvailable(url: string): void {
  if (!URL.canParse(url)) return
  const origin = new URL(url).origin
  if (
    UNAVAILABLE_CHECKPOINT_PROVIDERS.some(
      (key) => new URL(CHECKPOINT_PROVIDERS[key].url).origin === origin,
    )
  )
    throw new Error(
      i18n(
        'Nimbus cannot connect to that endpoint until it supports TLS 1.3. Choose another one.',
      ),
    )
}

export const CHECKPOINT_PROVIDER_VALUES = Object.fromEntries(
  Object.entries(CHECKPOINT_PROVIDERS).map(([k, v]) => [k, v.name]),
) as Record<CheckpointProviderKey, string>

export function findCheckpointProviderKey(
  url: string,
): CheckpointProviderKey | null {
  const normalized = normalizeCheckpointUrl(url)
  for (const [key, provider] of Object.entries(CHECKPOINT_PROVIDERS)) {
    if (
      provider.url === normalized &&
      !UNAVAILABLE_CHECKPOINT_PROVIDERS.includes(key as CheckpointProviderKey)
    )
      return key as CheckpointProviderKey
  }
  return null
}

export function validateCheckpointUrl(raw: string): string {
  const trimmed = raw.trim()
  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    throw new Error('INVALID_CHECKPOINT_URL')
  }
  if (!['http:', 'https:'].includes(parsed.protocol))
    throw new Error('INVALID_CHECKPOINT_URL')
  return trimmed
}

export function validateBlockRoot(raw: string | null | undefined): string {
  const trimmed = raw?.trim() ?? ''
  if (!trimmed) return ''
  if (!/^(0x)?[0-9a-f]{64}$/i.test(trimmed))
    throw new Error('INVALID_BLOCK_ROOT')
  return `0x${trimmed.replace(/^0x/i, '').toLowerCase()}`
}

const GiB = 1024 ** 3

export const PREFERRED_RAM_BYTES = 48 * GiB

export const NIMBUS_MIN_DISK_BYTES = 150 * GiB

export type SharedVolumeGrant = {
  id: string
  readonly: boolean
  availability: 'unknown' | 'available' | 'unavailable'
}

export function storageReady(
  selected: string | null | undefined,
  grants: readonly SharedVolumeGrant[],
): boolean {
  if (!selected) return false
  if (selected === LOCAL_STORAGE_ID) return true
  const grant = grants.find((volume) => volume.id === selected)
  return !!grant && !grant.readonly && grant.availability !== 'unavailable'
}

export function chainMounts(storage: string) {
  const mounts = sdk.Mounts.of()
  const options = {
    subpath: null,
    mountpoint: chainMountpoint,
    readonly: false,
  }
  return storage === LOCAL_STORAGE_ID
    ? mounts.mountVolume({ ...options, volume: sdk.volumes.chain })
    : mounts.mountSharedVolume({ ...options, id: storage })
}

export const numThreads = () =>
  Math.max(1, Math.min(4, Math.floor(availableParallelism() / 2)))

export async function localDiskUsage(): Promise<{
  total: number
  available: number
} | null> {
  try {
    const stats = await statfs(sdk.volumes.chain.subpath(''))
    return {
      total: stats.blocks * stats.bsize,
      available: stats.bavail * stats.bsize,
    }
  } catch {
    return null
  }
}

export function formatStorageSize(bytes: number): string {
  const TiB = 1024 ** 4
  if (bytes >= TiB) return `${(bytes / TiB).toFixed(2)} TiB`
  return `${(bytes / GiB).toFixed(1)} GiB`
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  const d = Math.floor(s / 86_400)
  const h = Math.floor((s % 86_400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  if (d > 0)
    return i18n('${days}d ${hours}h', { days: String(d), hours: String(h) })
  if (h > 0)
    return i18n('${hours}h ${minutes}m', {
      hours: String(h),
      minutes: String(m),
    })
  if (m > 0)
    return i18n('${minutes}m ${seconds}s', {
      minutes: String(m),
      seconds: String(s % 60),
    })
  return i18n('${seconds}s', { seconds: String(s) })
}

// Both count and cut by code point, so a cut never leaves half of a surrogate pair.
export function truncate(text: string, width: number, ellipsis = ''): string {
  const chars = Array.from(text)
  return chars.length > width
    ? chars.slice(0, width - ellipsis.length).join('') + ellipsis
    : text
}

export function pad(text: string, width: number): string {
  const cut = truncate(text, width)
  return cut + ' '.repeat(width - Array.from(cut).length)
}

export function asObject(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null
}

export async function beaconApi(
  path: string,
  signal?: AbortSignal,
): Promise<{ data: unknown; version?: string }> {
  const timeout = AbortSignal.timeout(8000)
  const response = await fetch(`http://127.0.0.1:${BEACON_API_PORT}${path}`, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
  if (!response.ok) throw new Error(`Beacon API HTTP ${response.status}`)
  const body = (await response.json()) as { data?: unknown; version?: string }
  if (body.data === undefined) throw new Error('Invalid beacon response')
  return { data: body.data, version: body.version }
}

export function publicIpv4s(
  addresses: readonly {
    public: boolean
    hostname: string
    metadata: { kind: string }
  }[],
): string[] {
  return [
    ...new Set(
      addresses
        .filter((a) => a.public && a.metadata.kind === 'ipv4')
        .map((a) => a.hostname),
    ),
  ]
}

const ANSI_RE = /\x1b\[[0-9;]*[a-zA-Z]/g

// Each byte stream needs its own splitter.
export class LineSplitter {
  private readonly decoder = new StringDecoder('utf8')
  private partial = ''

  feed(chunk: string | Buffer): string[] {
    const text = typeof chunk === 'string' ? chunk : this.decoder.write(chunk)
    const lines = (this.partial + text).replace(ANSI_RE, '').split(/\r\n|\r|\n/)
    const tail = lines.pop() ?? ''
    this.partial = tail.length > 8192 ? tail.slice(-8192) : tail
    return lines
  }
}

// Nimbus logs `topics=` and then the values, which can hold text a block proposer chose, so never
// look for a message there. A line without topics is returned whole.
export const logMessage = (line: string): string => line.split(' topics=', 1)[0]

// StartOS mounts a network share `soft`: a few seconds without an answer from the file server
// returns I/O errors to the database, and ownership cannot be set on it.
export const supportsChainData = (volume: { kind: string }) =>
  volume.kind !== 'network'
