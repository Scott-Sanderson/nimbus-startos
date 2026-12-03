import { sdk } from './sdk'
import { i18n } from './i18n'
import { storeJson } from './fileModels/store.json'
import { DEFAULT_P2P_PORT, PEER_RANGE_HOST_ID } from './utils'

export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  const startPort =
    (await storeJson.read((s) => s.consensusPort).const(effects)) ??
    DEFAULT_P2P_PORT

  const range = await sdk.MultiHost.of(
    effects,
    PEER_RANGE_HOST_ID,
  ).bindPortRange({
    internalStartPort: startPort,
    externalStartPort: startPort,
    numberOfPorts: 2,
    transport: ['tcp', 'udp'],
  })
  await range.export(
    sdk.createRangeInterface(effects, {
      id: PEER_RANGE_HOST_ID,
      name: i18n('Peer Network'),
      description: i18n(
        'Peer discovery, TCP, and QUIC. Choose one gateway here. Outbound traffic is configured separately in the service’s Outbound Traffic setting; select the same gateway there if desired.',
      ),
    }),
  )
  return []
})
