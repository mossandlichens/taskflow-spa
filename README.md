# TaskFlow

A single-page Kanban board that runs entirely in the browser. There is no server, no account and no network
request. All data stays on the user's device.

**[Open TaskFlow](https://mossandlichens.github.io/taskflow-spa/app/)**. It is the newest version on `main` that
passed its checks.

![The TaskFlow board with sample tasks in To Do, In Progress and Done](docs/screenshots/TAS-28-board.png)

## What it does

- Create, edit and delete tasks, each with a title, description, priority, due date and status.
- Drag cards between and inside columns with a mouse, a finger or the keyboard. The Status field moves a task
  without dragging.
- Search titles and descriptions, and filter by priority and due date.
- Show what is overdue or due today, in the user's own time zone.
- Choose a light or dark theme, or follow the device.
- Keep the board after a reload, and keep open tabs in step.
- Recover from damaged data, and warn when the browser cannot save.

## Start

Needs Node 22.22.2 or later in the 22 line, or 24.15 or later in the 24 line.

```sh
npm install
npm run dev
```

The first visit shows sample tasks. They are saved with the first change.

To build the app, run `npm run build`. The `dist` folder can be put on any static web host. It has to be at
the root of its address. For another path, set `PUBLIC_BASE` when you build, such as
`PUBLIC_BASE=/taskflow/ npm run build`.

## Run it with Docker

The image serves the app under `/taskflow/` with nginx on port 80.

```sh
docker build --tag taskflow .
docker run --rm --publish 8080:80 taskflow   # then open http://localhost:8080/taskflow/
npm run check:image -- taskflow              # tests the image in a browser
```

The release workflow publishes it as `ghcr.io/mossandlichens/taskflow`, with the version number as its tag. On a
server, send `/taskflow` to port 80 of the container. The proxy may remove `/taskflow` from the address or leave
it in place, both work.

## Move a card by keyboard

1. Press Tab until the handle of the card has the focus.
2. Press Space to pick the card up.
3. Press the up and down arrows to change its position, and the left and right arrows to change its column.
4. Press Space to drop it, or Escape to put it back.

Each step is announced to screen readers.

## How it is built

React 19, TypeScript, Vite, Tailwind CSS 4, shadcn on Base UI, Zustand, Zod and dnd-kit.

```text
src/app/              App shell and error boundary
src/features/tasks/   Task schemas, rules, card, form and sample tasks
src/features/board/   Board store, saved format, columns, dialogs and dragging
src/features/filters/ Filter rules, store and toolbar
src/features/theme/   Theme store and menu
src/components/ui/    shadcn components
src/lib/              Safe storage, dates and shared hooks
```

- **Rules are plain functions.** They take a board and return a new one. React, storage and dragging are thin
  layers around them, so the rules are tested without a browser.
- **Zod schemas give the types** and check everything that comes from storage or a form.
- **A task's status is the column that lists it,** so the two can never disagree.
- **The saved board has a version number.** An older board is upgraded when it is opened. A board that cannot
  be read is backed up in the browser, and the user is told.

[`AGENTS.md`](AGENTS.md) has the full set of patterns and rules.

## Tests

```sh
npm test                          # unit and component tests
npx playwright install chromium   # once, for the end-to-end tests
npm run test:e2e                  # end-to-end tests on the built app
```

[`openspec/specs`](openspec/specs) describes what the app does, as scenarios. Each scenario names the tests that
prove it, and a check compares the two.

The [E2E Dashboard](https://mossandlichens.github.io/taskflow-spa/) shows the end-to-end results of the latest run
on `main` and the trend of the last 20 runs. Each pull request shows its own results on the page of its run.

The app is audited against WCAG 2.1 AA. [`docs/accessibility-audit.md`](docs/accessibility-audit.md) has the result
for each criterion.

## Limits

- The board lives in one browser on one device. Clearing the browser's data deletes it.
- When two tabs change the board, the last save wins.
- The end-to-end tests run in Chromium only.
