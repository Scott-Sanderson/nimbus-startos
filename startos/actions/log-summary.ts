import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { storeJson } from '../fileModels/store.json'
import { LogIssueCategory, readPersistedLogSummary } from '../logHealth'
import { computeResourceBudget, formatStorageSize } from '../utils'
import { SystemResourceSampler, readThermalSensors } from '../systemMonitor'

function categoryLabel(category: LogIssueCategory): string {
  switch (category) {
    case 'db-disk':
      return i18n('Database / disk errors')
    case 'fatal-oom':
      return i18n('Fatal / out-of-memory errors')
    case 'jwt-auth':
      return i18n('Execution JWT authentication errors')
    case 'engine-api':
      return i18n('Execution engine communication errors')
    case 'clock-drift':
      return i18n('System clock drift warnings')
    case 'high-load':
      return i18n('High server load / slot delays')
    case 'other-error':
      return i18n('Other errors')
  }
}

export const logSummary = sdk.Action.withoutInput(
  'log-summary',
  async () => ({
    name: i18n('System & Log Summary'),
    description: i18n(
      'View a copyable diagnostic summary of temperatures, thermal throttling, system resources, and recent Nimbus log health.',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: i18n('Maintenance'),
    visibility: 'enabled',
  }),
  async () => {
    const sampler = new SystemResourceSampler()
    const [store, thermal, fallbackResources, summary] = await Promise.all([
      storeJson.read().once(),
      readThermalSensors(),
      sampler.sample(),
      readPersistedLogSummary(),
    ])
    // Prefer the host-wide snapshot captured inside the subcontainer when fresh,
    // falling back to local /proc when Nimbus is stopped.
    const summaryAgeMs = summary?.updatedAt
      ? Date.now() - Date.parse(summary.updatedAt)
      : Infinity
    const resources =
      summary?.resources && summaryAgeMs < 10 * 60_000
        ? summary.resources
        : fallbackResources

    const budget = computeResourceBudget()
    const effectivePeers = Math.min(
      store?.consensusPeers ?? budget.defaultPeers,
      budget.maxPeersLimit,
    )

    const lines: string[] = [
      i18n('=== Nimbus Diagnostics ==='),
      `Timestamp: ${new Date().toISOString()}`,
      `Peer ports: ${store?.consensusPort ?? 'unknown'}/${store?.quicPort ?? 'unknown'} | Max peers: ${effectivePeers} | Thermal protection: ${store?.thermalProtection ?? 'auto'}`,
      `Resource budget: container ${formatStorageSize(budget.containerRamBytes)}, ${budget.cpuCount} CPUs, num-threads=${budget.numThreads}, rest-statecache-size=${budget.restStatecacheSize}`,
      '',
      i18n('=== Thermal Sensors ==='),
    ]

    if (thermal.sensors.length === 0) {
      lines.push(i18n('No hardware temperature sensors detected.'))
    } else {
      lines.push(
        `Summary: CPU=${thermal.cpuC !== null ? `${thermal.cpuC.toFixed(1)}°C` : 'n/a'}, NVMe=${thermal.nvmeC !== null ? `${thermal.nvmeC.toFixed(1)}°C` : 'n/a'}, Max=${thermal.maxC !== null ? `${thermal.maxC.toFixed(1)}°C (${thermal.hottestLabel})` : 'n/a'}`,
      )
      for (const s of thermal.sensors) {
        lines.push(
          `  - [${s.category}] ${s.chip} / ${s.label}: ${s.tempC.toFixed(1)}°C`,
        )
      }
    }

    if (summary?.throttle) {
      const t = summary.throttle
      lines.push(
        `Active throttle: level ${t.level} (${t.allowedCores}/${t.totalCores} cores: ${t.cpuList}, mode=${t.mode}, critical=${t.critical})`,
      )
    }

    lines.push('', i18n('=== System Resources ==='))
    lines.push(
      `Load average (1m / 5m): ${resources.load1m.toFixed(2)} / ${resources.load5m.toFixed(2)} (${resources.cpuCount} logical CPUs)`,
    )
    if (resources.memTotalBytes && resources.memAvailableBytes !== null) {
      const usedPct = resources.memUsedPct?.toFixed(1) ?? '?'
      const rss = resources.nimbusRssBytes
        ? `, Nimbus RSS ${formatStorageSize(resources.nimbusRssBytes)}`
        : ''
      lines.push(
        `Memory: ${usedPct}% used (${formatStorageSize(resources.memAvailableBytes)} available of ${formatStorageSize(resources.memTotalBytes)}${rss})`,
      )
    }
    if (resources.cpuPsi || resources.memPsi || resources.ioPsi) {
      const psiParts: string[] = []
      if (resources.cpuPsi)
        psiParts.push(`CPU some60=${resources.cpuPsi.someAvg60.toFixed(1)}%`)
      if (resources.memPsi)
        psiParts.push(
          `RAM some60=${resources.memPsi.someAvg60.toFixed(1)}%/full60=${resources.memPsi.fullAvg60.toFixed(1)}%`,
        )
      if (resources.ioPsi)
        psiParts.push(
          `IO some60=${resources.ioPsi.someAvg60.toFixed(1)}%/full60=${resources.ioPsi.fullAvg60.toFixed(1)}%`,
        )
      lines.push(`Linux PSI pressure: ${psiParts.join(' | ')}`)
    }

    lines.push('', i18n('=== Log Health ==='))
    if (!summary) {
      lines.push(
        i18n(
          'No log telemetry has been recorded yet. Start Nimbus and try again.',
        ),
      )
    } else {
      const statusText =
        summary.status === 'clean'
          ? i18n('Clean — no issues detected')
          : summary.status === 'warning'
            ? i18n('Warning — recurring issues detected')
            : i18n('Failure — actionable issue detected')

      lines.push(
        i18n('Status: ${status}', { status: statusText }),
        i18n('Session started: ${time}', { time: summary.startedAt }),
        i18n('Last updated: ${time}', { time: summary.updatedAt }),
        i18n(
          'Lines scanned: ${scanned} (benign noise ignored: ${ignored}, minor warnings 15m: ${warnings})',
          {
            scanned: summary.linesScanned.toLocaleString('en-US'),
            ignored: summary.benignIgnored.toLocaleString('en-US'),
            warnings: String(summary.minorWarnings15m ?? 0),
          },
        ),
        '',
        i18n('Category breakdown (last ${minutes}m / session total):', {
          minutes: String(summary.windowMinutes),
        }),
      )

      for (const [key, stats] of Object.entries(summary.categories) as [
        LogIssueCategory,
        { recent: number; total: number; lastSeen: string | null },
      ][]) {
        const seen = stats.lastSeen
          ? i18n(' (last seen ${time})', { time: stats.lastSeen })
          : ''
        lines.push(
          `  - ${categoryLabel(key)}: ${stats.recent} / ${stats.total}${seen}`,
        )
      }

      if (summary.recentLines.length > 0) {
        lines.push('', i18n('Recent notable log lines:'))
        for (const entry of summary.recentLines) {
          lines.push(`  [${entry.time}] [${entry.category}] ${entry.line}`)
        }
      } else {
        lines.push('', i18n('No notable errors or warnings recorded this run.'))
      }
    }

    return {
      version: '1',
      title: i18n('System & Log Summary'),
      message: i18n(
        'Copy or download this summary when troubleshooting or monitoring server health.',
      ),
      result: {
        type: 'multiline',
        value: lines.join('\n'),
        copyable: true,
        qr: false,
        masked: false,
        filename: 'nimbus-diagnostics.txt',
      },
    }
  },
)
