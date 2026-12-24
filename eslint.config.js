import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'
import hooks from 'eslint-plugin-react-hooks'
import refresh from 'eslint-plugin-react-refresh'
import prettier from 'eslint-config-prettier'
import globals from 'globals'

export default defineConfig(
  globalIgnores([
    'dist/**',
    '.wrangler/**',
    'coverage/**',
    'test-results/**',
    'playwright-report/**',
  ]),
  js.configs.recommended,
  { files: ['scripts/**/*.mjs'], languageOptions: { globals: globals.node } },
  tseslint.configs.recommended,
  {
    files: ['src/**/*.{tsx,ts}'],
    languageOptions: { globals: globals.browser },
    extends: [hooks.configs.flat.recommended, refresh.configs.vite],
  },
  prettier,
)
