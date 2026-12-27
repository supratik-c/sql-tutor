# 0010: Difference view

**Status:** Accepted (2026-12-24)

## Context

Many wrong answers cause no SQL error. The learner then needs to know why the result is wrong.

## Decision

After a wrong Submit, the site compares the result with the result of the reference solution and explains the difference. The site creates these messages. The question file does not contain them.

| Problem | Explanation |
| --- | --- |
| Missing rows | The number of missing rows, and the rows |
| Extra or repeated rows | The number of extra rows, and the rows |
| Wrong number of columns | The actual number and the expected number |
| Wrong column | The position and name of the column, and the expected name |
| Wrong order | The rows are correct, but the order is not, or is reversed |
| Correct only for the visible data | The query works for these rows, but not for other data |

The site describes what is different. It does not know why the learner made the error.

It makes these comparisons in order, and shows only the first problem:

1. Did the SQL cause an error?
2. Did a read-only question change a table?
3. Is the number of columns correct?
4. Does each column contain the expected values?
5. Are rows missing, extra, or repeated?
6. If the question asks for an order, is the order correct or reversed?
7. Does the answer also pass with the hidden data?

For questions that change data, the site compares the rows of each table in the same way.

## Alternatives

- **Only "correct" or "not correct":** gives a beginner no help.
- **A message in the YAML file for each problem:** much manual work, because the site can find these differences itself.

## Consequences

- The view shows some expected rows. A learner can copy these values into a query, but the hidden data check usually detects this.
- Long results need a limit on the number of rows in the view.
