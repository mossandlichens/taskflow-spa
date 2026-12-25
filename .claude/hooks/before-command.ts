// Refuses commands that rewrite shared history, push to main, merge, or skip the checks.
import { decide, readHookInput } from './lib.ts';

const { command = '' } = readHookInput();

const refused: [RegExp, string][] = [
  [
    /\bgit(?:\s+-\S+(?:\s+[^-\s]\S*)?)*\s+push\b[^;&|]*(\s--force\b|\s--force-with-lease\b|\s-[a-z]*f[a-z]*\b|\s\+\S)/,
    'Force pushes rewrite history that others may have. Add a new commit instead.',
  ],
  [
    /\bgit(?:\s+-\S+(?:\s+[^-\s]\S*)?)*\s+push\b[^;&|]*[\s:](refs\/heads\/)?main(?![\w./-])/,
    'main changes only through a pull request.',
  ],
  [
    /\bgit(?:\s+-\S+(?:\s+[^-\s]\S*)?)*\s+(?:commit|push)\b[^;&|]*\s--no-verify\b/,
    'The checks may not be skipped.',
  ],
  [/\bgh\b[^;&|]*\bpr\s+merge\b|\/pulls\/\d+\/merge\b/, 'Only a person merges a pull request.'],
];

const match = refused.find(([pattern]) => pattern.test(command));
if (match) decide('deny', match[1]);
