import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '26.11.2:0',
  releaseNotes: {
    en_US: 'Initial release of Nimbus 26.11.2 for StartOS.',
    es_ES: 'Versión inicial de Nimbus 26.11.2 para StartOS.',
    de_DE: 'Erstveröffentlichung von Nimbus 26.11.2 für StartOS.',
    pl_PL: 'Pierwsze wydanie Nimbus 26.11.2 dla StartOS.',
    fr_FR: 'Première version de Nimbus 26.11.2 pour StartOS.',
  },
  migrations: { up: async () => {}, down: IMPOSSIBLE },
})
