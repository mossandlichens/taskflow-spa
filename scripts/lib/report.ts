/** Prints the problems and makes the command fail, or prints that all is well. */
export function report(problems: string[], success: string): void {
  if (problems.length === 0) {
    console.log(`✓ ${success}`);
    return;
  }
  for (const problem of problems) console.error(`✗ ${problem}`);
  process.exitCode = 1;
}
