import { sdk } from '../sdk'
import { storeJson } from '../fileModels/store.json'
import { configure } from '../actions/configure'
import { i18n } from '../i18n'
import { storageReady } from '../utils'
export const seed = sdk.setupOnInit(async (effects, kind) => {
  // A backup holds the settings but never the chain, so a restored node reports its sync again.
  await storeJson.merge(
    effects,
    kind === 'restore' ? { fullySynced: false } : {},
  )
})
export const watchStorage = sdk.setupOnInit(async (effects) => {
  const storage = await storeJson.read((s) => s.storage).const(effects)
  const grants = await sdk.getSharedVolumes(effects).const()
  if (storageReady(storage, grants))
    await sdk.action.clearTask(effects, 'nimbus:configure')
  else
    await sdk.action.createOwnTask(effects, configure, 'critical', {
      reason: i18n(
        'Choose writable blockchain storage (150 GiB+ for Nimbus; a 2 TB+ SSD is recommended for the full Ethereum stack) before starting Nimbus. 32 GB of RAM is the recommended minimum for Ethereum Mainnet.',
      ),
    })
})
