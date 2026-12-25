# search-and-filters Specification

## Purpose

How the user narrows the board down to the tasks that matter now, without a hidden task ever seeming lost.

## Requirements

### Requirement: Search tasks

The app SHALL show only the tasks whose title or description contains the search text, ignoring case, and
SHALL update as the user types.

#### Scenario: A word in a title or a description (UT-17, CT-10, E2E-22)

- **GIVEN** one task with a word in its title and another with a different word in its description
- **WHEN** the user types either word, in capitals or not
- **THEN** only the matching task is shown
- **AND** the board changes with each letter

### Requirement: Filter by priority

The app SHALL let the user show only the tasks with one priority.

#### Scenario: High is chosen (UT-18, E2E-23)

- **GIVEN** tasks with each priority
- **WHEN** the user chooses High
- **THEN** only tasks with High priority are shown

### Requirement: Filter by due date

The app SHALL let the user show only the tasks that are overdue, that are due in the next 7 days, or that
have no date. The next 7 days SHALL be today and the six days after it.

#### Scenario: Overdue (UT-19, E2E-10)

- **GIVEN** an unfinished and a finished task that were due yesterday, and one that is due today
- **WHEN** the user chooses Overdue
- **THEN** only the unfinished task that was due yesterday is shown

#### Scenario: The next 7 days (UT-20, E2E-10)

- **GIVEN** tasks due yesterday, today, in 6 days and in 7 days
- **WHEN** the user chooses the next 7 days
- **THEN** the tasks due today and in 6 days are shown, whether they are finished or not

#### Scenario: No date (UT-21, E2E-10)

- **GIVEN** one task with a due date and one without
- **WHEN** the user chooses No date
- **THEN** only the task without a due date is shown

### Requirement: Combine and clear

Search and filters SHALL combine, and one button SHALL clear them all. They SHALL not be saved.

#### Scenario: Search and filters are combined (UT-22, E2E-24)

- **GIVEN** a board with tasks
- **WHEN** the user searches and chooses a priority and a due date filter
- **THEN** only tasks that meet all three are shown

#### Scenario: Everything is cleared (CT-12, E2E-25)

- **GIVEN** a search and both filters are set
- **WHEN** the user chooses the clear button
- **THEN** the search and the filters return to their defaults and every task is shown

#### Scenario: The page is reloaded (UT-31, E2E-25)

- **GIVEN** a search and both filters are set
- **WHEN** the user reloads the page
- **THEN** every task is shown

#### Scenario: Only the keyboard is used (CT-11)

- **GIVEN** a user who does not use a mouse
- **WHEN** the user chooses a priority and a due date filter
- **THEN** both are set, and each control shows what was chosen

### Requirement: Explain a hidden task

When a task that was just saved does not match the search or the filters, the app SHALL say that they are
hiding it, so that it does not seem lost. The message SHALL be announced to screen readers.

#### Scenario: A new task is hidden (CT-13, E2E-26)

- **GIVEN** only tasks with High priority are shown
- **WHEN** the user creates a task with Medium priority
- **THEN** a message says that the filters are hiding it
- **AND** the task appears when the filters are cleared

#### Scenario: An edited task is hidden (CT-14, E2E-27)

- **GIVEN** a search or a filter that shows a task
- **WHEN** the user edits the task so that it no longer matches
- **THEN** the change is saved
- **AND** a message says what is hiding the task

#### Scenario: The saved task is visible (CT-15, E2E-28)

- **GIVEN** only tasks with High priority are shown
- **WHEN** the user creates a task with High priority
- **THEN** the task is shown and no message appears

### Requirement: Keep the order when dragging a filtered board

When cards are hidden, a dropped card SHALL land next to the visible card it was dropped beside, and the
hidden cards SHALL keep their order.

#### Scenario: A card is dropped beside a visible one (UT-12, E2E-20)

- **GIVEN** a column with three cards, where a filter hides the middle one
- **WHEN** the user drops another card just above the last one and clears the filter
- **THEN** the card is directly above the last one
- **AND** the other three are in the order they had
