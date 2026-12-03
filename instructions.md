# Nimbus

Nimbus needs **Nethermind** installed and running on this server first, and plenty of memory: 32 GB of RAM is the recommended minimum for the two together (64 GB if you also run Bitcoin, Mempool, or other heavy services), with a fast 2 TB+ SSD. StartOS runs without swap, so running out of RAM stops a service mid-sync.

## Documentation

- [Nimbus guide](https://nimbus.guide/) — the upstream user guide: how the beacon node works, checkpoint sync, and its options

## Getting set up

1. Run **Settings**; Nimbus cannot start until you do.
2. Choose **Blockchain storage**: the StartOS data drive, if it has at least 150 GiB free, or a shared volume you have granted Nimbus read/write access to. Changing storage later does not move existing data.
3. Keep the preselected community endpoint under **Initial checkpoint sync** so Nimbus reaches the chain head in minutes rather than weeks. For extra assurance, paste a **Trusted block root** (`0x…`) you got from an independent source; a dishonest checkpoint provider could otherwise mislead your node.
4. Pick a **Consensus peer port**. QUIC uses the next port up, so with 9000 Nimbus uses 9000 and 9001.
5. Save, then start Nimbus.

You get a notification when Nimbus finishes its initial sync. Wait until both Nimbus and Nethermind report synced before relying on them.

## Using Nimbus

### Health checks

- **Consensus Sync** shows the sync stage, progress and estimated time left, then the current slot once synced. "Waiting for execution sync" means Nimbus is at the chain head and Nethermind is still catching up.
- **Engine API** shows whether Nimbus can reach Nethermind. If it stays waiting, check Nethermind first.
- **Peer Network** and **Peers** show whether other Ethereum nodes can reach you and how many are connected.

### Accepting inbound peers

Nimbus works with outbound connections only, but helps the network more when peers can reach it:

- **Home router:** forward both peer ports (TCP and UDP) to your server, then enable the public address on the **Peer Network** interface.
- **StartTunnel:** if you publish **Peer Network** through a tunnel to keep your home IP private, send Nimbus's outbound traffic through that same tunnel too; otherwise the Ethereum peers Nimbus connects to see your home IP. If you use the tunnel only because your router cannot forward ports, there is nothing else to change.

**Peer Network** waits while the inbound and outbound gateways differ, and settles once both use the same one. Changing the peer port in **Settings** clears the public address on **Peer Network**; enable it again afterwards.

### Actions

- **Settings** — change storage, the checkpoint source used for an empty database, the peer port, or the peer limit. Nimbus restarts when something changes.
- **Reset Consensus Database** — delete the consensus database so the next start downloads a recent finalized state from the checkpoint source in **Settings**, to recover from a corrupted database or to replace a slow sync from genesis. Run it while Nimbus is stopped, then start Nimbus; the download takes a few minutes on that start.
- **Connected Peers** — your connected peers, client diversity, inbound and outbound counts, and your node's ENR and Peer ID.
- **Beacon Pulse** — live finality, epoch progress, sync committee participation, blobs, validator graffiti, and how quickly your node verifies blocks.
