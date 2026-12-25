import { expect, test } from 'vitest';

import { buildBoard, buildTask, testId } from '@/test/builders';

import { createTask, deleteTask, editTask, findNeighbour, moveTask } from './task-rules';
import { type TaskDetails } from './task-schemas';

const now = '2026-06-10T09:00:00.000Z';

function buildDetails(details: Partial<TaskDetails> = {}): TaskDetails {
  return {
    title: 'Water the plants',
    description: '',
    priority: 'medium',
    dueDate: null,
    status: 'todo',
    ...details,
  };
}

test('UT-06 puts a new task at the top of its column', () => {
  const board = buildBoard({ done: [buildTask(1), buildTask(2)] });

  const after = createTask(board, buildDetails({ status: 'done' }), { id: testId(3), now });

  expect(after.columns.done).toEqual([testId(3), testId(1), testId(2)]);
  expect(after.tasks[testId(3)]).toMatchObject({ title: 'Water the plants', createdAt: now });
});

test('UT-07 changes only what was edited', () => {
  const task = buildTask(2, { description: 'Twice a week', priority: 'high' });
  const board = buildBoard({ todo: [buildTask(1), task, buildTask(3)] });
  const details = buildDetails({ description: 'Twice a week', priority: 'high' });

  const after = editTask(board, task.id, details, now);

  expect(after.tasks[task.id]).toEqual({ ...task, title: 'Water the plants', updatedAt: now });
  expect(after.columns).toEqual(board.columns);
});

test('UT-08 puts a task at the top of the column that its status names', () => {
  const board = buildBoard({ todo: [buildTask(1)], done: [buildTask(2), buildTask(3)] });

  const after = editTask(board, testId(1), buildDetails({ status: 'done' }), now);

  expect(after.columns.todo).toEqual([]);
  expect(after.columns.done).toEqual([testId(1), testId(2), testId(3)]);
});

test('UT-09 deletes one task and keeps the order of the others', () => {
  const board = buildBoard({ todo: [buildTask(1), buildTask(2), buildTask(3)] });

  const after = deleteTask(board, testId(2));

  expect(after.columns.todo).toEqual([testId(1), testId(3)]);
  expect(Object.keys(after.tasks)).toEqual([testId(1), testId(3)]);
});

test('UT-10 puts a card where it was dropped in another column', () => {
  const board = buildBoard({
    todo: [buildTask(1)],
    'in-progress': [buildTask(2), buildTask(3)],
  });

  const second = moveTask(board, testId(1), {
    status: 'in-progress',
    place: { kind: 'before', taskId: testId(3) },
  });
  expect(second.columns).toEqual({
    todo: [],
    'in-progress': [testId(2), testId(1), testId(3)],
    done: [],
  });

  const empty = moveTask(second, testId(1), { status: 'done', place: { kind: 'top' } });
  expect(empty.columns).toEqual({
    todo: [],
    'in-progress': [testId(2), testId(3)],
    done: [testId(1)],
  });
});

test('UT-11 reorders a column in both directions', () => {
  const board = buildBoard({ todo: [buildTask(1), buildTask(2), buildTask(3)] });

  const down = moveTask(board, testId(1), {
    status: 'todo',
    place: { kind: 'after', taskId: testId(3) },
  });
  expect(down.columns.todo).toEqual([testId(2), testId(3), testId(1)]);

  const up = moveTask(down, testId(1), {
    status: 'todo',
    place: { kind: 'before', taskId: testId(2) },
  });
  expect(up.columns.todo).toEqual([testId(1), testId(2), testId(3)]);
});

test('UT-12 keeps the order of hidden cards around the dropped one', () => {
  // A filter hides task 2. The user sees tasks 1 and 3, and drops task 4 just above task 3.
  const board = buildBoard({
    todo: [buildTask(4)],
    done: [buildTask(1), buildTask(2), buildTask(3)],
  });

  const after = moveTask(board, testId(4), {
    status: 'done',
    place: { kind: 'before', taskId: testId(3) },
  });

  expect(after.columns.done).toEqual([testId(1), testId(2), testId(4), testId(3)]);
});

test('UT-13 returns a new board and leaves the old one alone', () => {
  // The builder freezes the board, so a rule that changes it throws.
  const board = buildBoard({ todo: [buildTask(1), buildTask(2)] });
  const before = structuredClone(board);

  const results = [
    createTask(board, buildDetails(), { id: testId(3), now }),
    editTask(board, testId(1), buildDetails({ status: 'done' }), now),
    moveTask(board, testId(1), { status: 'done', place: { kind: 'top' } }),
    deleteTask(board, testId(1)),
  ];

  for (const result of results) expect(result).not.toEqual(before);
  expect(board).toEqual(before);
});

test('UT-13 changes nothing for a task that another tab has deleted', () => {
  const board = buildBoard({ todo: [buildTask(1)] });

  expect(editTask(board, testId(9), buildDetails(), now)).toEqual(board);
  expect(moveTask(board, testId(9), { status: 'done', place: { kind: 'top' } })).toEqual(board);
  expect(deleteTask(board, testId(9))).toEqual(board);
});

test('UT-09 finds the card that takes the focus after a delete', () => {
  const ids = [testId(1), testId(2), testId(3)];

  expect(findNeighbour(ids, testId(2))).toBe(testId(3));
  expect(findNeighbour(ids, testId(3))).toBe(testId(2));
  expect(findNeighbour([testId(1)], testId(1))).toBeUndefined();
});
