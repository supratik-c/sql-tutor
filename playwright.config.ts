import { defineConfig, devices } from '@playwright/test'

const published = 'http://localhost:4173'
const lessons = 'http://localhost:4174'
const chrome = devices['Desktop Chrome']

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  projects: [
    { name: 'published', testMatch: 'site.test.ts', use: { ...chrome, baseURL: published } },
    { name: 'lessons', testIgnore: 'site.test.ts', use: { ...chrome, baseURL: lessons } },
  ],
  webServer: [
    // The build in dist/, with the real content.
    { command: 'npm run preview -- --port 4173 --strictPort', url: published },
    // A separate build with invented content, so that a change to a lesson cannot break a test.
    {
      command:
        'npx vite build --mode fixtures --outDir dist-test --logLevel error && ' +
        'npx vite preview --mode fixtures --outDir dist-test --port 4174 --strictPort',
      url: lessons,
    },
  ],
})
