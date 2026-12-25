// Layout: places each Star with d3-force-3d run in 2D. Knows nothing about drawing.
// Every placed Star is pinned (fx/fy), so a Star the user has seen never moves.
import { forceSimulation, forceLink, forceManyBody, forceX, forceY, forceCollide } from 'd3-force-3d';

const simulate = (nodes, model) => forceSimulation(nodes, 2)
  .force('link', forceLink(model.links.map((l) => ({ source: l.from, target: l.to }))).id((d) => d.id).distance(90).strength(0.4))
  .force('charge', forceManyBody().strength(-140))
  .force('x', forceX(0).strength(0.03))
  .force('y', forceY(0).strength(0.05))
  .force('collide', forceCollide(20));

const pin = (node) => Object.assign(node, { fx: node.x, fy: node.y });

export function createLayout() {
  /** @type {Map<string, any>} Star id -> its node, with x and y */
  const positions = new Map();
  let sim = null;

  // First load: every Star laid out together in one run, then pinned.
  function all(model) {
    sim?.stop();
    positions.clear();
    for (const star of model.stars) positions.set(star.id, { id: star.id });
    simulate([...positions.values()], model).stop().tick(300);
    positions.forEach(pin);
  }

  // Stars new to the layout start on the Star their first Link joins (or near the middle) and glide out
  // with only themselves free, then are pinned. Returns their ids; onTick redraws, onEnd fires once settled.
  function arrive(model, onTick, onEnd) {
    sim?.stop();
    positions.forEach(pin); // a Star still gliding from the last arrival stops where it is
    const ids = new Set(model.stars.map((s) => s.id));
    for (const id of positions.keys()) if (!ids.has(id)) positions.delete(id);
    const fresh = model.stars.filter((s) => !positions.has(s.id)).map((s) => s.id);
    for (const id of fresh) {
      const link = model.links.find((l) => (l.from === id && positions.has(l.to)) || (l.to === id && positions.has(l.from)));
      const anchor = link ? positions.get(link.from === id ? link.to : link.from) : { x: 0, y: 0 };
      positions.set(id, { id, x: anchor.x + (Math.random() - 0.5) * 30, y: anchor.y + (Math.random() - 0.5) * 30 });
    }
    if (fresh.length) {
      sim = simulate([...positions.values()], model).alpha(0.7).alphaDecay(0.04)
        .on('tick', onTick)
        .on('end', () => (positions.forEach(pin), onEnd()));
    }
    return new Set(fresh);
  }

  return { positions, all, arrive };
}
