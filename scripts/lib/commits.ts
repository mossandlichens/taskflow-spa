import { creditsATool } from './credit.ts';

const types = 'feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert';
const subjectPattern = new RegExp(
  `^(?:${types})(?:\\([a-z0-9-]+\\))?!?: \\S.*\\(TAS-\\d+(?:, TAS-\\d+)*\\)$`,
);

export function checkCommitMessage(message: string): string[] {
  const [subject = ''] = message.split('\n');
  const problems: string[] = [];
  if (!subjectPattern.test(subject)) {
    problems.push(
      `"${subject}" must look like "feat: ask before deleting a task (TAS-33)". Types: ${types.replaceAll('|', ', ')}.`,
    );
  }
  if (subject.length > 100) problems.push(`"${subject}" is longer than 100 characters.`);
  if (creditsATool(message)) problems.push(`"${subject}" credits a tool. Remove that line.`);
  return problems;
}

export interface Commit {
  message: string;
  people: string;
}

export function checkCommit({ message, people }: Commit): string[] {
  const problems = checkCommitMessage(message);
  if (/claude|anthropic|codex|openai|cursoragent|copilot/i.test(people)) {
    problems.push(`"${message.split('\n')[0] ?? ''}" has a tool as its author or committer.`);
  }
  return problems;
}
