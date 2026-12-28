# Tests in the question file

A question can contain its own tests for `CREATE` and `ALTER`. The automatic check in [ADR 0002](../adrs/0002-answer-checking.md) is sufficient for most questions. These tests can add a special rule or a better message:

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
