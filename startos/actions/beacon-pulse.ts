import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { consensusHeadSlot, parseNimbusVersionLabel } from '../sync'
import { asObject, beaconApi, formatDuration, pad } from '../utils'
import {
  decodeGraffiti,
  readBeaconSessionStats,
  renderBar,
  renderSparkline,
} from '../explorer'

function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s
}

export const beaconPulse = sdk.Action.withoutInput(
  'beacon-pulse',
  async () => ({
    name: i18n('Beacon Pulse'),
    description: i18n(
      'Inspect live Ethereum Beacon Chain finality, epoch liveness, sync committee participation, PeerDAS blobs, validator graffiti, slashings and exits, and your node’s verification statistics — read entirely from your own node.',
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
        // Nimbus answers 404 for a blinded block from Gloas on.
        beaconApi('/eth/v2/beacon/blocks/head').catch(() => null),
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
    const headGraffiti = decodeGraffiti(headBody?.graffiti)
    // Gloas moved the commitments from the block body into the execution payload bid.
    const headBid = asObject(
      asObject(headBody?.signed_execution_payload_bid)?.message,
    )
    const headCommitments =
      headBody?.blob_kzg_commitments ?? headBid?.blob_kzg_commitments
    const headBlobCommitmentCount = Array.isArray(headCommitments)
      ? headCommitments.length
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
        `⏳ _${i18n('Nimbus is still syncing; these figures reflect your node’s current beacon head.')}_`,
        '',
      )
    } else if (isOptimistic) {
      md.push(
        `⏳ _${i18n('Consensus is at the chain head and waiting for the execution client to finish syncing.')}_`,
        '',
      )
    }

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

    const headerBits = [
      i18n('**Slot**: #${slot}', { slot: headSlot.toLocaleString('en-US') }),
      i18n('**Epoch**: ${epoch}', { epoch: epoch.toLocaleString('en-US') }),
    ]
    if (forkName) headerBits.push(i18n('**Fork**: ${fork}', { fork: forkName }))
    if (beaconDay !== null)
      headerBits.push(
        i18n('**Beacon chain day**: ${day}', {
          day: beaconDay.toLocaleString('en-US'),
        }),
      )

    const checkpointBits: string[] = []
    if (hasJustified)
      checkpointBits.push(
        i18n('**Justified**: ${epoch}', {
          epoch: justifiedEpoch.toLocaleString('en-US'),
        }),
      )
    if (hasFinalized)
      checkpointBits.push(
        i18n('**Finalized**: ${epoch}', {
          epoch: finalizedEpoch.toLocaleString('en-US'),
        }),
      )

    md.push(
      `### ⛓️ ${i18n('Beacon Chain Heartbeat & Finality')}`,
      `- ${headerBits.join(' • ')}`,
      `- ${i18n('**Epoch progress**: ${bar} ${slot}/32', { bar: `\`${renderBar(slotInEpoch / 32, 16)}\``, slot: String(slotInEpoch) })}`,
      ...(checkpointBits.length > 0 ? [`- ${checkpointBits.join(' • ')}`] : []),
      `- ${finalityBadge}`,
    )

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
          `- ${i18n('**Recent slots (${count})**: ${strip} **${percent}%** (${proposed}/${count} proposed)', { count: String(recentSlots.length), strip: `\`${strip}\``, percent: String(livenessPct), proposed: String(proposedCount) })}`,
        )
      }
      if (lastSync !== null) {
        const latest = {
          latest: String(lastSync),
          percent: ((lastSync / 512) * 100).toFixed(1),
        }
        md.push(
          `- ${
            avgSync !== null
              ? i18n(
                  '**Sync committee**: **${latest}/512** (${percent}%) • session average **${avgPercent}%** (${avg}/512)',
                  {
                    ...latest,
                    avgPercent: ((avgSync / 512) * 100).toFixed(1),
                    avg: String(Math.round(avgSync)),
                  },
                )
              : i18n(
                  '**Sync committee**: **${latest}/512** (${percent}%)',
                  latest,
                )
          }`,
        )
      }
    }

    const recentBlocks = session?.recentBlocks ?? []
    const blobSeries = [...recentBlocks].reverse().map((b) => b.blobs)
    const blobBits: string[] = []
    if (headBlobCommitmentCount !== null)
      blobBits.push(
        i18n('**Latest block**: ${count} blob commitments', {
          count: String(headBlobCommitmentCount),
        }),
      )
    if (session && session.blocksVerified > 0)
      blobBits.push(
        i18n('**Session total**: ${count} blob commitments', {
          count: session.blobsVerified.toLocaleString('en-US'),
        }),
      )
    if (custodyGroups)
      blobBits.push(
        i18n('**PeerDAS custody**: ${count} groups', { count: custodyGroups }),
      )
    if (blobBits.length > 0 || blobSeries.length >= 2) {
      md.push('', `### 🫧 ${i18n('Blobs & PeerDAS Custody')}`)
      if (blobBits.length > 0) md.push(`- ${blobBits.join(' • ')}`)
      if (blobSeries.length >= 2) {
        md.push(
          '```',
          i18n(
            'Blob commitments (${count} slots): ${sparkline}  (${min} – ${max} per block)',
            {
              count: String(blobSeries.length),
              sparkline: renderSparkline(blobSeries),
              min: String(Math.min(...blobSeries)),
              max: String(Math.max(...blobSeries)),
            },
          ),
          '```',
        )
      }
    }

    // Validator graffiti is chain data, not Markdown.
    const codeSpan = (text: string) => {
      const fence = '`'.repeat(1 + (text.match(/`/g)?.length ?? 0))
      return `${fence} ${text} ${fence}`
    }
    const graffitiEntries: string[] = []
    const seenGraffiti = new Set<string>()
    for (const b of recentBlocks) {
      if (b.graffiti && !seenGraffiti.has(b.graffiti)) {
        seenGraffiti.add(b.graffiti)
        graffitiEntries.push(codeSpan(b.graffiti))
        if (graffitiEntries.length >= 8) break
      }
    }
    if (graffitiEntries.length === 0 && headGraffiti) {
      graffitiEntries.push(codeSpan(headGraffiti))
    }
    if (graffitiEntries.length > 0) {
      md.push(
        '',
        `### 🎨 ${i18n('Validator Graffiti Wall')}`,
        graffitiEntries.join(' • '),
      )
    }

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
      `- ${i18n(
        '**Slashings**: ${slashings} witnessed this session (${poolSlashings} in the gossip pool) • **Voluntary exits**: ${exits} this session (${poolExits} in the pool)',
        {
          slashings: String(sessionSlashings),
          poolSlashings: String(poolSlashings),
          exits: String(sessionExits),
          poolExits: String(poolExits),
        },
      )}`,
    )

    if (session) {
      const uptime = formatDuration(
        (Date.now() - Date.parse(session.startedAt)) / 1000,
      )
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
        `- ${i18n(
          '**Uptime**: ${uptime} • **Slots observed**: ${slots} • **Blocks verified**: ${blocks} • **Missed slots**: ${missed}',
          {
            uptime,
            slots: session.slotsObserved.toLocaleString('en-US'),
            blocks: session.blocksVerified.toLocaleString('en-US'),
            missed: session.missedSlots.toLocaleString('en-US'),
          },
        )}`,
        `- ${i18n(
          '**Attestations processed**: ${attestations} • **Blob commitments in verified blocks**: ${blobs}',
          {
            attestations: session.attestationsProcessed.toLocaleString('en-US'),
            blobs: session.blobsVerified.toLocaleString('en-US'),
          },
        )}`,
      )

      const speedBits: string[] = []
      if (sigAvg !== null)
        speedBits.push(
          i18n('BLS signature average ${avg} ms (fastest ${min} ms)', {
            avg: sigAvg,
            min: String(session.minSigVerifyMs ?? sigAvg),
          }),
        )
      if (stateAvg !== null)
        speedBits.push(
          i18n('state verification average ${avg} ms (fastest ${min} ms)', {
            avg: stateAvg,
            min: String(session.minStateVerifyMs ?? stateAvg),
          }),
        )
      if (speedBits.length > 0)
        md.push(
          `- ${i18n('**Cryptographic speed**: ${details}', { details: speedBits.join(' • ') })}`,
        )
    }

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
        `${pad(i18n('Slot'), 11)} ${pad(i18n('Exec Block'), 11)} ${pad(i18n('Proposer'), 10)} ${pad(i18n('Blobs'), 6)} ${pad(i18n('Sync'), 8)} ${pad(i18n('Sig/State'), 14)} ${i18n('Graffiti')}`,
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
          'Slot, execution block, proposer index, blob commitments, sync committee participation, BLS/state verification timing, and validator graffiti.',
        ),
        value: tableLines.join('\n'),
        copyable: true,
        qr: false,
        masked: false,
        filename: 'nimbus-pulse.txt',
      })
    }

    members.push({
      type: 'single',
      name: i18n('Beacon Client Identity'),
      description: null,
      value: [
        versionLabel ?? 'Nimbus',
        forkName ? i18n('Fork: ${fork}', { fork: forkName }) : null,
        peerId ? i18n('Peer ID: ${peerId}', { peerId }) : null,
      ]
        .filter(Boolean)
        .join(' • '),
      copyable: true,
      qr: false,
      masked: false,
      launchable: false,
    })

    return {
      version: '1',
      title: i18n('Beacon Pulse'),
      message: md.join('\n'),
      result: { type: 'group', value: members },
    }
  },
)
