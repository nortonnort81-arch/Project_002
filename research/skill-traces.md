# Durable repo traces left by Matt Pocock's workflow skills

Question: for each skill in this workflow, what does it leave behind in a repo (files, branches, labels, ticket formats, commit conventions)? Which traces point to exactly one skill, and which skills leave nothing?

Purpose: input for **Star Map**, which reads a repo's traces to draw its path through the workflow.

Sources: only the skill files under `C:/Users/admin/.claude/skills/`, read on 2026-12-25. Paths below are relative to that folder. Every skill's `agents/openai.yaml` holds only a display name, a short description and an invocation policy, so none of them adds a trace.

## Key findings

1. **No skill sets a commit-message format.** The skills only say *where* commits go and sometimes what they must mention (details in §4). For Star Map, commits are weak evidence. Labels, issue bodies, file paths and branch names are the strong evidence.
2. **Most traces depend on the tracker.** `to-spec`, `to-tickets`, `triage` and `wayfinder` write to whichever tracker `setup-matt-pocock-skills` set up: GitHub, GitLab, local markdown under `.scratch/`, or "other". So Star Map must read `docs/agents/issue-tracker.md` first, then look in the right place: issues/labels through the API, or `.scratch/` files.
3. **Three skills write only outside the repo**: `handoff` (OS temp dir), `improve-codebase-architecture` (an HTML report in the OS temp dir) and `code-review` (a report in the conversation).
4. **Eight skills leave no trace of their own**: `grill-me`, `grilling`, `codebase-design`, `wait-what`, `ask-matt`, `writing-for-agents`, `retro`, `tdd`. (`code-review` also leaves no repo trace.)
5. **`GLOSSARY.md` and `docs/adr/` come from `domain-modeling`, but many skills call it.** `grill-with-docs`, `triage`, `wayfinder` and `improve-codebase-architecture` all run it. These files prove domain modeling took place. They do not show which skill was running at the time.

## 1. Summary table

"Unambiguous?" asks whether the trace identifies the producing skill on its own.

| Skill | Durable traces (where) | Unambiguous? | Source |
|---|---|---|---|
| **setup-matt-pocock-skills** | `docs/agents/issue-tracker.md`, `docs/agents/domain.md`, `docs/agents/triage-labels.md` (only if `triage` is installed); an `## Agent skills` block with `### Issue tracker` / `### Triage labels` / `### Domain docs` in `CLAUDE.md` or `AGENTS.md`; on GitHub/GitLab, creates the 5 triage labels; may `git mv CONTEXT.md GLOSSARY.md`; may add `origin` | **Yes**: `docs/agents/*.md` and the `## Agent skills` block | `setup-matt-pocock-skills/SKILL.md` §4 |
| **grill-with-docs** | Nothing of its own. Runs `grilling` + `domain-modeling`, so it leaves `GLOSSARY.md` / ADRs | No: the same files also come from triage, wayfinder and improve-codebase-architecture | `grill-with-docs/SKILL.md` |
| **grill-me** | None (runs `grilling` only). `ask-matt` calls it "stateless: it saves nothing locally" | none | `grill-me/SKILL.md`; `ask-matt/SKILL.md` Standalone |
| **grilling** | None. Its `❓ **Q1** … ➡️` round format exists only in transcripts | none | `grilling/SKILL.md` |
| **domain-modeling** | `GLOSSARY.md` (root), or `GLOSSARY-MAP.md` + `src/<ctx>/GLOSSARY.md`; `docs/adr/NNNN-slug.md` and `src/<ctx>/docs/adr/NNNN-slug.md`. All created lazily | Yes, as *domain-modeling*. It does not identify which skill called it | `domain-modeling/SKILL.md`, `ADR-FORMAT.md`, `GLOSSARY-FORMAT.md` |
| **handoff** | None in the repo: writes to `$TMPDIR` / `/tmp` / `%TEMP%`, "not the current workspace" | none | `handoff/SKILL.md` |
| **prototype** | A throwaway branch kept out of main (named `prototype/<name>` in ask-matt); a context pointer on the implementation issue; the verdict in the issue or a commit. On that branch: a self-contained logic HTML file, or `?variant=` UI variants `VariantA/B/C` + a shared `PrototypeSwitcher`, or a route under `/prototype/<name>` | **Yes**: the `prototype/<name>` branch. The `?variant=` switcher and `PrototypeSwitcher` are also distinctive | `prototype/SKILL.md` rule 6; `prototype/UI.md`; `prototype/LOGIC.md`; `ask-matt/SKILL.md` |
| **to-spec** | One tracker issue (local: `.scratch/<feature-slug>/spec.md`) with the headings `## Problem Statement`, `## Solution`, `## User Stories`, `## Implementation Decisions`, `## Testing Decisions`, `## Out of Scope`, `## Further Notes`; label `ready-for-agent` | **Yes**: that heading set | `to-spec/SKILL.md`; `setup-matt-pocock-skills/issue-tracker-local.md` |
| **to-tickets** | Local: `.scratch/<feature-slug>/issues/<NN>-<slug>.md` with `# <NN>: <title>`, `**What to build:**`, `**Blocked by:**`, `**Status:** ready-for-agent`, `- [ ]` criteria. Tracker: one issue per ticket with `## Parent` / `## What to build` / `## Acceptance criteria` / `## Blocked by`, native blocked-by edges, sub-issue of the parent, label `ready-for-agent` | **Yes**: the template headings. Wayfinder tickets are told apart by their `wayfinder:` labels | `to-tickets/SKILL.md` §5 |
| **implement** | Commits on the current branch (no message format); tests come from tdd | No | `implement/SKILL.md` |
| **implement-spec** | An integration branch and one branch + worktree per ticket (names not given); merge commits into the integration branch; optional draft PR "marked as closing the spec and tickets"; tickets closed. Exploration notes go *outside* the repo; worktrees are removed | Partial: the pattern (many ticket branches merged into one branch, plus a PR closing a spec and its tickets) points to it, but no name is fixed | `implement-spec/SKILL.md` |
| **tdd** | Test files at agreed seams, named in glossary vocabulary. No path, naming or commit convention | No | `tdd/SKILL.md` |
| **code-review** | None: reports `## Standards` / `## Spec` in the conversation | none | `code-review/SKILL.md` §5 |
| **pr** | PR body with `## Summary`, `## Evidence` (`**Before:**` / `**After:**`), `## Merge Danger` (`**Door:**` one-way/two-way, `**Blast Radius:**`) | **Yes**: the `## Merge Danger` / `**Door:**` combination | `pr/SKILL.md` |
| **retro** | None of its own: it only *presents* candidates. Changes it suggests (lint rules, hooks, CI jobs, `CODING_STANDARDS.md`, `AGENTS.md`) happen later, if the user accepts them | No | `retro/SKILL.md` |
| **triage** | Labels: category `bug` / `enhancement` + state `needs-triage` / `needs-info` / `ready-for-agent` / `ready-for-human` / `wontfix` (strings may be overridden in `docs/agents/triage-labels.md`). Every comment begins `> *This was generated by AI during triage.*`. Comments: `## Agent Brief` (`**Category:**`, `**Summary:**`, `**Current behavior:**`, `**Desired behavior:**`, `**Key interfaces:**`, `**Acceptance criteria:**`, `**Out of scope:**`) or `## Triage Notes`. Files: `.out-of-scope/<concept>.md` with `## Why this is out of scope` / `## Prior requests` | **Yes**: the disclaimer line, `## Agent Brief`, `## Triage Notes`, `.out-of-scope/` | `triage/SKILL.md`; `triage/AGENT-BRIEF.md`; `triage/OUT-OF-SCOPE.md` |
| **diagnosing-bugs** | A regression test (when a correct seam exists); the correct hypothesis stated "in the commit / PR message"; maybe a copy of `scripts/hitl-loop.template.sh` (header `# Human-in-the-loop reproduction loop.`). `[DEBUG-xxxx]` logs must be removed, so finding one means cleanup was missed | Weak: a hitl-loop copy or a stray `[DEBUG-` tag | `diagnosing-bugs/SKILL.md` Phases 4–6; `diagnosing-bugs/scripts/hitl-loop.template.sh` |
| **wayfinder** | Map: an issue labelled `wayfinder:map` with `## Destination`, `## Notes`, `## Decisions so far`, `## Not yet specified`, `## Out of scope` (local: `.scratch/<effort>/map.md`). Tickets: child issues with `## Question`, a label `wayfinder:research` / `wayfinder:prototype` / `wayfinder:grilling` / `wayfinder:task`, an assignee as the claim, a resolution comment, then closed (local: `.scratch/<effort>/issues/NN-<slug>.md` with `Type:`, `Status: claimed`/`resolved`, `Blocked by: NN`, `## Answer`). Research tickets: `research/<name>` branches, pushed, never a PR | **Yes**: `wayfinder:*` labels, `map.md`, the map headings | `wayfinder/SKILL.md`; `setup-matt-pocock-skills/issue-tracker-{github,gitlab,local}.md` "Wayfinding operations" |
| **improve-codebase-architecture** | Report at `<tmpdir>/architecture-review-<timestamp>.html`, "so nothing lands in the repo". Its grilling loop may change `GLOSSARY.md` / ADRs through domain-modeling | No: only an ADR whose content is about "future architecture reviews" hints at it | `improve-codebase-architecture/SKILL.md` §2–3 |
| **codebase-design** | None (vocabulary reference only) | none | `codebase-design/SKILL.md` |
| **research** | One cited Markdown file, saved "where the repo already keeps such notes" (no fixed path). Under wayfinder: on a `research/<name>` branch with a pointer from the ticket | Partial: the `research/<name>` branch is fixed only when wayfinder drives it | `research/SKILL.md`; `wayfinder/SKILL.md` Chart step 5 |
| **to-questionnaire** | `to-questionnaire-<slug>.md` in the current directory, with `**Purpose:**`, `**From:** … **To:**`, `## Context`, `## How to answer`, `## Anything else?` | **Yes**: the filename prefix | `to-questionnaire/SKILL.md` |
| **wizard** | A bash script copied from `template.sh`, header `# Generated by the /wizard skill.`, kept in a scratch path or `scripts/`. Committed only for repeatable setup, and then linked from the README. Writes `.env` (usually gitignored) and sets GitHub secrets/variables (on the host) | **Yes**, when committed: the header line | `wizard/SKILL.md`; `wizard/template.sh` |
| **wait-what** | None | none | `wait-what/SKILL.md` |
| **teach** | `MISSION.md`, `RESOURCES.md`, `NOTES.md`, `GLOSSARY.md` (teach format), `./lessons/NNNN-slug.html`, `./learning-records/NNNN-slug.md`, `./reference/*.html`, `./assets/*` | **Yes**: `lessons/`, `learning-records/`, `MISSION.md` | `teach/SKILL.md`; `teach/*-FORMAT.md` |
| **writing-for-agents** | None of its own: edits `SKILL.md`, `AGENTS.md`, `CLAUDE.md` with no marker | No | `writing-for-agents/SKILL.md` |
| **ask-matt** | None (a router that only recommends skills) | none | `ask-matt/SKILL.md` |

## 2. Unambiguous fingerprints, for Star Map's detectors

Each of these points to one skill:

| Fingerprint | Kind | Skill |
|---|---|---|
| `docs/agents/issue-tracker.md`, `docs/agents/domain.md`, `docs/agents/triage-labels.md` | file | setup-matt-pocock-skills |
| `## Agent skills` block in `CLAUDE.md`/`AGENTS.md` | file section | setup-matt-pocock-skills |
| `GLOSSARY.md` with a `## Language` section + `_Avoid_:` lines; `GLOSSARY-MAP.md` | file | domain-modeling (via grill-with-docs, triage, wayfinder or improve-codebase-architecture) |
| `docs/adr/NNNN-*.md`, `src/*/docs/adr/NNNN-*.md` | file | domain-modeling |
| `GLOSSARY.md` titled `# {Topic} Glossary` with a `## Terms` section | file | teach (tells it apart from domain-modeling's `## Language`) |
| branch `prototype/*` | branch | prototype |
| `?variant=` switcher, `PrototypeSwitcher`, route `/prototype/<name>` | code (usually on the prototype branch) | prototype (UI branch) |
| issue/spec with `## Problem Statement` … `## Further Notes`; `.scratch/*/spec.md` | ticket | to-spec |
| `.scratch/*/issues/NN-*.md` with `**What to build:**`; issue with `## What to build` + `## Acceptance criteria` | ticket | to-tickets |
| label `wayfinder:map`, `wayfinder:research` / `:prototype` / `:grilling` / `:task`; `.scratch/*/map.md` | label/file | wayfinder |
| branch `research/*`, pushed, with no PR | branch | research run as a wayfinder ticket |
| comment starting `> *This was generated by AI during triage.*` | comment | triage |
| comments `## Agent Brief` / `## Triage Notes`; `.out-of-scope/*.md` | comment/file | triage |
| PR body with `## Merge Danger` + `**Door:**` + `**Blast Radius:**` | PR | pr |
| `to-questionnaire-*.md` | file | to-questionnaire |
| script with `# Generated by the /wizard skill.` | file | wizard |
| `lessons/NNNN-*.html`, `learning-records/NNNN-*.md`, `MISSION.md` | file | teach |

**Shared fingerprints** (do not use them alone):

- Label `ready-for-agent` comes from to-spec, to-tickets *and* triage. Look at the body format to tell them apart.
- `Blocked by:` lines, native blocked-by edges, `Part of #<n>`: to-tickets and wayfinder (wayfinder carries `wayfinder:` labels).
- `.scratch/<slug>/issues/NN-<slug>.md`: to-tickets (`**Status:** ready-for-agent`) and wayfinder (`Type:` + `Status: claimed|resolved`).
- `GLOSSARY.md` / ADRs: see above.

## 3. Skills with no durable repo trace

- **No output at all:** `grill-me`, `grilling`, `wait-what`, `ask-matt`, `codebase-design`.
- **Output outside the repo:** `handoff` (temp-dir markdown), `improve-codebase-architecture` (temp-dir HTML), `code-review` (conversation report), `implement-spec` exploration notes ("a directory outside the repo").
- **Only indirect or generic traces:** `implement` (commits), `tdd` (tests), `retro` (later edits to standards, hooks or CI), `writing-for-agents` (skill and steering-file edits), `grill-with-docs` (only through domain-modeling).

To show these on the map, Star Map would need another signal, such as Claude Code session logs (`retro` itself reads "session logs on this machine", `retro/SKILL.md` step 2). That is outside this question.

## 4. Commit and branch conventions

No skill prescribes a commit-message format: no prefix, no trailer, no tag. These are the only rules about commits and branches:

- `implement`: "Commit your work to the current branch" (`implement/SKILL.md`).
- `implement-spec`: an **integration branch** plus a branch and worktree for each ticket; a merger subagent merges each one into the integration branch; optional draft PR closing the spec and tickets (`implement-spec/SKILL.md` steps 3–8). No branch names are given.
- `prototype`: the prototype goes on a throwaway branch out of main; the answer goes "in the issue or a commit" (`prototype/SKILL.md` rule 6). Branch name `prototype/<name>` comes from `ask-matt/SKILL.md`.
- `wayfinder` → `research`: a `research/<name>` branch, "Push the branch but open no PR: it is never merged" (`wayfinder/SKILL.md` Chart step 5).
- `diagnosing-bugs`: "The hypothesis that turned out correct is stated in the commit / PR message" (`diagnosing-bugs/SKILL.md` Phase 6).
- `code-review` *reads* issue references in commits (`#123`, `Closes #45`, GitLab `!67`) to find the spec (`code-review/SKILL.md` §2). This suggests ticket numbers appear in commits, but no skill requires it.

## 5. Inconsistencies in the sources

- Local ticket status: `issue-tracker-local.md` says a plain `Status:` line, but the `to-tickets` template writes `**Status:** ready-for-agent` (bold). Detectors should accept both.
- Map heading: the wayfinder map template writes `## Decisions so far`, but the tracker docs call it "Decisions-so-far". Match the heading without regard to case or hyphens.
- Prototype branch name: `prototype/SKILL.md` says only "throwaway branch"; the `prototype/<name>` name appears only in `ask-matt/SKILL.md`.
- Triage label strings can be changed per repo (`setup-matt-pocock-skills/triage-labels.md`). Read `docs/agents/triage-labels.md` before matching labels.
