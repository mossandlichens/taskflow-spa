## Context

The board can already move a task by its status. Dragging adds a second way to call the same rule.

## Goals / Non-Goals

**Goals:** the same result from mouse, touch and keyboard.

**Non-Goals:** a drag engine of our own.

## Decisions

- **`@dnd-kit/core` 6 with `sortable` 10.** They are past version 1.0, with keyboard support and
  announcements. The newer `@dnd-kit/react` is still at 0.5, so its API may change.
- **All drag code is in one hook,** `use-board-drag.ts`: sensors, announcements, and the order shown during
  a drag. Cards and columns stay display parts.
- **The store changes once, on drop.** Until then the new order lives only in the hook, so cancelling has
  nothing to undo.
- **Dragging starts from a handle.** It is a button named after its task. The rest of the card stays free
  for scrolling.
- **A display-only copy of the card follows the pointer.** The real card would repeat its id.
- **Each column is a drop zone,** so that an empty one works.
- **Muted text under a held card uses the normal text colour,** because muted text is too faint on the
  highlight.

## Risks / Trade-offs

- Simulated touch is not a real phone. TAS-51 is a check by hand on one, before the second pull request
  merges.
- Pointer tests can be unreliable. They wait for what appears on screen, and never for a fixed time.
