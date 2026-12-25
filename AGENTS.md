# TaskFlow

A single-page Kanban board that runs entirely in the browser. No server, no accounts and no network
requests. All data stays in the browser's local storage.

React 19, TypeScript 6, Vite 8, Tailwind CSS 4, shadcn on Base UI, Zustand, Zod and dnd-kit.

## Commands

| To                                           | Run                                      |
| -------------------------------------------- | ---------------------------------------- |
| Start the app                                | `npm run dev`                            |
| Check types                                  | `npm run typecheck`                      |
| Lint, or lint and fix                        | `npm run lint`, `npm run lint:fix`       |
| Check formatting, or format                  | `npm run format:check`, `npm run format` |
| Run unit and component tests                 | `npm test`                               |
| Run end-to-end tests on the built app        | `npm run test:e2e`                       |
| Run one end-to-end case                      | `npm run test:e2e -- -g "E2E-06"`        |
| Check the specs                              | `npm run check:specs`                    |
| Check that every scenario names its tests    | `npm run check:scenarios`                |
| Compare the last test results with the specs | `npm run check:tests`                    |
| Test a built Docker image                    | `npm run check:image -- taskflow`        |

Node 22.22.2 or later in the 22 line, or 24.15 or later in the 24 line. If Chromium is installed
already, set `PLAYWRIGHT_CHROMIUM_PATH` to use it. Otherwise run `npx playwright install chromium`.

## Specs come first

No app code is written until its spec is on `main`. Specs live in `openspec/`, as requirements with
scenarios.

1. **Propose** with the `openspec-propose` skill, in a pull request of its own.
2. **Agree.** A person merges it.
3. **Build** with `openspec-apply-change`. Write the tests with the code.
4. **Check** with `check-change`.
5. **Finish** with `openspec-archive-change`, in the same pull request as the code.

- Every scenario title ends with the IDs of the tests that prove it, such as `(CT-07, E2E-06)`. Every
  test name starts with its ID. `UT` is a unit, `CT` a component and `E2E` an end-to-end test.
- If a spec turns out to be wrong, change and agree the spec first.
- A fix that restores agreed behaviour needs no new spec. It starts with a test that fails.

## Where things go

```text
src/app/              App shell and error boundary
src/components/ui/    shadcn components, with no task logic
src/features/<name>/  board, tasks, filters, theme. Other code imports only its index.ts
src/lib/              Safe storage, dates and other shared helpers
src/styles/           Tailwind entry file and theme tokens
src/test/             Test setup and builders
e2e/                  Playwright tests, one file for each feature
docs/screenshots/     Pictures shown in pull requests and the README
openspec/             What the app does now, and changes that are agreed but not finished
scripts/              Checks that link specs, tests, commits and issues, and test the Docker image
docker/               Settings of the web server in the Docker image
```

- `app` may use `features`, and both may use `components` and `lib`. Never the other way round.
- Import with `@/` paths, or `./` inside a folder. Never `../`.
- Files are `kebab-case`, components `PascalCase` and hooks `useName`. A test sits beside its file.

## Patterns

Decisions live in plain functions. React, storage and dragging are thin layers around them. Use the
pattern that fits before you invent another.

1. **Schema first.** A Zod schema gives both the check and the type. Outside data starts as `unknown`.
2. **Pure rules.** A file ending in `-rules.ts` takes a board and returns a new one. No React, no
   store, no clock. The current date is an argument.
3. **Thin store.** An action is named after what the user does, and hands the work to a rule.
4. **Connected and display components.** The connected part reads the store, the display part takes
   props. Split only where a part reads a store.
5. **One state, not many flags.** Use a union with a `kind` where flags could contradict each other.
6. **Storage adapter.** Only `src/lib/safe-storage.ts` touches browser storage. A failure comes back
   as a value.
7. **Composition and variants.** A look is a named variant, and content is passed as children.
8. **Hook for wiring.** Library details, such as dnd-kit sensors, stay in one hook.

Do not build a shared abstraction until a third use needs it. Do not optimise without measuring. If
you leave a pattern, give the reason in the pull request.

Standards for each area are in `.claude/rules/`. Read the ones that match the files you change:
`typescript.md`, `react-shadcn.md`, `tailwind.md`, `drag-and-drop.md`, `state-storage.md`,
`accessibility.md` and `testing.md`.

## Always

- No `any`, no `!`, and no type assertion except `as const`.
- Never skip a test, or switch off a rule, to get past a check. A lint exception needs a written
  reason, and so does `@ts-expect-error`.
- An error is never swallowed. Tell the user when something affects their data.
- Everything works by keyboard and by touch, in light and dark, down to 320 px wide.
- Use shadcn's tokens and components. No custom tokens and no fixed colours.
- A new package needs a reason in the pull request. Install an exact version, and never edit the
  lockfile by hand.
- Use only made-up tasks in tests, examples and screenshots.

## Commits and pull requests

- Commits look like `feat: ask before deleting a task (TAS-33)`. Each has one purpose, and ends with
  its Jira key.
- **Shakthi is the only author.** No co-author line, session link, "Generated with" footer or other
  credit to a tool, in commits, pull requests, documents, Jira or anywhere else. A check refuses them.
  If a tool adds such a line to a pull request description, a workflow removes it.
- Branches look like `feature/TAS-33-delete-a-task`. The type is `feature`, `task`, `bug` or `chore`, and
  never the name of a tool.
- **Every pull request has a screenshot** in its description: the running app, or the passing checks when
  nothing is on screen. A check refuses one without. The files live in `docs/screenshots/`.
  If a tool saves such a picture as a link, a workflow turns it back into a picture.
- A pull request names its issues. If it changes app code, it also has a line `Spec: name-of-the-change`,
  or `No spec needed: ` with the reason.
- This repository is public. Write issue keys here, never text from Jira or Confluence.
- `main` changes only through a pull request. Only a person merges one, and nobody force-pushes.

## Jira and Confluence

Work is tracked in the Jira project `TAS`, and explained in the Confluence space `TASKFLOW`.

- **The issue comes first.** Find or create it and move it to In Progress before any work starts.
- **Everything moves together.** When an issue changes, update the epic, the dates, the release, the
  goal and the Confluence pages it affects in the same step.
- **Every finished issue has a screenshot** and a comment. Without one it does not move to Done.

The `sync-jira-confluence` skill has the steps.
