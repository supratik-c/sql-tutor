# Content pipeline

**Status:** Draft (2026-12-24). Changed on 2026-12-30: a separate part now loads the sample databases.
**Needs:** [result-check.md](result-check.md), because the pipeline uses the same check
**Decisions:** [ADR 0004](../adrs/0004-content-pipeline.md), [ADR 0007](../adrs/0007-lesson-format.md)

## Goal

The owner can add or change a lesson with only content files. An error in the content stops the publication and names the file.

## Scope

**Included:** the validation of the lessons, the content tests, and the content data for the site.

**Not included:** the check of the sample databases, which is [complete](../../pipeline/check-databases.ts), and the real tables and lessons, which have their own plans. This plan uses small test content.

## Details

- `npm run content` checks the sample databases now. This plan adds the lessons. `npm run build` already runs this command.
- A Vite plugin gives the same validated content to the site. In development, a changed content file updates the page.
- The `yaml` package reads the questions. The `zod` package validates them and supplies the TypeScript types.

The content folder is an input of the pipeline and of the Vite plugin. The [test rules](../../AGENTS.md#test-rules) do not permit tests that read `content/`, so the tests use `tests/fixtures/content/`:

- This folder contains one small, valid example with invented content.
- Each test for an error changes one file in a temporary copy of this folder.
- The browser tests for lessons use a separate build with this content. The published build contains only the real content.

The validation reports these errors:

| Files | Errors |
| --- | --- |
| All, except `databases/` | Unknown file or folder |
| Lesson | Missing `lesson.md`, no questions, or two lessons or questions with the same number |
| Question | Unknown field, missing field, `id` that exists two times, or unknown table in `tables` |
| Question | An `order_by` column that is not in the result |
| Question | A solution that fails, or a wrong answer that passes |

Each message contains the file path, the problem, and the PostgreSQL error, if there is one.

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| The solution returns no rows | The pipeline reports an error, because almost any wrong filter could then pass. |
| Several errors at the same time | The pipeline reports all of them, not only the first one. In a sample database, only the first load error appears, because it can cause others. |

## Steps

1. Read and validate the files.
2. Run the lessons.
3. Add the Vite plugin.

## Done when

- [ ] A test with incorrect content exists for each error above, and verifies the file path and the type of error (Vitest).
- [ ] A new lesson in the test content appears on the site without a change to the code (Playwright).
- [ ] The complete run for the first lessons needs less than 30 seconds (workflow log).

## Documents to update

- `README.md`: how to add a lesson

## Open questions

None.
