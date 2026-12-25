// Renderer: the only part that knows how Stars are drawn (SVG).
const NS = 'http://www.w3.org/2000/svg';
const COLOR = { map: '#ffd77a', spec: '#c9a7ff', ticket: '#8fb8ff', branch: '#ff9fd0', doc: '#9ff0c0' };
const RADIUS = { map: 9, spec: 8, ticket: 6, branch: 4, doc: 6 };
const PAD = 60, SIDE_PAD = 160; // labels run wide, so give the sides more room

const el = (tag, attrs, parent) => {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  parent.appendChild(node);
  return node;
};

export function render(svg, model, positions) {
  svg.replaceChildren();
  const points = [...positions.values()];
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
  const minX = Math.min(0, ...xs) - SIDE_PAD, minY = Math.min(0, ...ys) - PAD;
  const width = Math.max(0, ...xs) + SIDE_PAD - minX, height = Math.max(0, ...ys) + PAD - minY;
  svg.setAttribute('viewBox', `${minX} ${minY} ${width} ${height}`);

  const links = el('g', { stroke: 'var(--line)', 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, svg);
  for (const link of model.links) {
    const a = positions.get(link.from), b = positions.get(link.to);
    el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y }, links);
  }
  const stars = el('g', {}, svg);
  for (const star of model.stars) {
    const { x, y } = positions.get(star.id);
    const g = el('g', { transform: `translate(${x},${y})` }, stars);
    el('title', {}, g).textContent = `${star.kind}: ${star.path}`;
    el('circle', { r: RADIUS[star.kind], fill: COLOR[star.kind], stroke: COLOR[star.kind], 'stroke-width': 1.5 }, g);
    const label = el('text', { y: RADIUS[star.kind] + 13, 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 11 }, g);
    label.textContent = star.title;
  }
}
