# Accessibility

**Status:** Draft (2026-12-31). This is the main list of ideas for accessibility. Add the details before you ask for approval.
**Needs:** the lesson page ([complete](README.md#tracker))
**Decisions:** [ADR 0006](../adrs/0006-ui-library.md), [ADR 0012](../adrs/0012-folder-structure.md)

## Goal

A learner can use the site with only a keyboard, or with a screen reader.

## Scope

**Included:** the ideas below. Add each new idea about accessibility to this list.

**Not included:** not decided yet.

## Details

An independent review of the lesson page on 2026-12-31 gave these ideas. The owner postponed them.

Keyboard focus:

- Keep the focus on Run, Submit, or Reset after the learner selects it. Now, the button becomes `disabled` during the operation, and the focus disappears. One solution is `aria-disabled`, with code that ignores the button while a query runs.
- Move the focus to the heading of the new question after "Next question". Now, the button disappears together with the focus.

Screen readers:

- Announce the result of a Run. The result table now gives no signal.
- Use one permanent status element for all the messages. The page now adds each message together with its `role="status"` element, and some screen readers do not announce such a message.
- Test the page with a real screen reader. The review found the two problems above only in the code.

## Edge cases

Not written yet.

## Steps

Not written yet.

## Done when

Not written yet.

## Documents to update

Not decided yet.

## Open questions

1. Which standard and level must the site meet, for example WCAG 2.2 level AA?
2. Which screen readers and browsers do we test?
