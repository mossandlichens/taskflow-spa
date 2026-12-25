---
paths:
  - '**/*.test.{ts,tsx}'
  - 'e2e/**'
  - 'src/test/**'
---

# Testing

- Start a test's name with its ID from the spec, such as `E2E-06 deletes a task`. The ID must appear in
  a scenario.
- Test what a user sees and does, not internal state. No large snapshots.
- Find elements by role and label. If that is hard, the page has an accessibility problem.
- State only what matters to the test. Builders in `src/test` fill in the rest with valid values.
- Dates are fixed. Pass the date to a rule, and set the browser's clock in Playwright. Tests that depend
  on the date treat 10 June 2026 as today.
- A bug fix starts with a test that fails.
- Use only made-up tasks and names.

## Vitest and Testing Library

- Use `userEvent`, not `fireEvent`.
- Give rules frozen input, so that a rule that changes its input fails.
- Do not mock our own modules. Use a small fake at the edge, such as storage.

## Playwright

- Tests run against the production build. Each one starts with its own empty storage.
- Put a starting board into storage before the page opens. Do not click one together.
- Use assertions that wait, such as `toBeVisible`. Never wait for a fixed time.
- Put steps for the clock, storage and dragging in `e2e/support`.
- A test that passes only on the second try is a defect. Find the cause.
- Never skip a test, or leave `.only` in one.
