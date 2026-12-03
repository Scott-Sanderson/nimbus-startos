# Nimbus

## Documentation

- [Nimbus documentation](https://nimbus.guide/) — upstream operations, checkpoint sync, and client options
- [Ethereum Checkpoint Sync Endpoints](https://eth-clients.github.io/checkpoint-sync-endpoints/) — community-maintained mainnet checkpoint sync providers and verification roots

## Hardware & memory expectations

Running an Ethereum Mainnet node (**Nimbus** plus **Nethermind**) is one of the heaviest workloads you can run on StartOS, and StartOS servers typically run without swap — if total server RAM runs out, Linux will forcefully stop a service (OOM kill), which can interrupt sync.

- **Minimum hardware**: **32 GB RAM** and a fast **2 TB+ SSD** for the full Ethereum stack (150 GiB+ for Nimbus alone; 16 GB devices are excluded because Nimbus ~5 GiB + Nethermind + StartOS overhead leaves zero headroom on a no-swap server).
- **Preferred hardware**: **64 GB+ RAM** if you run Ethereum alongside Bitcoin, Electrs/Fulcrum, Mempool, and other heavy StartOS services.

## Getting set up

1. Install and start **Nethermind** on the same StartOS server first. Nimbus connects to Nethermind automatically with no manual JWT configuration.
2. Open **Configuration → Settings**, review the RAM warning, and choose **Blockchain storage**: either the StartOS data drive (requires at least 150 GiB; **2 TB+ SSD recommended** when sharing with Nethermind) or an available shared volume with read/write access granted. Changing storage later does not move existing data.
3. Choose an **Initial checkpoint sync** source. A curated community endpoint is selected by default so Nimbus reaches the beacon chain head in a few minutes instead of 2–3+ weeks from genesis. Optionally enter a **Trusted block root** (`0x...`) from an independent source to pin light-client verification; an unverified checkpoint provider could mislead your node about the chain.
4. Choose a **Consensus peer port** (TCP and UDP; QUIC UDP automatically uses the next port, `+1`) and a **Target consensus peers** value. On devices with less than 32 GB of RAM, the peer target is capped at 100 and worker threads and REST state caching are scaled down automatically.
5. Leave **Thermal protection** on **Automatic (Recommended)** (or select **Low Heat / Quiet** for fanless or compact servers in warm rooms). You can change thermal protection at any time without restarting Nimbus.
6. Start Nimbus and monitor its health checks: **Consensus API**, **Execution RPC**, **Consensus Sync**, **Peer Network**, **Peers**, **Temperature**, **System Resources**, **Disk Space**, and **Log Health**.

## Syncing and health checks

- **Consensus Sync** shows the active sync stage, percentage, slot rate, and estimated time remaining while catching up. Once at the beacon chain tip while Nethermind is still syncing, it shows that Nimbus is at head waiting for execution sync (along with historical backfill progress when active). Once synced, it displays the current slot, epoch, and finalized epoch. Wait for both Nimbus and Nethermind to show synced before relying on balances or sending transactions.
- **Peers** displays connected peers against your configured target along with the inbound/outbound breakdown.
- **Temperature** monitors your server's CPU and NVMe drive temperatures in real time. With **Thermal protection** set to **Automatic**, Nimbus automatically scales back CPU cores and lowers disk I/O priority if temperatures climb, then returns to full speed once the server cools — all without restarting. If your server still reaches critical temperatures, **Temperature** alerts you and sends a StartOS notification so you can check airflow and cooling.
- **System Resources** reports live CPU utilization, load average, server RAM usage, and Nimbus's own memory footprint, warning you if CPU, disk I/O, or memory come under heavy pressure.
- **Disk Space** tracks free and total space (plus percentage used) on your selected storage volume and alerts you before the drive runs dangerously low.
- **Log Health** scans Nimbus's live logs automatically, filters benign startup and peer chatter, and alerts you in plain language (and via StartOS notifications for critical failures) if it spots database/disk errors, JWT authentication mismatches, clock drift, or recurring failures. Run **Maintenance → System & Log Summary** any time to view or copy a full report of temperatures, throttling, system resources, and log health.
- You will receive a StartOS notification when initial consensus sync finishes.

### Re-syncing from a checkpoint

The **Initial checkpoint sync** setting in **Settings** applies only when the consensus database is empty. If Nimbus is already syncing from genesis or you want to re-sync from a fresh finalized state, run **Maintenance → Checkpoint Sync**. This deletes the consensus database (`/chain/nimbus/db`), leaves validator keys untouched, and downloads a recent finalized state in 1–2 minutes.

## Peer connections and StartTunnel

Choose a peer port (and its adjacent `+1` QUIC port) not used by other nodes on your network, then enable the public address you want on the **Peer Network** interface:

- **Home gateway:** Forward the peer TCP and UDP port and the QUIC UDP (`+1`) port on your router to your StartOS server. The grouped **Peer Network** interface requests TCP and UDP for both ports; Nimbus does not listen on the QUIC TCP port.
- **StartTunnel:** If you publish **Peer Network** through a tunnel such as StartTunnel to keep your home IP private, send Nimbus's outbound traffic through that same tunnel too — otherwise Ethereum peers that Nimbus dials out to will see your home IP. If you use a tunnel only because your router cannot forward ports, you have nothing extra to change.

You can switch **Peer Network** and outbound traffic between StartTunnel and your home gateway without triggering intermediate restarts of Nimbus. While inbound and outbound gateways differ, **Peer Network** waits until both use the same gateway, and Nimbus updates its advertised discovery address automatically once outbound traffic moves (or immediately if you restart Nimbus).

Changing the **Consensus peer port** in **Settings** restarts Nimbus and resets the public address selection on **Peer Network**; enable your desired public address again afterward.

## Exploring the Ethereum Beacon Chain

Once Nimbus is running, open the **Explorer** actions group to see what your node is doing on the network:

- **Explorer → Connected Peers**: Shows your live consensus peers with country flags, a consensus client diversity bar chart, TCP vs. QUIC breakdown, residential vs. datacenter split, a Community Helper badge when you serve inbound peers, and your copyable ENR and Peer ID. Performs a one-time GeoIP lookup only when you run the action (and degrades cleanly when offline).
- **Explorer → Beacon Pulse**: Displays live Beacon Chain finality, an epoch progress bar, a 32-slot liveness strip, sync committee participation, PeerDAS blob activity, a Validator Graffiti Wall, slashing/exit radar, and your node's cryptographic BLS/state verification scorecard — 100% directly from your own node with no external requests.

## Backups

Backups include Nimbus's settings only; the reconstructible consensus database is excluded. Shared volumes are backed up separately. If you restore a shared volume, grant Nimbus read/write access and select its new identity in **Settings**. If Nethermind's authentication changes after a restore, restart Nimbus.
