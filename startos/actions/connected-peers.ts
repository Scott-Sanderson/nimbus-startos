import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { storeJson } from '../fileModels/store.json'
import { DEFAULT_PEERS, asObject, beaconApi, pad } from '../utils'
import { parseConsensusClient, parseMultiaddr, renderBar } from '../explorer'

export const connectedPeers = sdk.Action.withoutInput(
  'connected-peers',
  async () => ({
    name: i18n('Connected Peers'),
    description: i18n(
      'Explore your live Ethereum consensus peers: client diversity, inbound vs. outbound, TCP vs. QUIC, and each peer’s endpoint.',
    ),
    warning: null,
    allowedStatuses: 'only-running',
    group: i18n('Explorer'),
    visibility: 'enabled',
  }),
  async () => {
    const maxPeers =
      (await storeJson.read((s) => s.consensusPeers).once()) ?? DEFAULT_PEERS

    let rawPeers: unknown
    let identity: Record<string, unknown> | null = null
    try {
      const [peersRes, idRes] = await Promise.all([
        beaconApi('/eth/v1/node/peers?state=connected'),
        beaconApi('/eth/v1/node/identity').catch(() => null),
      ])
      rawPeers = peersRes.data
      identity = asObject(idRes?.data)
    } catch {
      return {
        version: '1',
        title: i18n('Connected Peers'),
        message: i18n(
          'Nimbus Beacon API is not ready yet. Wait for Consensus API to report ready and try again.',
        ),
        result: null,
      }
    }

    if (!Array.isArray(rawPeers) || rawPeers.length === 0) {
      return {
        version: '1',
        title: i18n('Connected Peers'),
        message: i18n(
          'No peers are connected yet (0 / ${max}). Give Nimbus a moment to discover consensus peers on the Ethereum network.',
          { max: String(maxPeers) },
        ),
        result: null,
      }
    }

    const unknown = i18n('Unknown')
    const rows = rawPeers
      .map((entry) => {
        const obj = asObject(entry)
        const addr = parseMultiaddr(obj?.last_seen_p2p_address)
        const client = parseConsensusClient(obj?.agent)
        const family = client.family ?? unknown
        return {
          family,
          client:
            client.version !== '—' ? `${family} ${client.version}` : family,
          osArch: client.osArch,
          inbound: obj?.direction === 'inbound',
          transport: addr.transport,
          ipVersion: addr.ipVersion,
          address: addr.display,
        }
      })
      .sort((a, b) =>
        a.inbound !== b.inbound
          ? a.inbound
            ? -1
            : 1
          : a.client.localeCompare(b.client),
      )

    const total = rows.length
    const inboundCount = rows.filter((r) => r.inbound).length
    const outboundCount = total - inboundCount
    const quicCount = rows.filter((r) => r.transport === 'QUIC').length
    const tcpCount = rows.filter((r) => r.transport === 'TCP').length
    const ipv6Count = rows.filter((r) => r.ipVersion === 'IPv6').length

    const clientCounts = new Map<string, number>()
    for (const r of rows)
      clientCounts.set(r.family, (clientCounts.get(r.family) ?? 0) + 1)
    const sortedClients = [...clientCounts.entries()].sort((a, b) => {
      if (a[0] === unknown && b[0] !== unknown) return 1
      if (b[0] === unknown && a[0] !== unknown) return -1
      return b[1] - a[1] || a[0].localeCompare(b[0])
    })
    const distinctKnownClients = sortedClients.filter(
      ([name]) => name !== unknown,
    ).length

    const md: string[] = [
      i18n(
        '🌐 Connected to **${total} / ${max} peers** (⬇️ ${inbound} inbound • ⬆️ ${outbound} outbound)',
        {
          total: String(total),
          max: String(maxPeers),
          inbound: String(inboundCount),
          outbound: String(outboundCount),
        },
      ),
    ]

    if (inboundCount > outboundCount && inboundCount >= 10) {
      md.push(
        i18n(
          '🏅 **Community Helper** — Giving back more inbound slots (${inbound}) than outbound (${outbound}) to keep Ethereum resilient!',
          { inbound: String(inboundCount), outbound: String(outboundCount) },
        ),
      )
    } else if (inboundCount > 0) {
      md.push(
        i18n(
          '🤝 **Inbound Peer Helper** — Accepting ${inbound} inbound peer(s) on the Ethereum beacon network.',
          { inbound: String(inboundCount) },
        ),
      )
    } else {
      md.push(
        i18n(
          '📡 **Outbound Only** — Enable a public IP on **Peer Network** (and give discv5 a few minutes after a fresh boot) to accept inbound peers.',
        ),
      )
    }

    const metaBits = [
      i18n('⚡ Transport: **${quic} QUIC** / **${tcp} TCP**', {
        quic: String(quicCount),
        tcp: String(tcpCount),
      }),
    ]
    if (ipv6Count > 0)
      metaBits.push(i18n('IPv6: **${count}**', { count: String(ipv6Count) }))
    const custody = asObject(identity?.metadata)?.custody_group_count
    if (typeof custody === 'string')
      metaBits.push(
        i18n('🫧 PeerDAS custody: **${count} groups**', { count: custody }),
      )
    md.push(metaBits.join(' • '))

    const badges = [i18n('🦄 Minority Client Hero')]
    if (quicCount > 0) badges.push(i18n('⚡ QUIC Pioneer'))
    md.push(i18n('**Badges**: ${badges}', { badges: badges.join(' • ') }))

    const clientFence = '`'.repeat(
      Math.max(
        3,
        ...sortedClients.map(([f]) => (f.match(/`/g)?.length ?? 0) + 1),
      ),
    )
    md.push(
      '',
      i18n('**Consensus client diversity** (${count} distinct clients)', {
        count: String(distinctKnownClients),
      }),
      clientFence,
      ...sortedClients.map(([family, count]) => {
        const pct = Math.round((count / total) * 100)
        return `${pad(family, 12)} ${renderBar(count / total, 16)} ${String(pct).padStart(3)}% (${count})`
      }),
      clientFence,
      `_${i18n('Running Nimbus strengthens Ethereum’s consensus client diversity.')}_`,
    )

    const tableLines = [
      `${pad(i18n('Client & Version'), 22)} ${pad(i18n('OS / Arch'), 13)} ${pad(i18n('Direction'), 9)} ${pad(i18n('Transport'), 9)} ${i18n('IP:Port')}`,
      '-'.repeat(80),
      ...rows.map(
        (r) =>
          `${pad(r.client, 22)} ${pad(r.osArch, 13)} ${pad(r.inbound ? i18n('Inbound') : i18n('Outbound'), 9)} ${pad(r.transport, 9)} ${r.address}`,
      ),
    ]

    const resultMembers: Array<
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
    > = [
      {
        type: 'multiline',
        name: i18n('Connected Peers (${count})', { count: String(total) }),
        description: i18n(
          'Consensus client, OS/arch, direction, transport (TCP/QUIC), and endpoint.',
        ),
        value: tableLines.join('\n'),
        copyable: true,
        qr: false,
        masked: false,
        filename: 'nimbus-peers.txt',
      },
    ]

    if (typeof identity?.enr === 'string' && identity.enr.length > 0) {
      resultMembers.push({
        type: 'single',
        name: i18n('Your Node ENR'),
        description: i18n(
          'Ethereum Node Record advertising your consensus node on discv5.',
        ),
        value: identity.enr,
        copyable: true,
        qr: false,
        masked: false,
        launchable: false,
      })
    }

    if (typeof identity?.peer_id === 'string' && identity.peer_id.length > 0) {
      resultMembers.push({
        type: 'single',
        name: i18n('Your Peer ID'),
        description: i18n(
          'Persistent libp2p identity for your Nimbus beacon node.',
        ),
        value: identity.peer_id,
        copyable: true,
        qr: false,
        masked: false,
        launchable: false,
      })
    }

    return {
      version: '1',
      title: i18n('Connected Peers'),
      message: md.join('\n'),
      result: { type: 'group', value: resultMembers },
    }
  },
)
