# What traces does each Matt Pocock skill leave in a repo?

Type: research
Status: resolved
Blocked by:

## Question

For every skill in `~/.claude/skills/` from Matt Pocock's workflow, what durable trace does it leave in a repo? List files (paths and patterns), branches (name patterns), labels, issue/ticket formats and commit conventions. Note which traces identify the skill that produced them without ambiguity, and which skills leave no trace at all.

## Answer

Findings: [research/skill-traces.md](https://github.com/nortonnort81-arch/Project_002/blob/research/skill-traces/research/skill-traces.md) on branch `research/skill-traces` (never merged).

- No skill sets a commit-message format, so commits are weak evidence. The strong traces are labels, headings in issue and PR bodies, file paths, and the `prototype/<name>` and `research/<name>` branch patterns.
- Some traces point to exactly one skill:
  - wayfinder: `wayfinder:*` labels, `.scratch/*/map.md`
  - to-spec: `## Problem Statement`
  - to-tickets: `## What to build`, `.scratch/*/issues/NN-*.md`
  - triage: the AI-triage disclaimer comment, `.out-of-scope/`
  - pr: `## Merge Danger`
  - setup-matt-pocock-skills: `docs/agents/`
  - wizard: a script header
  - teach: `lessons/`, `MISSION.md`
  - to-questionnaire: `to-questionnaire-*.md` files
- `GLOSSARY.md` and ADRs come from domain-modeling, which several skills call, so they don't show which skill was running. The same goes for the `ready-for-agent` label (to-spec, to-tickets and triage).
- These leave no trace in the repo: grill-me, grilling, wait-what, ask-matt, codebase-design, handoff, improve-codebase-architecture, code-review. implement, tdd and retro leave only ordinary commits and edits.
- Where Star Map should look depends on the repo's tracker, so it must read `docs/agents/issue-tracker.md` and `triage-labels.md` first.
