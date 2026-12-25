// Builds the dashboard of the end-to-end tests from one run on main and the runs before it.
// GitHub passes the run as variables. A run without a report stopped before its tests had finished.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

import { dashboardPage } from './lib/dashboard-page.ts';
import { addRun, readRun, runHistory } from './lib/dashboard-run.ts';
import { readTokens } from './lib/tokens.ts';

const {
  RUN_ID,
  RUN_NUMBER,
  RUN_STARTED_AT = '',
  RUN_COMMIT = '',
  GITHUB_REPOSITORY = '',
} = process.env;

const readJson = (file: string): unknown =>
  existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined;

const run = readRun(
  {
    id: Number(RUN_ID),
    number: Number(RUN_NUMBER),
    startedAt: RUN_STARTED_AT,
    commit: RUN_COMMIT,
  },
  readJson('dashboard/input/playwright.json'),
);
const history = addRun(runHistory.parse(readJson('dashboard/input/history.json') ?? []), run);
const page = dashboardPage({
  history,
  repository: GITHUB_REPOSITORY,
  tokens: readTokens(readFileSync('src/styles/index.css', 'utf8')),
  style: readFileSync('scripts/lib/dashboard.css', 'utf8'),
});

mkdirSync('dashboard/site', { recursive: true });
writeFileSync('dashboard/history.json', JSON.stringify(history));
writeFileSync('dashboard/site/index.html', page);
console.log(`✓ The dashboard shows ${history.length} runs, up to run ${run.number}`);
