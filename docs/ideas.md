# Ideas

This file is the place to collect and change ideas. An idea is not a requirement.

- When the owner accepts an idea, move it to [product-index.md](product-index.md) or to an ADR, and delete it here.
- When the owner rejects an idea, delete it.

## Learning experience

1. **Varied questions.** Include "predict the output" and "repair this query", not only "write a query".
2. **Review questions.** Bring back older concepts in later lessons.
3. **Story.** The learner has a role, such as an assistant in the registry office, and solves real requests.

## Practice database

The learner gets a separate database for free practice, and the browser saves it. The lessons do not need this.

- **Benefit:** the learner can create tables and keep them for later visits.
- **Cost:** the site must prevent two tabs that [overwrite the changes of each other](https://pglite.dev/docs/multi-tab-worker). It must also handle saved databases after a PostgreSQL version change.
- **Recommendation:** do not include it in the first version.

## Tests in the question file

A question can contain its own tests for `CREATE` and `ALTER`. The automatic check in [ADR 0002](adrs/0002-answer-checking.md) is sufficient for most questions. These tests can add a special rule or a better message:

```yaml
check:
  type: structure
  tests:
    - description: Two clubs cannot have the same id
      query: INSERT INTO club VALUES (1, 'Chess'), (1, 'Drama')
      expect_error: unique_violation
      message: Two clubs can have the same id. Which constraint prevents this?
```

A test has `expect_error` or `expect_rows`. An unexpected SQL error means that the test failed.
