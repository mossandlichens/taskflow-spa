@AGENTS.md

## Claude only

- Files in `.claude/rules/` load by themselves when you work on matching files.
- Hooks format and lint each file you edit, and refuse protected files and commands. Read what they
  say and fix the cause. Do not work around them.
- When a hook asks because no agreed change is open, stop and check which spec covers the work.
- Run `check-change` before every pull request, and `sync-jira-confluence` whenever work starts,
  changes, is blocked or finishes.
- Project memory holds decisions, preferences and links. Coding standards belong in this repository,
  so do not copy them there.
