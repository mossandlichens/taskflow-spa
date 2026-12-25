import { expect, test } from 'vitest';
import { z } from 'zod';

import { buildBoard, buildTask } from '@/test/builders';

import { readSavedBoard, toSavedBoard, type Upgrade } from './saved-board-rules';

test('UT-26 upgrades a board from an older version and keeps every task', () => {
  const board = buildBoard({
    todo: [buildTask(1), buildTask(2)],
    done: [buildTask(3, { title: 'Water the plants' })],
  });
  // A made-up older format, where a title was called a name.
  const old = {
    version: 1,
    board: {
      tasks: Object.values(board.tasks).map(({ title: name, ...task }) => ({ name, ...task })),
      columns: board.columns,
    },
  };
  const oldSchema = z.object({
    tasks: z.array(z.looseObject({ id: z.string(), name: z.string() })),
    columns: z.unknown(),
  });
  const upgrade: Upgrade = (saved) => {
    const { tasks, columns } = oldSchema.parse(saved);
    return {
      tasks: Object.fromEntries(
        tasks.map(({ name, ...task }) => [task.id, { ...task, title: name }]),
      ),
      columns,
    };
  };

  expect(readSavedBoard(old, [upgrade])).toEqual(board);
  expect(readSavedBoard({ version: 2, board }, [upgrade])).toEqual(board);
});

test('UT-25 does not read a board from a newer version', () => {
  const board = buildBoard({ todo: [buildTask(1)] });

  expect(readSavedBoard(toSavedBoard(board))).toEqual(board);
  expect(readSavedBoard({ version: 2, board })).toBeUndefined();
});
