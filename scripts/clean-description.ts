// Prints a pull request description without the lines that credit a tool, and with its screenshots shown as
// pictures. Some tools add such a line, or save a picture as a link, by themselves.
import { removeCreditLines } from './lib/credit.ts';
import { hasFile } from './lib/git.ts';
import { restoreScreenshots } from './lib/screenshots.ts';

const { PR_BODY = '', GITHUB_REPOSITORY = '' } = process.env;
process.stdout.write(restoreScreenshots(removeCreditLines(PR_BODY), GITHUB_REPOSITORY, hasFile));
