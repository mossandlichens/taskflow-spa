# board-layout Specification

## Purpose

How the board fits wide and narrow screens, and how the user gets to a column on a phone.

## Requirements

### Requirement: Fit the board to the screen

The board SHALL show To Do, In Progress and Done side by side on a wide screen, and one below the other on
a phone.

#### Scenario: A wide screen and a phone (E2E-39)

- **GIVEN** a board with tasks
- **WHEN** the user opens it on a wide screen and on a phone
- **THEN** the columns are side by side on the wide screen
- **AND** they are one below the other on the phone

### Requirement: Work on a narrow screen

The app SHALL work at 320 px wide with no sideways scrolling of the page.

#### Scenario: The narrowest screen (E2E-40)

- **GIVEN** a screen that is 320 px wide
- **WHEN** the user opens the board, the task dialog and the delete confirmation
- **THEN** the page does not scroll sideways
- **AND** every button can be reached

### Requirement: Jump to a column on a phone

On a phone, the app SHALL keep a button for each column in view, and each button SHALL jump to its column.

#### Scenario: The column buttons are used (E2E-41)

- **GIVEN** a phone with more tasks than fit on the screen
- **WHEN** the user scrolls down and chooses a column button
- **THEN** the button was still in view
- **AND** the page jumps to that column
