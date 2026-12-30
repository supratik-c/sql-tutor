# SQL Tutor

A free, open-source SQL training website with tiered questions that build understanding of working with databases from foundations through to advanced concepts.

## Set up

You need [nvm](https://github.com/nvm-sh/nvm). Run these commands in the main folder of the project:

1. Run `nvm install` to install and select the Node.js version from `.nvmrc`.
2. Run `npm ci` to install the exact packages from the lock file.

If npm reports the error `EBADDEVENGINES`, run `nvm use` and try again.

## Run and test

To start the development server, run `npm run dev`. Then open the address that the command shows.

| Command | Action |
| --- | --- |
| `npm run lint` | Finds common errors and imports that are not permitted |
| `npm test` | Runs the unit tests |
| `npm run content` | Loads the sample databases in `content/` and reports errors in their files |
| `npm run build` | Checks the types and the content, and builds the site in `dist/` |
| `npm run preview` | Shows the build |
| `npm run test:e2e` | Runs the browser tests on the build |

The browser tests need Chromium. Install it one time, and again after each update of Playwright:

```bash
npx playwright install --only-shell --no-remove chromium
```

If a system library is missing, add `--with-deps` to the command. This option needs administrator rights.

Before you run the browser tests, run `npm run build`. The tests use the files in `dist/`.
