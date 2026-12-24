# What does a Star Map look like, and what is one star?

Type: prototype
Status: resolved
Assignee: nortonnort81-arch
Blocked by: 01

## Question

Starting from a constellation look, what should a Star Map show? What is one star: a skill run, a thing the work produced (a decision, an ADR, a prototype, a ticket, a merged branch), or a phase? How do stars connect, and how does the map show growth? Build a rough throwaway page from realistic traces (see "What traces does each Matt Pocock skill leave in a repo?") to react to.

## Answer

Prototype: [prototype/star-map-prototype.html](https://github.com/nortonnort81-arch/Project_002/blob/prototype/star-map/prototype/star-map-prototype.html) on branch `prototype/star-map` (never merged). It has three variants drawn from this repo's own journey: A (artifacts), B (skill runs) and C (phase constellations).

- Chosen: **A. One star is one thing the work produced**: the map, a ticket, a research or prototype branch, or a doc such as `GLOSSARY.md`.
- Stars are placed as a free-form graph, with lines between related stars. A star is bright when its work is done and hollow while its ticket is open.
- A growth slider replays the map one skill run at a time.
- Clicking a star opens its details in a **modal**: what kind of thing it is, its status, which skill run made it, and its links. A small side panel shows only the totals for the current step.
- Not chosen: B (it shows time well but hides links) and C (its clusters get crowded fast).
- Under A, skill runs that leave no trace in the repo (grilling, for example) don't appear as stars.
- The prototype only suggested which kinds of link to draw ("contains", "blocks", "resolved by", "led to"). That is now its own ticket: "Which links does a Star Map draw between stars, and how is each one found?".
