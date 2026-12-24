# Which front-end stack does the Star Map page use?

Type: grilling
Status: resolved
Assignee: nortonnort81-arch
Blocked by:

## Question

The server is settled (see "Which live-watch approach does Star Map use?": a local Node server pushing over SSE). What does the page itself use: plain HTML and JS like the prototype in "What does a Star Map look like, and what is one star?", or a framework? Which graph-drawing approach places the stars (hand-rolled SVG, a force layout library, canvas)? Does the server serve the page, and is there a build step?

## Answer

Settled by grilling. 3D is planned for a later version, so v1 keeps the drawing swappable.

- **No framework**: plain HTML and native ES modules, like the prototype in "What does a Star Map look like, and what is one star?".
- **Served by the server**: the one-command Node server from "Which live-watch approach does Star Map use?" serves the page's static files on `localhost`, at the same port as the SSE stream.
- **Three parts**: a **model** of stars and links fed by SSE, a **layout** that places each star, and a **renderer** that draws them and opens the modal. Only the renderer knows how stars are drawn; in v1 it's SVG.
- **Layout**: `d3-force-3d` run in 2D (`numDimensions(2)`). Stars already placed can be pinned (`fx`/`fy`). How a new star lands is the ticket "How does the page place and light up a new star when a skill run arrives live?".
- **Dependencies**: npm packages of the server, served from its `node_modules` through an import map. No CDN, so the page works offline.
- **No build step**: files are served as written, in plain JS. JSDoc types are optional.
- **3D**: out of scope for v1. A later version swaps in a WebGL renderer (for example Three.js) and sets the layout to 3 dimensions; the model stays the same.
