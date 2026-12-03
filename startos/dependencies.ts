import { sdk } from './sdk'
import { i18n } from './i18n'
const execution = sdk.Dependency.required('nethermind', {
  description: i18n('Provides the authenticated Ethereum execution engine.'),
  metadata: {
    title: 'Nethermind',
    icon: 'https://raw.githubusercontent.com/Start9-Community/nethermind-startos/14d17096dfc136bfe291a89c52998a0f4fdd0330/icon.png',
  },
  versionRange: '>=2.3.0:0',
  kind: 'running',
  healthChecks: ['nethermind'],
})
export const dependencies = sdk.Dependencies.of().addDependency(execution)
