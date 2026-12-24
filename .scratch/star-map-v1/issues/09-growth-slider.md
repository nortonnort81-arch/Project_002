# 09: Growth slider and "probably made by"

**What to build:** A growth slider replays how the project's Star Map grew, step by step, ordered by what actually happened. Each Star's modal says which Skill run probably made it. See [the spec](../spec.md) (Reading the repo: when a Star first appeared, Matching a Skill run to a Star, Growth slider).

**Blocked by:** 05 (Branch Stars and resolved-by Links), 06 (Spec Stars and build tickets), 07 (Hook setup and the skill-run feed)

**Status:** ready-for-agent

- [ ] Each Star has when it first appeared: a file's first commit (or when the server first saw it, if uncommitted); a branch's oldest commit not on the default branch; a resolved ticket also has its resolution time (the last commit that changed it)
- [ ] "Probably made by": the latest logged Skill run on the same branch at or before the Star first appeared, at most 30 minutes before; shown only in the modal, worded as a guess, never drawn as a Link
- [ ] Slider steps, ordered by time: each logged Skill run, each Star appearing, each ticket resolved; at step N the page shows the Stars and Links that existed then, with the step's time and Skill name
- [ ] The slider follows live arrivals while it sits at the latest step, and stays put otherwise
- [ ] Scan-seam tests for first-appeared times, the matching rule (same branch, the 30-minute limit, a different branch) and step order
