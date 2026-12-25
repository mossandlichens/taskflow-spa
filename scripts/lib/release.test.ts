import { expect, test } from 'vitest';

import { checkRelease } from './release.ts';

const ready = { version: '1.0.0', ref: 'refs/heads/main', tags: ['v0.9.0'], unfinished: [] };

test('accepts a new version from main with nothing unfinished', () => {
  expect(checkRelease(ready)).toEqual([]);
});

test.each([
  ['an unfinished change', { unfinished: ['add-board'] }],
  ['a version that exists', { version: '0.9.0' }],
  ['a version that is not a number', { version: 'latest' }],
  ['another branch', { ref: 'refs/heads/some-branch' }],
])('refuses %s', (_name, change) => {
  expect(checkRelease({ ...ready, ...change })).toHaveLength(1);
});
