# 0003: Progress storage

**Status:** Accepted (2026-12-24). Changed on 2026-12-31: the store is the only source for the work of the learner.

## Context

The site has no login, so the browser must keep the progress.
Safari deletes storage that scripts write after 7 days without user interaction with the site.
Web apps on the home screen are exempt ([WebKit policy](https://webkit.org/tracking-prevention/)).

## Decision

- Store a small, versioned JSON object in `localStorage`. It contains the completed questions, the last answers, and the hints used.
- The store is the only source for what the learner did. Other parts, such as the rule that opens the next question, read it and do not keep their own record.
- Let the learner export the progress to a file and import it again.

The site does not save database files. It builds the database again from the content files. See [ADR 0007](0007-lesson-format.md).

## Alternatives

- **Cookies:** they hold only about 4 KB each, and the browser sends them with each request.
- **Accounts and a server:** the only option here with automatic sync between devices. It conflicts with the no-login requirement.

## Consequences

- Progress stays on one device, unless the learner moves the export file.
- If the learner clears the browser data, only an export file can restore the progress.
