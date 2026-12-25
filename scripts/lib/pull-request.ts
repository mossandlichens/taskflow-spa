import { creditsATool } from './credit.ts';

export type Files = Map<string, string>;

export interface PullRequest {
  title: string;
  body: string;
  changedFiles: string[];
  /** The specs of an unfinished change on main. Empty when main has no such change. */
  agreedSpecs: (change: string) => Files;
  /** The specs of the same change in this pull request, whether finished or not. */
  specsHere: (change: string) => Files;
}

const isAppCode = (file: string) =>
  (/^(src|public)\//.test(file) || file === 'index.html') &&
  !file.startsWith('src/test/') &&
  !/\.test\.tsx?$/.test(file);

const isCurrentSpec = (file: string) => /^openspec\/specs\/.+\.md$/.test(file);
const isArchivedChange = (file: string) => /^openspec\/changes\/archive\/.+\.md$/.test(file);

function sameFiles(a: Files, b: Files): boolean {
  return a.size === b.size && [...a].every(([name, text]) => b.get(name) === text);
}

function checkNamedChange(change: string, { agreedSpecs, specsHere }: PullRequest): string[] {
  const agreed = agreedSpecs(change);
  if (agreed.size === 0) return [`The specs of "${change}" are not on main yet. Agree them first.`];
  if (!sameFiles(agreed, specsHere(change))) {
    return [`The specs of "${change}" differ from the ones agreed on main.`];
  }
  return [];
}

export function checkPullRequest(pullRequest: PullRequest): string[] {
  const { title, body, changedFiles } = pullRequest;
  const visibleBody = body.replaceAll(/<!--[\s\S]*?-->/g, '');
  const problems: string[] = [];

  if (!/\bTAS-\d+\b/.test(`${title}\n${visibleBody}`)) {
    problems.push('Name the Jira issues, such as TAS-12.');
  }
  if (!/!\[[^\]]*\w[^\]]*\]\(https:\/\/\S+\)/.test(visibleBody)) {
    problems.push(
      'Add a screenshot, with words that say what it shows: ![The board](https://...).',
    );
  }
  if (creditsATool(`${title}\n${body}`)) problems.push('Remove the line that credits a tool.');

  const names = /^Spec:[ \t]*(\S.*)$/m.exec(visibleBody)?.[1]?.split(',') ?? [];
  const changes = names.map((name) => name.trim().replaceAll('`', ''));
  const reason = /^No spec needed:[ \t]*(\S.*)$/m.exec(visibleBody)?.[1] ?? '';

  if (changedFiles.some(isAppCode) && changes.length === 0 && reason.trim().length < 15) {
    problems.push(
      'App code changed. Add a line "Spec: name-of-the-change", or "No spec needed: " and the reason.',
    );
  }
  problems.push(...changes.flatMap((change) => checkNamedChange(change, pullRequest)));

  if (changedFiles.some(isCurrentSpec) && !changedFiles.some(isArchivedChange)) {
    problems.push('openspec/specs may change only by archiving a change.');
  }
  return problems;
}
