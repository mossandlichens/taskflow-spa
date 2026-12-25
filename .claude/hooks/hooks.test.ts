import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

import { expect, test } from 'vitest';

function decisionOf(hook: string, toolInput: { command?: string; file_path?: string }) {
  const { stdout, status } = spawnSync('node', [`.claude/hooks/${hook}.ts`], {
    input: JSON.stringify({ tool_input: toolInput }),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: process.cwd() },
  });
  expect(status).toBe(0);
  return /"permissionDecision":"(\w+)"/.exec(stdout)?.[1] ?? 'no opinion';
}

test.each([
  ['git push --force origin some-branch', 'deny'],
  ['git push -uf origin some-branch', 'deny'],
  ['git push origin +some-branch', 'deny'],
  ['git push origin main', 'deny'],
  ['git push origin HEAD:main', 'deny'],
  ['git commit --no-verify -m x', 'deny'],
  ['gh pr merge 3', 'deny'],
  ['gh api -X PUT repos/a/b/pulls/3/merge', 'deny'],
  ['git -C /repo push origin main', 'deny'],
  ['git commit -m "docs: say who may push to main"', 'no opinion'],
  ['git push -u origin some-branch', 'no opinion'],
  ['git push origin main-page', 'no opinion'],
  ['git pull origin main', 'no opinion'],
])('command "%s": %s', (command, expected) => {
  expect(decisionOf('before-command', { command })).toBe(expected);
});

test.each([
  ['.env', 'deny'],
  ['.env.local', 'deny'],
  ['package-lock.json', 'deny'],
  ['.env.example', 'no opinion'],
  ['README.md', 'no opinion'],
])('edit of %s: %s', (file, expected) => {
  expect(decisionOf('before-edit', { file_path: resolve(file) })).toBe(expected);
});
