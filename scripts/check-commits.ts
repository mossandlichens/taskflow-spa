// Checks one message, for the commit-msg hook:   node scripts/check-commits.ts <file>
// or every commit in a range, for GitHub:        node scripts/check-commits.ts <from>..<to>
import { readFileSync } from 'node:fs';

import { checkCommit, checkCommitMessage } from './lib/commits.ts';
import { git } from './lib/git.ts';
import { report } from './lib/report.ts';

const [target] = process.argv.slice(2);
if (!target) throw new Error('Name a message file or a range of commits.');

if (target.includes('..')) {
  const commits = git('log', '--no-merges', '--format=%an %ae %cn %ce%x1f%B%x1e', target)
    .split('\x1e')
    .map((entry) => entry.trim())
    .filter((entry) => entry !== '')
    .map((entry) => {
      const [people = '', message = ''] = entry.split('\x1f');
      return { people, message };
    });
  report(commits.flatMap(checkCommit), `${commits.length} commits follow the format`);
} else {
  const message = readFileSync(target, 'utf8').replaceAll(/^#.*\n?/gm, '');
  const isMerge = message.startsWith('Merge ');
  report(isMerge ? [] : checkCommitMessage(message), 'The commit message follows the format');
}
