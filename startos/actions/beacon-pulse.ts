import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { asObject, consensusHeadSlot, parseNimbusVersionLabel } from '../sync'
import {
  beaconApi,
  decodeGraffiti,
  formatDuration,
  readBeaconSessionStats,
  renderBar,
  renderSparkline,
} from '../explorer'

function pad(text: string, width: number): string {
  return text.length >= width
    ? text.slice(0, width)
    : text + ' '.repeat(width - text.length)
}

function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s
}

export const beaconPulse = sdk.Action.withoutInput(
  'beacon-pulse',
  async () => ({
    name: i18n('Beacon Pulse'),
    description: i18n(
      'Inspect live Ethereum Beacon Chain finality, epoch liveness, sync committee participation, PeerDAS blobs, validator graffiti wall, slashing radar, and your node’s BLS verification scorecard — 100% directly from your own node.',
    ),
    warning: null,
    allowedStatuses: 'only-running',
    group: i18n('Explorer'),
    visibility: 'enabled',
  }),
  async () => {
    let syncingRes: { data: unknown; version?: string }
    let finalityRes: { data: unknown } | null = null
    let genesisRes: { data: unknown } | null = null
    let headBlockRes: { data: unknown; version?: string } | null = null
    let versionRes: { data: unknown } | null = null
    let identityRes: { data: unknown } | null = null
    let exitsPoolRes: { data: unknown } | null = null
    let slashingsPoolRes: { data: unknown } | null = null

    try {
      ;[
        syncingRes,
        finalityRes,
        genesisRes,
        headBlockRes,
        versionRes,
        identityRes,
        exitsPoolRes,
        slashingsPoolRes,
      ] = await Promise.all([
        beaconApi('/eth/v1/node/syncing'),
        beaconApi('/eth/v1/beacon/states/head/finality_checkpoints').catch(
          () => null,
        ),
        beaconApi('/eth/v1/beacon/genesis').catch(() => null),
        beaconApi('/eth/v1/beacon/blinded_blocks/head').catch(() => null),
        beaconApi('/eth/v1/node/version').catch(() => null),
        beaconApi('/eth/v1/node/identity').catch(() => null),
        beaconApi('/eth/v1/beacon/pool/voluntary_exits').catch(() => null),
        beaconApi('/eth/v1/beacon/pool/proposer_slashings').catch(() => null),
      ])
    } catch {
      return {
        version: '1',
        title: i18n('Beacon Pulse'),
        message: i18n(
          'Consensus API is not ready yet. Wait for Nimbus to start and try again.',
        ),
        result: null,
      }
    }

    const session = await readBeaconSessionStats()
    const syncObj = asObject(syncingRes.data)
    const headSlot = consensusHeadSlot(syncObj)
    if (headSlot === null) {
      return {
        version: '1',
        title: i18n('Beacon Pulse'),
        message: i18n(
          'Nimbus does not have a synced beacon head slot yet. Wait for initial sync to make progress and try again.',
        ),
        result: null,
      }
    }

    const isSyncing = Boolean(syncObj?.is_syncing)
    const isOptimistic = Boolean(syncObj?.is_optimistic)
    const epoch = Math.floor(headSlot / 32)
    const slotInEpoch = (headSlot % 32) + 1

    const finalityData = asObject(finalityRes?.data)
    const justifiedEpoch = Number(
      asObject(finalityData?.current_justified)?.epoch ?? NaN,
    )
    const finalizedEpoch = Number(
      asObject(finalityData?.finalized)?.epoch ?? NaN,
    )
    const hasJustified = Number.isSafeInteger(justifiedEpoch)
    const hasFinalized = Number.isSafeInteger(finalizedEpoch)
    const finLag = hasFinalized ? Math.max(0, epoch - finalizedEpoch) : null

    const genesisObj = asObject(genesisRes?.data)
    const genesisTime = Number(genesisObj?.genesis_time ?? NaN)
    const beaconDay =
      Number.isFinite(genesisTime) && genesisTime > 0
        ? Math.floor((Date.now() / 1000 - genesisTime) / 86_400) + 1
        : null

    const forkName = headBlockRes?.version
      ? capitalize(headBlockRes.version)
      : null
    const headMsg = asObject(asObject(headBlockRes?.data)?.message)
    const headBody = asObject(headMsg?.body)
    const depositCountRaw = asObject(headBody?.eth1_data)?.deposit_count
    const depositCount =
      typeof depositCountRaw === 'string' && /^\d+$/.test(depositCountRaw)
        ? Number(depositCountRaw)
        : null
    const headGraffiti = decodeGraffiti(headBody?.graffiti)
    const headBlobs = Array.isArray(headBody?.blob_kzg_commitments)
      ? headBody.blob_kzg_commitments.length
      : null

    const identityObj = asObject(identityRes?.data)
    const idMeta = asObject(identityObj?.metadata)
    const custodyGroups =
      typeof idMeta?.custody_group_count === 'string'
        ? idMeta.custody_group_count
        : null
    const peerId =
      typeof identityObj?.peer_id === 'string' ? identityObj.peer_id : null
    const versionLabel = parseNimbusVersionLabel(versionRes?.data)

    const md: string[] = []
    if (isSyncing) {
      md.push(
        `⏳ _${i18n('Nimbus is currently syncing — showing live stats at your current beacon head.')}_`,
        '',
      )
    } else if (isOptimistic) {
      md.push(
        `⏳ _${i18n('Consensus is at chain head; waiting for Nethermind to finish execution sync.')}_`,
        '',
      )
    }

    // 1. Beacon Chain Heartbeat & Finality
    const finalityBadge =
      finLag === null
        ? '—'
        : finLag <= 3
          ? i18n('✅ Finalizing normally (${epochs} epochs behind head)', {
              epochs: String(finLag),
            })
          : i18n('⚠️ Finality lagging (${epochs} epochs behind head)', {
              epochs: String(finLag),
            })

    const headerBits: string[] = [
      `**${i18n('Slot')}**: #${headSlot.toLocaleString('en-US')}`,
      `**${i18n('Epoch')}**: ${epoch.toLocaleString('en-US')}`,
    ]
    if (forkName) headerBits.push(`**${i18n('Fork')}**: ${forkName}`)
    if (beaconDay !== null)
      headerBits.push(
        `**${i18n('Beacon Chain Day')}**: ${beaconDay.toLocaleString('en-US')}`,
      )

    const checkpointBits: string[] = []
    if (hasJustified)
      checkpointBits.push(
        `**${i18n('Justified')}**: ${justifiedEpoch.toLocaleString('en-US')}`,
      )
    if (hasFinalized)
      checkpointBits.push(
        `**${i18n('Finalized')}**: ${finalizedEpoch.toLocaleString('en-US')}`,
      )
    if (depositCount !== null)
      checkpointBits.push(
        `**${i18n('Total Deposits')}**: ${depositCount.toLocaleString('en-US')}`,
      )

    md.push(
      `### ⛓️ ${i18n('Beacon Chain Heartbeat & Finality')}`,
      `- ${headerBits.join(' • ')}`,
      `- **${i18n('Epoch Progress')}**: \`${renderBar(slotInEpoch / 32, 16)}\` ${slotInEpoch}/32`,
      ...(checkpointBits.length > 0 ? [`- ${checkpointBits.join(' • ')}`] : []),
      `- ${finalityBadge}`,
    )

    // 2. Epoch Liveness & Sync Committee Participation
    const recentSlots = session?.recentSlots ?? []
    const lastSync = session?.lastSyncCommittee ?? null
    const avgSync =
      session && session.syncCommitteeCount > 0
        ? session.syncCommitteeSum / session.syncCommitteeCount
        : null

    if (recentSlots.length > 0 || lastSync !== null) {
      md.push('', `### 💓 ${i18n('Epoch Liveness & Sync Committee')}`)
      if (recentSlots.length > 0) {
        const strip = recentSlots.map((s) => (s.proposed ? '█' : '░')).join('')
        const proposedCount = recentSlots.filter((s) => s.proposed).length
        const livenessPct = Math.round(
          (proposedCount / recentSlots.length) * 100,
        )
        md.push(
          `- **${i18n('Recent Slots (${count})', { count: String(recentSlots.length) })}**: \`${strip}\` **${livenessPct}%** (${proposedCount}/${recentSlots.length} ${i18n('proposed')})`,
        )
      }
      if (lastSync !== null) {
        const latestPct = ((lastSync / 512) * 100).toFixed(1)
        const avgStr =
          avgSync !== null
            ? ` • ${i18n('session avg')} **${((avgSync / 512) * 100).toFixed(1)}%** (${Math.round(avgSync)}/512)`
            : ''
        md.push(
          `- **${i18n('Sync Committee')}**: **${lastSync}/512** (${latestPct}%)${avgStr}`,
        )
      }
    }

    // 3. Blobs & PeerDAS Custody
    const recentBlocks = session?.recentBlocks ?? []
    const blobSeries = [...recentBlocks].reverse().map((b) => b.blobs)
    const blobBits: string[] = []
    if (headBlobs !== null) {
      blobBits.push(
        `**${i18n('Latest Block')}**: ${headBlobs} ${i18n('blobs')}`,
      )
    }
    if (session && session.blocksVerified > 0) {
      blobBits.push(
        `**${i18n('Session Total')}**: ${session.blobsVerified.toLocaleString('en-US')} ${i18n('blobs verified')}`,
      )
    }
    if (custodyGroups) {
      blobBits.push(
        `**${i18n('PeerDAS Custody')}**: ${custodyGroups} ${i18n('groups')}`,
      )
    }
    if (blobBits.length > 0 || blobSeries.length >= 2) {
      md.push('', `### 🫧 ${i18n('Blobs & PeerDAS Custody')}`)
      if (blobBits.length > 0) md.push(`- ${blobBits.join(' • ')}`)
      if (blobSeries.length >= 2) {
        const minB = Math.min(...blobSeries)
        const maxB = Math.max(...blobSeries)
        md.push(
          '```',
          `Blobs (${blobSeries.length} slots): ${renderSparkline(blobSeries)}  (${minB} – ${maxB} blobs/block)`,
          '```',
        )
      }
    }

    // 4. Validator Graffiti Wall
    const graffitiEntries: string[] = []
    const seenGraffiti = new Set<string>()
    for (const b of recentBlocks) {
      if (b.graffiti && !seenGraffiti.has(b.graffiti)) {
        seenGraffiti.add(b.graffiti)
        graffitiEntries.push(`\`${b.graffiti}\``)
        if (graffitiEntries.length >= 8) break
      }
    }
    if (graffitiEntries.length === 0 && headGraffiti) {
      graffitiEntries.push(`\`${headGraffiti}\``)
    }
    if (graffitiEntries.length > 0) {
      md.push(
        '',
        `### 🎨 ${i18n('Validator Graffiti Wall')}`,
        graffitiEntries.join(' • '),
      )
    }

    // 5. Validator & Slashing Radar
    const poolExits = Array.isArray(exitsPoolRes?.data)
      ? exitsPoolRes.data.length
      : 0
    const poolSlashings = Array.isArray(slashingsPoolRes?.data)
      ? slashingsPoolRes.data.length
      : 0
    const sessionSlashings =
      (session?.proposerSlashings ?? 0) + (session?.attesterSlashings ?? 0)
    const sessionExits = session?.voluntaryExits ?? 0
    md.push(
      '',
      `### 🚨 ${i18n('Validator & Slashing Radar')}`,
      `- **${i18n('Slashings')}**: ${sessionSlashings} ${i18n('witnessed this session')} (${poolSlashings} ${i18n('in gossip pool')}) • **${i18n('Voluntary Exits')}**: ${sessionExits} ${i18n('this session')} (${poolExits} ${i18n('in pool')})`,
    )

    // 6. Consensus Verification Scorecard
    if (session) {
      const uptimeMs = Math.max(0, Date.now() - Date.parse(session.startedAt))
      const sigAvg =
        session.sigVerifyCount > 0
          ? (session.sigVerifySumMs / session.sigVerifyCount).toFixed(1)
          : null
      const stateAvg =
        session.stateVerifyCount > 0
          ? (session.stateVerifySumMs / session.stateVerifyCount).toFixed(1)
          : null

      md.push(
        '',
        `### 🏆 ${i18n('Your Node’s Consensus Scorecard')}`,
        `- **${i18n('Uptime')}**: ${formatDuration(uptimeMs)} • **${i18n('Slots Observed')}**: ${session.slotsObserved.toLocaleString('en-US')} • **${i18n('Blocks Verified')}**: ${session.blocksVerified.toLocaleString('en-US')} • **${i18n('Missed Slots')}**: ${session.missedSlots.toLocaleString('en-US')}`,
        `- **${i18n('Attestations Processed')}**: ${session.attestationsProcessed.toLocaleString('en-US')} • **${i18n('Blobs Verified')}**: ${session.blobsVerified.toLocaleString('en-US')}`,
      )

      const speedBits: string[] = []
      if (sigAvg !== null) {
        const fast =
          session.minSigVerifyMs !== null
            ? ` (fastest ${session.minSigVerifyMs} ms)`
            : ''
        speedBits.push(`BLS sig avg ${sigAvg} ms${fast}`)
      }
      if (stateAvg !== null) {
        const fast =
          session.minStateVerifyMs !== null
            ? ` (fastest ${session.minStateVerifyMs} ms)`
            : ''
        speedBits.push(`state verify avg ${stateAvg} ms${fast}`)
      }
      if (speedBits.length > 0) {
        md.push(
          `- **${i18n('Cryptographic Speed')}**: ${speedBits.join(' • ')}`,
        )
      }
    }

    // Recent Slots & Graffiti Table
    const members: Array<
      | {
          type: 'multiline'
          name: string
          description: string | null
          value: string
          copyable: boolean
          qr: boolean
          masked: boolean
          filename: string | null
        }
      | {
          type: 'single'
          name: string
          description: string | null
          value: string
          copyable: boolean
          qr: boolean
          masked: boolean
          launchable: boolean
        }
    > = []

    if (recentBlocks.length > 0) {
      const tableLines: string[] = [
        `${pad('Slot', 11)} ${pad('Exec Block', 11)} ${pad('Proposer', 10)} ${pad('Blobs', 6)} ${pad('Sync', 8)} ${pad('Sig/State', 14)} Graffiti`,
        '-'.repeat(92),
      ]
      for (const b of recentBlocks) {
        const blkStr = b.blockNumber
          ? b.blockNumber.toLocaleString('en-US')
          : '—'
        const propStr =
          b.proposerIndex !== null
            ? `#${b.proposerIndex.toLocaleString('en-US')}`
            : '—'
        const syncStr =
          b.syncParticipants !== null ? `${b.syncParticipants}/512` : '—'
        const timingStr =
          b.sigMs !== null && b.stateMs !== null
            ? `${Math.round(b.sigMs)}/${Math.round(b.stateMs)} ms`
            : b.sigMs !== null
              ? `${Math.round(b.sigMs)} ms`
              : '—'
        tableLines.push(
          `${pad(b.slot.toLocaleString('en-US'), 11)} ${pad(blkStr, 11)} ${pad(propStr, 10)} ${pad(String(b.blobs), 6)} ${pad(syncStr, 8)} ${pad(timingStr, 14)} ${b.graffiti || '—'}`,
        )
      }
      members.push({
        type: 'multiline',
        name: i18n('Recent Beacon Blocks (${count})', {
          count: String(recentBlocks.length),
        }),
        description: i18n(
          'Slot, execution block, proposer index, L2 blobs, sync committee, BLS/state verification timing, and validator graffiti.',
        ),
        value: tableLines.join('\n'),
        copyable: true,
        qr: false,
        masked: false,
        filename: 'nimbus-pulse.txt',
      })
    }

    const identityParts = [
      versionLabel ?? 'Nimbus',
      forkName ? `Fork: ${forkName}` : null,
      peerId ? `Peer ID: ${peerId}` : null,
    ].filter(Boolean)
    if (identityParts.length > 0) {
      members.push({
        type: 'single',
        name: i18n('Beacon Client Identity'),
        description: null,
        value: identityParts.join(' • '),
        copyable: true,
        qr: false,
        masked: false,
        launchable: false,
      })
    }

    return {
      version: '1',
      title: i18n('Beacon Pulse'),
      message: md.join('\n'),
      result:
        members.length > 0
          ? {
              type: 'group',
              value: members,
            }
          : null,
    }
  },
)
