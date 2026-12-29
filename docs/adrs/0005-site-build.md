# 0005: Site build

**Status:** Accepted (2026-12-24). Changed on 2026-12-29: added the limit for the TypeScript version.

## Context

The site is static. The build knows all the lessons in advance.
The priorities are simplicity, maintenance, and performance. Search engine results are not a requirement.
The SQL engine needs about 2 seconds to start on each full page load.

## Decision

Use Vite and TypeScript to build a single-page application.
Put the lesson address after a `#`, for example `/#/lessons/select`.

- One lesson view reads the lesson name from the address and builds the lesson from the content files.
- The address uses the lesson name, not its number. A new lesson then does not break old links or saved progress.
- The engine starts one time and continues to run when the learner changes lesson.
- The browser does not send the text after `#` to the host. Direct links therefore work on any static host without configuration.

## Alternatives

| Page structure | Advantage | Disadvantage |
| --- | --- | --- |
| Separate pages | Each lesson has its own HTML file. | Each change of lesson restarts the engine. |
| Separate pages with navigation in the browser | Good for search engines. The engine can continue to run. | Needs a larger framework and more build steps, for a benefit that we do not need. |
| Single page with a query, such as `/?lesson=select` | Works on any static host without configuration. | A normal link reloads the page and restarts the engine. We need extra code to prevent this. |
| Single page with normal addresses, such as `/lessons/select` | Tidy addresses | The host must return `index.html` for each unknown address. [Cloudflare Pages does this by default](https://developers.cloudflare.com/pages/configuration/serving-pages/). GitHub Pages needs a copy of `index.html` with the name `404.html`. |

## Consequences

- Any UI library can work with this structure. See [ADR 0006](0006-ui-library.md).
- A reload, or a link that opens a new tab, starts the engine again.
- The page shows nothing until its JavaScript loads. The engine start is a much longer delay, so this matters less.
- If search engine results become important, we must review this decision.
- TypeScript stays at version 6, because `typescript-eslint` still needs it. Update to version 7 when `typescript-eslint` [works with version 7 alone](https://github.com/typescript-eslint/typescript-eslint/issues/13496). Do not use the `ignoreDeprecations` option, because version 7 removed the options that it permits.
