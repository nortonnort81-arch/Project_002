# 05: Branch Stars and resolved-by Links

**What to build:** Each `prototype/*` and `research/*` branch is a Star, linked from the ticket it answered by a "resolved by" Link. Creating such a branch makes its Star arrive live. A ticket that names a branch that's gone lists it as "not found". See [the spec](../spec.md) (Reading the repo, Links, Server).

**Blocked by:** 02 (Live updates), 04 (Blocks and mentions Links, doc Stars, "not found")

**Status:** ready-for-agent

- [ ] Branch Stars for each `prototype/*` and `research/*` branch, local or remote-tracking, deduplicated by name, with status `exists`
- [ ] Branches are listed through `git`, never by reading ref files (refs can be packed or stored as reftable); `.git` events are only a cue to ask `git` again
- [ ] "Resolved by" Links from a ticket to each real branch whose name appears in its body, as text or inside a link
- [ ] A `prototype/` or `research/` branch named in a body that doesn't exist draws nothing and is listed in the modal as "not found"
- [ ] Scan-seam tests for local and remote-tracking branches, deduplication, "resolved by" Links and a deleted branch
- [ ] Server end-to-end test: creating a `prototype/*` branch → Star-added event; deleting it → Star-removed event
