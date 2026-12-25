# saved-data Specification

## Purpose

How the user's tasks are kept in the browser, and how the app behaves when saved data is old, damaged, cannot be
written or is changed in another tab. No task is lost without the user being told.

## Requirements

### Requirement: Keep the board after a reload

The app SHALL save every change to the board in the user's own browser, without the user asking, and
SHALL show the same board after a reload.

#### Scenario: Changes survive a reload (UT-29, E2E-29)

- **GIVEN** a board with tasks
- **WHEN** the user moves, edits and deletes some of them and reloads the page
- **THEN** the same tasks are in the same columns and in the same order

#### Scenario: An emptied board stays empty (UT-24, E2E-30)

- **GIVEN** the user has deleted every task
- **WHEN** the user reloads the page
- **THEN** the board is empty
- **AND** the sample tasks do not come back

### Requirement: Open boards from older versions

The app SHALL open a board that was saved by any older version of the app, with no task lost.

#### Scenario: An older board is upgraded (UT-26)

- **GIVEN** a board saved in an older format
- **WHEN** the app opens
- **THEN** every task is shown in the column and order it had

### Requirement: Accept only valid saved data

The app SHALL check saved data before it uses it, and SHALL treat a board that breaks a rule as damaged.

#### Scenario: A value that is not allowed (UT-04)

- **GIVEN** a saved task with an unknown priority, a date that does not exist or an invalid id
- **WHEN** the app checks the saved board
- **THEN** the board is treated as damaged

#### Scenario: A task that is not in exactly one column (UT-05)

- **GIVEN** a saved board where a task is in no column, in two columns or twice in one, or where a column
  lists a task that does not exist
- **WHEN** the app checks the saved board
- **THEN** the board is treated as damaged

### Requirement: Recover from damaged data

When saved data cannot be read, the app SHALL still open, SHALL keep a backup copy of what was saved, and
SHALL tell the user.

#### Scenario: Damaged data is kept and explained (UT-25, E2E-31)

- **GIVEN** saved data that cannot be read
- **WHEN** the user opens the app
- **THEN** the board is empty, so that sample tasks are not mistaken for the user's own
- **AND** a message explains what happened
- **AND** a copy of the original data stays in the browser

### Requirement: Warn when changes are not saved

When the browser cannot save, the app SHALL keep working with the changes on screen, and SHALL warn that
they are not being saved.

#### Scenario: Storage is full (UT-27, UT-30, E2E-33)

- **GIVEN** the browser's storage for the app is full
- **WHEN** the user creates a task
- **THEN** the task and all others stay on screen
- **AND** a warning says that changes are not being saved because storage is full

#### Scenario: Storage is blocked (UT-27, E2E-32)

- **GIVEN** the browser blocks storage for the app
- **WHEN** the user opens the app and creates a task
- **THEN** the sample tasks and the new task are shown
- **AND** a warning says that changes are not being saved because storage is blocked

### Requirement: Keep open tabs in step

The app SHALL show a board change made in one tab in every other open tab of the same browser. When two
tabs change the board, the last save SHALL win.

#### Scenario: A task created in another tab (E2E-34)

- **GIVEN** the app is open in two tabs
- **WHEN** the user creates a task in one of them
- **THEN** it appears in the other without a reload

#### Scenario: Both tabs change the board (E2E-35)

- **GIVEN** the app is open in two tabs
- **WHEN** the user saves a change in one tab and then another change in the other
- **THEN** both tabs show the board that was saved last
