import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { contentPlugin } from './pipeline/content-plugin.ts'

export default defineConfig(({ mode }) => ({
  // Relative addresses let one build work in a subfolder (GitHub Pages) and at the root (Cloudflare).
  base: './',
  // The browser tests use the mode "fixtures". See playwright.config.ts.
  plugins: [react(), contentPlugin(mode === 'fixtures' ? 'tests/fixtures/content' : 'content')],
  // PGlite needs the next two settings.
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['@electric-sql/pglite'] },
  test: { include: ['tests/unit/**/*.test.ts'] },
}))
