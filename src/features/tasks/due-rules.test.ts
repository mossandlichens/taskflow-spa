import { expect, test } from 'vitest';

import { today } from '@/test/builders';

import { dueState } from './due-rules';

test('UT-14 says how urgent an unfinished task is', () => {
  expect(dueState({ dueDate: '2026-06-09' }, 'todo', today)).toBe('overdue');
  expect(dueState({ dueDate: '2026-06-10' }, 'in-progress', today)).toBe('today');
  expect(dueState({ dueDate: '2026-06-11' }, 'todo', today)).toBe('dated');
  expect(dueState({ dueDate: null }, 'todo', today)).toBe('none');
});

test('UT-15 never calls a finished task overdue', () => {
  expect(dueState({ dueDate: '2026-06-09' }, 'done', today)).toBe('dated');
});
