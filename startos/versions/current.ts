import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '26.10.2:1',
  releaseNotes: {
    en_US:
      'Align hardware requirements and resource warnings with Nethermind: raise minimum RAM requirement to 32 GB (24 GiB floor, excluding 16 GB devices from future updates), update Marketplace tile/description and Settings warning banner with 32 GB minimum / 64 GB preferred RAM and 2 TB+ SSD stack guidance, and fix the low-RAM peer/cache scaling threshold (< 20 GiB).',
    es_ES:
      'Alinea los requisitos de hardware y avisos de recursos con Nethermind: eleva la RAM mínima a 32 GB (umbral de 24 GiB, excluyendo dispositivos de 16 GB de futuras actualizaciones), actualiza la tienda y el aviso en Ajustes con 32 GB mínimos / 64 GB recomendados y SSD de 2 TB+ para la pila completa, y corrige el umbral de RAM baja (< 20 GiB).',
    de_DE:
      'Gleicht Hardwareanforderungen und Ressourcenhinweise an Nethermind an: hebt die RAM-Mindestanforderung auf 32 GB (24 GiB Grenze, schließt 16-GB-Geräte von künftigen Updates aus), aktualisiert Marketplace und Einstellungs-Warnung auf 32 GB Minimum / 64 GB bevorzugt und 2-TB+-SSD für den Gesamtstack und korrigiert die Low-RAM-Schwelle (< 20 GiB).',
    pl_PL:
      'Wyrównuje wymagania sprzętowe i ostrzeżenia o zasobach z Nethermind: podnosi minimalne wymaganie RAM do 32 GB (próg 24 GiB, wykluczając urządzenia 16 GB z dalszych aktualizacji), aktualizuje opis w Marketplace i ostrzeżenie w Ustawieniach (min. 32 GB / zalecane 64 GB RAM, SSD 2 TB+ dla całego stosu) oraz poprawia próg niskiego RAM (< 20 GiB).',
    fr_FR:
      'Aligne les exigences matérielles et avertissements sur Nethermind : relève la RAM minimale à 32 Go (seuil de 24 Gio, excluant les appareils 16 Go des prochaines mises à jour), met à jour le Marketplace et la bannière Paramètres (32 Go min. / 64 Go recommandés, SSD 2 To+ pour la pile complète) et corrige le seuil de faible RAM (< 20 Gio).',
  },
  migrations: { up: async () => {}, down: IMPOSSIBLE },
})
