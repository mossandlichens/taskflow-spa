// Every finished scenario needs a passing test, and every test must prove a scenario.
// Reads the reports that `npm test` and `npm run test:e2e` leave in test-results.
import { readFileSync } from 'node:fs';

import { report } from './lib/report.ts';
import { currentScenarios, proposedScenarios } from './lib/specs.ts';
import { compareWithSpecs, readPlaywrightResults, readVitestResults } from './lib/test-results.ts';

const readReport = (file: string): unknown => JSON.parse(readFileSync(file, 'utf8'));

const results = [
  ...readVitestResults(readReport('test-results/vitest.json')),
  ...readPlaywrightResults(readReport('test-results/playwright.json')),
];
const current = currentScenarios();

report(
  compareWithSpecs(results, current, proposedScenarios()),
  `${results.length} tests passed, and ${current.length} finished scenarios are proven`,
);
