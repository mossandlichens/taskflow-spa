import { z } from 'zod';

import { type Scenario } from './specs.ts';

export type TestStatus = 'passed' | 'failed' | 'skipped' | 'unreliable';

export interface TestResult {
  name: string;
  status: TestStatus;
}

const vitestReport = z.object({
  testResults: z.array(
    z.object({
      name: z.string(),
      assertionResults: z.array(z.object({ title: z.string(), status: z.string() })),
    }),
  ),
});

/** Tests of the check scripts are left out, because they prove no scenario. */
export function readVitestResults(report: unknown): TestResult[] {
  return vitestReport
    .parse(report)
    .testResults.filter(({ name }) => !/[\\/](?:scripts|hooks)[\\/]/.test(name))
    .flatMap(({ assertionResults }) =>
      assertionResults.map(({ title, status }) => ({
        name: title,
        status: status === 'passed' || status === 'failed' ? status : 'skipped',
      })),
    );
}

interface PlaywrightSuite {
  specs: { title: string; tests: { status: string }[] }[];
  suites?: PlaywrightSuite[] | undefined;
}

const playwrightSuite: z.ZodType<PlaywrightSuite> = z.object({
  specs: z.array(z.object({ title: z.string(), tests: z.array(z.object({ status: z.string() })) })),
  get suites() {
    return z.array(playwrightSuite).optional();
  },
});

const playwrightReport = z.object({ suites: z.array(playwrightSuite) });

const playwrightStatus: Record<string, TestStatus> = {
  expected: 'passed',
  unexpected: 'failed',
  flaky: 'unreliable',
  skipped: 'skipped',
};

export function readPlaywrightResults(report: unknown): TestResult[] {
  const readSuite = ({ specs, suites = [] }: PlaywrightSuite): TestResult[] => [
    ...specs.flatMap(({ title, tests }) =>
      tests.map(({ status }) => ({ name: title, status: playwrightStatus[status] ?? 'failed' })),
    ),
    ...suites.flatMap(readSuite),
  ];
  return playwrightReport.parse(report).suites.flatMap(readSuite);
}

/** SETUP tests check the tools themselves, so no scenario mentions them. */
const testName = /^(?:(SETUP-\d{2,})|((?:UT|CT|E2E)-\d{2,})) /;

export function compareWithSpecs(
  results: TestResult[],
  current: Scenario[],
  proposed: Scenario[],
): string[] {
  const known = new Set([...current, ...proposed].flatMap(({ testIds }) => testIds));
  const proven = new Set<string>();
  const problems: string[] = [];

  for (const { name, status } of results) {
    const match = testName.exec(name);
    const id = match?.[2];
    if (!match) problems.push(`"${name}" must start with its test ID, such as E2E-06.`);
    if (id && !known.has(id)) problems.push(`"${name}" has an ID that no scenario mentions.`);
    if (status !== 'passed') problems.push(`"${name}" is ${status}. Every test has to pass.`);
    if (id && status === 'passed') proven.add(id);
  }

  for (const { title, testIds, file } of current) {
    for (const id of testIds) {
      if (!proven.has(id)) problems.push(`${file}: "${title}" has no passing test named ${id}.`);
    }
  }
  return problems;
}
