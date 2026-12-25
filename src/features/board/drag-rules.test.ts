import { expect, test } from 'vitest';

import { testId } from '@/test/builders';

import { orderAfterDrop, placeInColumn, type ShownOrder } from './drag-rules';

const [a, b, c, d, e] = [testId(1), testId(2), testId(3), testId(4), testId(5)];
const order: ShownOrder = Object.freeze({ todo: [a, b, c], 'in-progress': [d], done: [] });

test('UT-10 shows a held card in the column and place it is over', () => {
  expect(orderAfterDrop(order, a, { kind: 'card', taskId: d, lowerHalf: false })).toEqual({
    todo: [b, c],
    'in-progress': [a, d],
    done: [],
  });
  expect(orderAfterDrop(order, a, { kind: 'card', taskId: d, lowerHalf: true })).toEqual({
    todo: [b, c],
    'in-progress': [d, a],
    done: [],
  });
  expect(orderAfterDrop(order, a, { kind: 'column', status: 'done' })).toEqual({
    todo: [b, c],
    'in-progress': [d],
    done: [a],
  });
});

test('UT-11 gives a held card the place of the card it is over', () => {
  const todo = (held: typeof a, over: typeof a) =>
    orderAfterDrop(order, held, { kind: 'card', taskId: over, lowerHalf: false }).todo;

  expect(todo(a, c)).toEqual([b, c, a]);
  expect(todo(c, a)).toEqual([c, a, b]);
  expect(todo(b, b)).toEqual([a, b, c]);
});

test('UT-12 names the visible neighbour of a dropped card', () => {
  expect(placeInColumn([a, b, c], b)).toEqual({ kind: 'before', taskId: c });
  expect(placeInColumn([a, b, c], c)).toEqual({ kind: 'after', taskId: b });
  expect(placeInColumn([e], e)).toEqual({ kind: 'top' });
});
