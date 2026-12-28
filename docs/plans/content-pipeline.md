# Content pipeline

**Status:** Draft (2026-12-24)
**Needs:** [sql-engine-and-check.md](sql-engine-and-check.md), because the pipeline uses the same check
**Decisions:** [ADR 0004](../adrs/0004-content-pipeline.md), [ADR 0007](../adrs/0007-lesson-format.md)

## Goal

The owner can add or change a lesson with only content files. An error in the content stops the publication and names the file.

## Scope

**Included:** the validation, the content tests, and the content data for the site.

**Not included:** the real tables and lessons, which have their own plans. This plan uses small test content.

## Details

- `npm run content` validates and tests all the content. The GitHub Actions workflow runs it before the build.
- A Vite plugin gives the same validated content to the site. In development, a changed content file updates the page.
- The `yaml` package reads the questions. The `zod` package validates them and supplies the TypeScript types.
- PostgreSQL loads the CSV files, as [ADR 0004](../adrs/0004-content-pipeline.md) describes. No CSV package is necessary.
- The load order of the tables is their creation order in the database. The pipeline reads this order from PostgreSQL, so nobody must list it.
- [sql-engine-and-check.md](sql-engine-and-check.md) contains the results of our tests with `COPY` and the load order.

The content folder is an input of the pipeline and of the Vite plugin. The [test rules](../../AGENTS.md#test-rules) do not permit tests that read `content/`, so the tests use `tests/fixtures/content/`:

- This folder contains one small, valid example with invented content.
- Each test for an error changes one file in a temporary copy of this folder.
- The browser tests for lessons use a separate build with this content. The published build contains only the real content.

The validation reports these errors:

| Files | Errors |
| --- | --- |
| All | Unknown file or folder |
| Database | A table without a CSV file, a CSV file without a table, or different files in `data/` and `data-hidden/` |
| Lesson | Missing `lesson.md`, no questions, or two lessons or questions with the same number |
| Question | Unknown field, missing field, `id` that exists two times, or unknown table in `tables` |
| Question | An `order_by` column that is not in the result |
| Question | A solution that fails, or a wrong answer that passes, with the visible data |
| Question | A solution that fails with the hidden data |

Each message contains the file path, the problem, and the PostgreSQL error, if there is one.

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| A wrong answer passes with the visible data, but fails with the hidden data | This is a valid test. The question passes. |
| The solution returns no rows | The pipeline reports an error, because almost any wrong filter could then pass. |
| Windows line ends in a CSV file | The file loads correctly. |
| A date such as `04/03/2007` in a CSV file | The pipeline reports an error. PostgreSQL normally accepts this date and reads the month first. The setting `datestyle = 'ISO, YMD'` before each load prevents this. |
| Several errors at the same time | The pipeline reports all of them, not only the first one. |

## Steps

1. Read and validate the files.
2. Load the databases and run the lessons.
3. Add the Vite plugin.
4. Add the command to the workflow.

## Done when

- [ ] A test with incorrect content exists for each error above, and verifies the file path and the type of error (Vitest).
- [ ] A new lesson in the test content appears on the site without a change to the code (Playwright).
- [ ] The complete run for the first lessons needs less than 30 seconds (workflow log).

## Documents to update

- `README.md`: how to add a lesson

## Open questions

None.
