# 0006: UI library

**Status:** Accepted (2026-12-24)

## Context

The lesson page has several parts that change together: the editor, results, messages, hints, table panel, and progress.
The priorities are simplicity, maintenance, and performance. AI will probably write most of the code.

We built the same small lesson screen with each option. It has Run, Submit, hints, a message, and a result table.

| | React 19 | Svelte 5 | No library |
| --- | --- | --- | --- |
| Code for the screen | 31 lines | 23 lines | 35 lines |
| JavaScript, compressed | 68 KB | 19 KB | 1 KB |
| Screen updates after a change | Automatic | Automatic | Manual code for each part |
| npm downloads each week | About 301 million | About 12 million | Not applicable |

## Decision

Use React with TypeScript.

- Start with React only. Do not add a state library or a component library without a clear need.
- Keep the SQL engine, the checker, and the progress store independent of React.
- Test the lesson screens in a real browser.

## Alternatives

- **Svelte:** needs less code, and its compiler detects much outdated syntax. However, AI models have less public code to learn from, and much of it uses the syntax before version 5.
- **No library:** the fewest dependencies. Each new part, such as the table panel, adds more manual update code.

## Consequences

- Download size did not decide this choice. The SQL engine needs about 5.4 MB.
- A later change of library affects only the screens.
- [React Flow](https://reactflow.dev) is a candidate for the later diagram in the [table panel](0009-table-panel.md).
