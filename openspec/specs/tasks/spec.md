# tasks Specification

## Purpose

What a task is, how the user creates, edits, moves and deletes one, and what its card shows.

## Requirements

### Requirement: Create a task

The app SHALL let the user create a task with a title, and optionally a description, a priority, a due
date and a status. The new task SHALL go to the top of its column.

#### Scenario: Every field is filled in (E2E-02)

- **GIVEN** the user has opened the dialog for a new task
- **WHEN** the user fills in every field, saves and reloads the page
- **THEN** the task is at the top of its column with the same details

#### Scenario: Only a title is given (CT-03)

- **GIVEN** the user has opened the dialog for a new task
- **WHEN** the user enters only a title and saves
- **THEN** the task is in To Do, with Medium priority, no description and no due date

#### Scenario: The column already has tasks (UT-06)

- **GIVEN** a column with two tasks
- **WHEN** the user creates a task in it
- **THEN** the new task is first
- **AND** the other two keep their order

### Requirement: Require a usable title

A task SHALL have a title of 1 to 120 characters, not counting spaces around it. A title that breaks this
rule SHALL be explained at the field, and nothing SHALL be saved.

#### Scenario: The title is missing (UT-02, CT-01)

- **GIVEN** the dialog for a new task is open
- **WHEN** the user saves with an empty title or one made only of spaces
- **THEN** an error linked to the title field says that a title is needed
- **AND** the dialog stays open and nothing is saved

#### Scenario: The title is too long (UT-03, CT-02)

- **GIVEN** the dialog for a new task is open
- **WHEN** the user saves a title of 121 characters
- **THEN** an error linked to the title field says how long it may be
- **AND** nothing is saved

#### Scenario: The title has spaces around it (UT-01)

- **GIVEN** the dialog for a new task is open
- **WHEN** the user saves a title with spaces before and after it
- **THEN** the task is saved without them

#### Scenario: The error is corrected (E2E-03)

- **GIVEN** the dialog shows that a title is needed
- **WHEN** the user adds a title and saves
- **THEN** the task is created

### Requirement: Edit a task

The app SHALL let the user change every field of a task. Saving SHALL change only what the user edited.

#### Scenario: The dialog starts from the current values (CT-05)

- **GIVEN** a task on the board
- **WHEN** the user opens it, changes the title and saves
- **THEN** every field first showed its current value
- **AND** the new title is saved

#### Scenario: The task keeps its place (UT-07, E2E-04)

- **GIVEN** a task between two others
- **WHEN** the user changes its title, description, priority and due date, and reloads the page
- **THEN** the card shows the new values in the same place

### Requirement: Move a task without dragging

The app SHALL let the user move a task by changing its status in the dialog. A task moved this way SHALL
go to the top of its new column.

#### Scenario: The status is changed (UT-08, CT-06, E2E-05)

- **GIVEN** a task in To Do
- **WHEN** the user changes its status and saves
- **THEN** it is at the top of the column it was moved to
- **AND** it is no longer in To Do

### Requirement: Protect what is being typed

The task dialog SHALL stay open when the user clicks outside it.

#### Scenario: A click outside the dialog (CT-04)

- **GIVEN** the user has typed in the dialog of a new or an existing task
- **WHEN** the user clicks outside the dialog
- **THEN** the dialog stays open with the text in place

### Requirement: Delete a task

The app SHALL ask for confirmation before it deletes a task.

#### Scenario: Cancelling keeps the task (CT-07, E2E-06)

- **GIVEN** the user has chosen to delete a task
- **WHEN** the user cancels the confirmation
- **THEN** the task stays on the board

#### Scenario: Confirming deletes only that task (UT-09, CT-08, E2E-06)

- **GIVEN** the user has chosen to delete a task
- **WHEN** the user confirms and reloads the page
- **THEN** the task is gone
- **AND** the other tasks keep their order

### Requirement: Show priority and due date on each card

Each card SHALL show its priority, and its due date if it has one, as text and not by colour alone. An
unfinished task SHALL show Overdue after its due date, and Due today on it, in the user's own time zone.

#### Scenario: Cards with different priorities and dates (UT-14, CT-09, E2E-08)

- **GIVEN** unfinished tasks that were due yesterday, are due today and are due tomorrow
- **WHEN** the user looks at the board
- **THEN** the first shows Overdue, the second Due today, and the third only its date
- **AND** each card shows its priority as text

#### Scenario: A finished task is not overdue (UT-15, E2E-08)

- **GIVEN** a task that shows Overdue
- **WHEN** the user moves it to Done
- **THEN** it no longer shows Overdue

#### Scenario: The day changes (E2E-09)

- **GIVEN** a task that shows Due today
- **WHEN** the user opens the app the next day
- **THEN** it shows Overdue

#### Scenario: Just after midnight (UT-16)

- **GIVEN** it is 00:30 for the user, and still the day before in UTC
- **WHEN** the app decides which tasks are due today
- **THEN** it uses the user's calendar day

### Requirement: Manage tasks by keyboard

The user SHALL be able to create, edit and delete a task using only the keyboard. Focus SHALL always be
visible, and SHALL return to a sensible place when a dialog closes.

#### Scenario: Only the keyboard is used (E2E-07)

- **GIVEN** a user who does not use a mouse
- **WHEN** the user creates, edits and deletes a task
- **THEN** every step works and focus is always visible
- **AND** each time a dialog closes, focus is on what opened it, or close to where a deleted card was

### Requirement: Change nothing by accident

An action on one task SHALL leave every other task as it was.

#### Scenario: Any task action (UT-13)

- **GIVEN** a board with tasks
- **WHEN** a task is created, edited, moved or deleted
- **THEN** the result is a new board
- **AND** the board before the action is unchanged, so an action that fails leaves nothing half done
