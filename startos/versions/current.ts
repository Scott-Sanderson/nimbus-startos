import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

const UPSTREAM_NOTES =
  'https://github.com/status-im/nimbus-eth2/releases/tag/v26.12.1'

export const current = VersionInfo.of({
  version: '26.12.1:0',
  releaseNotes: {
    en_US: `- Updates Nimbus to 26.12.1. Install it before 7 January 2027 at 06:27 UTC: the Nimbus team says a node needs it to keep participating in Mainnet once Ethereum temporarily disables attester slashings (EIP-8560).
- Nimbus now schedules the Glamsterdam network upgrade on Mainnet, for 26 January 2027 at 14:40 UTC. Nethermind needs an update of its own before then; version 2.3.0 does not schedule it.
- Fixed: Nimbus never removed blob data that expired while it was stopped. Data left behind before this update stays on disk until you run Reset Consensus Database.
- Beacon Pulse keeps showing the fork and the latest block’s blob count after Glamsterdam.
- Fixed: validator graffiti could change figures in Beacon Pulse and Consensus Sync. Beacon Pulse also cut graffiti off at a comma or closing parenthesis and showed backslashes before quotes.
- Removed: total deposits in Beacon Pulse. Ethereum stopped updating the figure it came from, so it was out of date, or 0 for some blocks.

[Nimbus 26.12.1 release notes](${UPSTREAM_NOTES})`,
    es_ES: `- Actualiza Nimbus a 26.12.1. Instale esta versión antes del 7 de enero de 2027 a las 06:27 UTC: según el equipo de Nimbus, un nodo la necesita para seguir participando en Mainnet cuando Ethereum desactive temporalmente los attester slashings (EIP-8560).
- Nimbus programa ahora la actualización de red Glamsterdam en Mainnet para el 26 de enero de 2027 a las 14:40 UTC. Nethermind necesita su propia actualización antes de esa fecha; la versión 2.3.0 no la programa.
- Corregido: Nimbus nunca eliminaba los datos de blobs que caducaban mientras estaba detenido. Los datos que quedaron antes de esta actualización permanecen en el disco hasta que ejecute Restablecer base de datos de consenso.
- Pulso Beacon sigue mostrando la bifurcación y el número de blobs del último bloque después de Glamsterdam.
- Corregido: el graffiti de los validadores podía alterar cifras en Pulso Beacon y en Sincronización de consenso. Además, Pulso Beacon cortaba el graffiti en una coma o un paréntesis de cierre y mostraba barras invertidas delante de las comillas.
- Eliminados: los depósitos totales en Pulso Beacon. Ethereum dejó de actualizar el dato del que procedían, así que la cifra estaba desactualizada o era 0 en algunos bloques.

[Notas de la versión de Nimbus 26.12.1](${UPSTREAM_NOTES})`,
    de_DE: `- Aktualisiert Nimbus auf 26.12.1. Installieren Sie diese Version vor dem 7. Januar 2027, 06:27 UTC: Laut dem Nimbus-Team braucht ein Node sie, um weiter am Mainnet teilzunehmen, sobald Ethereum Attester-Slashings vorübergehend deaktiviert (EIP-8560).
- Nimbus plant jetzt das Netzwerk-Upgrade Glamsterdam im Mainnet für den 26. Januar 2027 um 14:40 UTC ein. Nethermind benötigt vorher ein eigenes Update; Version 2.3.0 plant es nicht ein.
- Behoben: Nimbus entfernte Blob-Daten nie, die abliefen, während es gestoppt war. Daten, die vor diesem Update liegen geblieben sind, bleiben auf dem Datenträger, bis Sie „Konsensdatenbank zurücksetzen“ ausführen.
- „Beacon-Puls“ zeigt den Fork und die Blob-Anzahl des neuesten Blocks auch nach Glamsterdam an.
- Behoben: Validator-Graffiti konnte Zahlen in „Beacon-Puls“ und „Konsenssynchronisierung“ verändern. Außerdem schnitt „Beacon-Puls“ Graffiti an einem Komma oder einer schließenden runden Klammer ab und zeigte Backslashes vor Anführungszeichen.
- Entfernt: „Einzahlungen gesamt“ in „Beacon-Puls“. Ethereum aktualisiert den zugrunde liegenden Wert nicht mehr; die Zahl war daher veraltet oder bei manchen Blöcken 0.

[Versionshinweise zu Nimbus 26.12.1](${UPSTREAM_NOTES})`,
    pl_PL: `- Aktualizuje Nimbus do wersji 26.12.1. Zainstaluj ją przed 7 stycznia 2027 r., godz. 06:27 UTC: według zespołu Nimbus węzeł potrzebuje jej, aby nadal uczestniczyć w sieci Mainnet, gdy Ethereum tymczasowo wyłączy attester slashings (EIP-8560).
- Nimbus ma teraz zaplanowaną aktualizację sieci Glamsterdam w sieci Mainnet na 26 stycznia 2027 r. o 14:40 UTC. Nethermind wymaga przed tym terminem własnej aktualizacji; wersja 2.3.0 jej nie planuje.
- Naprawiono: Nimbus nigdy nie usuwał danych blobów, które wygasły, gdy był zatrzymany. Dane pozostawione przed tą aktualizacją pozostają na dysku, dopóki nie uruchomisz akcji „Zresetuj bazę danych konsensusu”.
- „Puls Beacon” nadal pokazuje fork i liczbę blobów najnowszego bloku po Glamsterdam.
- Naprawiono: graffiti walidatorów mogło zmieniać liczby w „Puls Beacon” i „Synchronizacja konsensusu”. Ponadto „Puls Beacon” ucinał graffiti na przecinku lub zamykającym nawiasie okrągłym i pokazywał ukośniki odwrotne przed cudzysłowami.
- Usunięto: łączną liczbę depozytów w „Puls Beacon”. Ethereum przestało aktualizować wartość, z której pochodziła, więc liczba była nieaktualna albo dla niektórych bloków wynosiła 0.

[Informacje o wydaniu Nimbus 26.12.1](${UPSTREAM_NOTES})`,
    fr_FR: `- Met à jour Nimbus vers la version 26.12.1. Installez-la avant le 7 janvier 2027 à 06 h 27 UTC : selon l’équipe de Nimbus, un nœud en a besoin pour continuer à participer au Mainnet lorsque Ethereum désactivera temporairement les attester slashings (EIP-8560).
- Nimbus programme désormais la mise à niveau réseau Glamsterdam sur le Mainnet pour le 26 janvier 2027 à 14 h 40 UTC. Nethermind a besoin de sa propre mise à jour avant cette date ; la version 2.3.0 ne la programme pas.
- Corrigé : Nimbus ne supprimait jamais les données de blobs qui expiraient pendant son arrêt. Les données restées avant cette mise à jour demeurent sur le disque jusqu’à ce que vous exécutiez « Réinitialiser la base de données de consensus ».
- « Pouls Beacon » continue d’afficher le fork et le nombre de blobs du dernier bloc après Glamsterdam.
- Corrigé : le graffiti des validateurs pouvait modifier des chiffres dans « Pouls Beacon » et « Synchronisation du consensus ». De plus, « Pouls Beacon » coupait le graffiti à une virgule ou à une parenthèse fermante et affichait des barres obliques inverses devant les guillemets.
- Supprimé : les dépôts totaux dans « Pouls Beacon ». Ethereum a cessé de mettre à jour la valeur dont ils provenaient ; le chiffre était donc périmé, ou égal à 0 pour certains blocs.

[Notes de version de Nimbus 26.12.1](${UPSTREAM_NOTES})`,
  },
  migrations: {
    up: async () => {},
    down: IMPOSSIBLE,
  },
})
