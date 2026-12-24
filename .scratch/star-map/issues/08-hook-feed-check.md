# Does the hook feed record every skill run, including in subagents?

Type: task
Status: open
Blocked by: 05

## Question

"Which live-watch approach does Star Map use?" chose two project command hooks as the skill-run feed: `UserPromptExpansion` for typed `/skill` commands and `PreToolUse` with matcher `Skill` for skills the model calls. Each appends one line per skill run, with the time and branch, to a git-ignored log file inside the repo. "Can a Claude Code hook record each skill run as it happens?" left this untested.

Install the two hooks in this repo's `.claude/settings.json`, using a Node-only hook command (no `jq`). Then confirm:
- a typed `/skill` writes a line;
- a model-invoked skill writes a line;
- a skill run inside a subagent writes a line, or doesn't.

Record the actual payload fields each hook received, any skill runs that were missed, and where the working config is kept. This ticket blocks the hand-off to `/to-spec`. Do it in its own worktree, because it changes `.claude/settings.json`.
