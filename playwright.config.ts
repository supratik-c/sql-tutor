import { defineConfig, devices } from '@playwright/test'

const url = 'http://localhost:4173'

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  use: { baseURL: url },
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
  // The tests use the build in dist/.
  webServer: { command: 'npm run preview -- --port 4173 --strictPort', url },
})
