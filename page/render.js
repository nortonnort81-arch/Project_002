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

/** @type {Map<string, { g: SVGGElement, circle: SVGCircleElement, label: SVGTextElement, tip: SVGTitleElement }>} */
const drawn = new Map(); // Star id -> its SVG, kept between draws so an arrival flare isn't restarted
let linkLayer, starLayer, onShow;

// Draws the Star Map at the given positions. Stars in `fresh` arrive with a flare. With fit, the view only
// widens, and only when a Star falls outside it, so pinned Stars stay put on screen. Pass fit: false while Stars glide.
export function render(svg, model, positions, { fresh = new Set(), fit = true } = {}) {
  if (!starLayer || !svg.contains(starLayer)) {
    svg.replaceChildren();
    drawn.clear();
    linkLayer = el('g', { stroke: 'var(--line)', 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, svg);
    starLayer = el('g', {}, svg);
  }
  onShow = (id) => showStar(model, model.stars.find((s) => s.id === id));
  if (fit) {
    const points = [...positions.values()];
    const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
    const minX = Math.min(0, ...xs) - SIDE_PAD, minY = Math.min(0, ...ys) - PAD;
    const width = Math.max(0, ...xs) + SIDE_PAD - minX, height = Math.max(0, ...ys) + PAD - minY;
    const view = svg.getAttribute('viewBox')?.split(' ').map(Number);
    const inside = view && minX >= view[0] && minY >= view[1] && minX + width <= view[0] + view[2] && minY + height <= view[1] + view[3];
    if (!inside) {
      const [x, y] = view ? [Math.min(minX, view[0]), Math.min(minY, view[1])] : [minX, minY];
      const right = Math.max(minX + width, view ? view[0] + view[2] : -Infinity), bottom = Math.max(minY + height, view ? view[1] + view[3] : -Infinity);
      svg.setAttribute('viewBox', `${x} ${y} ${right - x} ${bottom - y}`);
    }
  }

  linkLayer.replaceChildren();
  for (const link of model.links) {
    const a = positions.get(link.from), b = positions.get(link.to);
    el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y }, linkLayer);
  }
  const ids = new Set(model.stars.map((s) => s.id));
  for (const [id, { g }] of drawn) if (!ids.has(id)) (g.remove(), drawn.delete(id));
  for (const star of model.stars) {
    let view = drawn.get(star.id);
    if (!view) {
      const g = el('g', { class: 'star', tabindex: 0, role: 'button' }, starLayer);
      view = { g, tip: el('title', {}, g), circle: el('circle', { 'stroke-width': 1.5 }, g),
        label: el('text', { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 11 }, g) };
      drawn.set(star.id, view);
      const show = () => onShow(star.id);
      g.addEventListener('click', show);
      g.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), show()));
      if (fresh.has(star.id)) flare(view, star);
    }
    const { x, y } = positions.get(star.id);
    view.g.setAttribute('transform', `translate(${x},${y})`);
    view.g.setAttribute('aria-label', `${star.kind} ${star.title}, ${star.status}`);
    view.tip.textContent = `${star.kind}: ${star.path}`;
    const fill = HOLLOW.has(star.status) ? 'var(--bg)' : COLOR[star.kind];
    for (const [key, value] of Object.entries({ r: RADIUS[star.kind], fill, stroke: COLOR[star.kind] })) view.circle.setAttribute(key, value);
    view.label.setAttribute('y', RADIUS[star.kind] + 13);
    view.label.textContent = star.title;
  }
  renderTotals(model);
}

// Arrival: white fading to the kind's colour, and a ring flaring out twice. Nothing stays marked "new".
function flare({ g, circle }, star) {
  circle.animate([{ fill: '#fff', stroke: '#fff' }, {}], { duration: 2000, easing: 'ease-out' });
  const ring = el('circle', { r: RADIUS[star.kind] + 2, fill: 'none', stroke: COLOR[star.kind], 'stroke-width': 2,
    style: 'transform-box:fill-box; transform-origin:center; pointer-events:none' }, g);
  ring.animate([{ transform: 'scale(.3)', opacity: 0.9 }, { transform: 'scale(5)', opacity: 0 }],
    { duration: 1000, iterations: 2, easing: 'ease-out' }).finished.then(() => ring.remove());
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
