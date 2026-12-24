# 04: Blocks and mentions Links, doc Stars, "not found"

**What to build:** The sky shows the order decisions had to go in ("blocks" Links, dimmed once the blocker is resolved), the loose references between tickets ("mentions"), and the project's vocabulary and hard decisions as doc Stars (`GLOSSARY.md`, ADRs). A reference to a ticket that doesn't exist draws nothing in the sky but is listed as "not found" in the Star's modal. See [the spec](../spec.md) (Links, Reading the repo).

**Blocked by:** 03 (Ticket status, the modal and the side panel)

**Status:** ready-for-agent

- [ ] Doc Stars: `GLOSSARY.md` at the repo root and each markdown file in `docs/adr/`
- [ ] "Blocks" Links from each number in a ticket's `Blocked by:` line to that ticket in the same folder; dimmed once the blocker is resolved
- [ ] "Mentions" Links from a ticket to another ticket whose exact title its body quotes, and to a doc whose path its body names
- [ ] A broken `Blocked by:` line draws no Link
- [ ] A `Blocked by:` number with no file draws no Link and no Star, and is listed in the modal as "not found"
- [ ] No Link is drawn where the repo records none
- [ ] Scan-seam tests for each Link kind, the dimmed blocker, a broken `Blocked by:` line and a dangling reference
