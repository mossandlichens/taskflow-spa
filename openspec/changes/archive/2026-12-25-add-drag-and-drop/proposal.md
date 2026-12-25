## Why

Dragging is the quickest way to move and order tasks, and what people expect from a Kanban board. It has to
work by mouse, touch and keyboard. Epic: TAS-5.

## What Changes

- Cards can be dragged between columns and within one, by a handle.
- The keyboard can do the same, and each step is announced.
- The page scrolls while a card is held near its edge.

Out of scope: dragging several cards at once, and reordering columns. Dragging while filters are on belongs
to `add-search-filters-themes`.

## Capabilities

### New Capabilities

- `drag-and-drop`: moving and ordering cards by mouse, touch and keyboard.

### Modified Capabilities

None.

## Impact

Adds `@dnd-kit/core`, `@dnd-kit/sortable` and `@dnd-kit/utilities`. Changes the board and its cards from
`add-board-and-dialogs`.
