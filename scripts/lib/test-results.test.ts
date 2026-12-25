import { expect, test } from 'vitest';

import { readScenarios, scenariosWithoutTestIds } from './specs.ts';
import { compareWithSpecs, readPlaywrightResults, readVitestResults } from './test-results.ts';

const current = readScenarios(
  'tasks.md',
  '#### Scenario: Cancelling keeps the task (CT-07, E2E-06)',
);
const proposed = readScenarios('drag.md', '#### Scenario: Dropping a card moves it (E2E-11)');
const passing = [
  { name: 'CT-07 keeps the task', status: 'passed' as const },
  { name: 'E2E-06 deletes a task', status: 'passed' as const },
];

test('reads the test IDs at the end of a scenario title', () => {
  expect(current[0]?.testIds).toEqual(['CT-07', 'E2E-06']);
  expect(scenariosWithoutTestIds([...current, ...proposed])).toEqual([]);
});

test.each([
  'No IDs',
  'IDs (CT-07) in the middle',
  'A wrong ID (XY-1)',
  'One wrong ID (CT-07, soon)',
])('refuses a scenario titled "%s"', (title) => {
  const scenarios = readScenarios('tasks.md', `#### Scenario: ${title}`);
  expect(scenariosWithoutTestIds(scenarios)).toHaveLength(1);
});

test('accepts proven scenarios, and proposed ones that have no test yet', () => {
  expect(compareWithSpecs(passing, current, proposed)).toEqual([]);
  const setup = { name: 'SETUP-01 opens the app', status: 'passed' as const };
  expect(compareWithSpecs([...passing, setup], current, proposed)).toEqual([]);
});

test('refuses a finished scenario whose test is missing', () => {
  expect(compareWithSpecs(passing.slice(1), current, proposed)).toHaveLength(1);
});

test('refuses a finished scenario whose test fails', () => {
  const results = [
    { name: 'CT-07 keeps the task', status: 'failed' as const },
    ...passing.slice(1),
  ];
  // One problem for the failing test and one for the scenario it leaves unproven.
  expect(compareWithSpecs(results, current, proposed)).toHaveLength(2);
});

test.each([
  ['a test with no ID', 'deletes a task', 'passed'],
  ['an ID that no scenario mentions', 'E2E-99 deletes a task', 'passed'],
  ['a skipped test', 'E2E-11 drags a card', 'skipped'],
  ['a test that passed only on the second try', 'E2E-11 drags a card', 'unreliable'],
] as const)('refuses %s', (_name, name, status) => {
  expect(compareWithSpecs([...passing, { name, status }], current, proposed)).toHaveLength(1);
});

test('reads the Vitest report without the tests of these scripts', () => {
  const assertionResults = [
    { title: 'CT-07 a', status: 'passed' },
    { title: 'CT-08 b', status: 'pending' },
  ];
  const report = {
    testResults: [
      { name: '/repo/src/a.test.ts', assertionResults },
      { name: '/repo/scripts/lib/b.test.ts', assertionResults },
    ],
  };
  expect(readVitestResults(report)).toEqual([
    { name: 'CT-07 a', status: 'passed' },
    { name: 'CT-08 b', status: 'skipped' },
  ]);
});

test('reads nested groups in the Playwright report', () => {
  const report = {
    suites: [
      {
        specs: [{ title: 'E2E-06 a', tests: [{ status: 'expected' }] }],
        suites: [{ specs: [{ title: 'E2E-07 b', tests: [{ status: 'flaky' }] }] }],
      },
    ],
  };
  expect(readPlaywrightResults(report)).toEqual([
    { name: 'E2E-06 a', status: 'passed' },
    { name: 'E2E-07 b', status: 'unreliable' },
  ]);
});
