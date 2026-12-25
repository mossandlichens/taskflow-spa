import { expect, test } from 'vitest';

import { boardSchema, emptyBoard, tasksIn } from '@/features/tasks';
import { buildBoard, buildTask, testId } from '@/test/builders';
import { fakeStorage } from '@/test/fake-storage';

import { useBoardStore } from './board-store';
import { readSavedBoard, toSavedBoard } from './saved-board-rules';

const key = 'taskflow.board';
const store = () => useBoardStore.getState();
const details = {
  title: 'Water the plants',
  description: '',
  priority: 'medium',
  dueDate: null,
  status: 'todo',
} as const;

test('UT-23 opens the sample tasks when nothing was ever saved', () => {
  const storage = fakeStorage();

  store().openBoard();

  expect(tasksIn(store().board, 'todo')).toHaveLength(5);
  expect(boardSchema.safeParse(store().board).success).toBe(true);
  expect(storage.entries.size).toBe(0);
});

test('UT-24 opens an emptied board as an empty one', () => {
  fakeStorage({ [key]: JSON.stringify(toSavedBoard(emptyBoard)) });

  store().openBoard();

  expect(store()).toMatchObject({ board: emptyBoard, openProblem: 'none' });
});

test.each([
  ['text that is not JSON', '{"version":1,'],
  ['JSON that breaks a rule', JSON.stringify({ version: 1, board: { tasks: {}, columns: {} } })],
])('UT-25 keeps a copy of %s and reports it', (_kind, text) => {
  const storage = fakeStorage({ [key]: text });

  store().openBoard();

  expect(store()).toMatchObject({ board: emptyBoard, openProblem: 'damaged' });
  expect(storage.entries.get(`${key}.backup-1`)).toBe(text);
  expect(storage.entries.get(key)).toBe(text);
});

test('UT-29 saves every change to the board', () => {
  const storage = fakeStorage({
    [key]: JSON.stringify(toSavedBoard(buildBoard({ todo: [buildTask(1), buildTask(2)] }))),
  });
  const saved = () => readSavedBoard(JSON.parse(storage.entries.get(key) ?? ''));
  store().openBoard();

  const id = store().createTask(details);
  expect(store().board.columns.todo).toEqual([id, testId(1), testId(2)]);
  expect(saved()).toEqual(store().board);

  store().editTask(id, { ...details, title: 'Water the garden' });
  expect(store().board.tasks[id]?.title).toBe('Water the garden');
  expect(saved()).toEqual(store().board);

  store().moveTask(testId(1), { status: 'done', place: { kind: 'top' } });
  expect(store().board.columns.done).toEqual([testId(1)]);
  expect(saved()).toEqual(store().board);

  store().deleteTask(testId(2));
  expect(store().board.columns.todo).toEqual([id]);
  expect(saved()).toEqual(store().board);
});

test('UT-30 keeps a change that cannot be saved, and reports it', () => {
  const storage = fakeStorage();
  store().openBoard();
  storage.failWith('full');

  const id = store().createTask(details);

  expect(store().board.tasks[id]?.title).toBe('Water the plants');
  expect(store().saveProblem).toBe('full');

  storage.failWith('none');
  store().deleteTask(id);
  expect(store().saveProblem).toBe('none');
});
