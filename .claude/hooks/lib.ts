import { readFileSync } from 'node:fs';
import { relative } from 'node:path';

import { z } from 'zod';

const hookInput = z.object({
  tool_input: z.object({ file_path: z.string().optional(), command: z.string().optional() }),
});

export const projectFolder = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

export function readHookInput() {
  const { tool_input } = hookInput.parse(JSON.parse(readFileSync(0, 'utf8')));
  const path = tool_input.file_path;
  return { file: path ? relative(projectFolder, path) : undefined, command: tool_input.command };
}

export function decide(permissionDecision: 'deny' | 'ask', permissionDecisionReason: string) {
  const hookSpecificOutput = {
    hookEventName: 'PreToolUse',
    permissionDecision,
    permissionDecisionReason,
  };
  console.log(JSON.stringify({ hookSpecificOutput }));
}
