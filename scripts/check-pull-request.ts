// Checks what a pull request says about itself. GitHub passes the title and body as variables.
import { checkPullRequest, type Files } from './lib/pull-request.ts';
import { git, lines, markdownAt } from './lib/git.ts';
import { report } from './lib/report.ts';

const { PR_TITLE: title = '', PR_BODY: body = '', BASE_REF: base = 'origin/main' } = process.env;

function specsHere(change: string): Files {
  const open = markdownAt('HEAD', `openspec/changes/${change}/specs`);
  if (open.size > 0) return open;
  const archived = lines(git('ls-tree', '--name-only', 'HEAD', '--', 'openspec/changes/archive/'));
  const folder = archived.find((path) => /\d{4}-\d{2}-\d{2}-([^/]+)$/.exec(path)?.[1] === change);
  return folder ? markdownAt('HEAD', `${folder}/specs`) : new Map<string, string>();
}

const problems = checkPullRequest({
  title,
  body: body.replaceAll('\r\n', '\n'),
  changedFiles: lines(git('diff', '--name-only', `${base}...HEAD`)),
  agreedSpecs: (change) => markdownAt(base, `openspec/changes/${change}/specs`),
  specsHere,
});
report(problems, 'The pull request names its issues and its agreed specs');
