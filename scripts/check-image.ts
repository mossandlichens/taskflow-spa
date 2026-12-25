// Starts a built Docker image behind a small proxy, as on the server, and uses the app in a browser.
// Usage: npm run check:image -- taskflow
import { execFileSync } from 'node:child_process';
import { createServer, request } from 'node:http';
import { setTimeout as wait } from 'node:timers/promises';

import { chromium } from '@playwright/test';

import { report } from './lib/report.ts';

const image = process.argv[2];
if (!image) throw new Error('Name the image, such as: npm run check:image -- taskflow');

const docker = (...args: string[]) => execFileSync('docker', args, { encoding: 'utf8' }).trim();

const problems: string[] = [];
const expect = (isRight: boolean, problem: string) => {
  if (!isRight) problems.push(problem);
};

async function waitUntilHealthy(container: string) {
  for (let second = 0; second < 60; second += 1) {
    const health = docker('inspect', '--format', '{{.State.Health.Status}}', container);
    if (health === 'healthy') return;
    await wait(1000);
  }
  throw new Error(`The container is not healthy after a minute.\n${docker('logs', container)}`);
}

/** Passes on what is under /taskflow, without that part. Everything else belongs to other apps. */
function startProxy(target: URL) {
  const outside: string[] = [];
  const server = createServer((incoming, outgoing) => {
    const url = incoming.url ?? '/';
    const path = /^\/taskflow(?:\/(.*))?$/.exec(url);
    if (!path) {
      outside.push(url);
      outgoing.writeHead(404).end();
      return;
    }
    const { method, headers } = incoming;
    const onward = request(new URL(`/${path[1] ?? ''}`, target), { method, headers }, (answer) => {
      outgoing.writeHead(answer.statusCode ?? 502, answer.headers);
      answer.pipe(outgoing);
    });
    onward.on('error', () => outgoing.writeHead(502).end());
    incoming.pipe(onward);
  });
  return new Promise<{ address: string; outside: string[]; close: () => void }>(
    (resolve, reject) => {
      server.listen(0, '127.0.0.1', () => {
        const bound = server.address();
        if (bound === null || typeof bound === 'string') {
          reject(new Error('The proxy has no port.'));
          return;
        }
        const close = () => {
          server.close();
          server.closeAllConnections();
        };
        resolve({ address: `http://127.0.0.1:${bound.port}`, outside, close });
      });
    },
  );
}

/** Checks the page, every file it names, and the two kinds of unknown address. */
async function checkFiles(address: string) {
  const page = await fetch(`${address}/taskflow/`);
  const html = await page.text();
  expect(page.status === 200, `${address}/taskflow/ answers ${page.status}.`);

  const files = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(([, file = '']) => file);
  expect(files.length >= 3, `The page names ${files.length} files: ${files.join(', ')}.`);
  for (const file of files) {
    expect(file.startsWith('/taskflow/'), `${file} is not under /taskflow/.`);
    const { status } = await fetch(new URL(file, address));
    expect(status === 200, `${file} answers ${status}.`);
  }

  for (const path of ['/taskflow', '/taskflow/unknown/page']) {
    const answer = await fetch(`${address}${path}`);
    expect((await answer.text()) === html, `${path} does not show the app.`);
  }
  const missing = await fetch(`${address}/taskflow/assets/missing.js`);
  expect(missing.status === 404, `A missing file answers ${missing.status}, not 404.`);
}

/** Creates a task, reloads, and looks for it. */
async function checkApp(address: string) {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  try {
    const page = await browser.newPage();
    page.on('requestfailed', (failed) => problems.push(`${failed.url()} failed.`));
    page.on('response', (answer) => {
      expect(answer.ok() || answer.status() === 304, `${answer.url()} answers ${answer.status()}.`);
    });
    page.on('pageerror', (error) => problems.push(`The page has an error: ${error.message}`));

    await page.goto(`${address}/taskflow/`);
    await page.getByRole('button', { name: 'New task' }).click();
    await page.getByRole('textbox', { name: 'Title' }).fill('Water the plants');
    await page.getByRole('button', { name: 'Add task' }).click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await page.reload();
    await page.getByRole('button', { name: 'Water the plants', exact: true }).waitFor();
    await page.evaluate(() => document.fonts.ready);

    const names = await page.evaluate(() => Object.keys(localStorage));
    expect(names.length > 0, 'Nothing was saved in the browser.');
    for (const name of names) {
      expect(name.startsWith('taskflow.'), `The saved name ${name} could clash with other apps.`);
    }
    const screenshot = process.env.SCREENSHOT;
    if (screenshot) await page.screenshot({ path: screenshot });
  } finally {
    await browser.close();
  }
}

const container = docker('run', '--detach', '--publish', '127.0.0.1::80', image);
try {
  await waitUntilHealthy(container);
  const direct = `http://${docker('port', container, '80')}`;
  const proxy = await startProxy(new URL(direct));
  try {
    await checkFiles(proxy.address);
    // With a file missing the app cannot start, and waiting for it would hide the reason.
    if (problems.length === 0) await checkApp(proxy.address);
    expect(proxy.outside.length === 0, `Asked for outside /taskflow: ${proxy.outside.join(', ')}`);
    // A proxy that leaves /taskflow in place, or no proxy at all.
    await checkFiles(direct);
  } finally {
    proxy.close();
  }
} finally {
  docker('rm', '--force', container);
}
report(problems, 'The image is healthy, and the app works under /taskflow/');
