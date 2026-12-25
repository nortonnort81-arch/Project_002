// Layout: places each Star with d3-force-3d run in 2D. Knows nothing about drawing.
import { forceSimulation, forceLink, forceManyBody, forceX, forceY, forceCollide } from 'd3-force-3d';

// Returns a Map of Star id -> { x, y }, every Star laid out together in one run, then pinned.
export function layout(model) {
  const nodes = model.stars.map((star) => ({ id: star.id }));
  const links = model.links.map((link) => ({ source: link.from, target: link.to }));
  const sim = forceSimulation(nodes, 2)
    .force('link', forceLink(links).id((d) => d.id).distance(90).strength(0.4))
    .force('charge', forceManyBody().strength(-140))
    .force('x', forceX(0).strength(0.03))
    .force('y', forceY(0).strength(0.05))
    .force('collide', forceCollide(20))
    .stop();
  sim.tick(300);
  for (const node of nodes) [node.fx, node.fy] = [node.x, node.y];
  return new Map(nodes.map((node) => [node.id, { x: node.x, y: node.y }]));
}
