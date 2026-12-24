# 07: Hook setup and the skill-run feed

**What to build:** I run a setup command once against a repo and it installs the two Claude Code hooks that log each Skill run, safely and visibly. From then on, every Skill run is logged (even when the Star Map isn't running), and the running Star Map picks new runs up live and counts them in the side panel. See [the spec](../spec.md) (The skill-run hooks, Hook setup, Hook script) and [the hook-feed check](../../star-map/issues/08-hook-feed-check.md).

**Blocked by:** 02 (Live updates)

**Status:** ready-for-agent

- [ ] A setup command merges the `UserPromptExpansion` hook and the `PreToolUse` hook (matcher `Skill`), both async command hooks, into the target repo's `.claude/settings.json`, keeping every existing key and hook
- [ ] It copies the hook script into the repo, adds the Star Map folder to `.gitignore`, prints every file it changed, and changes nothing on a second run
- [ ] The hook script (Node only) reads the payload on stdin and appends one JSON line with only `ts`, `branch`, `skill`, `cwd`, and `agent_id`/`agent_type` when present: no prompt, no arguments
- [ ] Check by hand whether `UserPromptExpansion` fires for built-in and plugin commands; skip the ones that aren't Skills (for example by `command_source`) and record what was found in this ticket
- [ ] Star Map scan reads the log into Skill runs; the server watches the log and pushes a Skill-run-added event; the side panel counts Skill runs
- [ ] This repo's own hook config is replaced by the installed version
- [ ] Server end-to-end tests: hook setup run twice on a repo with existing settings (the old hooks survive, the new ones appear once, `.gitignore` gains one line); a real `PreToolUse` payload piped through the real hook script → Skill-run-added event
