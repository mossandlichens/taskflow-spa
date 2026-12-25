# drag-and-drop Specification

## Purpose

How the user moves and reorders cards with a mouse, a finger or the keyboard, and what happens when a move is
cancelled.

## Requirements

### Requirement: Drag a card to another column

The user SHALL be able to drag a card by its handle to any place in any column, including an empty one.

#### Scenario: A card is dropped in another column (UT-10, E2E-11)

- **GIVEN** a card in To Do
- **WHEN** the user drags it with a mouse to a place in In Progress and reloads the page
- **THEN** it is where it was dropped, and in no other column

#### Scenario: The column is empty (UT-10, E2E-12)

- **GIVEN** a column with no tasks
- **WHEN** the user drags a card into it
- **THEN** the card is in that column

### Requirement: Reorder a column

The user SHALL be able to change the order of cards within a column by dragging, and the order SHALL be
saved.

#### Scenario: A card is moved within its column (UT-11, E2E-15)

- **GIVEN** a column with at least three cards
- **WHEN** the user drags the first one below the third and reloads the page
- **THEN** the cards are in the new order

### Requirement: Cancel a drag

A drag that is cancelled SHALL leave the board as it was.

#### Scenario: The drag is given up (E2E-13)

- **GIVEN** the user is dragging a card
- **WHEN** the user drops it outside the columns or presses Escape
- **THEN** the board is the same as before

### Requirement: Scroll while dragging

The page SHALL scroll when a card is held near the top or the bottom edge of the screen.

#### Scenario: The board is taller than the screen (E2E-14)

- **GIVEN** a board that does not fit on the screen
- **WHEN** the user holds a card near the bottom edge, and then near the top edge
- **THEN** the page scrolls down, and then up

### Requirement: Move a card by keyboard

The user SHALL be able to move a card using only the keyboard. Each step SHALL be announced to screen
readers with the names of the task and the column.

#### Scenario: A card is moved (E2E-16)

- **GIVEN** keyboard focus is on the handle of a card
- **WHEN** the user lifts the card, moves it to the next column and drops it
- **THEN** the card is in that column
- **AND** focus stays visible
- **AND** each step was announced with the task and column names

#### Scenario: The move is cancelled (E2E-17)

- **GIVEN** the user has lifted a card and moved it with the keyboard
- **WHEN** the user presses Escape
- **THEN** the card is back where it was
- **AND** the cancellation is announced

### Requirement: Drag by touch without blocking scrolling

On a touch screen, dragging SHALL start only from the handle, so that swiping a card scrolls the page.

#### Scenario: The handle is dragged (E2E-18)

- **GIVEN** a touch screen the size of a phone
- **WHEN** the user drags a card by its handle to another column and reloads the page
- **THEN** the card is in that column

#### Scenario: The card is swiped (E2E-19)

- **GIVEN** a touch screen the size of a phone
- **WHEN** the user swipes on a card, away from its handle
- **THEN** no card moves

### Requirement: Respect reduced motion

When the device asks for less motion, a dropped card SHALL move without a slide animation.

#### Scenario: The device asks for less motion (E2E-21)

- **GIVEN** a device that is set to reduce motion
- **WHEN** the user drags a card to another column
- **THEN** the card is moved with no slide animation
