# Which skills and traces does Star Map's first version read?

Type: grilling
Status: resolved
Assignee: nortonnort81-arch
Blocked by:

## Question

"What traces does each Matt Pocock skill leave in a repo?" listed the trace each skill leaves: wayfinder maps and tickets, `prototype/*` and `research/*` branches, to-spec and to-tickets headings, triage labels, `GLOSSARY.md`, ADRs, and so on. "What does a Star Map look like, and what is one star?" and "Which links does a Star Map draw between stars, and how is each one found?" settled what a star and a link are. Which of those traces does v1 turn into stars and links, and which wait for a later version? Also: does v1 read only the local-markdown tracker (`.scratch/`), or a real tracker too?

## Answer

Settled by grilling.

- **Tracker**: v1 reads only the local-markdown tracker (`.scratch/*/map.md`, `.scratch/*/issues/NN-*.md`). It reads `docs/agents/issue-tracker.md` only to tell the user, for a repo on any other tracker, "tracker not supported yet". This keeps the "local only, no GitHub" choice from "Which live-watch approach does Star Map use?".
- **Star kinds in v1**: map, spec, ticket, branch (`prototype/*`, `research/*`) and doc (`GLOSSARY.md`, ADRs in `docs/adr/`).
- **Main flow**: to-spec specs (`## Problem Statement`) are **spec** stars. to-tickets tickets (`## What to build`) are **ticket** stars, contained by their spec.
- **Later versions**: triage (labels, `.out-of-scope/`), pr (`## Merge Danger`, on GitHub), teach (`lessons/`, `MISSION.md`), wizard script headers, to-questionnaire files, setup-matt-pocock-skills (`docs/agents/`), and commits from implement, tdd and retro. Commits never become stars, because no skill sets a commit format.
- **Skill runs with no trace** (grilling, wait-what, code-review and others): never stars and never marks of their own. The hook log is used only to order the growth slider and to list runs in a star's modal. A run can be matched to a star only by timing, so that guess appears only in the modal, never as a drawn link.
- **Left to the spec**: the exact rule for listing a run in a star's modal (for example, same branch and just before the star's file changed).
- Glossary: **Star** now names "a spec" and states that a skill run that leaves nothing behind is not a Star.
