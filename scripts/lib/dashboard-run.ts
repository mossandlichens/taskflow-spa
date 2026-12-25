import { z } from 'zod';

import { readTimedResults } from './test-results.ts';

const runInfo = z.object({
  id: z.number().int().positive(),
  number: z.number().int().positive(),
  startedAt: z.iso.datetime(),
  commit: z.string().regex(/^[0-9a-f]{40}$/),
});

const testResult = z.object({
  id: z.string(),
  title: z.string(),
  status: z.enum(['passed', 'failed', 'skipped', 'unreliable']),
  milliseconds: z.number(),
});

const run = z.discriminatedUnion('kind', [
  runInfo.extend({
    kind: z.literal('finished'),
    milliseconds: z.number(),
    tests: z.array(testResult),
  }),
  runInfo.extend({ kind: z.literal('stopped') }),
]);

export const runHistory = z.array(run);

/** Which run on GitHub the results belong to. */
export type RunInfo = z.infer<typeof runInfo>;
export type DashboardTest = z.infer<typeof testResult>;
export type Run = z.infer<typeof run>;
export type FinishedRun = Extract<Run, { kind: 'finished' }>;

const runReport = z.object({
  errors: z.array(z.unknown()).default([]),
  stats: z.object({ duration: z.number() }),
});

/** Reads a Playwright report. Without a complete one, the run stopped before its tests had finished. */
export function readRun(info: RunInfo, report: unknown): Run {
  const stopped = { ...runInfo.parse(info), kind: 'stopped' } as const;
  if (report === undefined) return stopped;

  const { errors, stats } = runReport.parse(report);
  const results = readTimedResults(report);
  if (errors.length > 0 || results.length === 0 || results.some((test) => test.interrupted)) {
    return stopped;
  }
  const tests = results.map(({ name, status, milliseconds }) => {
    const [, id = '', title = name] = /^([A-Z\d]+-\d+) (.+)$/.exec(name) ?? [];
    return { id, title, status, milliseconds };
  });
  return { ...stopped, kind: 'finished', milliseconds: stats.duration, tests };
}

const longestHistory = 20;

/** Adds a run in its place, oldest first. A run that is started again replaces its earlier result. */
export function addRun(history: Run[], added: Run): Run[] {
  return [...history.filter(({ id }) => id !== added.id), added]
    .toSorted((a, b) => a.number - b.number)
    .slice(-longestHistory);
}

export function countTests({ tests }: FinishedRun) {
  const count = (status: DashboardTest['status']) =>
    tests.filter((test) => test.status === status).length;
  return {
    passed: count('passed'),
    failed: count('failed'),
    unreliable: count('unreliable'),
    skipped: count('skipped'),
  };
}

export type Outcome = 'passed' | 'failed' | 'unreliable' | 'stopped';

/** The same rule as the test check: a skipped test counts as a failure of the run. */
export function outcomeOf(result: Run): Outcome {
  if (result.kind === 'stopped') return 'stopped';
  const { failed, unreliable, skipped } = countTests(result);
  if (failed + skipped > 0) return 'failed';
  return unreliable > 0 ? 'unreliable' : 'passed';
}

/** The middle time of a test in earlier runs, to see whether it is getting slow. */
export function usualMilliseconds(earlier: Run[], { id, title }: DashboardTest) {
  const times = earlier
    .flatMap((result) => (result.kind === 'finished' ? result.tests : []))
    .filter((test) => test.id === id && test.title === title && test.status === 'passed')
    .map(({ milliseconds }) => milliseconds)
    .toSorted((a, b) => a - b);
  return times.length === 0 ? undefined : times[Math.floor(times.length / 2)];
}
