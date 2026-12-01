import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '26.10.2:0',
  releaseNotes: {
    en_US:
      'Initial StartOS release of Nimbus (v26.10.2) with Nethermind Engine API integration, shared volume support, Checkpoint Sync with curated community endpoints and optional --trusted-block-root verification, persistent libp2p identity for faster inbound peering, RAM/CPU/disk resource tuning, live Temperature monitoring with zero-restart automatic thermal throttling, System Resources monitoring, zero-restart StartTunnel/WAN switching, real-time Log Health monitoring, Disk Space alerts, and Explorer actions (Connected Peers and Beacon Pulse).',
    es_ES:
      'Lanzamiento inicial en StartOS de Nimbus (v26.10.2) con integración de Engine API de Nethermind, soporte de volúmenes compartidos, sincronización por punto de control con servidores comunitarios y --trusted-block-root opcional, identidad libp2p persistente para pares entrantes, ajuste de RAM/CPU/disco, supervisión térmica con limitación automática sin reinicios, control de recursos del sistema, cambio StartTunnel/WAN sin reinicios, supervisión de salud de registros en tiempo real, alertas de espacio en disco y acciones del Explorador (Pares conectados y Pulso Beacon).',
    de_DE:
      'Erste StartOS-Version von Nimbus (v26.10.2) mit Nethermind-Engine-API-Integration, Unterstützung für freigegebene Volumes, Checkpoint-Sync mit kuratierten Community-Endpunkten und optionalem --trusted-block-root, dauerhafter libp2p-Identität für schnellere eingehende Peers, RAM-/CPU-/Speicher-Abstimmung, Live-Temperaturüberwachung mit automatischer thermischer Drosselung ohne Neustart, Systemressourcen-Überwachung, StartTunnel/WAN-Wechsel ohne Neustarts, Echtzeit-Protokollüberwachung, Speicherplatz-Warnungen und Explorer-Aktionen (Verbundene Peers und Beacon-Puls).',
    pl_PL:
      'Pierwsze wydanie Nimbus (v26.10.2) dla StartOS z integracją Engine API Netherminda, obsługą woluminów współdzielonych, synchronizacją z punktu kontrolnego z wybranymi punktami społeczności i opcjonalnym --trusted-block-root, trwałą tożsamością libp2p dla szybszych połączeń przychodzących, dostrajaniem RAM/CPU/dysku, monitorowaniem temperatury z automatycznym ograniczaniem termicznym bez restartu, monitorowaniem zasobów systemu, przełączaniem StartTunnel/WAN bez restartów, monitorowaniem stanu logów w czasie rzeczywistym, alertami miejsca na dysku oraz akcjami Eksploratora (Połączone peery i Puls Beacon).',
    fr_FR:
      'Version initiale de Nimbus (v26.10.2) pour StartOS avec intégration Engine API Nethermind, prise en charge des volumes partagés, synchronisation par point de contrôle avec serveurs communautaires et --trusted-block-root optionnel, identité libp2p persistante pour des pairs entrants plus rapides, réglage RAM/CPU/disque, surveillance thermique en direct avec limitation automatique sans redémarrage, surveillance des ressources système, basculement StartTunnel/WAN sans redémarrage, surveillance de la santé des journaux en temps réel, alertes d’espace disque et actions Explorateur (Pairs connectés et Pouls Beacon).',
  },
  migrations: { up: async () => {}, down: IMPOSSIBLE },
})
