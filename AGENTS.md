# Agent Guidelines

## Where to read and write

Start with [docs/product-index.md](docs/product-index.md). It contains the vision, the terms, the architecture overview, and links to all the other documents.

| Topic | Location |
| --- | --- |
| Product vision and architecture overview | [docs/product-index.md](docs/product-index.md) |
| Ideas that are not yet accepted | [docs/ideas/](docs/ideas/README.md) |
| Agreed features, their status, and their details | [docs/plans/](docs/plans/README.md) |
| Decisions and their reasons | [docs/adrs/](docs/adrs/README.md) |
| Folder structure, permitted imports, and style rules | [ADR 0012](docs/adrs/0012-folder-structure.md) |
| Rules for agents | This file |
| Implementation details | The code |

- Write product code only for a plan with the status Approved or In progress.
- Before you change the architecture, read the related ADR.
- If you find a genuine reason to change an accepted decision, obey the [rules to change an ADR](docs/adrs/README.md#change-an-accepted-decision).
- When a change affects the vision or the architecture, update the related document in the same change.
- Document each fact in one place. Link to it from other places.
- Do not describe the code in detail in `docs/`. The code is the source of truth for the implementation.
- Do not treat an idea, a proposal, or an open question as a decision. Ask the owner.
- Record conclusions in `docs/`, not trails of thought.

## Test rules

A test must fail only when the behaviour of our code is wrong. A change to a lesson, a text, a setting, or the appearance must not break a test.

### Decide if a test is necessary

Write a test only if the answer to each question is yes:

1. Is the behaviour in our own code, in `src/` or `pipeline/`?
2. Will the test still pass after a change to the content, the texts, the settings, or the appearance?
3. Can you name a realistic error that only this test finds? TypeScript, ESLint, the content pipeline, and the other tests must not find it already.

If you are not sure, do not write the test. Tell the owner what is not tested.

| Test | Do not test |
| --- | --- |
| Functions that other modules use, in the engine, the checker, the progress store, and the pipeline | Private helper functions. Test them through the function that uses them. |
| Each different result of a function, and each edge case in the plan | More examples of the same result |
| Interactive behaviour of a reusable component, such as "the next hint opens" | Components that only show data, styles, layout, and snapshots |
| The main path of the learner: Run, a wrong Submit, a correct Submit, and the next question | Each lesson or each question on the site |
| The rules of the pipeline, with invented content | Real files in `content/`. `npm run content` verifies them. |
| Data that our code returns, such as `problem: 'missing-rows'` | The exact text of lessons, labels, and messages |
| The effect of a limit, with a small value that the test supplies | The values in `src/config.ts` |
| Our use of a package, if an error there changes a result | The package itself, and the configuration of tools |

### Write a test

- Put a test in `tests/unit/`. Use `tests/e2e/` only if the behaviour needs a real browser.
- Use small invented data in the test. Do not read `content/` or `src/config.ts`.
- In a browser test, find an element by its role. If its text can change, use `data-testid`.
- When you correct an error in core behaviour, add one test that reproduces the error.
- Add a folder, a helper, or a test tool only when two tests need it.
- There is no coverage target. These rules have priority over a skill that asks for more tests.

## Writing guidelines

These guidelines use the principles of ASD-STE100 Simplified Technical English (STE)

### Where the guidelines apply

Apply the guidelines to all prose that a person can read:

- Replies to the user, which include questions, plans, progress updates, and summaries
- Documentation files, such as `README.md` and this file
- Website text, such as lessons, questions, hints, labels, and error messages that we write
- Commit messages, pull request descriptions, and issue text
- New code comments and docstrings

The guidelines do not apply to internal thinking.

### What to keep exact

Do not simplify, translate, shorten, or correct these items to agree with the guidelines:

- Code blocks, inline code, SQL queries, and configuration
- Commands, flags, file paths, URLs, and environment variables
- Identifiers, such as table names, column names, functions, and packages
- Program output, logs, query results, and error messages from tools
- Quoted text, product names, legal text, and license text

Obey these rules when you put code in prose:

- Use the syntax and the style that the language and the project need.
- Put code, identifiers, commands, and paths in backticks or in a code block. If a tool needs a different format for file references, use that format.
- Do not use a code term as an ordinary verb or noun. Write "Use `SELECT` to get the rows", not "`SELECT` the rows".
- If you remove part of a code snippet or of an output, tell the reader.
- If an example contains an intentional error, tell the reader before the example.

### Words

- Use short, common words. Write "use", not "utilize". Write "start", not "initiate".
- Give each word one meaning. Do not use the same word for two different things.
- Give each thing one name. If you write "row", do not change to "record" later.
- Use the correct technical term when the reader needs it. Define the term the first time that you use it.
- Do not use slang, idioms, metaphors, or jargon that the reader does not need.
- Do not use Latin abbreviations. Write "for example", not "e.g.".
- Replace a phrasal verb with one verb if a clear one is available. Write "do", not "carry out".
- Remove words that add no information, such as "simply", "just", "very", and "basically".
- Do not put more than three nouns together. Write "the limit for query results", not "the query result row limit".
- Use British spelling in prose. Keep the original spelling in code.

### Verbs

- Use the simple present, the simple past, or the simple future. Write "we changed the file", not "we have been changing the file".
- Use the active voice. Use the passive voice only in descriptions, and only when the agent is unknown or not important.
- Use a verb to show an action. Write "test the query", not "do a test of the query".
- Do not use the "-ing" form as a verb. You can use it in a technical term, such as "string" or "indexing".
- Use "must" for a requirement and "can" for a possibility. Write "we recommend" for advice. Do not use "should".

### Sentences and paragraphs

- Write a maximum of 20 words in an instruction.
- Write a maximum of 25 words in all other sentences.
- Count each item of inline code, each link, and each quotation as one word.
- Write about one topic in each sentence and in each paragraph.
- Write a maximum of six sentences in a paragraph.
- Keep articles and other small words, such as "the", "a", and "that". Do not write in telegraphic style.
- Do not use contractions. Write "do not", not "don't".
- Do not use semicolons. Write two sentences.
- Use a vertical list for three or more parallel items or conditions.

### Instructions

- Start the instruction with a command verb, such as "Open", "Run", or "Select".
- Give one instruction in each sentence. You can join two actions if the reader does them at the same time.
- Use a numbered list when the sequence is important.
- Put the condition before the command. Write "If the query fails, read the error message".
- Use a note only to give information. Do not put an instruction in a note.

### Warnings

Use a warning when an action can cause data loss, a security problem, or a cost.

1. Put the warning before the step that it applies to.
2. Start with a clear command or condition.
3. Tell the reader what can occur.

Example: "**Warning:** Make a backup before you run this command. The command deletes all the rows in the table."

### Examples

| Do not write | Write |
| --- | --- |
| The results are filtered by the `WHERE` clause. | The `WHERE` clause filters the results. |
| You should probably go ahead and run the tests before committing. | Run the tests before you commit. |
| Click Run after you've finished typing your query. | When your query is complete, select **Run**. |
| Having fixed the bug, I'm now looking into the test failures. | I fixed the bug. Next, I will find the cause of the test failures. |

### Priorities

1. Be accurate. Do not remove a fact, a condition, or a doubt to make a sentence shorter.
2. Be clear. If a rule makes a sentence harder to understand, write the clearer sentence.
3. Obey the other rules.

If the user asks for a different style, use that style for the text that they specify.
Do not rewrite old text only to apply these guidelines, unless the user asks you to.
