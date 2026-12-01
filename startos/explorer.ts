import { readFile, rename, writeFile } from 'node:fs/promises'
import { BEACON_API_PORT } from './utils'
import { asObject } from './sync'
import { parseNimbusDurationMs } from './logHealth'

export const SESSION_STATS_PATH = '/tmp/nimbus-session-stats.json'

const MAX_PARTIAL_CHARS = 8192
const MAX_RECENT_SLOTS = 32
const MAX_RECENT_BLOCKS = 16
const ANSI_RE = /\x1b\[[0-9;]*[a-zA-Z]/g

export type SlotLivenessEntry = {
  slot: number
  proposed: boolean
}

export type RecentResolvedBlock = {
  slot: number
  blockNumber: number | null
  proposerIndex: number | null
  graffiti: string
  blobs: number
  attestations: number
  syncParticipants: number | null
  sigMs: number | null
  stateMs: number | null
  time: string
}

export type BeaconSessionStats = {
  startedAt: string
  updatedAt: string
  slotsObserved: number
  blocksVerified: number
  missedSlots: number
  blobsVerified: number
  attestationsProcessed: number
  proposerSlashings: number
  attesterSlashings: number
  voluntaryExits: number
  syncCommitteeSum: number
  syncCommitteeCount: number
  lastSyncCommittee: number | null
  sigVerifySumMs: number
  sigVerifyCount: number
  minSigVerifyMs: number | null
  maxSigVerifyMs: number | null
  stateVerifySumMs: number
  stateVerifyCount: number
  minStateVerifyMs: number | null
  maxStateVerifyMs: number | null
  recentSlots: SlotLivenessEntry[]
  recentBlocks: RecentResolvedBlock[]
}

/**
 * Decode validator graffiti from either Nimbus log format (plain UTF-8 or
 * `0x...` hex bytes) or Beacon API 32-byte `0x...` hex. Preserves UTF-8 emoji
 * while stripping null padding and control characters.
 */
export function decodeGraffiti(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  if (!trimmed) return ''
  let text = trimmed
  if (/^0x[0-9a-f]+$/i.test(trimmed) && trimmed.length % 2 === 0) {
    const bytes = Buffer.from(trimmed.slice(2), 'hex')
    // Trim trailing NUL padding before decoding UTF-8.
    let end = bytes.length
    while (end > 0 && bytes[end - 1] === 0) end--
    text = bytes.subarray(0, end).toString('utf8')
  }
  const cleaned = text
    .replace(/[\x00-\x1f\x7f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!cleaned) return ''
  return cleaned.length > 36 ? `${cleaned.slice(0, 35)}…` : cleaned
}

/**
 * Passively accumulates consensus verification statistics, 32-slot liveness,
 * BLS/state verification timings, and recent validator graffiti from Nimbus's
 * live stdout stream (`Slot start`, `Slot end`, `Block resolved`) with zero
 * extra API polling.
 */
export class BeaconSessionStatsTracker {
  private partial = ''
  private readonly startedAt = new Date().toISOString()
  private slotsObserved = 0
  private blocksVerified = 0
  private missedSlots = 0
  private blobsVerified = 0
  private attestationsProcessed = 0
  private proposerSlashings = 0
  private attesterSlashings = 0
  private voluntaryExits = 0
  private syncCommitteeSum = 0
  private syncCommitteeCount = 0
  private lastSyncCommittee: number | null = null
  private sigVerifySumMs = 0
  private sigVerifyCount = 0
  private minSigVerifyMs: number | null = null
  private maxSigVerifyMs: number | null = null
  private stateVerifySumMs = 0
  private stateVerifyCount = 0
  private minStateVerifyMs: number | null = null
  private maxStateVerifyMs: number | null = null
  private recentSlots: SlotLivenessEntry[] = []
  private recentBlocks: RecentResolvedBlock[] = []
  private lastPersistedAt = 0
  private persisting = false

  feed(chunk: Buffer | string): void {
    const text = this.partial + chunk.toString()
    const lines = text.split(/\r?\n/)
    const tail = lines.pop() ?? ''
    this.partial =
      tail.length > MAX_PARTIAL_CHARS ? tail.slice(-MAX_PARTIAL_CHARS) : tail
    for (const raw of lines) {
      if (raw.trim().length > 0) {
        this.parseLine(raw.replace(ANSI_RE, ''))
      }
    }
  }

  private pushSlotLiveness(slot: number, proposed: boolean): void {
    const existing = this.recentSlots.find((s) => s.slot === slot)
    if (existing) {
      if (proposed && !existing.proposed) {
        existing.proposed = true
        if (this.missedSlots > 0) this.missedSlots--
      }
      return
    }
    if (!proposed) this.missedSlots++
    this.recentSlots.push({ slot, proposed })
    if (this.recentSlots.length > MAX_RECENT_SLOTS) {
      this.recentSlots.shift()
    }
  }

  private parseLine(line: string): void {
    if (line.includes('Slot start')) {
      this.slotsObserved++
      return
    }

    if (line.includes('Slot end')) {
      const slotM = /\bslot=(\d+)/.exec(line)
      const headM = /\bhead=[0-9a-f]+:(\d+)/i.exec(line)
      if (slotM && headM) {
        const slot = Number(slotM[1])
        const headSlot = Number(headM[1])
        if (
          Number.isSafeInteger(slot) &&
          Number.isSafeInteger(headSlot) &&
          slot > 0 &&
          headSlot > 0 &&
          slot - headSlot <= 32
        ) {
          this.pushSlotLiveness(slot, headSlot >= slot)
        }
      }
      return
    }

    if (!line.includes('Block resolved')) return

    const slotM = /\bslot:\s*(\d+)/.exec(line)
    if (!slotM) return
    const slot = Number(slotM[1])
    if (!Number.isSafeInteger(slot) || slot <= 0) return

    this.blocksVerified++
    this.pushSlotLiveness(slot, true)

    const proposerM = /\bproposer_index:\s*(\d+)/.exec(line)
    const blockNumM = /\bblock_number:\s*(\d+)/.exec(line)
    const attM = /\battestations_len:\s*(\d+)/.exec(line)
    const blobsM = /\bblob_kzg_commitments_len:\s*(\d+)/.exec(line)
    const syncM = /\bsync_committee_participants:\s*(\d+)/.exec(line)
    const propSlashM = /\bproposer_slashings_len:\s*(\d+)/.exec(line)
    const attSlashM = /\battester_slashings_len:\s*(\d+)/.exec(line)
    const exitsM = /\bvoluntary_exits_len:\s*(\d+)/.exec(line)
    const graffitiM = /\bgraffiti:\s*([^,)]*)/.exec(line)
    const sigDurM = /\bsigVerifyDur=([0-9a-zA-Z.]+)/.exec(line)
    const stateDurM = /\bstateVerifyDur=([0-9a-zA-Z.]+)/.exec(line)

    const attestations = attM ? Number(attM[1]) : 0
    const blobs = blobsM ? Number(blobsM[1]) : 0
    const syncParticipants = syncM ? Number(syncM[1]) : null
    const sigMs = sigDurM ? parseNimbusDurationMs(sigDurM[1]) : null
    const stateMs = stateDurM ? parseNimbusDurationMs(stateDurM[1]) : null

    if (Number.isFinite(attestations))
      this.attestationsProcessed += attestations
    if (Number.isFinite(blobs)) this.blobsVerified += blobs
    if (propSlashM) this.proposerSlashings += Number(propSlashM[1]) || 0
    if (attSlashM) this.attesterSlashings += Number(attSlashM[1]) || 0
    if (exitsM) this.voluntaryExits += Number(exitsM[1]) || 0

    if (syncParticipants !== null && Number.isFinite(syncParticipants)) {
      this.syncCommitteeSum += syncParticipants
      this.syncCommitteeCount++
      this.lastSyncCommittee = syncParticipants
    }

    if (sigMs !== null && Number.isFinite(sigMs) && sigMs >= 0) {
      this.sigVerifySumMs += sigMs
      this.sigVerifyCount++
      this.minSigVerifyMs =
        this.minSigVerifyMs === null
          ? sigMs
          : Math.min(this.minSigVerifyMs, sigMs)
      this.maxSigVerifyMs =
        this.maxSigVerifyMs === null
          ? sigMs
          : Math.max(this.maxSigVerifyMs, sigMs)
    }

    if (stateMs !== null && Number.isFinite(stateMs) && stateMs >= 0) {
      this.stateVerifySumMs += stateMs
      this.stateVerifyCount++
      this.minStateVerifyMs =
        this.minStateVerifyMs === null
          ? stateMs
          : Math.min(this.minStateVerifyMs, stateMs)
      this.maxStateVerifyMs =
        this.maxStateVerifyMs === null
          ? stateMs
          : Math.max(this.maxStateVerifyMs, stateMs)
    }

    const entry: RecentResolvedBlock = {
      slot,
      blockNumber: blockNumM ? Number(blockNumM[1]) : null,
      proposerIndex: proposerM ? Number(proposerM[1]) : null,
      graffiti: decodeGraffiti(graffitiM?.[1] ?? ''),
      blobs: Number.isFinite(blobs) ? blobs : 0,
      attestations: Number.isFinite(attestations) ? attestations : 0,
      syncParticipants,
      sigMs: sigMs !== null ? Math.round(sigMs * 10) / 10 : null,
      stateMs: stateMs !== null ? Math.round(stateMs * 10) / 10 : null,
      time: new Date().toISOString(),
    }

    // Keep newest first, deduplicating by slot.
    const existingIdx = this.recentBlocks.findIndex((b) => b.slot === slot)
    if (existingIdx !== -1) this.recentBlocks.splice(existingIdx, 1)
    this.recentBlocks.unshift(entry)
    if (this.recentBlocks.length > MAX_RECENT_BLOCKS) {
      this.recentBlocks.pop()
    }
  }

  snapshot(): BeaconSessionStats {
    return {
      startedAt: this.startedAt,
      updatedAt: new Date().toISOString(),
      slotsObserved: this.slotsObserved,
      blocksVerified: this.blocksVerified,
      missedSlots: this.missedSlots,
      blobsVerified: this.blobsVerified,
      attestationsProcessed: this.attestationsProcessed,
      proposerSlashings: this.proposerSlashings,
      attesterSlashings: this.attesterSlashings,
      voluntaryExits: this.voluntaryExits,
      syncCommitteeSum: this.syncCommitteeSum,
      syncCommitteeCount: this.syncCommitteeCount,
      lastSyncCommittee: this.lastSyncCommittee,
      sigVerifySumMs: Math.round(this.sigVerifySumMs * 10) / 10,
      sigVerifyCount: this.sigVerifyCount,
      minSigVerifyMs:
        this.minSigVerifyMs !== null
          ? Math.round(this.minSigVerifyMs * 10) / 10
          : null,
      maxSigVerifyMs:
        this.maxSigVerifyMs !== null
          ? Math.round(this.maxSigVerifyMs * 10) / 10
          : null,
      stateVerifySumMs: Math.round(this.stateVerifySumMs * 10) / 10,
      stateVerifyCount: this.stateVerifyCount,
      minStateVerifyMs:
        this.minStateVerifyMs !== null
          ? Math.round(this.minStateVerifyMs * 10) / 10
          : null,
      maxStateVerifyMs:
        this.maxStateVerifyMs !== null
          ? Math.round(this.maxStateVerifyMs * 10) / 10
          : null,
      recentSlots: [...this.recentSlots],
      recentBlocks: [...this.recentBlocks],
    }
  }

  async persist(force = false): Promise<void> {
    if (this.persisting) return
    const now = Date.now()
    if (!force && now - this.lastPersistedAt < 12_000) return
    this.persisting = true
    this.lastPersistedAt = now
    try {
      const tmp = `${SESSION_STATS_PATH}.tmp`
      await writeFile(tmp, JSON.stringify(this.snapshot()), 'utf8')
      await rename(tmp, SESSION_STATS_PATH)
    } catch {
      // Ephemeral stats write is best-effort.
    } finally {
      this.persisting = false
    }
  }
}

export async function readBeaconSessionStats(): Promise<BeaconSessionStats | null> {
  try {
    const raw = await readFile(SESSION_STATS_PATH, 'utf8')
    return JSON.parse(raw) as BeaconSessionStats
  } catch {
    return null
  }
}

export async function beaconApi(
  path: string,
  timeoutMs = 8000,
): Promise<{ data: unknown; version?: string }> {
  const response = await fetch(`http://127.0.0.1:${BEACON_API_PORT}${path}`, {
    signal: AbortSignal.timeout(timeoutMs),
  })
  if (!response.ok) throw new Error(`Beacon API HTTP ${response.status}`)
  const body = (await response.json()) as {
    data?: unknown
    version?: string
  }
  if (body.data === undefined) throw new Error('Invalid beacon response')
  return { data: body.data, version: body.version }
}

/**
 * Convert an ISO 3166-1 alpha-2 country code (e.g. `US`, `DE`) into its
 * Unicode flag emoji (`🇺🇸`, `🇩🇪`).
 */
export function countryCodeToFlag(code: string | null | undefined): string {
  if (!code || !/^[A-Za-z]{2}$/.test(code)) return '🌐'
  const upper = code.toUpperCase()
  return String.fromCodePoint(
    0x1f1e6 + upper.charCodeAt(0) - 65,
    0x1f1e6 + upper.charCodeAt(1) - 65,
  )
}

export type ParsedConsensusClient = {
  family: string
  version: string
  osArch: string
}

const KNOWN_CONSENSUS_CLIENTS: Array<[RegExp, string]> = [
  [/lighthouse/i, 'Lighthouse'],
  [/prysm/i, 'Prysm'],
  [/teku/i, 'Teku'],
  [/nimbus/i, 'Nimbus'],
  [/lodestar|js-libp2p/i, 'Lodestar'],
  [/grandine/i, 'Grandine'],
  [/caplin|erigon/i, 'Caplin'],
  [/rust-libp2p/i, 'rust-libp2p'],
]

function normalizeOsArch(raw: string): string {
  const s = raw.trim()
  if (!s) return '—'
  if (/x86_64.*linux|linux.*(?:x86_64|amd64|x64)/i.test(s)) return 'linux/amd64'
  if (/aarch64.*linux|linux.*(?:aarch64|arm64)/i.test(s)) return 'linux/arm64'
  if (/darwin.*(?:arm64|aarch64)|(?:arm64|aarch64).*darwin/i.test(s))
    return 'macos/arm64'
  if (/darwin.*(?:x86_64|amd64)|(?:x86_64|amd64).*darwin/i.test(s))
    return 'macos/amd64'
  if (/windows.*(?:x86_64|amd64|x64)|(?:x86_64|amd64|x64).*windows/i.test(s))
    return 'win/amd64'
  return s.length > 16 ? `${s.slice(0, 15)}…` : s
}

/**
 * Parse a libp2p consensus agent string such as:
 * - `Lighthouse/v8.3.3-57c2abc/x86_64-linux`
 * - `Prysm/v6.1.0/a1b2c3`
 * - `teku/teku/v25.10.0/linux-x86_64/corretto-java-21`
 * - `nimbus`
 */
export function parseConsensusClient(agent: unknown): ParsedConsensusClient {
  if (typeof agent !== 'string' || !agent.trim()) {
    return { family: 'Unknown', version: '—', osArch: '—' }
  }
  const parts = agent
    .trim()
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean)
  if (parts.length === 0) {
    return { family: 'Unknown', version: '—', osArch: '—' }
  }

  const full = agent.trim()
  const matched = KNOWN_CONSENSUS_CLIENTS.find(([re]) => re.test(full))
  const family = matched ? matched[1] : parts[0].slice(0, 14)

  const verToken = parts.slice(1).find((p) => /^v?\d+\.\d+/.test(p))
  let version = '—'
  if (verToken) {
    const clean = /^v?(\d+\.\d+(?:\.\d+)?)/.exec(verToken)
    version = clean ? `v${clean[1]}` : verToken.slice(0, 12)
  }

  const osToken = parts
    .slice(1)
    .find((p) =>
      /(?:linux|darwin|macos|windows|freebsd|amd64|x86_64|arm64|aarch64|x64)/i.test(
        p,
      ),
    )
  const osArch = osToken ? normalizeOsArch(osToken) : '—'

  return { family, version, osArch }
}

export type ParsedMultiaddr = {
  ip: string
  port: string
  ipVersion: 'IPv4' | 'IPv6' | null
  transport: 'QUIC' | 'TCP' | 'UDP' | '—'
  display: string
}

/**
 * Parse a libp2p multiaddr such as:
 * - `/ip4/152.236.14.39/tcp/9000/p2p/16Uiu2...`
 * - `/ip4/152.236.14.39/udp/9001/quic-v1/p2p/16Uiu2...`
 * - `/ip6/2a01:4f8::1/tcp/9000/p2p/16Uiu2...`
 */
export function parseMultiaddr(raw: unknown): ParsedMultiaddr {
  if (typeof raw !== 'string' || !raw.trim()) {
    return { ip: '', port: '', ipVersion: null, transport: '—', display: '—' }
  }
  const s = raw.trim()
  const ipMatch = /^\/(ip4|ip6)\/([^/]+)/.exec(s)
  if (!ipMatch) {
    return { ip: '', port: '', ipVersion: null, transport: '—', display: '—' }
  }
  const ipVersion = ipMatch[1] === 'ip6' ? 'IPv6' : 'IPv4'
  const ip = ipMatch[2].replace(/^::ffff:/i, '')
  const portMatch = /\/(tcp|udp)\/(\d+)/.exec(s)
  const port = portMatch ? portMatch[2] : ''
  const transport: ParsedMultiaddr['transport'] =
    /\/quic(?:-v1)?(?:\/|$)/i.test(s)
      ? 'QUIC'
      : portMatch?.[1] === 'tcp'
        ? 'TCP'
        : portMatch?.[1] === 'udp'
          ? 'UDP'
          : '—'
  const display = port
    ? ipVersion === 'IPv6'
      ? `[${ip}]:${port}`
      : `${ip}:${port}`
    : ip
  return { ip, port, ipVersion, transport, display }
}

export type GeoInfo = {
  country: string
  countryCode: string
  city: string
  isp: string
  hosting: boolean
}

function isPublicRoutableIp(ip: string): boolean {
  if (!ip) return false
  if (
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    ip.startsWith('169.254.') ||
    ip.startsWith('fc') ||
    ip.startsWith('fd') ||
    ip.startsWith('fe80:')
  ) {
    return false
  }
  const m172 = /^172\.(\d+)\./.exec(ip)
  if (m172 && Number(m172[1]) >= 16 && Number(m172[1]) <= 31) return false
  return true
}

/**
 * On-demand batch GeoIP lookup via `ip-api.com/batch` (up to 100 IPs per POST).
 * Called only when the user explicitly runs the Connected Peers action, never
 * in background polling. Degrades cleanly if offline or rate-limited.
 */
export async function lookupPeerGeo(
  ips: readonly string[],
  fetchImpl: typeof fetch = fetch,
): Promise<{ results: Map<string, GeoInfo>; available: boolean }> {
  const unique = [...new Set(ips.filter(isPublicRoutableIp))]
  const results = new Map<string, GeoInfo>()
  if (unique.length === 0) return { results, available: true }

  let anySucceeded = false
  for (let i = 0; i < unique.length; i += 100) {
    const batch = unique.slice(i, i + 100)
    try {
      const res = await fetchImpl(
        'http://ip-api.com/batch?fields=status,query,country,countryCode,city,isp,hosting',
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(batch),
          signal: AbortSignal.timeout(6000),
        },
      )
      if (!res.ok) continue
      const payload = (await res.json()) as unknown
      if (!Array.isArray(payload)) continue
      anySucceeded = true
      for (const item of payload) {
        const obj = asObject(item)
        if (!obj || obj.status !== 'success') continue
        const query = typeof obj.query === 'string' ? obj.query : ''
        const countryCode =
          typeof obj.countryCode === 'string' ? obj.countryCode : ''
        const country = typeof obj.country === 'string' ? obj.country : ''
        const city = typeof obj.city === 'string' ? obj.city : ''
        const isp = typeof obj.isp === 'string' ? obj.isp : ''
        const hosting = Boolean(obj.hosting)
        if (query && countryCode) {
          results.set(query, { country, countryCode, city, isp, hosting })
        }
      }
    } catch {
      // Best-effort: fail silently and let caller render peers without geo.
    }
  }
  return { results, available: anySucceeded }
}

/**
 * Render a fixed-width Unicode bar (e.g. `████████░░░░`).
 */
export function renderBar(ratio: number, width = 16): string {
  const clamped = Math.min(1, Math.max(0, ratio))
  const filled = Math.round(clamped * width)
  return '█'.repeat(filled) + '░'.repeat(Math.max(0, width - filled))
}

const SPARK_CHARS = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█']

/**
 * Render an 8-level Unicode sparkline from a series of numbers.
 */
export function renderSparkline(values: readonly number[]): string {
  if (values.length === 0) return '—'
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min
  return values
    .map((v) => {
      if (span <= 0) return SPARK_CHARS[3]
      const idx = Math.min(
        SPARK_CHARS.length - 1,
        Math.max(0, Math.round(((v - min) / span) * (SPARK_CHARS.length - 1))),
      )
      return SPARK_CHARS[idx]
    })
    .join('')
}

export function formatDuration(ms: number): string {
  const sec = Math.max(0, Math.floor(ms / 1000))
  const d = Math.floor(sec / 86_400)
  const h = Math.floor((sec % 86_400) / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  if (d > 0) return `${d}d ${h}h`
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
}

export function formatAgeShort(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  if (s < 60) return `${s}s`
  if (s < 3600) return `${Math.floor(s / 60)}m ${s % 60}s`
  if (s < 86_400) {
    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)
    return `${h}h ${m}m`
  }
  const d = Math.floor(s / 86_400)
  const h = Math.floor((s % 86_400) / 3600)
  return `${d}d ${h}h`
}
