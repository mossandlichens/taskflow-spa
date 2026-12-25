import { execFileSync } from 'node:child_process';

export function git(...args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

export function lines(output: string): string[] {
  return output.split('\n').filter((line) => line !== '');
}

/** The Markdown files below a folder at one commit, as file name and text. */
export function markdownAt(ref: string, folder: string): Map<string, string> {
  const files = lines(git('ls-tree', '-r', '--name-only', ref, '--', `${folder}/`));
  return new Map(
    files
      .filter((file) => file.endsWith('.md'))
      .map((file) => [file.slice(folder.length + 1), git('show', `${ref}:${file}`)]),
  );
}
