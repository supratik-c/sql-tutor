# Progress store

**Status:** Draft (2026-12-31). This is an outline. Add the details before you ask for approval.
**Needs:** the lesson page ([complete](README.md#tracker))
**Decisions:** [ADR 0003](../adrs/0003-progress-storage.md), [ADR 0007](../adrs/0007-lesson-format.md), [ADR 0011](../adrs/0011-hosting.md), [ADR 0012](../adrs/0012-folder-structure.md)

**Before you build this plan, finalise the `id` of each question with the owner.** The owner accepted the current values only for now. The store saves the progress under the `id`, so a later change loses the progress of that question. Until this store exists, a change has no effect on learners.

## Goal

A learner can close the site, return later, and continue with the same progress.

## Scope

**Included:** the storage of the progress in the browser, and its use on the lesson page:

- The rule that a correct answer [opens the next question](../adrs/0007-lesson-format.md#question-order). Until then, all the questions are open.
- The last answer of the learner in the text box
- The hints that the learner used
- The state "lesson complete"

**Not included:** the completion status, the export, and the import. They belong to the home page in the [tracker](README.md#tracker).

## Details

[ADR 0003](../adrs/0003-progress-storage.md) defines the storage and its content. The other details are not written yet.

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| The storage is not available | Not decided. **Proposal:** the lessons work, and the page tells the learner that the site cannot save the progress. |

## Steps

Not written yet.

## Done when

Not written yet.

## Documents to update

- [product-index.md](../product-index.md): link the progress store to its folder

## Open questions

1. Are the `id` values of all the questions final?
2. What happens to later completed questions if we add a new question before them?
