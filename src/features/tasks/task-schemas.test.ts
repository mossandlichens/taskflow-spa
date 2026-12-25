import { expect, test } from 'vitest';

import { buildTask, testId } from '@/test/builders';

import { boardSchema, taskSchema } from './task-schemas';

const accepts = (task: object) => taskSchema.safeParse(task).success;

test('UT-01 removes the spaces around a title', () => {
  const task = taskSchema.parse({ ...buildTask(1), title: '  Water the plants  ' });

  expect(task.title).toBe('Water the plants');
});

test('UT-02 refuses a title that is empty or made only of spaces', () => {
  expect(accepts({ ...buildTask(1), title: '' })).toBe(false);
  expect(accepts({ ...buildTask(1), title: '   ' })).toBe(false);
});

test('UT-03 accepts 120 characters in a title and refuses 121', () => {
  expect(accepts({ ...buildTask(1), title: 'a'.repeat(120) })).toBe(true);
  expect(accepts({ ...buildTask(1), title: 'a'.repeat(121) })).toBe(false);
});

test.each([
  ['a priority', { priority: 'urgent' }],
  ['a date', { dueDate: '2026-02-30' }],
  ['an id', { id: 'task-1' }],
])('UT-04 refuses %s that is not allowed', (_field, change) => {
  expect(accepts({ ...buildTask(1), ...change })).toBe(false);
});

test.each([
  ['is in no column', { todo: [], 'in-progress': [], done: [] }],
  ['is in two columns', { todo: [testId(1)], 'in-progress': [], done: [testId(1)] }],
  ['is twice in one column', { todo: [testId(1), testId(1)], 'in-progress': [], done: [] }],
  ['is listed but does not exist', { todo: [testId(1), testId(2)], 'in-progress': [], done: [] }],
])('UT-05 refuses a board where a task %s', (_problem, columns) => {
  const tasks = { [testId(1)]: buildTask(1) };

  expect(boardSchema.safeParse({ tasks, columns }).success).toBe(false);
  expect(
    boardSchema.safeParse({ tasks, columns: { todo: [testId(1)], 'in-progress': [], done: [] } })
      .success,
  ).toBe(true);
});
