# 0004: Content pipeline and sample databases

**Status:** Accepted (2026-12-24). Changed on 2026-12-24: `COPY` replaces the conversion to `INSERT`.

## Context

The owner wants to change lessons, questions, checks, and tables as data, without changes to the site code.
CSV files contain values, but not column types, keys, or constraints.

## Decision

Keep all content in the `content/` folder. This record defines `databases/`. [ADR 0007](0007-lesson-format.md) defines `lessons/`.

```text
content/
  databases/university/
    schema.sql           all tables: column types, keys, constraints
    data/                rows that the learner sees
      student.csv        one file for each table
      course.csv
    data-hidden/         rows for the second check, with the same file names
  lessons/
```

Rules for a sample database:

- Each folder in `databases/` is one group of related tables. A later group, such as a hospital, gets its own folder.
- The CSV file name is the table name.
- The pipeline loads the tables in the order of `schema.sql`, because foreign keys require a specific order.
- PostgreSQL loads the CSV files with its `COPY` command, in the pipeline and in the browser. The first line must contain the column names in the order of the table.
- In a CSV file, an empty value without quotes means `NULL`. The value `""` means empty text.

The pipeline has these steps:

1. Validate each file against a schema. Reject unknown files, so that a name such as `set-up.sql` causes an error.
2. For each lesson, load the data and run `setup.sql` in PGlite. Do this for the visible data and for the hidden data.
3. Run the solutions of each lesson in order. Verify that each solution passes, and that each wrong answer fails.
4. Build the site.
5. Publish the site.

A failure in one step stops the pipeline. [ADR 0002](0002-answer-checking.md) describes the checks.

## Alternatives

- **One folder for each table:** keeps the files of one table together. However, the table relationships are then in many files, and the load order is not visible.
- **Conversion of the CSV files to `INSERT` statements:** needs our own code. `COPY` needs none, and its errors name the line and the column. The speed is similar.
- **A database file from the build:** an almost empty PGlite export was about 4.5 MB. `COPY` loaded 200 rows in about 8 ms.

## Consequences

- The content now depends on PostgreSQL, because the data load uses `COPY` and the solutions use the PostgreSQL dialect.
- The site contains the CSV files, and the browser loads them. We tested this in a Web Worker in headless Chromium.
