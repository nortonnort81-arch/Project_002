# Can Claude Code session logs show which skill ran, and when?

Type: research
Status: resolved
Blocked by:

## Question

Do the Claude Code session logs (`~/.claude/projects/<project>/*.jsonl`) record skill invocations with a timestamp and the repo or folder they ran in? How stable is the format, how large do the logs get, and how could a local process read them? Would they add anything the repo's own traces (see "What traces does each Matt Pocock skill leave in a repo?") can't tell us?

## Answer

Findings: [research/session-logs.md](https://github.com/nortonnort81-arch/Project_002/blob/research/session-logs/research/session-logs.md) on branch `research/session-logs` (never merged).

- Yes. Every record has a timestamp, `cwd` and `gitBranch`. Typed slash commands and `Skill` tool calls can both be found. Each worktree gets its own project folder, so Star Map has to group folders by `cwd`.
- The format isn't stable. The official docs call it internal and say parsers can break on any release. They point to `/export` and hooks instead.
- Logs are deleted after 30 days by default (`cleanupPeriodDays`). They're also plaintext and can hold secrets, so Star Map should keep only the skill name, time, folder and branch.
- What logs add: skill runs that left no repo trace (the grilling-type skills), session cost and duration, and branches that were later deleted.
- Recommendation: build the map from repo traces. Use Claude Code hooks as the live feed for skill runs, and parse logs only as an optional backfill.
