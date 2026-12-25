import { expect, test } from 'vitest';

import {
  addRun,
  countTests,
  outcomeOf,
  readRun,
  type Run,
  type RunInfo,
  usualMilliseconds,
} from './dashboard-run.ts';

const info = (number = 7): RunInfo => ({
  id: 1000 + number,
  number,
  startedAt: '2026-06-09T10:00:00Z',
  commit: 'a'.repeat(40),
});

const spec = (title: string, status = 'expected', durations = [500], last = 'passed') => ({
  title,
  tests: [{ status, results: durations.map((duration) => ({ status: last, duration })) }],
});

const report = (specs: ReturnType<typeof spec>[], errors: unknown[] = []) => ({
  stats: { duration: 35_000 },
  errors,
  suites: [{ specs: specs.slice(0, 1), suites: [{ specs: specs.slice(1) }] }],
});

const creates = spec('E2E-02 creates a task');
const deletes = spec('E2E-06 deletes a task', 'unexpected', [900, 800], 'failed');
const drags = spec('E2E-11 drags a card', 'flaky', [900, 700]);

/** The counts of a run, or undefined when it stopped early. */
const countsOf = (run: Run) => (run.kind === 'finished' ? countTests(run) : undefined);

test('reads a run that passes', () => {
  const run = readRun(info(), report([creates, spec('E2E-06 deletes a task')]));
  expect(run).toMatchObject({
    kind: 'finished',
    milliseconds: 35_000,
    tests: [
      { id: 'E2E-02', title: 'creates a task', status: 'passed', milliseconds: 500 },
      { id: 'E2E-06', title: 'deletes a task' },
    ],
  });
  expect(outcomeOf(run)).toBe('passed');
});

test('reads a run with a failure', () => {
  const run = readRun(info(), report([creates, deletes, drags]));
  expect(countsOf(run)).toEqual({ passed: 1, failed: 1, unreliable: 1, skipped: 0 });
  expect(outcomeOf(run)).toBe('failed');
});

test('marks a test that passed on the second try as unreliable, with the time of that try', () => {
  const run = readRun(info(), report([creates, drags]));
  expect(run).toMatchObject({ tests: [{}, { status: 'unreliable', milliseconds: 700 }] });
  expect(outcomeOf(run)).toBe('unreliable');
});

test('does not call a run with a skipped test passed', () => {
  expect(outcomeOf(readRun(info(), report([creates, spec('E2E-06 x', 'skipped', [])])))).toBe(
    'failed',
  );
});

test.each([
  ['there is no report', undefined],
  ['no test ran', report([])],
  ['an error is outside the tests', report([creates], [{ message: 'The server did not start.' }])],
  ['a test was interrupted', report([creates, spec('E2E-06 x', 'skipped', [10], 'interrupted')])],
])('says that the run stopped early when %s', (_name, input) => {
  expect(readRun(info(), input)).toEqual({ ...info(), kind: 'stopped' });
});

test('refuses a report or a run it does not understand', () => {
  expect(() => readRun(info(), { suites: [] })).toThrow();
  expect(() => readRun({ ...info(), commit: 'main' }, undefined)).toThrow();
});

const stopped = (number: number) => readRun(info(number), undefined);

test('keeps the last 20 runs, oldest first', () => {
  const history = Array.from({ length: 20 }, (_, index) => stopped(index + 1));
  const numbers = addRun(history, stopped(21)).map(({ number }) => number);
  expect(numbers).toEqual(Array.from({ length: 20 }, (_, index) => index + 2));
});

test('replaces a run that was started again, and puts a late run in its place', () => {
  const again = readRun(info(1), report([creates]));
  expect(addRun([stopped(1), stopped(3)], again)).toEqual([again, stopped(3)]);
  expect(addRun([stopped(1), stopped(3)], stopped(2)).map(({ number }) => number)).toEqual([
    1, 2, 3,
  ]);
});

test('gives the usual time of a test from the runs in which it passed', () => {
  const earlier = [300, 900, 400].map((time, index) =>
    readRun(info(index + 1), report([spec('E2E-02 creates a task', 'expected', [time]), deletes])),
  );
  const result = { title: 'creates a task', status: 'passed', milliseconds: 500 } as const;
  expect(usualMilliseconds([...earlier, stopped(9)], { ...result, id: 'E2E-02' })).toBe(400);
  expect(usualMilliseconds(earlier, { ...result, id: 'E2E-06', title: 'deletes a task' })).toBe(
    undefined,
  );
});
