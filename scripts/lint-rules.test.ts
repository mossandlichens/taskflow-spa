import { ESLint } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, expect, test } from 'vitest';

// Type information is switched off because these files exist only inside the test.
const eslint = new ESLint({
  overrideConfig: [
    tseslint.configs.disableTypeChecked,
    { languageOptions: { parserOptions: { projectService: false } } },
  ],
});

async function patternErrors(filePath: string, code: string) {
  const [result] = await eslint.lintText(code, { filePath });
  return (result?.messages ?? [])
    .map(({ ruleId }) => ruleId)
    .filter((rule) => rule === 'no-restricted-syntax' || rule === 'no-restricted-imports');
}

describe('refuses code that breaks a folder boundary or a design pattern', () => {
  test.each([
    ['a shared component imports a feature', 'src/components/x.ts', "import '@/features/tasks';"],
    ['lib imports a feature', 'src/lib/x.ts', "import '@/features/tasks';"],
    [
      'a feature reaches inside another',
      'src/features/board/x.ts',
      "import '@/features/tasks/task-rules';",
    ],
    ['a feature imports the app shell', 'src/features/board/x.ts', "import '@/app/app';"],
    ['an import climbs out of its folder', 'src/features/board/x.ts', "import '../tasks';"],
    ['a type assertion', 'src/lib/x.ts', 'export const x = JSON.parse("1") as number;'],
    ['a type assertion in a script', 'scripts/x.ts', 'export const x = JSON.parse("1") as number;'],
    ['a rule imports React', 'src/features/tasks/task-rules.ts', "import 'react';"],
    ['a rule imports Zustand', 'src/features/tasks/task-rules.ts', "import 'zustand/react';"],
    ['a rule imports a store', 'src/features/tasks/task-rules.ts', "import './task-store';"],
    ['a rule creates the current date', 'src/lib/date-rules.ts', 'export const x = new Date();'],
    ['a rule reads the clock', 'src/lib/date-rules.ts', 'export const x = Date.now();'],
    ['storage outside safe storage', 'src/lib/x.ts', "localStorage.getItem('x');"],
    ['storage through window', 'src/features/theme/x.ts', "window.localStorage.getItem('x');"],
  ])('%s', async (_name, filePath, code) => {
    expect(await patternErrors(filePath, code)).toHaveLength(1);
  });
});

describe('accepts code that follows them', () => {
  test.each([
    [
      'a feature uses another through its index',
      'src/features/board/x.ts',
      "import '@/features/tasks';",
    ],
    ['a feature uses its own files', 'src/features/tasks/x.ts', "import './task-rules';"],
    ['the app uses a feature', 'src/app/x.ts', "import '@/features/board';"],
    ['as const', 'src/lib/x.ts', 'export const x = [1] as const;'],
    ['a rule is given a date', 'src/lib/date-rules.ts', 'export const x = new Date(2026, 5, 10);'],
    ['safe storage uses storage', 'src/lib/safe-storage.ts', "localStorage.getItem('x');"],
  ])('%s', async (_name, filePath, code) => {
    expect(await patternErrors(filePath, code)).toEqual([]);
  });
});
