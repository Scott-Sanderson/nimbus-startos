import { sdk } from '../sdk'
import { configure } from './configure'
import { connectedPeers } from './connected-peers'
import { beaconPulse } from './beacon-pulse'
import { checkpointSync } from './checkpoint-sync'
import { logSummary } from './log-summary'

export const actions = sdk.Actions.of()
  .addAction(configure)
  .addAction(connectedPeers)
  .addAction(beaconPulse)
  .addAction(checkpointSync)
  .addAction(logSummary)
