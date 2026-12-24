# How does a Star Map show a project that only partly follows the workflow?

Type: grilling
Status: resolved
Assignee: nortonnort81-arch
Blocked by: 09

## Question

Many repos follow the skills workflow only in part: no `GLOSSARY.md`, no tickets, only ordinary commits, or a map with half its tickets edited by hand. Given the traces v1 reads (see "Which skills and traces does Star Map's first version read?"), what does the page show for such a repo: an empty sky, a note on what's missing, or something else? What does it show for a repo with no traces at all?

## Answer

Settled by grilling.

- **No traces at all**: an empty sky plus a short note listing what Star Map looks for (`.scratch/*/map.md`, `prototype/`/`research/` branches, `GLOSSARY.md`, `docs/adr/`). The page keeps watching, and the first star appears live as soon as a trace does.
- **Some traces**: draw only what exists. No ghost stars and no "missing step" hints, because those would need a fixed catalogue of the skills, which is out of scope. Stars that nothing links to float on their own.
- **Hand-edited or malformed files**: where a file sits makes it a star (`NN-*.md` under `.scratch/*/issues/` is a ticket, `map.md` is a map). A field that can't be read shows as "unknown" in the modal. Links come only from fields that can be read, so a broken `Blocked by:` draws no link rather than a wrong one.
- **Another tracker**: the "tracker not supported yet" note, plus that repo's branch and doc stars, which don't depend on the tracker.
- **Hook log**: the same note says "Skill runs aren't being logged" (with how to set up the hooks) when the log is missing, and "N skill runs logged, none has left a trace yet" when runs exist but no stars do.
- **Left to layout**: where the note sits and when it goes away.
