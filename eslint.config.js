import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const adr = 'See docs/adrs/0012-folder-structure.md.'
const noReact = { regex: '^react(-dom)?(/|$)', message: `Only src/ui/ can import React. ${adr}` }

/** Prevents imports from the given folders. */
function noFolders(...names) {
  return { regex: `^(\\.\\./)+(src/)?(ui/)?(pages/)?(${names.join('|')})(/|\\.|$)`, message: adr }
}

function restrict(files, ...patterns) {
  return { files: [`${files}/**/*.{ts,tsx}`], rules: { 'no-restricted-imports': ['error', { patterns }] } }
}

export default defineConfig(
  globalIgnores(['.claude/worktrees', 'dist', 'dist-test', 'playwright-report', 'test-results']),
  js.configs.recommended,
  tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  { files: ['src/**'], languageOptions: { globals: globals.browser } },
  { files: ['*.config.*', 'pipeline/**', 'tests/**'], languageOptions: { globals: globals.node } },

  restrict('src/content', noReact, noFolders('config', 'checker', 'engine', 'progress', 'ui', 'pipeline')),
  restrict('src/progress', noReact, noFolders('config', 'content', 'checker', 'engine', 'ui', 'pipeline')),
  restrict('src/checker', noReact, noFolders('config', 'engine', 'progress', 'ui', 'pipeline')),
  restrict('src/engine', noReact, noFolders('config', 'progress', 'ui', 'pipeline')),
  restrict('pipeline', noReact, noFolders('config', 'progress', 'ui')),
  restrict('src/ui', noFolders('pipeline'), { ...noFolders('content'), allowTypeImports: true }),
  // Add the folder of each new page to this list.
  restrict(
    'src/ui/pages',
    noFolders('pipeline', 'home', 'lesson', 'not-found'),
    { ...noFolders('content'), allowTypeImports: true },
  ),
)
