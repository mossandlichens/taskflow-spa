import comments from '@eslint-community/eslint-plugin-eslint-comments/configs';
import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// The patterns below are explained in AGENTS.md and in .claude/rules.
const noTypeAssertions = [
  {
    selector: "TSAsExpression:not([typeAnnotation.typeName.name='const'])",
    message: 'Let a schema or a type guard decide the type. Only `as const` is allowed.',
  },
  { selector: 'TSTypeAssertion', message: 'Let a schema or a type guard decide the type.' },
];

const noStorage = ['localStorage', 'sessionStorage'].flatMap((name) => [
  {
    selector: `Identifier[name='${name}']`,
    message: 'Use src/lib/safe-storage.ts, which handles full, blocked and damaged storage.',
  },
]);

const noClock = [
  {
    selector: 'NewExpression[callee.name=/^(Date|Temporal)$/][arguments.length=0]',
    message: 'A rule receives the current date as an argument.',
  },
  {
    selector: "CallExpression[callee.name='Date']",
    message: 'A rule receives the current date as an argument.',
  },
  {
    selector: "MemberExpression[object.name='Date'][property.name='now']",
    message: 'A rule receives the current date as an argument.',
  },
  {
    selector: "MemberExpression[object.name='Temporal'][property.name='Now']",
    message: 'A rule receives the current date as an argument.',
  },
];

const noParentImports = {
  regex: '^\\.\\.(/|$)',
  message: 'Use an @/ path instead of climbing out of the folder.',
};

const noAppImports = { regex: '^@/app(/|$)', message: 'Only main.tsx may import the app shell.' };

export default defineConfig(
  globalIgnores(['dist', 'coverage', 'playwright-report', 'test-results']),

  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  comments.recommended,
  {
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@eslint-community/eslint-comments/require-description': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-ignore': true, 'ts-expect-error': 'allow-with-description' },
      ],
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
      jsxA11y.flatConfigs.strict,
    ],
    languageOptions: { globals: globals.browser },
    rules: {
      '@typescript-eslint/switch-exhaustiveness-check': [
        'error',
        { considerDefaultExhaustiveForUnions: false, requireDefaultForNonUnion: true },
      ],
      'no-restricted-syntax': ['error', ...noTypeAssertions, ...noStorage],
      'no-restricted-imports': ['error', { patterns: [noParentImports] }],
    },
  },
  {
    // Shared code knows nothing about features.
    files: ['src/components/**', 'src/lib/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            noParentImports,
            noAppImports,
            {
              regex: '^@/features(/|$)',
              message: 'Shared code cannot depend on a feature. Pass in what it needs.',
            },
          ],
        },
      ],
    },
  },
  {
    // A feature uses another one only through its index.ts.
    files: ['src/app/**', 'src/features/**', 'src/main.tsx', 'src/test/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            noParentImports,
            {
              regex: '^@/features/[^/]+/.+',
              message: "Import from the feature's index.ts. Inside a feature, use ./ paths.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/features/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            noParentImports,
            noAppImports,
            {
              regex: '^@/features/[^/]+/.+',
              message: "Import from the feature's index.ts. Inside a feature, use ./ paths.",
            },
          ],
        },
      ],
    },
  },
  {
    // Rules are plain functions: no React, no store and no hidden clock.
    files: ['src/**/*-rules.ts'],
    rules: {
      'no-restricted-syntax': ['error', ...noTypeAssertions, ...noStorage, ...noClock],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            noParentImports,
            noAppImports,
            {
              regex: '^@/features/[^/]+/.+',
              message: "Import from the feature's index.ts.",
            },
            {
              regex: '^(react|react-dom|zustand)(/|$)|-store$',
              message: 'A rule is a plain function. Call it from the store or the component.',
            },
          ],
        },
      ],
    },
  },
  {
    // The one place that may touch browser storage.
    files: ['src/lib/safe-storage.ts', 'src/lib/safe-storage.test.ts'],
    rules: { 'no-restricted-syntax': ['error', ...noTypeAssertions] },
  },
  {
    // Copied from shadcn, which exports a component and its variants from one file.
    files: ['src/components/ui/**'],
    rules: {
      'react-refresh/only-export-components': 'off',
      // shadcn types its CSS variables with an assertion.
      'no-restricted-syntax': ['error', ...noStorage],
    },
  },
  {
    // Outside data is checked at run time in these files too.
    files: ['scripts/**', 'e2e/**', '.claude/hooks/**', '*.config.ts'],
    languageOptions: { globals: globals.node },
    rules: { 'no-restricted-syntax': ['error', ...noTypeAssertions] },
  },
  {
    files: ['**/*.js'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
  },
);
