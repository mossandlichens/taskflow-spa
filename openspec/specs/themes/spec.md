# themes Specification

## Purpose

How the app looks in light and dark, how the user chooses, and the accessibility level that both themes meet.

## Requirements

### Requirement: Choose a theme

The app SHALL offer Light, Dark and System, SHALL mark the current choice, and SHALL keep it after a
reload.

#### Scenario: Each theme is chosen (CT-16)

- **GIVEN** the theme menu is open
- **WHEN** the user chooses Light, Dark and then System
- **THEN** each choice is applied and marked as the current one

#### Scenario: The choice is kept (UT-32, E2E-36)

- **GIVEN** the user has chosen Dark
- **WHEN** the user reloads the page
- **THEN** the app is still dark

#### Scenario: The saved choice cannot be read (UT-32)

- **GIVEN** a saved choice that is not a theme
- **WHEN** the user opens the app
- **THEN** the app uses System

### Requirement: Follow the device by default

Until the user chooses a theme, the app SHALL follow the theme of the device, also when it changes.

#### Scenario: The device switches to dark (E2E-37)

- **GIVEN** a first visit on a device that is set to light
- **WHEN** the device switches to dark
- **THEN** the app switches too

### Requirement: Never flash the wrong theme

The app SHALL apply the saved theme before the page is first drawn.

#### Scenario: The saved theme differs from the device (E2E-38)

- **GIVEN** the user has chosen Dark on a device that is set to light
- **WHEN** the user reloads the page
- **THEN** the page is dark from the first moment it is drawn

### Requirement: Be accessible in both themes

The app SHALL meet WCAG 2.2 level AA in the light and in the dark theme.

#### Scenario: The main screens are scanned (E2E-42)

- **GIVEN** either theme
- **WHEN** the board, the task dialog, a form error and the delete confirmation are scanned
- **THEN** no accessibility problem is found

#### Scenario: A card is held over a column (E2E-43)

- **GIVEN** either theme
- **WHEN** the user holds a card over a column
- **THEN** the text in that column has enough contrast to read
