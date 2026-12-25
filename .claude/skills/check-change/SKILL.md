---
name: check-change
description: Run every check and review the current branch against its spec, the standards and its Jira issues. Use before opening a pull request, before asking for review, and after fixing review findings.
---

# Check a change

A green run is not a review. Do both parts, and report what you found, including what you did not check.

## 1. Run the checks

```sh
npm run format:check
npm run typecheck
npm run lint
npm run check:specs
npm run check:scenarios
npm test
npm run test:e2e
npm run check:tests
npm run build
npm audit --audit-level=moderate
node scripts/check-commits.ts origin/main..HEAD
```

When one fails, fix the cause and rerun that one. Run the whole list once more at the end if anything
changed. Never skip a test or switch off a rule to get past a check.

## 2. Compare it with the spec

- Read `git diff origin/main...HEAD` in full.
- For each scenario in the change, find the code and the test. Does the test fail if the behaviour is
  broken? Try it when you are not sure.
- Look for behaviour that no scenario describes. Remove it, or agree it in the spec first.
- Check that no spec text was edited along the way.

## 3. Review what no tool can check

- Types come from schemas, and nothing is checked twice.
- Store actions only call rules, and nothing that can be calculated is stored.
- Display parts do not read a store.
- A union is used where flags could contradict each other.
- A failed save always reaches the user.
- Components have not grown a list of on and off options.
- dnd-kit stays inside the board feature.
- Every exception and every new package has a reason.
- Names, comments and messages are clear to someone who was not here.

## 4. Try it

Open the built app with `npm run build && npm run preview`. Use the change with a mouse, then with only
the keyboard, at 320 px and on a wide screen, in light and dark.

## 5. Compare it with Jira

- Every issue in the pull request is really covered by it, and meets its "Done when" list.
- Each issue has the right status, a comment and a screenshot that shows its result.
- The epic, the dates, the release and the goal agree with the work. So do the Confluence pages that
  describe it.
- Nothing credits a tool. Shakthi is the only author.

## 6. Report

Put this in the pull request, under "How it was checked": what you ran, what the review found, what you
fixed, and what is still open or was not checked. If you fixed anything, go back to step 1.
