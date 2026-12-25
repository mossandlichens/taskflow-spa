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

## 6. Take the screenshots

Every pull request shows its result, and a check refuses one that does not.

- **Something on screen:** the finished feature in the built app. Show light and dark for theme work, and
  phone and desktop for layout work.
- **Nothing on screen:** the checks or tests that prove it works.
- Use made-up tasks only. No names, email addresses, keys or other browser tabs.
- One or two pictures are enough. Save them as `docs/screenshots/TAS-33-delete-confirmation.png`, named by
  issue and content, and commit them. The same files go on the Jira issues.
- Link each one by its commit, so that the picture stays when the branch is deleted:
  `![What it shows](https://github.com/mossandlichens/taskflow-spa/blob/COMMIT/docs/screenshots/NAME.png?raw=true)`
- Replace a picture when a later commit changes what it shows, and update its link.

## 7. Report

Put this in the pull request, under "How it was checked": what you ran, what the review found, what you
fixed, and what is still open or was not checked. If you fixed anything, go back to step 1.

Then read the description again on GitHub:

- The pictures load. Some tools save a picture as a link. The "Clean the description" job turns it back,
  if the picture is committed in `docs/screenshots/` and linked by its full commit.
- No line credits a tool. Some tools add one by themselves each time the description is saved. The "Clean
  the description" job removes it, so wait for that job before you read.
- The branch is named after its issue, such as `feature/TAS-33-delete-a-task`.
