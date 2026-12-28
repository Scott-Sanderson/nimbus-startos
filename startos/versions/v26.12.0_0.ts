import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'
import { normalizeCheckpointUrl } from '../utils'

const OLD_PRESET_URL = 'https://beaconstate.ethstaker.cc'
const REPLACEMENT_PRESET_URL = 'https://mainnet.checkpoint.sigp.io'
const UPSTREAM_NOTES =
  'https://github.com/status-im/nimbus-eth2/releases/tag/v26.12.0'

export const v_26_12_0_0 = VersionInfo.of({
  version: '26.12.0:0',
  releaseNotes: {
    en_US: `- Updates Nimbus to 26.12.0, which includes sync fixes.
- Fixed: a new install, or Reset Consensus Database, could sit at "Starting" indefinitely because Nimbus cannot connect to the EthStaker checkpoint endpoint. Sigma Prime is now the preselected endpoint and replaces the saved EthStaker preset if no trusted block root is set. EthStaker stays in the list, greyed out, until Nimbus supports the TLS 1.3 connection it requires.
- Consensus Sync now shows checkpoint download progress, and says why a checkpoint sync failed instead of showing "Starting".
- Trusted block root moved to the custom beacon API option. If you saved a root with a community endpoint, keep the root and choose a custom API that can verify it before rebuilding the database.
- Consensus Sync shows the sync rate and time remaining while Nimbus catches up ahead of the execution client.
- The sync-complete notification is sent again after you move the database to different storage or restore from a backup.
- Fixed: on a synced node, Consensus Sync could show forward sync or "waiting for execution" for a few seconds when a block arrived late.
- Network shared volumes can no longer be chosen for blockchain storage. A node that already uses one keeps running; move it to a local disk when you can.

[Nimbus 26.12.0 release notes](${UPSTREAM_NOTES})`,
    es_ES: `- Actualiza Nimbus a 26.12.0, que incluye correcciones de sincronización.
- Corregido: una instalación nueva, o Restablecer base de datos de consenso, podía quedarse en «Iniciando» indefinidamente porque Nimbus no puede conectarse al punto de control de EthStaker. Sigma Prime es ahora el punto preseleccionado y sustituye a la opción guardada de EthStaker si no se configuró una raíz de bloque de confianza. EthStaker sigue en la lista, deshabilitado, hasta que Nimbus admita la conexión TLS 1.3 que exige.
- Sincronización de consenso muestra ahora el progreso de la descarga del punto de control e indica por qué falló, en lugar de mostrar «Iniciando».
- La raíz de bloque de confianza pasa a la opción de API beacon personalizada. Si guardó una con un punto comunitario, conserve la raíz y elija una API personalizada que pueda verificarla antes de reconstruir la base de datos.
- Sincronización de consenso muestra la velocidad y el tiempo restante mientras Nimbus se pone al día por delante del cliente de ejecución.
- La notificación de sincronización completa vuelve a enviarse tras mover la base de datos a otro almacenamiento o restaurar una copia de seguridad.
- Corregido: en un nodo sincronizado, Sincronización de consenso podía mostrar durante unos segundos la sincronización hacia adelante o «esperando ejecución» cuando un bloque llegaba tarde.
- Los volúmenes compartidos de red ya no pueden elegirse para almacenar la cadena. Un nodo que ya usa uno sigue funcionando; trasládelo a un disco local cuando pueda.

[Notas de la versión de Nimbus 26.12.0](${UPSTREAM_NOTES})`,
    de_DE: `- Aktualisiert Nimbus auf 26.12.0 mit Korrekturen an der Synchronisierung.
- Behoben: Eine Neuinstallation oder „Konsensdatenbank zurücksetzen“ konnte dauerhaft bei „Wird gestartet“ stehen bleiben, weil Nimbus keine Verbindung zum Checkpoint-Endpunkt von EthStaker herstellen kann. Sigma Prime ist jetzt vorausgewählt und ersetzt die gespeicherte EthStaker-Voreinstellung, sofern kein vertrauenswürdiger Block-Root gesetzt ist. EthStaker bleibt ausgegraut in der Liste, bis Nimbus die dafür nötige TLS-1.3-Verbindung unterstützt.
- „Konsenssynchronisierung“ zeigt jetzt den Fortschritt des Checkpoint-Downloads und nennt den Grund eines Fehlschlags, statt „Wird gestartet“ anzuzeigen.
- Der vertrauenswürdige Block-Root gehört jetzt zur Option „Eigene Beacon-API-URL“. Wenn Sie ihn zusammen mit einem Community-Endpunkt gespeichert haben, behalten Sie ihn bei und wählen Sie vor dem Neuaufbau der Datenbank eine eigene API, die ihn prüfen kann.
- „Konsenssynchronisierung“ zeigt Rate und Restzeit, während Nimbus dem Ausführungsclient vorauseilt.
- Die Benachrichtigung über die abgeschlossene Synchronisierung wird erneut gesendet, nachdem die Datenbank auf einen anderen Speicher verlegt oder ein Backup wiederhergestellt wurde.
- Behoben: Auf einem synchronisierten Knoten konnte „Konsenssynchronisierung“ einige Sekunden lang die Vorwärtssynchronisierung oder „warten auf Ausführung“ anzeigen, wenn ein Block verspätet eintraf.
- Netzwerk-Volumes können nicht mehr als Blockchain-Speicher gewählt werden. Ein Knoten, der bereits eines nutzt, läuft weiter; verlegen Sie ihn bei Gelegenheit auf ein lokales Laufwerk.

[Versionshinweise zu Nimbus 26.12.0](${UPSTREAM_NOTES})`,
    pl_PL: `- Aktualizuje Nimbus do wersji 26.12.0, która zawiera poprawki synchronizacji.
- Naprawiono: nowa instalacja lub „Zresetuj bazę danych konsensusu” mogły bez końca pozostawać w stanie „Uruchamianie”, ponieważ Nimbus nie może połączyć się z punktem kontrolnym EthStaker. Sigma Prime jest teraz punktem domyślnym i zastępuje zapisaną opcję EthStaker, jeśli nie ustawiono zaufanego skrótu bloku. EthStaker pozostaje na liście jako nieaktywny, dopóki Nimbus nie obsłuży wymaganego połączenia TLS 1.3.
- „Synchronizacja konsensusu” pokazuje teraz postęp pobierania punktu kontrolnego i podaje przyczynę niepowodzenia zamiast „Uruchamianie”.
- Zaufany skrót bloku przeniesiono do opcji własnego API beacon. Jeśli zapisano go razem z punktem społecznościowym, zachowaj skrót i przed odbudową bazy danych wybierz własne API, które go zweryfikuje.
- „Synchronizacja konsensusu” pokazuje tempo i pozostały czas, gdy Nimbus wyprzedza klienta wykonawczego.
- Powiadomienie o zakończeniu synchronizacji jest wysyłane ponownie po przeniesieniu bazy danych na inny magazyn lub przywróceniu kopii zapasowej.
- Naprawiono: na zsynchronizowanym węźle „Synchronizacja konsensusu” mogła przez kilka sekund pokazywać synchronizację w przód lub „oczekiwanie na wykonanie”, gdy blok dotarł z opóźnieniem.
- Sieciowych woluminów współdzielonych nie można już wybrać jako magazynu łańcucha. Węzeł, który już z takiego korzysta, działa dalej; przenieś go na dysk lokalny, gdy będzie to możliwe.

[Informacje o wydaniu Nimbus 26.12.0](${UPSTREAM_NOTES})`,
    fr_FR: `- Met à jour Nimbus vers la version 26.12.0, qui inclut des correctifs de synchronisation.
- Corrigé : une nouvelle installation, ou « Réinitialiser la base de données de consensus », pouvait rester indéfiniment sur « Démarrage » car Nimbus ne peut pas se connecter au point de contrôle EthStaker. Sigma Prime est désormais présélectionné et remplace le préréglage EthStaker enregistré si aucune racine de bloc de confiance n’est configurée. EthStaker reste dans la liste, grisé, jusqu’à ce que Nimbus prenne en charge la connexion TLS 1.3 qu’il exige.
- « Synchronisation du consensus » affiche désormais la progression du téléchargement du point de contrôle et indique la raison d’un échec au lieu d’afficher « Démarrage ».
- La racine de bloc de confiance passe à l’option d’API beacon personnalisée. Si vous en aviez enregistré une avec un point communautaire, conservez la racine et choisissez une API personnalisée capable de la vérifier avant de reconstruire la base de données.
- « Synchronisation du consensus » affiche le débit et le temps restant pendant que Nimbus prend de l’avance sur le client d’exécution.
- La notification de fin de synchronisation est de nouveau envoyée après le déplacement de la base de données vers un autre stockage ou la restauration d’une sauvegarde.
- Corrigé : sur un nœud synchronisé, « Synchronisation du consensus » pouvait afficher pendant quelques secondes la synchronisation avant ou « en attente d’exécution » lorsqu’un bloc arrivait en retard.
- Les volumes partagés réseau ne peuvent plus être choisis pour le stockage de la chaîne. Un nœud qui en utilise déjà un continue de fonctionner ; déplacez-le vers un disque local dès que possible.

[Notes de version de Nimbus 26.12.0](${UPSTREAM_NOTES})`,
  },
  migrations: {
    up: async ({ effects }) => {
      // An unreadable store is rebuilt by init, after this runs.
      const saved = await storeJson
        .read(({ checkpointUrl, trustedBlockRoot }) => ({
          checkpointUrl,
          trustedBlockRoot,
        }))
        .once()
        .catch(() => null)
      // The automatic replacement does not change a pinned checkpoint source.
      if (
        saved &&
        !saved.trustedBlockRoot &&
        normalizeCheckpointUrl(saved.checkpointUrl) === OLD_PRESET_URL
      )
        await storeJson.merge(effects, {
          checkpointUrl: REPLACEMENT_PRESET_URL,
        })
    },
    down: IMPOSSIBLE,
  },
})
