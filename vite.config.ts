import { defineConfig } from 'vite'

export default defineConfig({
  // Relative addresses let one build work in a subfolder (GitHub Pages) and at the root (Cloudflare).
  base: './',
  // PGlite needs the next two settings.
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['@electric-sql/pglite'] },
})
