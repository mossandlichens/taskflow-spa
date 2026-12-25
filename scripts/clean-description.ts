// Prints a pull request description without the lines that credit a tool. Some tools add one by themselves.
import { removeCreditLines } from './lib/credit.ts';

const { PR_BODY = '' } = process.env;
process.stdout.write(removeCreditLines(PR_BODY));
