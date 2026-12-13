# Updating Nimbus

1. Find the new release on [status-im/nimbus-eth2 releases](https://github.com/status-im/nimbus-eth2/releases).
2. Set `dockerTag: 'statusim/nimbus-eth2:multiarch-v<version>'` in `startos/manifest/index.ts`.
3. Set `version` in `startos/versions/current.ts` to `'<version>:0'`.
4. Replace `releaseNotes` in `startos/versions/current.ts`, in every locale.
5. Check that the new image can still download from every URL in `CHECKPOINT_PROVIDERS` (`startos/utils.ts`), including the ones listed in `UNAVAILABLE_CHECKPOINT_PROVIDERS`:

   ```sh
   docker run --rm --entrypoint /home/user/nimbus_beacon_node statusim/nimbus-eth2:multiarch-v<version> \
     trustedNodeSync --network=mainnet --non-interactive --backfill=false --data-dir=/tmp/checkpoint \
     --trusted-node-url=<url>
   ```

   `Downloaded` lines mean Nimbus can use the endpoint; stop the container. `Unable to download checkpoint state` means it cannot connect, which is what an endpoint that accepts only TLS 1.3 produces until Nimbus supports it. Remove from `UNAVAILABLE_CHECKPOINT_PROVIDERS` every key that now works, add every key that fails, and keep `DEFAULT_CHECKPOINT_PROVIDER` on one that works.
