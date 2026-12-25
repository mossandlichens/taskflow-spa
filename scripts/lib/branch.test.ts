import { expect, test } from 'vitest';

import { checkBranchName } from './branch.ts';

test.each([
  'feature/TAS-33-delete-a-task',
  'task/TAS-54-test-data',
  'bug/TAS-90-lost-focus',
  'chore/TAS-1-setup',
])('accepts %s', (branch) => {
  expect(checkBranchName(branch)).toEqual([]);
});

test.each([
  'claude/some-work',
  'TAS-33-delete-a-task',
  'feature/delete-a-task',
  'feature/TAS-33',
  'feature/TAS-33-Delete_A_Task',
])('refuses %s', (branch) => {
  expect(checkBranchName(branch)).toHaveLength(1);
});
