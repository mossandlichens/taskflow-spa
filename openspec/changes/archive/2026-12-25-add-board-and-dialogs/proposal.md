## Why

This is the heart of the app: seeing tasks on a board, and creating, editing, moving and deleting them. All
of it has to work without dragging, because not everyone can drag. Epic: TAS-4.

## What Changes

- A board with three columns, which fits phones and wide screens.
- One dialog to create and edit a task, and a confirmation before a task is deleted.
- Cards that show priority and due date as text.

Out of scope: custom columns, subtasks, attachments, and choosing more than one task at a time.

## Capabilities

### New Capabilities

- `tasks`: creating, editing, moving and deleting tasks, and what a card shows.
- `board-layout`: how the board fits the screen, and how to move around it on a phone.

### Modified Capabilities

None.

## Impact

Adds the board and task features, and the shadcn components they use. Needs the rules and stores from
`add-saved-tasks`.
