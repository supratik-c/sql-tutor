# Project setup

**Status:** Draft (2026-12-24)
**Needs:** Nothing
**Decisions:** [ADR 0005](../adrs/0005-site-build.md), [ADR 0006](../adrs/0006-ui-library.md), [ADR 0011](../adrs/0011-hosting.md), [ADR 0012](../adrs/0012-folder-structure.md)

## Goal

Each merge to the `main` branch is tested and published automatically. All later features start from this base.

## Scope

**Included:** the project files, the test tools, the pipeline in GitHub Actions, and an almost empty page on GitHub Pages.

**Not included:** the SQL engine, the lesson content, the design of the site, and Cloudflare.

## Details

[ADR 0012](../adrs/0012-folder-structure.md) defines the folders, the permitted imports, the pages, and the location of the styles. This plan creates only the folders that it needs: `src/ui/` and `tests/`. ESLint enforces the imports with its `no-restricted-imports` rule.

This plan creates the first screens:

- A home page with the present text of `index.html`
- A "not found" page with a link to the home page
- `tokens.css` and `base.css`, with only the minimum values, because the design is not in the scope

The [test rules](../../AGENTS.md#test-rules) define what to test. Vitest reads only `tests/unit/`, and Playwright reads only `tests/e2e/`. Start with one file for each module, such as `checker.test.ts`.

This plan adds one test of each type:

- **Unit test:** the function that reads the `#` address reports an unknown address.
- **Browser test:** the built page loads without an error. The test does not verify the text.

| Tool | Use |
| --- | --- |
| npm, with a lock file | Packages |
| Vite, React, TypeScript in strict mode | Site |
| Vitest | Fast tests in Node.js |
| Playwright with Chromium | Browser tests |
| ESLint with the React Hooks rules | Finds common errors in generated code |

TypeScript stays at version 6, because `typescript-eslint` still needs it. Update to version 7 when `typescript-eslint` [works with version 7 alone](https://github.com/typescript-eslint/typescript-eslint/issues/13496). Do not use the `ignoreDeprecations` option, because version 7 removed the options that it permits.

The file [.npmrc](../../.npmrc) contains the security settings for npm and their reasons.

Commands: `npm run dev`, `npm run lint`, `npm test`, `npm run test:e2e`, and `npm run build`.

The GitHub Actions workflow has these steps:

1. For each push and pull request: install, lint, check types, run the tests, build, and run the browser tests on the build.
2. For each merge or push to `main`: publish the tested build to GitHub Pages.

Security of the workflow (proposal, not confirmed by the owner):

- Install with `npm ci`, and then run `npm audit signatures`.
- Pin each action to a full commit hash.
- Give each job only the permissions that it needs. Only the publication job can write to GitHub Pages.

Known settings for Vite, from our tests with PGlite:

- `base: './'`, so that one build works on both hosts
- `worker: { format: 'es' }`
- `optimizeDeps: { exclude: ['@electric-sql/pglite'] }`

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| A test fails on `main` | The workflow does not publish. The earlier version stays online. |
| Someone opens the site with an unknown `#` address | The site shows the "not found" page with a link to the home page. |
| Someone opens an unknown path without a `#`, such as `/abc` | GitHub Pages shows its own 404 page. |

## Steps

1. Create the project files and the empty page. The npm files and the packages exist since 2026-12-28. The page, the Vite configuration, `npm run build`, and `npm run preview` also exist. The other tool configuration and commands do not exist yet. These tasks remain:
   - Create `src/ui/main.tsx`, `App.tsx`, `routes.ts`, the two pages, and the shared styles.
   - Move the text of `index.html` to the home page.
2. Add the lint rules and the two tests from "Details".
3. Add the workflow.
4. The owner selects "GitHub Actions" as the source in the GitHub Pages settings.

## Done when

- [ ] A merge to `main` publishes the page (open the public address).
- [ ] A failed test prevents publication (test this on a branch and with the workflow conditions).
- [ ] An import of React or of `src/ui/` in `src/engine/` causes a lint error (lint).
- [ ] An unknown `#` address shows the "not found" page (manual step).
- [ ] The README explains how to install, run, and test the project (follow the steps in a new copy).

## Documents to update

- `README.md`: the commands. The last sentence of the introduction is incomplete, so ask the owner for the correct text.
- [product-index.md](../product-index.md): links from each part to its folder

## Open questions

None.
