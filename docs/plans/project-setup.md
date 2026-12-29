# Project setup

**Status:** In progress (2026-12-29)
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

- **Unit test** in `tests/unit/routes.test.ts`: `parseRoute` separates the home address from an unknown address.
- **Browser test** in `tests/e2e/site.test.ts`: the built page shows a main heading and causes no uncaught error. The test does not verify the text.

### Files

We tested these files together in a temporary copy of the project on 2026-12-29.

| File | Content |
| --- | --- |
| `index.html` | An empty `root` element and the script `src/ui/main.tsx` |
| `src/ui/main.tsx` | Loads the shared styles and starts `App` in strict mode |
| `src/ui/App.tsx` | Selects the page, and selects again after a `hashchange` event |
| `src/ui/routes.ts` | `parseRoute(hash: string): Route`. The type `Route` has a `page` field with the value `home` or `not-found`. The lesson page adds its own value later. |
| `src/ui/pages/home/HomePage.tsx` | The present text of `index.html` |
| `src/ui/pages/not-found/NotFoundPage.tsx` | A message and a link to `#/` |
| `src/ui/styles/tokens.css`, `base.css` | One font and one page margin |
| `tsconfig.json` | One configuration for `src/`, `tests/`, and the configuration files. TypeScript only checks the types, and Vite creates the output. |
| `vite.config.ts` | Add the React plugin and the folder for the unit tests |
| `playwright.config.ts` | Chromium only. Playwright starts `npm run preview` on port 4173. |
| `eslint.config.js` | The recommended rules, the React Hooks rules, and the import table of ADR 0012 |
| `.github/workflows/publish-pages.yml` | The jobs `test` and `publish` |

### Tools and commands

| Tool | Use |
| --- | --- |
| npm, with a lock file | Packages |
| Vite, React, TypeScript in strict mode | Site |
| Vitest | Fast tests in Node.js |
| Playwright with Chromium | Browser tests |
| ESLint with the React Hooks rules | Finds common errors in generated code |

TypeScript stays at version 6, because `typescript-eslint` still needs it. Update to version 7 when `typescript-eslint` [works with version 7 alone](https://github.com/typescript-eslint/typescript-eslint/issues/13496). Do not use the `ignoreDeprecations` option, because version 7 removed the options that it permits.

The file [.npmrc](../../.npmrc) contains the security settings for npm and their reasons.

| Command | Action |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run lint` | Runs ESLint |
| `npm test` | Runs the unit tests one time |
| `npm run build` | Checks the types, and then builds the site in `dist/` |
| `npm run test:e2e` | Runs the browser tests on the build in `dist/`. Run `npm run build` first. |

ESLint replaces the full options of a rule when two configurations apply to one file. Therefore, the configuration for `src/ui/pages/` must repeat the limits for `src/ui/`.

### Workflow

The GitHub Actions workflow has two jobs:

1. `test`, for each push and pull request: install, lint, run the unit tests, build with the type check, and run the browser tests on the build. On a push to `main`, the job also uploads the tested build.
2. `publish`, only for a push to `main` and only after `test` passes: publish the uploaded build to GitHub Pages. A merge is also a push.

Runs of one branch wait for each other. Otherwise, a slow run of an older commit could replace a newer version of the site.

Security of the workflow (confirmed by the owner on 2026-12-29):

- Install with `npm ci`, and then run `npm audit signatures`.
- Pin each action to a full commit hash. Write the version in a comment.
- Give each job only the permissions that it needs. `test` can only read the code. Only `publish` can write to GitHub Pages.
- Do not keep the GitHub token in the copy of the code, and do not use a package cache.

| Action | Version | Commit |
| --- | --- | --- |
| `actions/checkout` | v7.0.1 | `3d3c42e5aac5ba805825da76410c181273ba90b1` |
| `actions/setup-node` | v7.2.0 | `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` |
| `actions/upload-pages-artifact` | v5.0.1 | `184611a949513b20f61dfa428290541c8711cfdf` |
| `actions/deploy-pages` | v5.0.1 | `368f82528645a54fb793d4d04e342629a3f51346` |

`actions/setup-node` reads the Node.js version from `package.json`, not from `.nvmrc`. The file `.nvmrc` contains only the major version, so the runner could select a version that `devEngines` does not permit.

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

The site, the tests, the lint rules, the workflow file, and the README commands exist since 2026-12-29. On the same day, the owner selected "GitHub Actions" as the source in the GitHub Pages settings. These steps remain:

1. Push a branch with a failed test, and read the result of the workflow.
2. Correct the test, and merge to `main`.
3. Complete the list in "Done when".

## Done when

- [ ] A merge to `main` publishes the page (open the public address).
- [ ] A failed test prevents publication (test this on a branch and with the workflow conditions).
- [x] An import of React or of `src/ui/` in `src/engine/` causes a lint error (lint).
- [ ] An unknown `#` address shows the "not found" page (manual step).
- [x] The README explains how to install, run, and test the project (follow the steps in a new copy).

## Documents to update

- `README.md`: the commands, and the installation of Chromium for the browser tests
- [product-index.md](../product-index.md): links from each part to its folder

## Open questions

None.
