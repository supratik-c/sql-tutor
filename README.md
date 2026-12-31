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
| `npm run content` | Checks all the files in `content/`, runs the SQL of the lessons, and reports the errors |
| `npm run build` | Checks the types and the content, and builds the site in `dist/` |
| `npm run preview` | Shows the build |
| `npm run test:e2e` | Runs the browser tests on the build |

The browser tests need Chromium. Install it one time, and again after each update of Playwright:

```bash
npx playwright install --only-shell --no-remove chromium
```

If a system library is missing, add `--with-deps` to the command. This option needs administrator rights.

Before you run the browser tests, run `npm run build`. One test uses the files in `dist/`. The tests of the lesson page create a separate build in `dist-test/`, with the invented content in `tests/fixtures/content/`.

## Add a lesson

A new lesson needs only content files. [ADR 0007](docs/adrs/0007-lesson-format.md) describes the format and each field.

1. Create a folder in `content/lessons/`, such as `03-order-by`. The number sets the position of the lesson.
2. Write the explanation in `lesson.md`.
3. Write the title, the database, and the questions in `lesson.yaml`.
4. If the lesson needs extra tables or rows, create them in `setup.sql`.
5. Run `npm run content`, and correct each error that it reports.

The home page then shows the lesson. If `npm run dev` runs, the page updates when you save a file. It does not run the SQL of the lesson, so step 5 is still necessary.
