import { VersionGraph } from '@start9labs/start-sdk'
import { current } from './current'
import { v_26_12_0_0 } from './v26.12.0_0'

export const versionGraph = VersionGraph.of({
  current,
  other: [v_26_12_0_0],
})
