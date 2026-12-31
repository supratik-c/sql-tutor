# 0007: Lesson format

**Status:** Accepted (2026-12-24). Changed on 2026-12-31: one `lesson.yaml` replaces the separate question files, and defines the title. Added the rules for folder names, Markdown, wrong answers, and open transactions. All the questions stay open until the progress store exists.

## Context

A lesson contains an explanation and one or more questions. The owner must be able to change them without changes to the site code.
A learner can open a lesson from a direct link, without the earlier lessons.

## Decision

Each lesson has one folder:

```text
content/lessons/04-filter-rows/
  lesson.yaml            title, database, and questions
  lesson.md              explanation and examples
  setup.sql              optional: extra tables or rows for this lesson
```

The folder name has a number and a name. The number sets the order of the lessons. [ADR 0005](0005-site-build.md) uses the name without the number as the address. Two lessons cannot have the same number or the same name.

An example of `lesson.yaml`:

```yaml
title: Filter rows with WHERE
database: university
questions:
  - id: first-year-students
    tables: [student]
    task: List the names of all first-year students.
    solution: |
      SELECT name FROM student WHERE year = 1
    check: { type: result }
    hints:
      - Which clause filters rows?
      - Use `WHERE` with the `year` column.
    wrong_answers:
      - SELECT name FROM student
```

| Field of the lesson | Use |
| --- | --- |
| `title` | Names the lesson on the site. It is plain text. |
| `database` | Selects the sample database for all the questions of the lesson. |
| `questions` | Lists the questions in the order that the learner sees them. |

| Field of a question | Use |
| --- | --- |
| `id` | Identifies the question in the saved progress. It must be unique in all the lessons. Do not change it after publication. |
| `tables` | Lists the sample tables that the question uses. |
| `task` | Tells the learner what to do. It can contain Markdown. |
| `solution` | Contains the reference solution. |
| `check` | Selects a check from [ADR 0002](0002-answer-checking.md) with `type`, and sets its options. |
| `hints` | Lists the hints from the smallest to the largest. The number of hints can vary. They can contain Markdown. |
| `wrong_answers` | Lists answers that the pipeline uses to test the check. Each one must run without an SQL error, because an answer with an SQL error never reaches the check. |

In YAML, a space and `#` start a comment, and a `*` at the start of a value has a special meaning. If a text contains one of these, put the text in quotes, or use `|` as in `solution`.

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

The [progress store](0003-progress-storage.md) will supply the data for this rule. Until it exists, all the questions are open.

### Start state of a lesson

- A lesson never depends on the work of the learner in another lesson.
- The site builds a clean sample database, then runs `setup.sql` if the file exists. It never runs `setup.sql` on a used database.
- `setup.sql` must give the same result each time. Do not use functions such as `random()` or `now()`.
- `setup.sql` and the solutions must not leave a transaction open. In our test, Submit then accepted an answer that deletes rows, because the read-only setting has no effect on an open transaction.
- The build includes `setup.sql` in the site. The browser does not search for the file, because some hosts return an HTML page for a missing file.

### Start state of a question

- Question 1 starts from the start state of the lesson.
- A later question can depend on the correct answers to the earlier questions in the same lesson.
- To build its start state, the site runs the reference solutions of the earlier questions in order. It does not run the answers of the learner.

## Alternatives

- **JSON for questions:** valid, but SQL with many lines is hard to read and edit.
- **One file for each question:** changes are easier to review. However, each file name needs a number, and each file repeats the database. The owner replaced this format on 2026-12-31, before the first lesson existed.
- **`title` and `database` at the top of `lesson.md`:** divides the settings of a lesson between two files, and needs extra code to read them.
- **The explanation in `lesson.yaml`:** one file, but long Markdown is hard to edit in YAML.
- **`ordered: true` in the check:** compares the exact order of the rows. It can reject a correct answer when two rows have the same sort value.
- **Free question order:** a learner can skip a difficult question. The owner decided against this for now.

## Consequences

- One syntax error in `lesson.yaml` affects all the questions of the lesson. An error message must therefore name the question, if possible.
- The expected result comes from the solution. Nobody must write it by hand.
- The solution must always be available after the hints. Without it, a difficult question can stop the learner completely.
