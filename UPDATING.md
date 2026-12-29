# Updating the upstream version

Upstream is the Docker image `statusim/nimbus-eth2`, pinned by tag and digest.

## Determining the upstream version

The current pin is `images.nimbus.source.dockerTag` in `startos/manifest/index.ts`.

Find the latest stable release:

```sh
gh release view -R status-im/nimbus-eth2 --json tagName -q .tagName
```

Git tags carry a leading `v` (`v26.12.1`). The multi-architecture tag on Docker Hub adds `multiarch-` in front of it (`multiarch-v26.12.1`).

Look up that tag's digest on Docker Hub and confirm it includes `linux/amd64` and `linux/arm64`:

```sh
curl -fsSL "https://hub.docker.com/v2/repositories/statusim/nimbus-eth2/tags/multiarch-v<version>" \
  | jq '{digest, platforms: [.images[] | "\(.os)/\(.architecture)"]}'
```

## Applying the bump

Set `images.nimbus.source.dockerTag` in `startos/manifest/index.ts` to `statusim/nimbus-eth2:multiarch-v<version>@<digest>`, where `<digest>` is the top-level manifest-list digest from the command above, not an individual architecture's digest.

Check which checkpoint endpoints the pinned image can use. Run this once for every URL in `CHECKPOINT_PROVIDERS` (`startos/utils.ts`), including the ones listed in `UNAVAILABLE_CHECKPOINT_PROVIDERS`:

```sh
docker run --rm --entrypoint /home/user/nimbus_beacon_node 'statusim/nimbus-eth2:multiarch-v<version>@<digest>' \
  trustedNodeSync --network=mainnet --non-interactive --backfill=false --data-dir=/tmp/checkpoint \
  --trusted-node-url='<url>'
```

Wait for a successful exit before counting an endpoint as working. A `Downloaded` line only shows transfer progress. `Unable to download checkpoint state` means the download failed, and `error=` on that line gives the reason. An endpoint that accepts only TLS 1.3 produces it until Nimbus supports TLS 1.3. Remove working endpoints from `UNAVAILABLE_CHECKPOINT_PROVIDERS` and add endpoints with a confirmed TLS incompatibility, not transient outages. Keep `DEFAULT_CHECKPOINT_PROVIDER` on a working endpoint.
