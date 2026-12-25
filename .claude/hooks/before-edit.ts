// Refuses edits to protected files, and asks before app code changes with no agreed change open.
import { git, lines } from '../../scripts/lib/git.ts';
import { unfinishedChanges } from '../../scripts/lib/specs.ts';
import { decide, projectFolder, readHookInput } from './lib.ts';

const { file = '' } = readHookInput();
const name = file.split('/').at(-1) ?? '';

/** A change is agreed once its folder is on main. */
function hasAgreedChange(): boolean {
  process.chdir(projectFolder);
  try {
    const onMain = lines(
      git('ls-tree', '-d', '--name-only', 'origin/main', '--', 'openspec/changes/'),
    ).map((path) => path.split('/').at(-1));
    return unfinishedChanges().some((change) => onMain.includes(change));
  } catch {
    // main cannot be read, so nothing proves that a change is agreed. Asking is the safe answer.
    return false;
  }
}

if (/^\.env(\.|$)/.test(name) && name !== '.env.example') {
  decide('deny', 'Files named .env can hold secrets, so they are never edited here.');
} else if (name === 'package-lock.json') {
  decide('deny', 'npm writes the lockfile. Run npm install with an exact version instead.');
} else if (file.startsWith('src/') && !hasAgreedChange()) {
  decide(
    'ask',
    'No agreed OpenSpec change is open, so this app code has no spec on main. Continue only for a fix or refactoring that needs none.',
  );
}
