// Renderer: the only part that knows how Stars are drawn (SVG), and the modal and side panel.
const NS = 'http://www.w3.org/2000/svg';
const COLOR = { map: '#ffd77a', spec: '#c9a7ff', ticket: '#8fb8ff', branch: '#ff9fd0', doc: '#9ff0c0' };
const RADIUS = { map: 9, spec: 8, ticket: 6, branch: 4, doc: 6 };
const HOLLOW = new Set(['open', 'unknown']);
const FIELD_LABEL = { type: 'Type', status: 'Status line', blockedBy: 'Blocked by' };
const PAD = 60, SIDE_PAD = 160; // labels run wide, so give the sides more room

const el = (tag, attrs, parent) => {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  parent.appendChild(node);
  return node;
};
const html = (tag, text, parent) => parent.appendChild(Object.assign(document.createElement(tag), { textContent: text }));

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
    const g = el('g', { transform: `translate(${x},${y})`, class: 'star', tabindex: 0, role: 'button',
      'aria-label': `${star.kind} ${star.title}, ${star.status}` }, stars);
    el('title', {}, g).textContent = `${star.kind}: ${star.path}`;
    const fill = HOLLOW.has(star.status) ? 'var(--bg)' : COLOR[star.kind];
    el('circle', { r: RADIUS[star.kind], fill, stroke: COLOR[star.kind], 'stroke-width': 1.5 }, g);
    const label = el('text', { y: RADIUS[star.kind] + 13, 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 11 }, g);
    label.textContent = star.title;
    g.addEventListener('click', () => showStar(model, star));
    g.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), showStar(model, star)));
  }
  renderTotals(model);
}

function renderTotals(model) {
  const tickets = model.stars.filter((s) => s.kind === 'ticket');
  const rows = [['Stars', model.stars.length], ['Links', model.links.length],
    ['Tickets resolved', `${tickets.filter((s) => s.status === 'resolved').length} of ${tickets.length}`]];
  const list = document.getElementById('totals');
  list.replaceChildren();
  for (const [name, value] of rows) {
    html('dt', name, list);
    html('dd', String(value), list);
  }
}

// Native <dialog>: Escape closes it; a click on the backdrop (the dialog itself, not its content) closes it too.
function showStar(model, star) {
  const dialog = /** @type {HTMLDialogElement} */ (document.getElementById('star-details'));
  dialog.replaceChildren();
  const box = dialog.appendChild(document.createElement('div')); // padding lives here, so the dialog itself is only backdrop
  html('h2', star.title, box);
  const details = box.appendChild(document.createElement('dl'));
  const fields = Object.entries(star.fields).filter(([name]) => name !== 'body').map(([name, value]) => [FIELD_LABEL[name] ?? name, value]);
  for (const [name, value] of [['Kind', star.kind], ['Status', star.status], ['Path', star.path], ...fields]) {
    html('dt', name, details);
    html('dd', value, details);
  }
  const title = (id) => model.stars.find((s) => s.id === id)?.title ?? id;
  const links = model.links.filter((l) => l.from === star.id || l.to === star.id);
  html('h3', 'Links', box);
  if (!links.length) html('p', 'None', box);
  else {
    const list = box.appendChild(document.createElement('ul'));
    for (const l of links) html('li', l.from === star.id ? `${l.kind} → ${title(l.to)}` : `${title(l.from)} ${l.kind} this`, list);
  }
  if (star.fields.body) {
    html('h3', 'Body', box);
    html('pre', star.fields.body, box);
  }
  dialog.onclick = (e) => e.target === dialog && dialog.close();
  dialog.showModal();
}
