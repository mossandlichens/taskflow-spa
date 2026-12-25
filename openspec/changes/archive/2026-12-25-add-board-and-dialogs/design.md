## Context

The rules and stores come from `add-saved-tasks`. The look comes from the approved design, which uses only
shadcn's components and tokens.

## Goals / Non-Goals

**Goals:** every task action works by keyboard and at 320 px wide.

**Non-Goals:** dragging, search, filters and themes. They have their own changes.

## Decisions

- **One state for all dialogs:** `closed`, `create`, `edit` or `confirm-delete`, with the task id where it is
  needed. Two dialogs can then never be open at once.
- **One form for creating and editing.** It gets a `key`, so it starts fresh for each task. The task schema
  gives its error messages.
- **Clicking outside does not close the form.** Escape and Cancel do.
- **The browser's own date field** is used for due dates. A calendar component would add a date library.
- **A due date is a calendar date with no time.** Rules receive today's date in the user's time zone.
- **Priority badges:** High uses the `default` variant, Medium `secondary` and Low `outline`. Overdue is
  shown as `destructive` text.
- **Phones get a row of large outline buttons,** one for each column. It stays at the top while scrolling.
- **After a delete, focus goes** to the next card in the column, then the previous one, then the column's
  heading.

## Risks / Trade-offs

- A page that stays open past midnight would show old labels. Today's date is read again when the page
  gets focus.
- The date field looks different in each browser. That is accepted, because it is also the most accessible
  choice.
