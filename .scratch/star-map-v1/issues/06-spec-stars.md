# 06: Spec Stars and build tickets

**What to build:** A to-spec spec shows as a spec Star, and the build tickets made from it hang off the spec, not off a map. See [the spec](../spec.md) (Reading the repo, Links).

**Blocked by:** 03 (Ticket status, the modal and the side panel)

**Status:** ready-for-agent

- [ ] Spec Star for `.scratch/<feature>/spec.md`, or another top-level markdown file in a `.scratch/<feature>/` folder with a `## Problem Statement` heading; status from its `Status:` line
- [ ] A ticket whose body has `## What to build` or `**What to build:**` is a build ticket, contained by the spec in its folder; every other ticket is contained by the map in its folder
- [ ] Scan-seam tests for both spec forms, both build-ticket markers, and a folder holding both a map and a spec
- [ ] Checked by hand: pointed at this repo, `.scratch/star-map-v1/` shows a spec Star containing these build tickets
