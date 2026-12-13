# Nimbus

Nimbus needs **Nethermind** installed and running on this server first, and plenty of memory: 32 GB of RAM is the recommended minimum for the two together (64 GB if you also run Bitcoin, Mempool, or other heavy services), with a fast 2 TB+ SSD. StartOS runs without swap, so running out of RAM stops a service mid-sync.

## Documentation

- [Nimbus guide](https://nimbus.guide/) — the upstream user guide: how the beacon node works, checkpoint sync, and its options

## Getting set up

1. Run **Settings**; Nimbus cannot start until you do.
2. Choose **Blockchain storage**: the StartOS data drive, if it has at least 150 GiB free, or a shared volume on a local disk that you have granted Nimbus read/write access to. Network volumes are not supported. Changing storage later does not move existing data.
3. Keep the preselected community endpoint under **Initial checkpoint sync** so Nimbus reaches the chain head in minutes rather than weeks. An endpoint shown greyed out is temporarily unavailable: it requires TLS 1.3, which Nimbus does not support yet, and becomes selectable again with a later Nimbus update. A dishonest checkpoint provider could mislead your node; if you run or trust another beacon node, choose **Custom beacon API URL** instead, where you can also paste a **Trusted block root** (`0x…`) from an independent source for Nimbus to verify the download against.
4. Pick a **Consensus peer port**. QUIC uses the next port up, so with 9000 Nimbus uses 9000 and 9001.
5. Save, then start Nimbus.

You get a notification when Nimbus finishes its initial sync. Wait until both Nimbus and Nethermind report synced before relying on them.

## Using Nimbus

### Health checks

- **Consensus Sync** shows the sync stage, progress and estimated time left, then the current slot once synced. If it reports that checkpoint sync failed, choose another endpoint under **Initial checkpoint sync** in **Settings**. "Waiting for execution sync" means Nimbus is at the chain head and Nethermind is still catching up.
- **Engine API** shows whether Nimbus can reach Nethermind. If it stays waiting, check Nethermind first.
- **Peer Network** checks your peer port and the advertised discovery address. **Peers** counts actual connections, including inbound peers.

### Accepting inbound peers

Nimbus works with outbound connections only, but helps the network more when peers can reach it:

- **Home router:** forward both peer ports (TCP and UDP) to your server, then enable the public address on the **Peer Network** interface.
- **StartTunnel:** enable the tunnel's public address on **Peer Network** and select the same tunnel for Nimbus's **Outbound Traffic**. Without the tunnel on outbound traffic, peers Nimbus connects to can see your home IP.

**Peer Network** waits while the gateways differ or Nimbus has not advertised the matching discovery address and port. Changing the peer port in **Settings** clears the public address on **Peer Network**; enable it again afterwards.

### Actions

- **Settings** — change storage, the checkpoint source used for an empty database, the peer port, or the peer limit. Nimbus restarts when something changes.
- **Reset Consensus Database** — delete the consensus database so the next start downloads a recent finalized state from the checkpoint source in **Settings**, to recover from a corrupted database or to replace a slow sync from genesis. Run it while Nimbus is stopped, then start Nimbus; the download takes a few minutes on that start.
- **Connected Peers** — your connected peers, client diversity, inbound and outbound counts, and your node's ENR and Peer ID.
- **Beacon Pulse** — live finality, epoch progress, sync committee participation, blobs, validator graffiti, and how quickly your node verifies blocks.
