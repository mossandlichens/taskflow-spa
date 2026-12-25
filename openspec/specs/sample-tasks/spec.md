# sample-tasks Specification

## Purpose

What a new user sees on the first visit, so that the board explains itself.

## Requirements

### Requirement: Start with sample tasks

On the first visit, the app SHALL show about 12 realistic sample tasks, with due dates set relative to that
day.

#### Scenario: The first visit (UT-23, E2E-01)

- **GIVEN** nothing was ever saved in this browser
- **WHEN** the user opens the app
- **THEN** the sample tasks are on the board

#### Scenario: The visit is on another day (UT-28)

- **GIVEN** two first visits on different days
- **WHEN** the sample tasks are made
- **THEN** both boards have about 12 valid tasks
- **AND** their due dates move with the day
