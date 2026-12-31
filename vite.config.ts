import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { contentPlugin } from './pipeline/content-plugin.ts'

export default defineConfig({
  // Relative addresses let one build work in a subfolder (GitHub Pages) and at the root (Cloudflare).
  base: './',
  plugins: [react(), contentPlugin('content')],
  // PGlite needs the next two settings.
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['@electric-sql/pglite'] },
  test: { include: ['tests/unit/**/*.test.ts'] },
})
