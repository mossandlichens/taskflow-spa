import { createHash } from 'node:crypto';

import {
  countTests,
  type DashboardTest,
  type FinishedRun,
  type Outcome,
  outcomeOf,
  type Run,
  usualMilliseconds,
} from './dashboard-run.ts';
import { html, type Html } from './html.ts';

const words = {
  passed: { sign: '✓', word: 'Passed' },
  failed: { sign: '✗', word: 'Failed' },
  unreliable: { sign: '!', word: 'Unreliable' },
  skipped: { sign: '–', word: 'Skipped' },
  stopped: { sign: '–', word: 'Stopped early' },
} as const satisfies Record<Outcome | DashboardTest['status'], { sign: string; word: string }>;

const headlines = {
  passed: 'All end-to-end tests passed',
  failed: 'The end-to-end tests failed',
  unreliable: 'Some tests passed only on the second try',
  stopped: 'The run stopped before the tests finished',
} as const satisfies Record<Outcome, string>;

export function formatTime(milliseconds: number): string {
  const seconds = milliseconds / 1000;
  if (seconds < 59.95) return `${seconds.toFixed(1)} s`;
  const whole = Math.round(seconds);
  return `${Math.floor(whole / 60)} min ${whole % 60} s`;
}

const dateParts = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZoneName: 'short',
} as const;
const utcFormat = new Intl.DateTimeFormat('en-GB', { ...dateParts, timeZone: 'UTC' });

/** Shows UTC until the script below changes it to the time zone of the reader. */
const formatDate = (date: string) =>
  html`<time datetime="${date}">${utcFormat.format(new Date(date))}</time>`;

const localTimes = `
const format = new Intl.DateTimeFormat('en-GB', ${JSON.stringify(dateParts)});
for (const time of document.querySelectorAll('time')) {
  time.textContent = format.format(new Date(time.dateTime));
}
`;
// The page may run this one script and no other.
const scriptHash = createHash('sha256').update(localTimes).digest('base64');

const result = (kind: keyof typeof words) =>
  html`<span class="result ${kind}"
    ><span class="sign" aria-hidden="true">${words[kind].sign}</span>${words[kind].word}</span
  >`;

function tiles(run: FinishedRun): Html {
  const { passed, failed, unreliable, skipped } = countTests(run);
  const tile = (label: string, value: string | number) =>
    html`<div class="tile">
      <dt>${label}</dt>
      <dd>${value}</dd>
    </div>`;
  return html`<dl class="tiles">
    ${tile('Passed', passed)}${tile('Failed', failed)}${tile('Unreliable', unreliable)}
    ${skipped > 0 ? tile('Skipped', skipped) : ''}${tile('Duration', formatTime(run.milliseconds))}
  </dl>`;
}

function chart(history: Run[]): Html {
  const longest = Math.max(
    1,
    ...history.map((run) => (run.kind === 'finished' ? run.milliseconds : 0)),
  );
  const bars = history.map((run) => {
    const outcome = outcomeOf(run);
    const time = run.kind === 'finished' ? run.milliseconds : 0;
    const details = `Run ${run.number}: ${words[outcome].word}${time > 0 ? `, ${formatTime(time)}` : ''}`;
    return html`<div class="column" title="${details}">
      <span class="sign ${outcome}">${words[outcome].sign}</span>
      <span class="bar ${outcome}" style="height: ${((time / longest) * 100).toFixed(1)}px"></span>
    </div>`;
  });
  return html`<figure>
    <figcaption>
      Duration of each run, oldest first. The longest took ${formatTime(longest)}.
    </figcaption>
    <div class="chart" aria-hidden="true">${bars}</div>
    <ul class="legend" aria-hidden="true">
      ${(['passed', 'failed', 'unreliable', 'stopped'] as const).map(
        (kind) => html`<li>${result(kind)}</li>`,
      )}
    </ul>
  </figure>`;
}

const table = (name: string, head: Html, rows: Html[]) =>
  html`<div class="scroll" role="region" aria-label="${name}" tabindex="0">
    <table>
      <thead>
        <tr>
          ${head}
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  </div>`;

function runTable(history: Run[], linkTo: Links): Html {
  const rows = history.toReversed().map((run) => {
    const { passed, failed, unreliable } =
      run.kind === 'finished' ? countTests(run) : { passed: '–', failed: '–', unreliable: '–' };
    return html`<tr>
      <th scope="row"><a href="${linkTo.run(run)}">Run ${run.number}</a></th>
      <td class="date">${formatDate(run.startedAt)}</td>
      <td>${result(outcomeOf(run))}</td>
      <td class="number">${passed}</td>
      <td class="number">${failed}</td>
      <td class="number">${unreliable}</td>
      <td class="number">${run.kind === 'finished' ? formatTime(run.milliseconds) : '–'}</td>
    </tr>`;
  });
  return table(
    'Runs',
    html`<th scope="col">Run</th>
      <th scope="col">Started</th>
      <th scope="col">Result</th>
      <th scope="col" class="number">Passed</th>
      <th scope="col" class="number">Failed</th>
      <th scope="col" class="number">Unreliable</th>
      <th scope="col" class="number">Duration</th>`,
    rows,
  );
}

const attention = { failed: 0, unreliable: 1, skipped: 2, passed: 3 } as const;

/** Tests that need a look come first, then the order of their IDs. */
export const inReadingOrder = (tests: DashboardTest[]) =>
  tests.toSorted(
    (a, b) =>
      attention[a.status] - attention[b.status] ||
      a.id.localeCompare(b.id, 'en', { numeric: true }) ||
      a.title.localeCompare(b.title, 'en'),
  );

function testTable(run: FinishedRun, earlier: Run[], linkTo: Links): Html {
  const rows = inReadingOrder(run.tests).map((test) => {
    const usual = usualMilliseconds(earlier, test);
    const log = html`<br /><a href="${linkTo.run(run)}"
        >See the run<span class="hidden"> for ${test.id}</span></a
      >`;
    return html`<tr>
      <th scope="row">${test.id}</th>
      <td class="title">${test.title}</td>
      <td>${result(test.status)}${test.status === 'passed' ? '' : log}</td>
      <td class="number">${formatTime(test.milliseconds)}</td>
      <td class="number">${usual === undefined ? '–' : formatTime(usual)}</td>
    </tr>`;
  });
  return table(
    'Tests',
    html`<th scope="col">Test case</th>
      <th scope="col">What it checks</th>
      <th scope="col">Result</th>
      <th scope="col" class="number">Time</th>
      <th scope="col" class="number">Usual time</th>`,
    rows,
  );
}

interface Links {
  run: (run: Run) => string;
  commit: (run: Run) => string;
}

export const linksTo = (repository: string): Links => ({
  run: ({ id }) => `https://github.com/${repository}/actions/runs/${id}`,
  commit: ({ commit }) => `https://github.com/${repository}/commit/${commit}`,
});

export interface Dashboard {
  /** Oldest first. The last one is the run that the page is about. */
  history: Run[];
  repository: string;
  /** The app's own colours, from src/styles/index.css. */
  tokens: string;
  style: string;
}

export function dashboardPage({ history, repository, tokens, style }: Dashboard): string {
  const latest = history.at(-1);
  if (!latest) throw new Error('The dashboard needs at least one run.');
  const linkTo = linksTo(repository);
  const outcome = outcomeOf(latest);

  const page = html`<html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="color-scheme" content="light dark" />
      <meta
        http-equiv="Content-Security-Policy"
        content="default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-${scriptHash}'; img-src data:"
      />
      <title>${words[outcome].word}: TaskFlow end-to-end tests</title>
      <link rel="icon" href="data:," />
      <style>
        ${{ html: tokens + style }}
      </style>
    </head>
    <body>
      <main>
        <header>
          <p class="muted">TaskFlow end-to-end tests</p>
          <h1>
            <span class="sign ${outcome}" aria-hidden="true">${words[outcome].sign}</span>
            ${headlines[outcome]}
          </h1>
          <p>
            <a href="${linkTo.run(latest)}">Run ${latest.number}</a> on
            ${formatDate(latest.startedAt)}, for commit
            <a href="${linkTo.commit(latest)}">${latest.commit.slice(0, 7)}</a>
          </p>
        </header>
        ${
          latest.kind === 'finished'
            ? tiles(latest)
            : html`<p>
                There are no results for this run. Open it on GitHub to see why it stopped.
              </p>`
        }
        <section>
          <h2>Last ${history.length === 1 ? 'run' : `${history.length} runs`}</h2>
          ${chart(history)} ${runTable(history, linkTo)}
        </section>
        ${
          latest.kind === 'finished'
            ? html`<section>
                <h2>Tests in run ${latest.number}</h2>
                <p class="muted">
                  Usual time is the middle value of the earlier runs shown above. An unreliable test
                  failed first and then passed. The traces of failed tests are on the page of the
                  run, for 7 days.
                </p>
                ${testTable(latest, history.slice(0, -1), linkTo)}
              </section>`
            : ''
        }
      </main>
      ${{ html: `<script>${localTimes}</script>` }}
    </body>
  </html>`;
  return `<!doctype html>\n${page.html}\n`;
}

/** The same results in Markdown, for the page of a run on GitHub. */
export function runSummary(run: Run): string {
  const outcome = outcomeOf(run);
  const heading = `## ${words[outcome].sign} ${headlines[outcome]}`;
  if (run.kind === 'stopped') return `${heading}\n`;

  const { passed, failed, unreliable, skipped } = countTests(run);
  const escape = (text: string) => text.replaceAll(/[\\|<>[\]`*_&]/g, String.raw`\$&`);
  return [
    heading,
    '',
    '| Passed | Failed | Unreliable | Skipped | Duration |',
    '| ---: | ---: | ---: | ---: | ---: |',
    `| ${passed} | ${failed} | ${unreliable} | ${skipped} | ${formatTime(run.milliseconds)} |`,
    '',
    '| Test case | What it checks | Result | Time |',
    '| --- | --- | --- | ---: |',
    ...inReadingOrder(run.tests).map(
      ({ id, title, status, milliseconds }) =>
        `| ${id} | ${escape(title)} | ${words[status].sign} ${words[status].word} | ${formatTime(milliseconds)} |`,
    ),
    '',
  ].join('\n');
}
