# 0010: Difference view

**Status:** Accepted (2026-12-24). Changed on 2026-12-29: removed the comparison with hidden data. Changed on 2026-12-31: added the rule for a wrong column.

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

The site describes what is different. It does not know why the learner made the error.

It makes these comparisons in order, and shows only the first problem:

1. Did the SQL cause an error?
2. Did a read-only question change a table?
3. Is the number of columns correct?
4. Does each column contain the expected values?
5. Are rows missing, extra, or repeated?
6. If the question asks for an order, is the order correct or reversed?

A column is wrong only if its name and its values both differ from the solution. If the site uses only the values, a wrong `WHERE` can look like a wrong column.

For questions that change data, the site compares the rows of each table in the same way.

## Alternatives

- **Only "correct" or "not correct":** gives a beginner no help.
- **A message in the YAML file for each problem:** much manual work, because the site can find these differences itself.

## Consequences

- The view shows some expected rows. A learner can copy these values into a query, and the answer then passes. [ADR 0002](0002-answer-checking.md) accepts this risk.
- If an answer has a column alias and also a wrong `WHERE`, the site can still report a wrong column. The owner accepted this limit for now. It never changes the decision if an answer is correct.
- Long results need a limit on the number of rows in the view.
