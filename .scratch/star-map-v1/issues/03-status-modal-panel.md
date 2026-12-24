# 03: Ticket status, the modal and the side panel

**What to build:** I can tell open tickets (hollow) from resolved ones (bright) at a glance, and a hand-edited or broken ticket still shows up instead of disappearing. Clicking any Star opens a modal with its details, and a small side panel shows the totals. See [the spec](../spec.md) (Reading the repo, Star shape, The page stories).

**Blocked by:** 01 (Walking skeleton)

**Status:** ready-for-agent

- [ ] Ticket fields read: title, `Type:`, `Status:`, `Blocked by:` and the body; field lines are read whether plain (`Status:`) or bold (`**Status:**`)
- [ ] Status `resolved`, `done` or `closed` is resolved (bright); any other readable status is open (hollow); no readable status is `unknown` (hollow)
- [ ] A malformed file in a Star's place is still a Star; each unreadable field is "unknown"
- [ ] Clicking a Star opens a modal showing kind, status, path, its fields and its Links; Escape or a click outside closes it
- [ ] A side panel shows totals: Stars, Links and tickets resolved
- [ ] Scan-seam tests for open, resolved and unknown statuses and for a malformed ticket file
