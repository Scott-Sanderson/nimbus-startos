import { LineSplitter, asObject, truncate } from './utils'

const MAX_REASON_CHARS = 200

export type SyncState =
  | 'synced'
  | 'optimistic'
  | 'syncing'
  | 'waiting-execution'
  | 'unknown'

export function consensusSyncState(value: unknown): SyncState {
  const status = asObject(value)
  if (
    !status ||
    typeof status.is_syncing !== 'boolean' ||
    typeof status.is_optimistic !== 'boolean' ||
    typeof status.el_offline !== 'boolean'
  )
    return 'unknown'
  if (status.el_offline) return 'waiting-execution'
  if (status.is_syncing) return 'syncing'
  if (status.is_optimistic) return 'optimistic'
  return 'synced'
}

export function consensusSlotProgress(value: unknown): {
  head: number
  percent: string
  remaining: number
} | null {
  const status = asObject(value)
  if (
    typeof status?.head_slot !== 'string' ||
    typeof status.sync_distance !== 'string' ||
    !/^\d+$/.test(status.head_slot) ||
    !/^\d+$/.test(status.sync_distance)
  )
    return null
  const head = Number(status.head_slot)
  const remaining = Number(status.sync_distance)
  const target = head + remaining
  if (
    !Number.isSafeInteger(head) ||
    !Number.isSafeInteger(remaining) ||
    !Number.isSafeInteger(target) ||
    target <= 0 ||
    remaining <= 0
  )
    return null
  return {
    head,
    percent: Math.min(99.9, (head / target) * 100).toFixed(1),
    remaining,
  }
}

const HEAD_LAG_SLOTS = 2

/**
 * Nimbus reports `is_syncing` whenever a peer's head is a slot ahead of its own, and
 * `is_optimistic` until the execution client has judged the newest block. Both are true
 * for a moment in most slots, so one such reading right after a synced one is held as synced.
 */
export class SyncedHold {
  private lastSynced: number | null = null

  constructor(private readonly holdMs: number) {}

  apply(state: SyncState, status: unknown, now = Date.now()): SyncState {
    if (state === 'synced') {
      this.lastSynced = now
      return state
    }
    const atHead =
      state === 'optimistic' ||
      (state === 'syncing' &&
        (consensusSlotProgress(status)?.remaining ?? Infinity) <=
          HEAD_LAG_SLOTS)
    const age = this.lastSynced === null ? Infinity : now - this.lastSynced
    return atHead && age >= 0 && age <= this.holdMs ? 'synced' : state
  }
}

export function consensusHeadSlot(value: unknown): number | null {
  const status = asObject(value)
  if (typeof status?.head_slot !== 'string' || !/^\d+$/.test(status.head_slot))
    return null
  const head = Number(status.head_slot)
  return Number.isSafeInteger(head) && head > 0 ? head : null
}

export function parseNimbusVersionLabel(value: unknown): string | null {
  const data = asObject(value)
  const raw = typeof data?.version === 'string' ? data.version.trim() : ''
  if (!raw) return null
  // "Nimbus/v1.2.3-0abc0d-stateofus" -> "Nimbus v1.2.3"
  const m = /^Nimbus\/(v[\d.]+)/i.exec(raw)
  return m ? `Nimbus ${m[1]}` : raw.split('-')[0] || null
}

export class SyncEstimate {
  private samples: { time: number; remaining: number }[] = []

  update(remaining: number, now = Date.now()): number | null {
    const previous = this.samples.at(-1)
    const stalled = previous !== undefined && remaining >= previous.remaining
    if (
      previous &&
      (now <= previous.time || remaining > previous.remaining + 1024)
    )
      this.samples = []
    this.samples.push({ time: now, remaining })
    this.samples = this.samples.filter((sample) => now - sample.time <= 600_000)
    const first = this.samples[0]
    const elapsed = (now - first.time) / 1000
    if (stalled || elapsed < 90) return null
    const rate = (first.remaining - remaining) / elapsed
    if (rate <= 0) return null
    const seconds = remaining / rate
    return Number.isFinite(seconds) && seconds < 315_360_000
      ? Math.ceil(seconds)
      : null
  }
}

export type LogSyncSnapshot =
  | { stage: 'pending' }
  | { stage: 'initializing' }
  | { stage: 'calculating' }
  | { stage: 'forward'; eta: string; percent: string; rate: string }
  | { stage: 'backfill-preparing' }
  | { stage: 'backfill'; eta: string; percent: string; rate: string }
  | { stage: 'synced' }

export type ConsensusSlotTelemetry = {
  slot: number | null
  epoch: number | null
  finalizedEpoch: number | null
  updatedAt: number
}

function formatCompactEta(raw: string): string {
  // Nimbus prints ETAs like "18d02h43m"; keep the two leading non-zero units.
  const parts: string[] = []
  for (const [, num, unit] of raw.matchAll(/(\d+)([dhms])/g)) {
    const n = Number(num)
    if (n > 0 || parts.length > 0) parts.push(`${n}${unit}`)
    if (parts.length === 2) break
  }
  if (parts.length) return parts.join(' ')
  return /\d/.test(raw) ? '<1m' : raw
}

function parseProgressDetail(
  text: string,
): { eta: string; percent: string; rate: string } | null {
  const match =
    /^([0-9dhms]+)\s+\((\d+(?:\.\d+)?)%\)\s+(\d+(?:\.\d+)?)slots\/s$/i.exec(
      text.trim(),
    )
  if (!match) return null
  return {
    eta: formatCompactEta(match[1]),
    // Nimbus rounds to two decimals and logs 100.00% with slots still to go.
    percent: Math.min(Number(match[2]), 99.9).toFixed(1),
    rate: Number(match[3]).toFixed(1),
  }
}

export class ConsensusLogTracker {
  private lines = new LineSplitter()
  private latest: LogSyncSnapshot | null = null
  private updatedAt = 0
  private slot: number | null = null
  private epoch: number | null = null
  private finalizedEpoch: number | null = null
  private telemetryUpdatedAt = 0

  feed(chunk: string | Buffer): void {
    for (const line of this.lines.feed(chunk)) this.parseLine(line)
  }

  current(now = Date.now()): LogSyncSnapshot | null {
    if (!this.latest || now - this.updatedAt > 120_000) return null
    return this.latest
  }

  telemetry(now = Date.now()): ConsensusSlotTelemetry | null {
    if (!this.telemetryUpdatedAt || now - this.telemetryUpdatedAt > 120_000)
      return null
    return {
      slot: this.slot,
      epoch: this.epoch,
      finalizedEpoch: this.finalizedEpoch,
      updatedAt: this.telemetryUpdatedAt,
    }
  }

  private parseLine(line: string): void {
    if (!line.includes('Slot start')) return

    const now = Date.now()
    const slotMatch = /\bslot=(\d+)/.exec(line)
    const epochMatch = /\bepoch=(\d+)/.exec(line)
    const finalizedMatch = /\bfinalized=(\d+):/.exec(line)
    if (slotMatch) {
      const n = Number(slotMatch[1])
      if (Number.isSafeInteger(n) && n >= 0) {
        this.slot = n
        this.telemetryUpdatedAt = now
      }
    }
    if (epochMatch) {
      const n = Number(epochMatch[1])
      if (Number.isSafeInteger(n) && n >= 0) {
        this.epoch = n
        this.telemetryUpdatedAt = now
      }
    }
    if (finalizedMatch) {
      const n = Number(finalizedMatch[1])
      if (Number.isSafeInteger(n) && n >= 0) {
        this.finalizedEpoch = n
        this.telemetryUpdatedAt = now
      }
    }

    const syncMatch = /\bsync=(?:"([^"]+)"|(\S+))/.exec(line)
    if (!syncMatch) return
    const raw = (syncMatch[1] ?? syncMatch[2] ?? '').trim()
    if (!raw) return

    const snapshot = this.classify(raw)
    if (snapshot) {
      this.latest = snapshot
      this.updatedAt = now
    }
  }

  private classify(status: string): LogSyncSnapshot | null {
    const lightClient = status.indexOf(' - lc: ')
    const raw = (lightClient < 0 ? status : status.slice(0, lightClient))
      .replace(/ \[opt\]$/, '')
      .trim()
    if (raw === 'synced') return { stage: 'synced' }
    if (raw === 'pending') return { stage: 'pending' }
    if (raw === '[finished]') return null
    if (raw.startsWith('[') || raw.includes('[initializing]'))
      return raw.startsWith('backfill:')
        ? { stage: 'backfill-preparing' }
        : { stage: 'initializing' }
    if (raw.startsWith('backfill:')) {
      const rest = raw.slice('backfill:'.length).trim()
      if (rest === '[finished]') return { stage: 'synced' }
      if (rest.startsWith('[') || rest.includes('calculation pending'))
        return { stage: 'backfill-preparing' }
      const detail = parseProgressDetail(rest)
      return detail && Number(detail.rate) > 0
        ? { stage: 'backfill', ...detail }
        : { stage: 'backfill-preparing' }
    }
    if (raw.includes('calculation pending')) return { stage: 'calculating' }
    const detail = parseProgressDetail(raw)
    if (!detail) return null
    // A rate that rounds to 0.0 slots/s leaves no usable percentage or ETA.
    return Number(detail.rate) > 0
      ? { stage: 'forward', ...detail }
      : { stage: 'calculating' }
  }
}

export function parseNimbusDurationMs(raw: string): number | null {
  let totalMs = 0
  let matched = false
  for (const [, numStr, unit] of raw.matchAll(
    /(\d+(?:\.\d+)?)(ns|us|ms|s|m|h|d)/g,
  )) {
    matched = true
    const n = Number(numStr)
    if (!Number.isFinite(n)) return null
    if (unit === 'd') totalMs += n * 86_400_000
    else if (unit === 'h') totalMs += n * 3_600_000
    else if (unit === 'm') totalMs += n * 60_000
    else if (unit === 's') totalMs += n * 1_000
    else if (unit === 'ms') totalMs += n
    else if (unit === 'us') totalMs += n / 1_000
    else if (unit === 'ns') totalMs += n / 1_000_000
  }
  return matched ? totalMs : null
}

export const CHECKPOINT_STARTED = 'checkpoint-sync: started'
export const CHECKPOINT_READY = 'checkpoint-sync: ready'
export const CHECKPOINT_FAILED = 'checkpoint-sync: failed'
// The storage could not be prepared or written; the checkpoint source is not at fault.
export const CHECKPOINT_STORAGE_FAILED = 'checkpoint-sync: storage failed'

export type CheckpointSyncSnapshot =
  | { stage: 'idle' }
  | { stage: 'running'; downloaded: string | null }
  | {
      stage: 'failed'
      attempts: number
      reason: string | null
      storage: boolean
    }
  | { stage: 'ready' }

export class CheckpointSyncTracker {
  private lines = new LineSplitter()
  private stage: CheckpointSyncSnapshot['stage'] = 'idle'
  private attempts = 0
  private downloaded: string | null = null
  private reason: string | null = null
  private attemptReason: string | null = null
  private storage = false

  feed(chunk: string | Buffer): void {
    for (const line of this.lines.feed(chunk)) this.parseLine(line.trim())
  }

  // A retry that has not received data yet still reports the previous failure.
  current(): CheckpointSyncSnapshot {
    if (this.stage === 'idle' || this.stage === 'ready')
      return { stage: this.stage }
    if (this.stage === 'failed' || (this.attempts > 0 && !this.downloaded))
      return {
        stage: 'failed',
        attempts: this.attempts,
        reason: this.reason,
        storage: this.storage,
      }
    return { stage: 'running', downloaded: this.downloaded }
  }

  // Nimbus leaves its progress line unterminated, so a marker can follow it on one line.
  private parseLine(line: string): void {
    if (line.endsWith(CHECKPOINT_STARTED)) {
      this.stage = 'running'
      this.downloaded = null
      this.attemptReason = null
    } else if (line.endsWith(CHECKPOINT_READY)) {
      this.stage = 'ready'
    } else if (line.endsWith(CHECKPOINT_STORAGE_FAILED)) {
      this.reason = null
      this.storage = true
      this.stage = 'failed'
      this.attempts++
    } else if (line.endsWith(CHECKPOINT_FAILED)) {
      this.reason = this.stage === 'running' ? this.attemptReason : null
      this.storage = false
      this.stage = 'failed'
      this.attempts++
    } else if (this.stage === 'running') {
      const size = /^Downloaded (\d+(?:\.\d+)? ?[KMGT]?i?B)\b/.exec(line)
      if (size) this.downloaded = size[1]
      // The error can share a line with the unterminated progress text.
      const error =
        /(?:^|\s)(?:ERR|FAT) \d{4}-\d\d-\d\d \S+ (.+?)(?=\s{2,}|\s+[A-Za-z_][\w.]*=|$)/.exec(
          line,
        )
      if (error && !this.attemptReason)
        this.attemptReason = truncate(error[1], MAX_REASON_CHARS, '…')
    }
  }
}
