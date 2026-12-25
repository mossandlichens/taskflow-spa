## Why

TaskFlow has no server, so the browser is the only place a board can live. A board that is lost, or changed
by a fault, cannot be recovered from anywhere else. Epic: TAS-3.

## What Changes

- The app saves every change to the board, and shows the same board after a reload.
- Saved data is checked before it is used. When it cannot be read, a backup copy is kept and the user is
  told.
- When storage is full or blocked, the app keeps working and warns the user.
- Open tabs stay in step.

Out of scope: syncing between devices, export and import, and undo.

## Capabilities

### New Capabilities

- `saved-data`: how the board is saved, checked, upgraded, recovered and shared between tabs.

### Modified Capabilities

None.

## Impact

Adds the task schemas, the task and filter rules, safe storage and the three stores. Nothing is visible
until `add-board-and-dialogs`. This change is archived after the sample tasks exist, because two of its
scenarios need them.
