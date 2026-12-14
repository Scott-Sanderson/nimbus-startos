import { FileHelper, z, type T } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

export const storeJson = FileHelper.json(
  { base: sdk.volumes.config, subpath: 'store.json' },
  z.looseObject({
    storage: z.string().nullable().catch(null),
    consensusPort: z.number().int().min(1025).max(65534).catch(9000),
    consensusPeers: z.number().int().min(50).max(250).catch(120),
    checkpointUrl: z.string().catch(''),
    trustedBlockRoot: z.string().catch(''),
    // This notification claim belongs to the current storage selection.
    fullySynced: z.boolean().catch(false),
  }),
)

export async function claimSyncNotification(
  effects: T.Effects,
  storage: string,
  signal: AbortSignal,
): Promise<boolean> {
  let claimed = false
  await storeJson.update(effects, (current) => {
    if (
      !current ||
      signal.aborted ||
      current.storage !== storage ||
      current.fullySynced
    )
      return null
    claimed = true
    return { ...current, fullySynced: true }
  })
  return claimed
}
