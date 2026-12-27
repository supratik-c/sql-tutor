# 0011: Hosting

**Status:** Accepted (2026-12-24)

## Context

The site is a set of static files. The owner will register a domain with Cloudflare.

## Decision

- **Development:** GitHub Pages, published by GitHub Actions.
- **Production, later:** Cloudflare, with the domain also registered there.

Use the same build for both hosts. The build uses relative file addresses, because GitHub Pages serves the site from a subfolder and Cloudflare from the root.

## Alternatives

- **Only GitHub Pages:** one service less, but the owner wants the domain and the site in one place.
- **Only Cloudflare:** no change of address later, but it needs the account and the domain now.

## Consequences

- We tested one Vite build with PGlite and `#` addresses under a subfolder and under the root. Both worked.
- The browser saves progress for each site address. Progress from the development site does not move to production, unless the learner uses the export file.
- All the GitHub Pages sites of one account share the same browser storage. The progress store must use a name that is unique to this site.
- A file on Cloudflare Pages can have a [maximum size of 25 MiB](https://developers.cloudflare.com/pages/platform/limits/). The largest PGlite file is about 9 MiB.
