## Context

The filter rules and stores come from `add-saved-tasks`. The board already shows, edits and drags tasks.

## Goals / Non-Goals

**Goals:** nobody thinks a task is lost because a filter hides it.

**Non-Goals:** remembering a search. A forgotten filter after a reload would hide tasks without a visible
reason.

## Decisions

- **Matching is a pure rule** that receives today's date. The board asks it which cards to show, and nothing
  about the result is stored.
- **After saving, the app checks the task against the same rule.** If it does not match, a message says what
  is hiding it, with a button to clear the filters.
- **A drop is placed relative to a visible card.** The rule turns the visible position into a position in the
  full column, so hidden cards keep their order.
- **The theme is a class on the page,** as shadcn expects. A script in `index.html` sets it before the first
  draw. This is the one other place that reads browser storage.
- **System is the default,** and also what an unreadable choice falls back to.
- **Sample tasks are made from today's date.** They are not saved until the first change, so an unused board
  always looks current.

## Risks / Trade-offs

- The startup script repeats a little of the theme store. A test covers each, so they cannot drift apart
  unnoticed.
- The accessibility scan finds only some problems. Keyboard use and focus have their own tests, and no
  screen reader is run.
