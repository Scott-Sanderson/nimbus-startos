# Updating Nimbus

1. Find the new release on [status-im/nimbus-eth2 releases](https://github.com/status-im/nimbus-eth2/releases).
2. Set `dockerTag: 'statusim/nimbus-eth2:multiarch-v<version>'` in `startos/manifest/index.ts`.
3. Set `version` in `startos/versions/current.ts` to `'<version>:0'`.
4. Replace `releaseNotes` in `startos/versions/current.ts`, in every locale.
