// Las historias de los componentes y de las pantallas, ejecutadas como pruebas en un navegador:
// sus pasos de teclado y el complemento de accesibilidad. Lo usa el check «accessibility».
// `npm test` no lo toca: son las pruebas de lógica.
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { fileURLToPath } from 'node:url'
import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from '../../vite.config.ts'

const root = fileURLToPath(new URL('../..', import.meta.url))
// Del proyecto se aprovechan los complementos y el alias; las pruebas son otras.
const { test: _unitTests, ...project } = viteConfig

export default mergeConfig(
  project,
  defineConfig({
    root,
    plugins: [storybookTest({ configDir: fileURLToPath(new URL('../../.storybook', import.meta.url)) })],
    test: {
      name: 'storybook',
      browser: {
        enabled: true,
        headless: true,
        screenshotFailures: false,
        // En tu ordenador usa Google Chrome; en GitHub, el Chromium que instala Playwright.
        provider: playwright({ launchOptions: process.env.CI ? {} : { channel: 'chrome' } }),
        instances: [{ browser: 'chromium' }],
      },
    },
  }),
)
