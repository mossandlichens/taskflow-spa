const creditLines = [
  /co-authored-by:.*(claude|anthropic|codex|openai|cursor|copilot)/i,
  /claude-session:/i,
  /claude\.ai\/code\/session/i,
  /(generated|created|made|written|posted) (with|by) \W*(claude|codex|cursor|copilot)/i,
];

/** The person who owns the work is its only author, so no tool is credited anywhere. */
export function creditsATool(text: string): boolean {
  return creditLines.some((line) => line.test(text));
}

/** Takes out each line that credits a tool, and a divider that is left at the end with nothing below it. */
export function removeCreditLines(text: string): string {
  if (!creditsATool(text)) return text;
  const kept = text
    .split(/\r?\n/)
    .filter((line) => !creditsATool(line))
    .join('\n');
  return kept.replace(/(\n\s*-{3,}\s*)?\s*$/, '\n');
}
