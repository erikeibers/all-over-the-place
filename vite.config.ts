import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => {
  const pages = mode === 'pages'
  const ai = mode === 'ai'
  return {
    plugins: [
      react(),
      tailwindcss(),
      !pages &&
        cloudflare({
          config: ai
            ? {
                ai: { binding: 'AI', remote: true },
                ratelimits: [
                  {
                    name: 'OUTFIT_LIMIT',
                    namespace_id: '1001',
                    simple: { limit: 6, period: 60 },
                  },
                ],
              }
            : undefined,
        }),
    ],
    base: pages ? '/all-over-the-place/' : '/',
    build: {
      license: { fileName: 'licenses.md' },
      ...(pages && { outDir: 'dist/pages' }),
    },
  }
})
