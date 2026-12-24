# 01: Walking skeleton: map and ticket Stars on a page

**What to build:** I run one command in a repo (or give it a repo path) and it prints a `localhost` address. Opening it shows a page that draws each wayfinder map and each of its tickets as Stars, joined by "contains" Links, laid out as a free-form graph. The page works offline: its npm dependencies come from the server, not a CDN. This is the thin path through every part: Star Map scan, the server's snapshot, and the page's model, layout and renderer. See [the spec](../spec.md) (Shape, Modules, Reading the repo, Testing Decisions).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] One npm package with a start command that takes an optional repo path (the current folder by default), serves on `localhost` and prints the address; it stops when closed
- [ ] A clear error when the path isn't a git repo
- [ ] Star Map scan returns a map Star for each `.scratch/<effort>/map.md` and a ticket Star for each `.scratch/<effort>/issues/NN-*.md`, with stable ids (repo-relative paths) and titles from the first `# ` heading
- [ ] "Contains" Links from each map to the tickets in its folder
- [ ] The server serves the page, its ES modules, the current Star Map as a JSON snapshot, and `d3-force-3d` (and its d3 dependencies) from its own `node_modules` through an import map
- [ ] The page has separate model, layout (`d3-force-3d` in 2D) and SVG renderer modules; only the renderer knows how Stars are drawn; each Star kind has its own colour
- [ ] The page fits a phone-width window without horizontal scrolling
- [ ] Tests (`node:test`, throwaway git repos in a temp folder): scan-seam tests for map and ticket Stars and "contains" Links; one server test that the snapshot, page and `d3-force-3d` module are served
- [ ] Checked by hand: pointed at this repo, the `.scratch/star-map/` map and its 12 tickets appear
