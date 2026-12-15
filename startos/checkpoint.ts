import type { healthFns } from '@start9labs/start-sdk'
import { i18n } from './i18n'
import { LineSplitter, NIMBUS_DATA_DIR, NIMBUS_DB_DIR, truncate } from './utils'

const STARTED = 'checkpoint-sync: started'
const READY = 'checkpoint-sync: ready'
const DOWNLOAD_FAILED = 'checkpoint-sync: failed'
const STORAGE_FAILED = 'checkpoint-sync: storage failed'
const MAX_REASON_CHARS = 200

type Failure = { attempts: number } & (
  | { kind: 'storage' }
  | { kind: 'download'; reason: string | null }
)

type State =
  | { stage: 'idle' }
  | {
      stage: 'running'
      previousFailure: Failure | null
      downloaded: string | null
      reason: string | null
    }
  | { stage: 'failed'; failure: Failure }
  | { stage: 'ready' }

export class CheckpointSync {
  private readonly lines = new LineSplitter()
  private readonly host: string
  private state: State = { stage: 'idle' }

  constructor(
    private readonly settings: {
      checkpointUrl: string
      trustedBlockRoot: string
    },
  ) {
    this.host = URL.canParse(settings.checkpointUrl)
      ? new URL(settings.checkpointUrl).host
      : ''
  }

  command(nimbusBinary: string): [string, ...string[]] {
    const { checkpointUrl, trustedBlockRoot } = this.settings
    return [
      'sh',
      '-ec',
      [
        'db=$1; staging=$2; shift 2',
        `mark() { printf '\\n%s\\n' "$1"; }`,
        // Retries against a public endpoint must be at least a minute apart.
        'fail() { mark "$1"; sleep 60; exit 1; }',
        `rm -rf -- "$staging" || fail '${STORAGE_FAILED}'`,
        `if [ -d "$db" ] || [ "$#" -eq 0 ]; then mark '${READY}'; exit 0; fi`,
        `trap 'rm -rf -- "$staging"' EXIT`,
        `mkdir -m 700 -- "$staging" || fail '${STORAGE_FAILED}'`,
        `mark '${STARTED}'`,
        // Progress, errors and markers must arrive in the same stream.
        'if "$@" --data-dir="$staging" 2>&1; then',
        // A checkpoint database becomes live only after trustedNodeSync succeeds.
        `  mv -T -- "$staging/db" "$db" || fail '${STORAGE_FAILED}'`,
        `  mark '${READY}'; exit 0`,
        'fi',
        `fail '${DOWNLOAD_FAILED}'`,
      ].join('\n'),
      'checkpoint-sync',
      NIMBUS_DB_DIR,
      `${NIMBUS_DATA_DIR}/.checkpoint-sync`,
      ...(checkpointUrl
        ? [
            nimbusBinary,
            'trustedNodeSync',
            '--network=mainnet',
            '--non-interactive',
            `--trusted-node-url=${checkpointUrl}`,
            '--backfill=false',
            ...(trustedBlockRoot
              ? [`--trusted-block-root=${trustedBlockRoot}`]
              : []),
          ]
        : []),
    ]
  }

  feed(chunk: string | Buffer): void {
    for (const line of this.lines.feed(chunk)) this.parseLine(line.trim())
  }

  // Null once bootstrap is finished or the database needs no checkpoint.
  health(): healthFns.HealthCheckResult | null {
    const state = this.state
    switch (state.stage) {
      case 'ready':
        return null
      case 'idle':
        return { result: 'starting', message: null }
      case 'failed':
        return this.failureHealth(state.failure)
      case 'running':
        // A retry without downloaded data still reports the previous failure.
        if (!state.downloaded && state.previousFailure)
          return this.failureHealth(state.previousFailure)
        return {
          result: 'starting',
          message: state.downloaded
            ? i18n(
                'Checkpoint sync: initializing the database from ${host} (${size} downloaded)',
                { host: this.host, size: state.downloaded },
              )
            : i18n('Checkpoint sync: connecting to ${host}', {
                host: this.host,
              }),
        }
    }
  }

  private failureHealth(failure: Failure): healthFns.HealthCheckResult {
    const attempt = String(failure.attempts)
    if (failure.kind === 'storage')
      return {
        result: 'failure',
        message: i18n(
          'Checkpoint sync could not write to the blockchain storage (attempt ${attempt}). Check that the volume is writable and has free space; retrying.',
          { attempt },
        ),
      }
    const host = this.host
    const reason = failure.reason
    const message = reason
      ? i18n(
          'Checkpoint sync from ${host} failed (attempt ${attempt}): ${reason}.',
          { host, attempt, reason },
        )
      : i18n('Checkpoint sync from ${host} failed (attempt ${attempt}).', {
          host,
          attempt,
        })
    // Nimbus reports a refused TLS handshake as a failed download.
    const cause = reason?.startsWith('Unable to download')
      ? ` ${i18n('The endpoint may be down, or may now require TLS 1.3, which Nimbus does not support yet.')}`
      : ''
    const advice = this.settings.trustedBlockRoot
      ? i18n(
          'Retrying; if this continues, choose a custom beacon API in Settings that can verify the trusted block root.',
        )
      : i18n(
          'Retrying; if this continues, choose another checkpoint source in Settings.',
        )
    return { result: 'failure', message: `${message}${cause} ${advice}` }
  }

  private parseLine(line: string): void {
    const state = this.state
    const previousFailure =
      state.stage === 'failed'
        ? state.failure
        : state.stage === 'running'
          ? state.previousFailure
          : null
    switch (line) {
      case STARTED:
        this.state = {
          stage: 'running',
          previousFailure,
          downloaded: null,
          reason: null,
        }
        return
      case READY:
        this.state = { stage: 'ready' }
        return
      case STORAGE_FAILED:
      case DOWNLOAD_FAILED: {
        const attempts = (previousFailure?.attempts ?? 0) + 1
        this.state = {
          stage: 'failed',
          failure:
            line === STORAGE_FAILED
              ? { kind: 'storage', attempts }
              : {
                  kind: 'download',
                  attempts,
                  reason: state.stage === 'running' ? state.reason : null,
                },
        }
        return
      }
    }
    if (state.stage !== 'running') return
    const size = /^Downloaded (\d+(?:\.\d+)? ?[KMGT]?i?B)\b/.exec(line)
    if (size) state.downloaded = size[1]
    // Errors can share Nimbus's unterminated progress line.
    const error =
      /(?:^|\s)(?:ERR|FAT) \d{4}-\d\d-\d\d \S+ (.+?)(?=\s{2,}|\s+[A-Za-z_][\w.]*=|$)/.exec(
        line,
      )
    if (error && !state.reason)
      state.reason = truncate(error[1], MAX_REASON_CHARS, '…')
  }
}
