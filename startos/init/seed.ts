import { sdk } from '../sdk'
import { storeJson } from '../fileModels/store.json'
import { configure } from '../actions/configure'
import { i18n } from '../i18n'
import { storageReady } from '../utils'
export const seed = sdk.setupOnInit(async (effects) => {
  await storeJson.merge(effects, {})
})
export const watchStorage = sdk.setupOnInit(async (effects) => {
  const store = await storeJson.read().const(effects)
  const grants = await sdk.getSharedVolumes(effects).const()
  if (!storageReady(store?.storage, grants))
    await sdk.action.createOwnTask(effects, configure, 'critical', {
      reason: i18n(
        'Choose writable blockchain storage (150 GiB+ for Nimbus; 2 TB+ SSD recommended with Nethermind) before starting Nimbus. Ethereum Mainnet requires 32 GB+ RAM (64 GB preferred); review the RAM warning in Settings.',
      ),
    })
})
