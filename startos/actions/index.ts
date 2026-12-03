import { sdk } from '../sdk'
import { configure } from './configure'
import { connectedPeers } from './connected-peers'
import { beaconPulse } from './beacon-pulse'
import { resetDatabase } from './reset-database'

export const actions = sdk.Actions.of()
  .addAction(configure)
  .addAction(connectedPeers)
  .addAction(beaconPulse)
  .addAction(resetDatabase)
