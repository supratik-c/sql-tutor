# Content pipeline

**Status:** Draft (2026-12-24). Changed on 2026-12-30: a separate part now loads the sample databases. Changed on 2026-12-31: added the setup of a question.
**Needs:** the result check ([complete](README.md#tracker)), because the pipeline uses the same check
**Decisions:** [ADR 0004](../adrs/0004-content-pipeline.md), [ADR 0007](../adrs/0007-lesson-format.md)

## Goal

The owner can add or change a lesson with only content files. An error in the content stops the publication and names the file.

## Scope

**Included:** the validation of the lessons, the content tests, and the content data for the site.

**Not included:** the check of the sample databases, which is [complete](../../pipeline/check-databases.ts), and the real tables and lessons, which have their own plans. This plan uses small test content.

## Details

- `npm run content` checks the sample databases now. This plan adds the lessons. `npm run build` already runs this command.
- The owner decided on 2026-12-30 to do as much work as possible in the build. A Vite plugin therefore supplies all the content to the site: the lessons and the sample databases.
- The plugin converts the YAML to objects and the Markdown to HTML. The site contains no package for YAML or Markdown.
- The plugin and `npm run content` use the same code to read and validate the files. Only `npm run content` runs the SQL, because this is slow. In development, a changed content file updates the page.
- The plugin receives the content folder as an input, so that a test can use a different folder.
- The plugin does not put `wrong_answers` in the site, because only the pipeline uses them.
- The plugin replaces the imports in [sample-databases.ts](../../src/ui/sample-databases.ts). The input of the engine does not change.
- The setup of a question is a list: `setup.sql`, if it exists, and then the solutions of the earlier questions in order. The shared code builds this list for each question, and the plugin supplies it to the site. The pipeline and the site therefore always have the same [start state](../adrs/0007-lesson-format.md#start-state-of-a-question).
- For each solution and each wrong answer, the pipeline makes a new copy of the sample database, runs the setup, and calls [submit](../../src/engine/submit.ts). The site does the same.
- The `yaml` package reads the questions. The `zod` package validates them and supplies the TypeScript types.

The content folder is an input of the pipeline and of the Vite plugin. The [test rules](../../AGENTS.md#test-rules) do not permit tests that read `content/`, so the tests use `tests/fixtures/content/`:

- This folder contains one small, valid example with invented content.
- Each test for an error changes one file in a temporary copy of this folder.
- The [lesson page](README.md#notes-for-features-without-a-plan) adds the browser tests for lessons, because they need that page.

The validation reports these errors:

| Files | Errors |
| --- | --- |
| All, except `databases/` | Unknown file or folder |
| Lesson | Missing `lesson.md`, no questions, or two lessons or questions with the same number |
| Question | Unknown field, missing field, `id` that exists two times, or unknown table in `tables` |
| Question | An `order_by` column that is not in the result |
| Lesson | A `setup.sql` that fails |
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
3. Add the Vite plugin for the lessons and the sample databases, and remove the imports from `sample-databases.ts`.

## Done when

- [ ] A test with incorrect content exists for each error above, and verifies the file path and the type of error (Vitest).
- [ ] The plugin output for the test content contains the lesson, its questions, and the sample database, but not `wrong_answers` (Vitest).
- [ ] The complete run for the first lessons needs less than 30 seconds (workflow log).

## Documents to update

- `README.md`: how to add a lesson

## Open questions

None.
