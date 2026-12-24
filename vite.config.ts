import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => {
  const pages = mode === 'pages'
  return {
    plugins: [react(), tailwindcss(), !pages && cloudflare()],
    base: pages ? '/all-over-the-place/' : '/',
    build: pages ? { outDir: 'dist/pages' } : {},
  }
})
