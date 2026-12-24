import { defineConfig } from '@playwright/test'
const baseURL = 'http://127.0.0.1:4173'
export default defineConfig({
  // Evita saturar o navegador durante as análises de acessibilidade.
  workers: 2,
  testDir: 'tests/e2e',
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
    timeout: 60000,
  },
  use: { baseURL },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
})
