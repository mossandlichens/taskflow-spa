import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const testIdPattern = /^(?:UT|CT|E2E)-\d{2,}$/;

export interface Scenario {
  file: string;
  title: string;
  testIds: string[];
}

/** Reads the IDs in the brackets that end a scenario title, such as "(CT-07, E2E-06)". */
export function readScenarios(file: string, markdown: string): Scenario[] {
  return [...markdown.matchAll(/^#### Scenario:\s*(.+?)\s*$/gm)].map(([, title = '']) => {
    const inBrackets = /\(([^()]*)\)$/.exec(title)?.[1] ?? '';
    const parts = inBrackets.split(',').map((part) => part.trim());
    return { file, title, testIds: parts.every((id) => testIdPattern.test(id)) ? parts : [] };
  });
}

function markdownFilesIn(folder: string): string[] {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith('.md'))
    .sort()
    .map((name) => join(folder, name));
}

function scenariosIn(folder: string): Scenario[] {
  return markdownFilesIn(folder).flatMap((file) => readScenarios(file, readFileSync(file, 'utf8')));
}

export function unfinishedChanges(root = '.'): string[] {
  const folder = join(root, 'openspec/changes');
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== 'archive')
    .map((entry) => entry.name)
    .sort();
}

/** What the app does now. Each of these scenarios needs a passing test. */
export function currentScenarios(root = '.'): Scenario[] {
  return scenariosIn(join(root, 'openspec/specs'));
}

/** What has been proposed but is not finished. These scenarios may not have a test yet. */
export function proposedScenarios(root = '.'): Scenario[] {
  return unfinishedChanges(root).flatMap((change) =>
    scenariosIn(join(root, 'openspec/changes', change, 'specs')),
  );
}

export function scenariosWithoutTestIds(scenarios: Scenario[]): string[] {
  return scenarios
    .filter(({ testIds }) => testIds.length === 0)
    .map(
      ({ file, title }) =>
        `${file}: "${title}" must end with its test IDs in brackets, such as (CT-07, E2E-06).`,
    );
}
