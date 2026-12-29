# Architecture decision records

An architecture decision record (ADR) describes one decision, its reasons, and its alternatives.

## Rules

- Use the file name `NNNN-short-title.md`.
- Use one status: Open, Proposed, Accepted, or Superseded. Open means that the record is a placeholder without a proposal.
- Only the owner can accept an ADR.
- Keep each ADR to about one page. Record conclusions, not the full discussion.
- Use these sections: Context, Decision, Alternatives, Consequences.

## Change an accepted decision

An accepted decision is not permanent. If later work finds a genuine reason to change it, raise the reason with the owner and review the decision together.

- Do not work around an ADR in the code, and do not change its decision without the owner.
- If a detail changes, update the ADR and add the date of the change to its status line.
- If the main decision changes, write a new ADR and mark the old one as Superseded.

## List

| ADR | Status |
| --- | --- |
| [0001: SQL engine](0001-sql-engine.md) | Accepted |
| [0002: Answer checks](0002-answer-checking.md) | Accepted |
| [0003: Progress storage](0003-progress-storage.md) | Accepted |
| [0004: Content pipeline and sample databases](0004-content-pipeline.md) | Accepted |
| [0005: Site build](0005-site-build.md) | Accepted |
| [0006: UI library](0006-ui-library.md) | Accepted |
| [0007: Lesson format](0007-lesson-format.md) | Accepted |
| [0008: Run, Submit, and Reset buttons](0008-run-and-submit.md) | Accepted |
| [0009: Table panel](0009-table-panel.md) | Accepted |
| [0010: Difference view](0010-difference-view.md) | Accepted |
| [0011: Hosting](0011-hosting.md) | Accepted |
| [0012: Folder structure and styles](0012-folder-structure.md) | Accepted |
