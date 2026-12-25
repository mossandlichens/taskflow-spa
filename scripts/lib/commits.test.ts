import { expect, test } from 'vitest';

import { checkCommit, checkCommitMessage } from './commits.ts';

const shakthi = 'Shakthi 1+shakthi-vine@users.noreply.github.com';

test.each([
  'feat: ask before deleting a task (TAS-33)',
  'fix(board): keep focus after a delete (TAS-33, TAS-31)',
  'feat!: change the saved format (TAS-23)',
  'docs: explain the setup (TAS-49)\n\nThe body may say more.',
])('accepts %j', (message) => {
  expect(checkCommitMessage(message)).toEqual([]);
});

test.each([
  ['no type', 'ask before deleting a task (TAS-33)'],
  ['no issue', 'feat: ask before deleting a task'],
  ['an issue that is not at the end', 'feat: TAS-33 ask before deleting a task'],
  ['an unknown type', 'feature: ask before deleting a task (TAS-33)'],
  ['a subject that is too long', `feat: ${'a'.repeat(100)} (TAS-33)`],
  ['a co-author tool', 'feat: a (TAS-1)\n\nCo-Authored-By: Claude <noreply@anthropic.com>'],
  ['a session link', 'feat: a (TAS-1)\n\nClaude-Session: https://claude.ai/code/session_1'],
  ['a footer', 'feat: a (TAS-1)\n\n🤖 Generated with [Claude Code](https://claude.com)'],
])('refuses %s', (_name, message) => {
  expect(checkCommitMessage(message)).toHaveLength(1);
});

test('refuses a tool as the author', () => {
  const message = 'feat: a (TAS-1)';
  expect(checkCommit({ message, people: shakthi })).toEqual([]);
  expect(checkCommit({ message, people: 'Claude noreply@anthropic.com' })).toHaveLength(1);
});
