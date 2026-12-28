import { setupManifest } from '@start9labs/start-sdk'
import { short, long } from './i18n'
export const manifest = setupManifest({
  id: 'nimbus',
  title: 'Nimbus',
  license: 'MIT OR Apache-2.0',
  packageRepo: 'https://github.com/Start9-Community/nimbus-startos',
  upstreamRepo: 'https://github.com/status-im/nimbus-eth2',
  marketingUrl: 'https://nimbus.team/',
  donationUrl: null,
  description: { short, long },
  hardwareRequirements: {
    // Below 32 GiB so 32 GB hosts whose iGPU carve-out lowers reported RAM still qualify.
    ram: 24 * 1024 ** 3,
  },
  sharedVolumes: true,
  volumes: ['config', 'chain'],
  images: {
    nimbus: {
      source: {
        dockerTag:
          'statusim/nimbus-eth2:multiarch-v26.12.1@sha256:e8eafb65763b28862d7051830e73e128a28678608502a6f1b0c3c14aab5aa942',
      },
      arch: ['x86_64', 'aarch64'],
      emulateMissing: false,
    },
  },
})
