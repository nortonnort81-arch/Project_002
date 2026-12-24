# Which links does a Star Map draw between stars, and how is each one found?

Type: grilling
Status: resolved
Assignee: nortonnort81-arch
Blocked by: 04

## Question

Now that one star is one thing the work produced (see "What does a Star Map look like, and what is one star?"), which links does the first version draw between stars? The prototype used "contains" (map to ticket), "blocks", "resolved by" (ticket to branch) and "led to" (one ticket led to another). For each kind of link, decide whether to keep it and which repo trace shows it (see "What traces does each Matt Pocock skill leave in a repo?"). Also decide what happens when that trace is missing.

## Answer

Settled by grilling. A link is drawn only when a repo trace shows it. Nothing is guessed.

- **Contains** (map → ticket): kept. Found from the ticket file sitting in the map's `issues/` folder, or from the tracker's parent/child link.
- **Blocks** (ticket → ticket): kept. Found from the `Blocked by:` line, or the tracker's native dependency. Still drawn, dimmed, after the blocker closes, so the map shows the route that was walked.
- **Resolved by** (ticket → branch): kept. Found by matching branch names, or links to branches, in the ticket body against the repo's real `prototype/*` and `research/*` branches.
- **Mentions** (ticket → ticket or doc): replaces "led to", for which no trace exists. Drawn when a ticket's body quotes another ticket's title, or names a doc path such as `GLOSSARY.md` or an ADR. This is the only way a doc star gets links in v1.
- **Missing trace**: the star is drawn unlinked. No inferred or dashed lines.
- **Dangling reference** (a missing ticket or a deleted branch): no link and no ghost star. It's listed in the star's modal under its links as "not found".
