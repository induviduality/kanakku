import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      'react-hooks/set-state-in-effect': 'off',
    },
  },
  {
    files: ['src/designs/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': ['error', {
        paths: [
          { name: '@tanstack/react-query', allowTypeImports: true, message: 'Fetch and mutate in feature controllers.' },
        ],
        patterns: [
          { group: ['**/api/**', '**/lib/api-client', '**/lib/toast', '**/lib/period-context'], allowTypeImports: true, message: 'Pass data, actions and status through the renderer contract.' },
        ],
      }],
    },
  },
  {
    files: ['src/ui/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': ['error', {
        paths: [
          { name: '@tanstack/react-query', message: 'Query financial data in feature controllers.' },
        ],
        patterns: [
          { group: ['**/api/**', '**/features/**', '**/designs/**', '**/lib/api-client', '**/lib/period-context'], message: 'Shared UI must remain domain and theme independent.' },
        ],
      }],
    },
  },
  {
    files: ['src/components/*/**/*.tsx', 'src/pages/**/*.tsx'],
    ignores: ['**/*.test.tsx', 'src/pages/Dashboard.tsx'],
    rules: {
      '@typescript-eslint/no-restricted-imports': ['error', {
        paths: [
          { name: '@tanstack/react-query', allowTypeImports: true, message: 'Fetch and mutate in feature controllers.' },
        ],
        patterns: [
          { group: ['**/api/**', '**/lib/api-client'], allowTypeImports: true, message: 'Domain presentation receives data and actions from controllers.' },
          { group: ['**/designs/**'], message: 'Composition uses semantic classes; only structural layout registration selects a theme renderer.' },
        ],
      }],
    },
  },
  {
    files: ['src/features/**/use*Controller.ts', 'src/ui/**/use*Controller.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': ['error', {
        patterns: [
          { group: ['**/designs/**', '**/components/**', '**/ui/atoms/**', '**/ui/molecules/**', '**/ui/templates/**'], allowTypeImports: true, message: 'Controllers must remain presentation-independent.' },
        ],
      }],
    },
  },
])
