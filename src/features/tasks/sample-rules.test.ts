import { expect, test } from 'vitest';

import { createSampleBoard } from './sample-rules';
import { boardSchema } from './task-schemas';

test('UT-28 makes about 12 valid tasks whose dates move with the day', () => {
  const now = '2026-06-10T09:00:00.000Z';
  const first = createSampleBoard('2026-06-10', now);
  const second = createSampleBoard('2026-06-11', now);

  expect(boardSchema.safeParse(first).success).toBe(true);
  expect(boardSchema.safeParse(second).success).toBe(true);
  expect(Object.keys(first.tasks)).toHaveLength(12);

  const dates = (board: typeof first) => Object.values(board.tasks).map(({ dueDate }) => dueDate);
  expect(dates(first)).toContain('2026-06-10');
  expect(dates(second)).toEqual(
    dates(first).map(
      (date) => date && new Date(Date.parse(date) + 86_400_000).toISOString().slice(0, 10),
    ),
  );
});
