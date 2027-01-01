# Plans

A plan describes one agreed feature before we build it. We change the details here, not in the code.
This file is also the tracker for the features of the site.

## Rules

- A plan is about one specific feature. A general architecture decision belongs in an [ADR](../adrs/README.md). An idea that the owner has not accepted belongs in [ideas/](../ideas/README.md).
- Copy [TEMPLATE.md](TEMPLATE.md) to start a plan. Use a short file name, such as `enrolment-table.md`.
- Keep a plan small enough to build and verify in one piece of work. If it is too large, divide it.
- Link to the ADRs. Do not repeat them. If a plan needs a new architecture decision, write the ADR first.
- Use one status: Draft, Approved, or In progress. Only the owner can approve a plan.
- Do not start to build a plan that has open questions or that is not approved.
- If the details change during the work, update the plan first.

## Start work on a plan

The owner approves each plan in a separate session. Approval of one plan does not approve another plan.

1. Read the plan, its ADRs, and the plans in its "Needs" line.
2. Tell the owner about each open question, each proposal, and each problem that you find.
3. Record the answers in the plan.
4. Ask the owner to approve the plan. Do not write product code before the approval.
5. After the approval, change the status in the plan and in the tracker.
6. Before you build, verify that the features in the "Needs" line are complete.

This folder is the only location for designs and plans. If a tool or a skill proposes a different folder, use this one.

## Complete a plan

1. Verify each item in "Done when".
2. Move the lasting facts to the documents that the plan lists, such as ADRs, the product index, or the user documentation.
3. Change the status in the tracker to Done, and replace the plan link with a link to the code.
4. Delete the plan file in the same change.

## Tracker

The order of the stages is a proposal. "No plan" means that somebody must write the plan before the work starts.

| Stage | Feature | Status | Plan |
| --- | --- | --- | --- |
| 1. Foundation | Project setup, tests, and GitHub Pages | Done | [src/ui/](../../src/ui/), [tests/](../../tests/), [workflow](../../.github/workflows/publish-pages.yml) |
| 1. Foundation | Load of a sample database, and its check in the build | Done | [load-database.ts](../../src/engine/load-database.ts), [pipeline/](../../pipeline/) |
| 1. Foundation | Load and Run for the engine | Done | [load-database.ts](../../src/engine/load-database.ts), [run-query.ts](../../src/engine/run-query.ts) |
| 1. Foundation | Engine in a Web Worker | Done | [engine.ts](../../src/engine/engine.ts), [engine-worker.ts](../../src/engine/engine-worker.ts) |
| 1. Foundation | Result check | Done | [checker/](../../src/checker/), [submit.ts](../../src/engine/submit.ts), [copy-database.ts](../../src/engine/copy-database.ts) |
| 1. Foundation | Start state of a question, and Reset | Done | [engine.ts](../../src/engine/engine.ts), [engine-worker.ts](../../src/engine/engine-worker.ts), [load-database.ts](../../src/engine/load-database.ts) |
| 1. Foundation | Content pipeline: check of the lesson files and their SQL | Done | [pipeline/](../../pipeline/), [lesson-file.ts](../../src/content/lesson-file.ts) |
| 2. First lessons | `student` table | Done | [schema.sql](../../content/databases/university/schema.sql), [student.csv](../../content/databases/university/data/student.csv) |
| 2. First lessons | `course` table | Done | [schema.sql](../../content/databases/university/schema.sql), [course.csv](../../content/databases/university/data/course.csv) |
| 2. First lessons | Lessons on `SELECT` and `LIMIT` | Done | [01-select](../../content/lessons/01-select/), [02-limit](../../content/lessons/02-limit/) |
| 2. First lessons | Lesson page, first version: content for the site, Run, Submit, Reset, pages of rows, hints, and links to the lessons | Done | [lesson/](../../src/ui/pages/lesson/), [content-plugin.ts](../../pipeline/content-plugin.ts) |
| 2. First lessons | Editor with SQL support | No plan | |
| 2. First lessons | Difference view | No plan | |
| 2. First lessons | Table panel, first design stage | No plan | |
| 2. First lessons | Progress store | Draft | [progress-store.md](progress-store.md) |
| 2. First lessons | Home page: welcome text, completion status, export and import | No plan | |
| 3. More lessons | `enrolment` table (postponed) | Draft | [enrolment-table.md](enrolment-table.md) |
| 3. More lessons | Next lessons in the [curriculum](../product-index.md) | No plan | |
| 4. Production | Accessibility | Draft | [accessibility.md](accessibility.md) |
| 4. Production | Cloudflare and the domain | No plan | |
| 5. Data changes | State check, structure check, and their lessons | No plan | |

## Notes for features without a plan

These notes help the author of each plan. A proposal is not a decision, so ask the owner to confirm it.

| Feature | Decisions | Proposals and questions |
| --- | --- | --- |
| Editor | [ADR 0006](../adrs/0006-ui-library.md) | **Proposal:** use CodeMirror. It added about 141 KB in our test. It replaces the plain text box of the [lesson page](../../src/ui/pages/lesson/). |
| Difference view | [ADR 0010](../adrs/0010-difference-view.md) | **Question:** how many rows does the view show? A test version of the messages gave the correct message in all our test cases. |
| Table panel | [ADR 0009](../adrs/0009-table-panel.md) | The first version is design stage 1. The engine needs a new operation that returns the table structure. |
| Home page | [ADR 0003](../adrs/0003-progress-storage.md), [ADR 0012](../adrs/0012-folder-structure.md#pages) | **Proposal:** add a control that deletes the saved progress. |
| Next lessons | [ADR 0007](../adrs/0007-lesson-format.md) | **Limit:** the site stops a Submit after the time in `src/config.ts`, but the pipeline has no time limit. A slow solution can therefore pass the pipeline and fail on the site. The current solutions need only milliseconds. **Limit:** the engine cannot change its sample database, so the pipeline rejects a lesson that uses a second one. **Decided:** the plan of each lesson verifies that the tables contain the data that the lesson needs. The owner did not confirm the [curriculum](../product-index.md#proposed-curriculum). |
| Cloudflare | [ADR 0011](../adrs/0011-hosting.md) | The owner must register the domain. **Question:** does the site need a `404.html`? Without this file, [Cloudflare Pages returns `index.html`](https://developers.cloudflare.com/pages/configuration/serving-pages/) for an unknown path. **Question:** does the public site need a page for privacy, licences, and contact? |
| Data changes | [ADR 0002](../adrs/0002-answer-checking.md), [ADR 0008](../adrs/0008-run-and-submit.md) | **Idea, not accepted:** [tests in a question](../ideas/question-file-tests.md). **Question:** after an SQL error in a transaction, the engine runs `ROLLBACK`, which also removes the changes from earlier Runs since `BEGIN`. What does the site tell the learner? **Missing messages:** [ADR 0008](../adrs/0008-run-and-submit.md#edge-cases) requires three messages that the first lesson page does not have. The site must suggest Reset after an "already exists" error. It must explain that one failed statement cancels the others in a Run. It must also explain that Submit tests only the SQL in the editor. |
