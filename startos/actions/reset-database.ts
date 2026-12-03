import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { storeJson } from '../fileModels/store.json'
import { LOCAL_STORAGE_ID, storageReady } from '../utils'

export const resetDatabase = sdk.Action.withoutInput(
  'reset-database',
  async () => ({
    name: i18n('Reset Consensus Database'),
    description: i18n(
      'Delete the consensus database so the next start rebuilds it from the checkpoint source in Settings, to recover from a corrupted database or to replace a slow sync from genesis.',
    ),
    warning: i18n(
      'This deletes the Nimbus consensus database (/chain/nimbus/db). Your Peer ID and Settings are kept. On the next start Nimbus downloads a recent finalized state from the checkpoint source in Settings, or syncs from genesis if none is set.',
    ),
    allowedStatuses: 'only-stopped',
    group: i18n('Maintenance'),
    visibility: 'enabled',
  }),
  async ({ effects }) => {
    const store = await storeJson.read().once()
    const grants = await sdk.getSharedVolumes(effects).once()
    if (!store?.storage || !storageReady(store.storage, grants))
      throw new Error(
        i18n(
          'Choose available storage with read/write access before resetting the database.',
        ),
      )

    await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'nimbus' },
      store.storage === LOCAL_STORAGE_ID
        ? sdk.Mounts.of().mountVolume({
            volumeId: 'chain',
            subpath: null,
            mountpoint: '/chain',
            readonly: false,
          })
        : sdk.Mounts.of().mountSharedVolume({
            id: store.storage,
            subpath: null,
            mountpoint: '/chain',
            readonly: false,
          }),
      'reset-database',
      (subc) =>
        subc.execFail(
          ['sh', '-c', 'test ! -L /chain/nimbus && rm -rf /chain/nimbus/db'],
          { user: 'root' },
        ),
    )

    await storeJson.merge(effects, { fullySynced: false })
  },
)
