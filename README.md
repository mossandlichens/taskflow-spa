# TaskFlow

A single-page Kanban board that runs entirely in the browser: no server, no accounts, and all data stays on
the user's device.

**The app is not built yet.** This repository holds the project setup, the checks, and the specs of what will
be built. The full README comes with the app.

## Set up

Needs Node 22.22.2 or later in the 22 line, or 24.15 or later in the 24 line.

```sh
npm install
npx playwright install chromium   # once, for the end-to-end tests
npm run dev
```

## Where to look

| Question                                  | Answer                                   |
| ----------------------------------------- | ---------------------------------------- |
| What will the app do, and what proves it? | [`openspec/changes`](openspec/changes)   |
| How is code written here?                 | [`AGENTS.md`](AGENTS.md)                 |
| Which checks run on a pull request?       | [`.github/workflows`](.github/workflows) |
