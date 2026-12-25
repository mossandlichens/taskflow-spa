import { expect, test } from 'vitest';

import { checkPullRequest, type PullRequest } from './pull-request.ts';

const screenshot = '![The delete dialog](https://example.com/dialog.png)';
const specs = new Map([['tasks/spec.md', '#### Scenario: Cancelling keeps the task (CT-07)']]);

function problemsWith(
  { body = 'Spec: add-board', ...changes }: Partial<PullRequest>,
  picture = screenshot,
) {
  return checkPullRequest({
    title: 'feat: ask before deleting a task (TAS-33)',
    body: `${body}\n\n${picture}`,
    changedFiles: ['src/features/tasks/delete-dialog.tsx'],
    agreedSpecs: (change) => (change === 'add-board' ? specs : new Map()),
    specsHere: () => specs,
    ...changes,
  });
}

test('accepts app code whose spec is agreed', () => {
  expect(problemsWith({})).toEqual([]);
  expect(problemsWith({ body: 'Text.\n\nSpec: `add-board`\n\nMore text.' })).toEqual([]);
});

test('accepts a fix that says why it needs no spec', () => {
  expect(problemsWith({ body: 'No spec needed: this restores agreed behaviour.' })).toEqual([]);
});

test('needs no spec when only tests or documents change', () => {
  const changedFiles = ['README.md', 'src/app/app.test.tsx', 'src/test/setup.ts'];
  expect(problemsWith({ body: '', changedFiles })).toEqual([]);
});

test.each<[string, Partial<PullRequest>]>([
  ['app code with no spec', { body: 'Adds a dialog.' }],
  ['a reason that says nothing', { body: 'No spec needed: fix' }],
  ['a reason hidden in a comment', { body: '<!-- No spec needed: it is a template -->' }],
  ['a change that is not on main', { body: 'Spec: add-something' }],
  ['one agreed and one unknown change', { body: 'Spec: add-board, add-something' }],
  ['a spec that was edited along the way', { specsHere: () => new Map([['tasks/spec.md', '']]) }],
  ['a spec with a file missing', { specsHere: () => new Map() }],
  ['no issue', { title: 'feat: ask before deleting a task' }],
  ['a line that credits a tool', { body: 'Spec: add-board\n\nGenerated with Claude Code' }],
  ['current specs edited by hand', { changedFiles: ['openspec/specs/tasks/spec.md'], body: '' }],
])('refuses %s', (_name, changes) => {
  expect(problemsWith(changes)).toHaveLength(1);
});

test.each([
  ['no screenshot', ''],
  ['a screenshot with no description', '![](https://example.com/dialog.png)'],
  ['a screenshot hidden in a comment', `<!-- ${screenshot} -->`],
])('refuses %s', (_name, picture) => {
  expect(problemsWith({}, picture)).toHaveLength(1);
});
