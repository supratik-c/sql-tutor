# Lesson page, first version

**Status:** In progress. The owner approved this plan on 2026-12-31.
**Needs:** the content pipeline ([complete](README.md#tracker)) and the [first lessons](first-lessons.md)
**Decisions:** [ADR 0005](../adrs/0005-site-build.md), [ADR 0006](../adrs/0006-ui-library.md), [ADR 0007](../adrs/0007-lesson-format.md), [ADR 0008](../adrs/0008-run-and-submit.md), [ADR 0012](../adrs/0012-folder-structure.md)

## Goal

A learner can open a lesson from the home page, answer its questions, and continue to the next question and the next lesson.

## Scope

**Included:**

- The Vite plugin that supplies the content to the site
- One page template for all the lessons
- Links to the lessons on the home page
- The removal of the temporary query box

**Not included:** the CodeMirror editor, the difference view, the table panel, the progress store, the improvements for [accessibility](accessibility.md), and the other parts of the home page. The [tracker](README.md#tracker) lists them.

## Details

### Content for the site

The owner decided on 2026-12-30 to do as much work as possible in the build. A Vite plugin therefore supplies all the content: the lessons and the sample databases.

- The plugin uses [readLessons](../../pipeline/read-lessons.ts), which reads and validates the files. Its result contains the inputs of `submit` and `reset`, so the site has the same start state as the pipeline. If a file is incorrect, the build stops. The plugin does not run SQL.
- The plugin converts the Markdown in `lesson.md`, `task`, and `hints` to HTML with the `marked` package. The site contains no package for YAML or Markdown.
- The plugin does not put `wrong_answers` in the site, because only the pipeline uses them.
- The plugin receives the content folder as an input, so that a test can use a different folder.
- In development, the page updates when somebody adds, changes, or deletes a content file.
- The plugin supplies the sample databases by name. Delete `sample-databases.ts`. The input of the engine does not change.

### Home page

The home page shows a list of links to the lessons, in order. Each link shows the title. Remove the text that says that the lessons are not ready.

### Lesson page

The page has these parts, from top to bottom. The owner accepted this order on 2026-12-31, and the design can change later.

1. A link to the home page, and the title of the lesson
2. The explanation
3. The numbers of the questions, and the task. The learner can select any question, and the current one is marked.
4. A plain text box for the SQL, with the buttons Run, Submit, and Reset
5. A message, and the result table
6. The hints

| Action | Behaviour |
| --- | --- |
| Open a lesson | The page shows the first question. |
| Run | The page shows the rows or the SQL error. |
| Submit, correct | The page shows a clear signal and a button for the next question. After the last question, it shows links to the next lesson and the home page. |
| Submit, wrong | The page shows a short message. If the SQL has an error, it shows that error. |
| Reset | The database returns to the start state. The text box does not change. |
| Open a different question | The page shows its task, with an empty text box, no result, and closed hints. |
| Open a hint | The page shows one more hint. After the last hint, the learner can open the solution. |

The owner decided these rules:

- The learner can open all the rows of a result, with 10 rows on each page. There is no maximum number of rows. Put the number 10 in `src/config.ts`.
- The engine returns all the rows, and the page shows one part of them. This is fast enough: in headless Chromium, 64,000 rows with 18 columns blocked the page for 47 ms.
- When the learner opens a question, call `reset` with the setup of that question. For the first question after a page load, give the setup to `startEngine`.

The owner decided on 2026-12-31 that all the questions are open in this version. The page keeps no record of the work of the learner. The [progress store](progress-store.md) will add the record, and the rule that opens the next question.

The engine starts when the learner opens the first lesson, and continues to run when the learner opens a different page.

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| The engine loads | The learner can read the lesson and write SQL, but the buttons are not available. A start has no time limit, so the page tells the learner to reload if the start does not end. |
| The engine does not start | The page shows an error and tells the learner to reload. |
| A query reaches the time limit, or the engine has an unexpected error | The page tells the learner that the database restarted and that the changes are lost. |
| The learner opens a different question or lesson during a query | `reset` waits for the query. The page shows that the database is not ready, and does not show the old result. |
| The address contains an unknown lesson name | The site shows the "Not found" page. |
| The learner reloads the page, or leaves the lesson and returns | The lesson starts at question 1. This changes with the progress store. |
| A lesson uses a second sample database | The engine cannot change its database now, so the content pipeline reports an error. Only one sample database exists, so this plan does not solve it. |

## Steps

1. Add the plugin, and supply the sample database to the temporary query box.
2. Add the lesson page and the links on the home page.
3. Move the browser tests of the query box to the lesson page. Then remove the query box.

## Done when

The browser tests for lessons use a separate build with invented content in `tests/fixtures/content/`. The published build contains only the real content.

- [x] The plugin output for the test content contains the lesson, its questions, and the sample database, but not `wrong_answers` (Vitest).
- [x] The three tests of the query box pass on the lesson page (Playwright).
- [x] A learner can run a query, submit a wrong answer, submit a correct answer, and open the next question (Playwright).
- [x] A learner can open the second question without an answer to the first one, and can return (Playwright).
- [x] Reset removes a change that the learner made to a table (Playwright).
- [x] A lesson in the test content appears on the home page and opens, without a change to the code (Playwright).
- [ ] A person can do both real lessons in Chrome and in Edge, and can change between them (manual step).
- [x] In development, a new lesson folder and a changed task appear on the site (manual step).
- [ ] The first learner does both lessons without help from the owner, and reports each unclear text (manual step).

## Documents to update

- [ADR 0012](../adrs/0012-folder-structure.md): add `tests/fixtures/` to the folders
- `README.md`: the separate build for the browser tests

## Open questions

None.
