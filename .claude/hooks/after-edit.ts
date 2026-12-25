// Formats and lints the file that was just edited, and hands any problem back at once.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

import { projectFolder, readHookInput } from './lib.ts';

const { file } = readHookInput();

function run(tool: string, ...args: string[]): string {
  const { status, stdout, stderr } = spawnSync('npx', ['--no-install', tool, ...args], {
    cwd: projectFolder,
    encoding: 'utf8',
  });
  return status === 0 ? '' : `${stdout}${stderr}`;
}

if (file && !file.startsWith('..') && existsSync(`${projectFolder}/${file}`)) {
  const problems = [
    run('prettier', '--write', '--ignore-unknown', '--log-level=warn', file),
    /\.(ts|tsx|js)$/.test(file) ? run('eslint', '--no-warn-ignored', file) : '',
  ].join('');
  if (problems) {
    console.error(problems);
    process.exitCode = 2;
  }
}
