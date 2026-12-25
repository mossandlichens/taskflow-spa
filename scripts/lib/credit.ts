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
