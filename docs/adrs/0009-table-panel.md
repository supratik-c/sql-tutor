# 0009: Table panel

**Status:** Accepted (2026-12-24)

The owner accepted the idea. The visual design will change in later versions.

## Context

A learner must know the table names, the column names, and the relationships to write a query.

## Decision

The lesson page shows a panel with the current tables of the database.

- The panel reads the structure from the database, not from the content files. It then also shows the effect of `CREATE` and `ALTER`.
- It shows the tables from the `tables` field of the question, and all the tables that `setup.sql` or the learner creates.
- It updates after each Run and each Reset.

## Design stages

1. A list of tables, with column names, types, and keys.
2. A sample of the rows in each table.
3. A diagram that shows the relationships and the changes in the database.

## Alternatives

- **A fixed picture for each lesson:** simple, but somebody must update it by hand. It cannot show the changes of the learner.

## Consequences

- The Web Worker must return the table structure in addition to the query results.
