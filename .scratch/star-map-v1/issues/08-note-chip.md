# 08: The status note chip

**What to build:** When something about the repo needs explaining (nothing to draw yet, a tracker the Star Map can't read, no Skill runs being logged), a small chip in the sky's top-left corner says so in a line or two, and each line goes away as soon as it stops being true. See [the spec](../spec.md) (The note, Live arrival on the page).

**Blocked by:** 02 (Live updates), 07 (Hook setup and the skill-run feed)

**Status:** ready-for-agent

- [ ] No Stars: "No Stars yet", plus what the Star Map looks for (`.scratch/*/map.md`, `prototype/` and `research/` branches, `GLOSSARY.md`, `docs/adr/`)
- [ ] `docs/agents/issue-tracker.md` describing another tracker: "Tracker not supported yet"; `.scratch` isn't read, and branch and doc Stars are still drawn
- [ ] No hook log: "Skill runs aren't being logged", plus the setup command to run
- [ ] A hook log but no Stars: "N Skill runs logged, none has left a trace yet"
- [ ] The note is part of the Star Map; a change to it is a note-changed event; the chip shows all current lines and drops each one live
- [ ] Scan-seam tests for each note line; server end-to-end test that the empty-sky line clears when the first ticket file appears
