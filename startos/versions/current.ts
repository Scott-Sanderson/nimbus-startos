import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '26.10.2:2',
  releaseNotes: {
    en_US:
      'Report high disk and CPU load as informational System Resources notices under success instead of spinning the service status (reserving the loading swirl for memory pressure), display the triggering disk I/O metric accurately, and align Shared Server wording with Nethermind.',
    es_ES:
      'Muestra la carga alta de disco y CPU como aviso informativo en Recursos del sistema sin girar el estado del servicio (reservando el indicador de carga para presión de memoria), muestra con precisión la métrica de E/S que activa el aviso y alinea el texto de Servidor compartido con Nethermind.',
    de_DE:
      'Meldet hohe Festplatten- und CPU-Last in Systemressourcen als Hinweis unter Erfolg ohne Drehsymbol (Lade-Symbol bleibt Speicherdruck vorbehalten), zeigt die auslösende I/O-Metrik genau an und gleicht den Hinweis auf Geteilter Server an Nethermind an.',
    pl_PL:
      'Raportuje wysokie obciążenie dysku i CPU jako komunikat informacyjny w Zasobach systemu bez ikony ładowania (rezerwując ją dla presji pamięci), dokładnie wyświetla metrykę I/O wyzwalającą komunikat i ujednolica opis trybu Współdzielony serwer z Nethermind.',
    fr_FR:
      'Affiche la charge disque et CPU élevée comme avis informatif dans Ressources système sans indicateur de chargement (réservé à la pression mémoire), indique précisément la métrique d’E/S déclencheuse et aligne la mention Serveur partagé sur Nethermind.',
  },
  migrations: { up: async () => {}, down: IMPOSSIBLE },
})
