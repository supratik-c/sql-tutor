# Product index

This file is the entry point for the product vision and the high-level architecture.
It links to decisions, plans, and code. It does not repeat them.

- [adrs/](adrs/README.md): architecture decisions
- [plans/](plans/README.md): agreed features that are not yet complete, and the feature tracker
- [ideas/](ideas/README.md): ideas that are not yet accepted

**Status:** in development. The [tracker](plans/README.md#tracker) shows the completed features.

## Vision

SQL Tutor is a website that teaches SQL through practice.
The first learner is the wife of the project owner. She has no SQL experience and wants a career in data analytics or statistics.
The site will later be public.
The learner reads a short explanation, writes SQL, runs it against a real database, and sees immediately if the answer is correct.

## Terms

The first brief used "scenario" for two things. We propose these terms:

| Term | Meaning |
| --- | --- |
| Sample database | A group of related tables that lessons use. The first one is a university. |
| Lesson | One concept, with an explanation, examples, and questions. |
| Question | One task that the learner answers with SQL. |
| Check | The rules that decide if an answer is correct. |

## Requirements

The owner stated these requirements:

- Lessons build knowledge gradually. They start with read-only queries on basic tables, such as `student` and `course`.
- Read-only queries have priority. The site must also support exercises that change data or tables.
- The learner writes SQL in a small editor and runs it.
- The site shows the output table, the SQL errors, and a clear visual signal for a correct answer.
- Questions, answers, checks, and tables are data files. The build compiles them into the site.
- The site runs fully in the browser, with no login. The main browsers are Chrome and Edge on a laptop or desktop.
- A CI/CD pipeline can test the content and publish the site.
- The site must be simple, easy to maintain, and fast. Search engine results are not a requirement.
- The browser stores the progress and, if possible, the database state. A progress view shows the completed questions.

## Architecture

The [ADR list](adrs/README.md) shows which decisions the owner accepted.

```text
Lesson content (built files) ──> Lesson UI ──> Progress store (localStorage)
                                   │  ▲
                               SQL │  │ rows, errors, check result
                                   ▼  │
                             Web Worker: SQL engine + checker
```

| Part | Responsibility | Decision |
| --- | --- | --- |
| [SQL engine](../src/engine/) | Runs the SQL of the learner in the browser | [ADR 0001](adrs/0001-sql-engine.md) |
| [Checker](../src/checker/) | Decides if an answer is correct, and explains the difference | [ADR 0002](adrs/0002-answer-checking.md) |
| Progress store | Keeps the progress of the learner | [ADR 0003](adrs/0003-progress-storage.md) |
| [Content pipeline](../pipeline/) | Validates, tests, and compiles the content files | [ADR 0004](adrs/0004-content-pipeline.md) |
| [Lesson content](../content/lessons/) | Defines the lessons, questions, and hints | [ADR 0007](adrs/0007-lesson-format.md) |
| [Site build](../vite.config.ts) | Creates the static site | [ADR 0005](adrs/0005-site-build.md) |
| [Lesson UI](../src/ui/) | Shows lessons, editor, results, and progress | [ADR 0006](adrs/0006-ui-library.md) (library), [ADR 0008](adrs/0008-run-and-submit.md) (buttons), [ADR 0009](adrs/0009-table-panel.md) (table panel), [ADR 0010](adrs/0010-difference-view.md) (difference view), [ADR 0012](adrs/0012-folder-structure.md) (pages and styles) |
| Hosting | Serves static files | [ADR 0011](adrs/0011-hosting.md) |

[ADR 0012](adrs/0012-folder-structure.md) defines the folders of the project.
When code exists, add a link from each part to its main folder.

## Proposed curriculum

1. Read one table: `SELECT`, `WHERE`, `ORDER BY`, `LIMIT`, and `NULL`. The lessons on `SELECT` and `LIMIT` exist in [content/lessons/](../content/lessons/).
2. Summarise: aggregate functions, `GROUP BY`, and `HAVING`.
3. Combine tables: inner joins, outer joins, and subqueries.
4. Analyse: dates, `CASE`, common table expressions, window functions, and statistics functions. The lesson on dates uses the wrong ages in the `student` table.
5. Change data: `INSERT`, `UPDATE`, `DELETE`, and transactions.
6. Design tables: `CREATE`, `ALTER`, keys, and constraints.
