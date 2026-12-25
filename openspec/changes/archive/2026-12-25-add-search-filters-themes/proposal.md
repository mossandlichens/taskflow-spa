## Why

A board is only useful while the right task is easy to find, and comfortable to read by day and by night. A
first visit should show what the app can do instead of an empty page. Epics: TAS-6 and TAS-7.

## What Changes

- Search, and filters for priority and due date, with one button to clear them.
- A message when they hide a task that was just saved.
- Light, dark and system themes.
- Sample tasks on the first visit.

Out of scope: saved searches, sorting, and themes of the user's own.

## Capabilities

### New Capabilities

- `search-and-filters`: finding tasks, and what happens to the ones that are hidden.
- `themes`: choosing a theme, and being accessible in each.
- `sample-tasks`: what a first visit shows.

### Modified Capabilities

None.

## Impact

Adds the filters and theme features, and a small script that sets the theme before the page is drawn.
Changes the drag code from `add-drag-and-drop`, so that hidden cards keep their order. This change is
archived after the accessibility scan.
