import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

import { expect, test } from 'vitest';

import { dashboardPage, formatTime, inReadingOrder, runSummary } from './dashboard-page.ts';
import { type DashboardTest, type Run } from './dashboard-run.ts';
import { readTokens } from './tokens.ts';

const info = { id: 1007, number: 7, startedAt: '2026-06-09T10:00:00Z', commit: 'a'.repeat(40) };
const passed: DashboardTest = {
  id: 'E2E-02',
  title: 'creates <b>a</b> task | "now"',
  status: 'passed',
  milliseconds: 500,
};
const failed: DashboardTest = { ...passed, id: 'E2E-11', title: 'drags', status: 'failed' };
const finished = (...tests: DashboardTest[]): Run => ({
  ...info,
  kind: 'finished',
  milliseconds: 35_000,
  tests,
});
const stopped: Run = { ...info, id: 1008, number: 8, kind: 'stopped' };

const page = (...history: Run[]) =>
  dashboardPage({ history, repository: 'mossandlichens/taskflow-spa', tokens: '', style: '' });

test('shows its name, as the heading and in the browser tab', () => {
  const text = page(finished(passed));
  expect(text).toContain('<h1>TaskFlow E2E Dashboard</h1>');
  expect(text).toContain('<title>Passed: TaskFlow E2E Dashboard</title>');
});

test('names the result and links to the run and its commit', () => {
  const text = page(finished(passed));
  expect(text).toContain('All end-to-end tests passed');
  expect(text).toContain('https://github.com/mossandlichens/taskflow-spa/actions/runs/1007"');
  expect(text).toContain(`/commit/${info.commit}"`);
});

test('allows only the script that shows times in the time zone of the reader', () => {
  const text = page(finished(passed));
  expect(text).toContain('<time datetime="2026-06-09T10:00:00Z">9 Jun 2026, 10:00 UTC</time>');
  const script = /<script>([\s\S]*)<\/script>/.exec(text)?.[1] ?? '';
  const hash = createHash('sha256').update(script).digest('base64');
  expect(text).toContain(`script-src 'sha256-${hash}'`);
});

test('shows a title as text, never as HTML or as a table column', () => {
  expect(page(finished(passed))).not.toContain('<b>');
  expect(runSummary(finished(passed))).toContain(String.raw`creates \<b\>a\</b\> task \| "now"`);
});

test('does not show earlier results as those of a run that stopped', () => {
  const text = page(finished(passed), stopped);
  expect(text).toContain('The run stopped before the tests finished');
  expect(text).not.toContain('Tests in run');
  expect(runSummary(stopped)).not.toContain('|');
});

test('puts tests that need a look first, then sorts by ID', () => {
  const early = { ...passed, id: 'E2E-9' };
  expect(inReadingOrder([failed, passed, early]).map(({ id }) => id)).toEqual([
    'E2E-11',
    'E2E-02',
    'E2E-9',
  ]);
  expect(page(finished(passed, failed))).toContain('See the run');
});

test.each([
  [512, '0.5 s'],
  [59_940, '59.9 s'],
  [59_960, '1 min 0 s'],
  [125_400, '2 min 5 s'],
])('writes %i milliseconds as %s', (milliseconds, text) => {
  expect(formatTime(milliseconds)).toBe(text);
});

test("takes the app's own colours for light and dark", () => {
  const tokens = readTokens(readFileSync('src/styles/index.css', 'utf8'));
  expect(tokens.match(/--background:/g)).toHaveLength(2);
  expect(tokens).toContain('prefers-color-scheme: dark');
  expect(() => readTokens(':root {}')).toThrow();
});
