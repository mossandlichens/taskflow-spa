---
paths:
  - 'src/**/*-store.ts'
  - 'src/**/*-schema.ts'
  - 'src/**/*-schemas.ts'
  - 'src/**/*-rules.ts'
  - 'src/lib/**'
---

# State and storage

## Rules and stores

- A rule takes the current state and returns a new one. It never changes what it was given.
- A rule receives the current date. It never reads the clock.
- There is one small store for each concern: board, filters and theme.
- Name an action after what the user does, such as `moveTask`. Do not add a general `setBoard`.
- Do not store what can be calculated, such as the number of overdue tasks.
- Select the smallest value. Wrap a selector that builds a new list or object in `useShallow`.
- A task's status is the column that lists it. Do not store it twice.

## Saved data

- All storage goes through `src/lib/safe-storage.ts`. The startup script that sets the theme before the
  page first draws is the only exception.
- Safe storage imports no feature. The store passes in the check.
- Saved data has a version number. Check it on load with a schema, and confirm that every task is in
  exactly one column.
- To change the saved format, use the `change-saved-data` skill.
- When saved data cannot be read, keep a backup copy, open the app with an empty board and tell the user.
- When a save fails, keep the change on screen and warn that it is not being saved. Say whether storage
  is full or blocked.
- A board that the user has emptied stays empty. Sample tasks appear only when nothing was ever saved,
  or when storage is blocked.
- Search and filters are never saved.
