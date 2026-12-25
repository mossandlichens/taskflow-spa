// Refuses a release while an OpenSpec change is unfinished, or when the version is not usable.
import { git } from './lib/git.ts';
import { checkRelease } from './lib/release.ts';
import { report } from './lib/report.ts';
import { unfinishedChanges } from './lib/specs.ts';

const version = process.env.VERSION ?? '';
const tags = git('tag', '--list').split('\n');
report(
  checkRelease({
    version,
    ref: process.env.GITHUB_REF ?? '',
    tags,
    unfinished: unfinishedChanges(),
  }),
  `Version ${version} is ready to be released`,
);
