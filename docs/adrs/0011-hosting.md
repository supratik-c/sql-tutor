# 0011: Hosting

**Status:** Accepted (2026-12-24). Changed on 2026-12-29: added the rules for publication.

## Context

The site is a set of static files. The owner will register a domain with Cloudflare.

## Decision

- **Development:** GitHub Pages, published by GitHub Actions.
- **Production, later:** Cloudflare, with the domain also registered there.

Use the same build for both hosts. The build uses relative file addresses, because GitHub Pages serves the site from a subfolder and Cloudflare from the root.

### Publication

The [workflow](../../.github/workflows/publish-pages.yml) tests each push and pull request. It publishes only from `main`, and only the build that passed the tests.

Obey these security rules when you change the workflow:

- Install with `npm ci`, and then run `npm audit signatures`.
- Pin each action to a full commit hash. Write the version in a comment.
- Give each job only the permissions that it needs. Only the job that publishes can write to GitHub Pages.
- Do not keep the GitHub token in the copy of the code, and do not use a package cache.

## Alternatives

- **Only GitHub Pages:** one service less, but the owner wants the domain and the site in one place.
- **Only Cloudflare:** no change of address later, but it needs the account and the domain now.

## Consequences

- We tested one Vite build with PGlite and `#` addresses under a subfolder and under the root. Both worked.
- No automatic test loads the site from a subfolder. After a change to the `base` setting of Vite, open the public address to verify it.
- The browser saves progress for each site address. Progress from the development site does not move to production, unless the learner uses the export file.
- All the GitHub Pages sites of one account share the same browser storage. The progress store must use a name that is unique to this site.
- A file on Cloudflare Pages can have a [maximum size of 25 MiB](https://developers.cloudflare.com/pages/platform/limits/). The largest PGlite file is about 9 MiB.
