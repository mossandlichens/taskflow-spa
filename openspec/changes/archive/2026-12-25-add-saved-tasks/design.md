## Context

The board is one JSON value in local storage. It may be damaged, written by another version, or changed by
another tab. Writing it can fail.

## Goals / Non-Goals

**Goals:** no task is lost silently, and every failure reaches the user.

**Non-Goals:** merging changes that two tabs make at the same moment. The last save wins.

## Decisions

- **A task's status is the column that lists it.** `board.columns` holds the ids in the order shown, and
  `board.tasks` holds the details. Storing the status on the task as well would let the two disagree.
- **Zod gives both the check and the type.** A second check confirms that every task is in exactly one
  column, because a type cannot say that.
- **A version number is saved with the board.** Each upgrade step is a pure rule, from one version to the
  next. Version 1 has no older format, so its test makes one up.
- **A board from a newer version counts as unreadable.** It is backed up before anything is written.
- **Safe storage returns its failures as values:** `full` or `blocked`. The caller has to handle them. It
  imports no feature, so the store passes in the check.
- **Three small stores:** board, filters and theme. Zustand's own `persist` helper is not used, because it
  hides failed saves.
- **Tabs listen to the browser's `storage` event.** It needs no extra package, and fires only in the other
  tabs.

## Risks / Trade-offs

- A backup copy also needs space. If it cannot be kept, the damaged data is left where it is and is not
  overwritten until the user changes the board.
- Local storage holds about 5 MB, which is enough for thousands of tasks.
