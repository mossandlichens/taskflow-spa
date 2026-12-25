// Prints the results of the end-to-end tests as Markdown, for the page of the run on GitHub.
import { existsSync, readFileSync } from 'node:fs';

import { runSummary } from './lib/dashboard-page.ts';
import { readRun } from './lib/dashboard-run.ts';

const { GITHUB_RUN_ID, GITHUB_RUN_NUMBER, GITHUB_SHA = '' } = process.env;
const file = 'test-results/playwright.json';
const report: unknown = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined;
const info = {
  id: Number(GITHUB_RUN_ID),
  number: Number(GITHUB_RUN_NUMBER),
  startedAt: new Date().toISOString(),
  commit: GITHUB_SHA,
};
process.stdout.write(runSummary(readRun(info, report)));
