import { expect, test } from 'vitest';

import { restoreScreenshots } from './screenshots.ts';

const repository = 'mossandlichens/taskflow-spa';
const commit = '0d267482ad94353db8230128d7525024b007b427';
const path = 'docs/screenshots/TAS-33-delete-confirmation.png';
const address = `https://github.com/${repository}/blob/${commit}/${path}?raw=true`;
const picture = `![The delete dialog](${address})`;
const savedAsLink = `[The delete dialog](\`\` ${address} \`\`)`;

const restore = (text: string) =>
  restoreScreenshots(text, repository, (sha, file) => sha === commit && file === path);

test.each(['\n', '\r\n'])('turns each screenshot saved as a link back into a picture', (end) => {
  const body = (line: string) => ['## Screenshots', '', line, line, '', 'More text.'].join(end);
  expect(restore(body(savedAsLink))).toBe(body(picture));
});

test.each([
  ['a picture that is right already', picture],
  ['an ordinary link to a screenshot', `[The delete dialog](${address})`],
  ['a link inside a sentence', `See ${savedAsLink} for more.`],
  ['a picture with no description', savedAsLink.replace('The delete dialog', '')],
  ['a picture on another site', savedAsLink.replace('github.com', 'example.com')],
  ['a picture in another repository', savedAsLink.replace(repository, 'someone/else')],
  ['a picture in another folder', savedAsLink.replace('docs/screenshots', 'public')],
  ['a path that leaves the folder', savedAsLink.replace('screenshots/', 'screenshots/../')],
  ['a picture that is not committed', savedAsLink.replace('TAS-33', 'TAS-34')],
  ['a branch in place of a commit', savedAsLink.replace(commit, 'main')],
  ['an address with more behind it', savedAsLink.replace('raw=true', 'raw=true&to=example.com')],
])('leaves %s as it is', (_name, line) => {
  expect(restore(line)).toBe(line);
});
