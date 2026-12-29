import { readFile, rename, writeFile } from 'node:fs/promises'
import { logMessage, truncate } from './utils'
import { parseNimbusDurationMs } from './sync'

const SESSION_STATS_PATH = '/tmp/nimbus-session-stats.json'

const MAX_RECENT_SLOTS = 32
const MAX_RECENT_BLOCKS = 16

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
  /** Counts commitments even when the blobs never arrive. */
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

// The proposer chooses the graffiti, which can imitate other fields. The match runs to the last
// `proposer_slashings_len`, the real one.
const LOGGED_GRAFFITI_RE = /\bgraffiti:\s*(.*)(?=, proposer_slashings_len:)/

// Nimbus logs graffiti as printable ASCII, or as 0x hex of all 32 bytes; the Beacon API always
// returns the hex form. Shorter text that looks like hex is the graffiti itself, not an encoding.
export function decodeGraffiti(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  if (!trimmed) return ''
  let text = trimmed
  if (/^0x[0-9a-f]{64}$/i.test(trimmed)) {
    const bytes = Buffer.from(trimmed.slice(2), 'hex')
    let end = bytes.length
    while (end > 0 && bytes[end - 1] === 0) end--
    text = bytes.subarray(0, end).toString('utf8')
  }
  const cleaned = text
    .replace(/[\p{C}\p{Zl}\p{Zp}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!cleaned) return ''
  return truncate(cleaned, 36, '…')
}

export class BeaconSessionStatsTracker {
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

  feedLine(line: string): void {
    const message = logMessage(line)
    if (message.includes('Slot start')) {
      this.slotsObserved++
      return
    }

    if (message.includes('Slot end')) {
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

    if (!message.includes('Block resolved')) return

    const graffiti = LOGGED_GRAFFITI_RE.exec(line)?.[1] ?? ''
    const fields = line.replace(LOGGED_GRAFFITI_RE, '')
    const slotM = /\bslot:\s*(\d+)/.exec(fields)
    if (!slotM) return
    const slot = Number(slotM[1])
    if (!Number.isSafeInteger(slot) || slot <= 0) return

    this.blocksVerified++
    this.pushSlotLiveness(slot, true)

    const proposerM = /\bproposer_index:\s*(\d+)/.exec(fields)
    const blockNumM = /\bblock_number:\s*(\d+)/.exec(fields)
    const attM = /\battestations_len:\s*(\d+)/.exec(fields)
    const blobsM = /\bblob_kzg_commitments_len:\s*(\d+)/.exec(fields)
    const syncM = /\bsync_committee_participants:\s*(\d+)/.exec(fields)
    const propSlashM = /\bproposer_slashings_len:\s*(\d+)/.exec(fields)
    const attSlashM = /\battester_slashings_len:\s*(\d+)/.exec(fields)
    const exitsM = /\bvoluntary_exits_len:\s*(\d+)/.exec(fields)
    const sigDurM = /\bsigVerifyDur=([0-9a-zA-Z.]+)/.exec(fields)
    const stateDurM = /\bstateVerifyDur=([0-9a-zA-Z.]+)/.exec(fields)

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
      // The log escapes quotes and backslashes.
      graffiti: decodeGraffiti(graffiti.replace(/\\(["\\])/g, '$1')),
      blobs: Number.isFinite(blobs) ? blobs : 0,
      attestations: Number.isFinite(attestations) ? attestations : 0,
      syncParticipants,
      sigMs: sigMs !== null ? Math.round(sigMs * 10) / 10 : null,
      stateMs: stateMs !== null ? Math.round(stateMs * 10) / 10 : null,
      time: new Date().toISOString(),
    }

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

export type ParsedConsensusClient = {
  family: string | null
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
  return truncate(s, 16, '…')
}

// Agents look like `Lighthouse/v8.3.3-57c2abc/x86_64-linux` or `teku/teku/v25.10.0/linux-x86_64/corretto-java-21`.
export function parseConsensusClient(agent: unknown): ParsedConsensusClient {
  if (typeof agent !== 'string') {
    return { family: null, version: '—', osArch: '—' }
  }
  const full = agent.replace(/[\p{C}\p{Zl}\p{Zp}]/gu, ' ').trim()
  if (!full) {
    return { family: null, version: '—', osArch: '—' }
  }
  const parts = full
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean)
  if (parts.length === 0) {
    return { family: null, version: '—', osArch: '—' }
  }

  const matched = KNOWN_CONSENSUS_CLIENTS.find(([re]) => re.test(full))
  const family = matched ? matched[1] : truncate(parts[0], 14)

  const verToken = parts.slice(1).find((p) => /^v?\d+\.\d+/.test(p))
  let version = '—'
  if (verToken) {
    const clean = /^v?(\d+\.\d+(?:\.\d+)?)/.exec(verToken)
    version = clean ? `v${clean[1]}` : truncate(verToken, 12)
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

export function renderBar(ratio: number, width = 16): string {
  const clamped = Math.min(1, Math.max(0, ratio))
  const filled = Math.round(clamped * width)
  return '█'.repeat(filled) + '░'.repeat(Math.max(0, width - filled))
}

const SPARK_CHARS = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█']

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
