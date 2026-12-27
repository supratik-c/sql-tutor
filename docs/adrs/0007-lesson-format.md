# 0007: Lesson format

**Status:** Accepted (2026-12-24)

## Context

A lesson contains an explanation and one or more questions. The owner must be able to change them without changes to the site code.
A learner can open a lesson from a direct link, without the earlier lessons.

## Decision

Each lesson has one folder:

```text
content/lessons/05-create-tables/
  lesson.md              explanation and examples
  setup.sql              optional: extra tables or rows for this lesson
  questions/             one file for each question, in number order
    01-create-club.yaml
    02-add-club.yaml
```

An example question:

```yaml
id: first-year-students
database: university
tables: [student]
task: List the names of all first-year students.
solution: |
  SELECT name FROM student WHERE year = 1
check: { type: result }
hints:
  - Which clause filters rows?
  - Use WHERE with the year column.
wrong_answers:
  - SELECT name FROM student
```

| Field | Use |
| --- | --- |
| `id` | Identifies the question in the saved progress. Do not change it after publication. |
| `tables` | Lists the sample tables that the question uses. |
| `check` | Selects a check from [ADR 0002](0002-answer-checking.md) with `type`, and sets its options. |
| `hints` | Lists the hints from the smallest to the largest. The number of hints can vary. |
| `wrong_answers` | Lists answers that the pipeline uses to test the check. |

### Order of rows

If the task asks for an order, add `order_by` to the check. For example: `check: { type: result, order_by: [age] }`.

- The site compares only the order of the values in the listed columns. Rows with equal values can be in any order.
- The direction comes from the reference solution.
- The listed columns must be in the result. If a column is not there, the pipeline rejects the question.
- Without `order_by`, the site ignores the order.

### Hints

The learner opens one hint at a time. After the last hint, the learner can open the text of `solution`. Do not repeat the solution in `hints`.

### Question order

The learner must answer a question correctly before the next question in the lesson opens. All the lessons stay open.

### Start state of a lesson

- A lesson never depends on the work of the learner in another lesson.
- The site builds a clean sample database, then runs `setup.sql` if the file exists. It never runs `setup.sql` on a used database.
- All the questions in a lesson use the same sample database.
- `setup.sql` must give the same result each time. Do not use functions such as `random()` or `now()`.
- The build includes `setup.sql` in the site. The browser does not search for the file, because some hosts return an HTML page for a missing file.

### Start state of a question

- Question 1 starts from the start state of the lesson.
- A later question can depend on the correct answers to the earlier questions in the same lesson.
- To build its start state, the site runs the reference solutions of the earlier questions in order. It does not run the answers of the learner.

## Alternatives

- **JSON for questions:** valid, but SQL with many lines is hard to read and edit.
- **One file for all the questions of a lesson:** fewer files, but changes are harder to review.
- **`ordered: true` in the check:** compares the exact order of the rows. It can reject a correct answer when two rows have the same sort value.
- **Free question order:** a learner can skip a difficult question. The owner decided against this for now.

## Consequences

- The expected result comes from the solution. Nobody must write it by hand.
- The solution must always be available after the hints. Without it, a difficult question can stop the learner completely.
