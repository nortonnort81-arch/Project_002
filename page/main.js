import { createModel, applyEvent } from './model.js';
import { createLayout } from './layout.js';
import { render } from './render.js';

const sky = /** @type {SVGSVGElement} */ (/** @type {unknown} */ (document.getElementById('sky')));
const errorBox = document.getElementById('error');
const layout = createLayout();
let model = null, loading = false, queued = [], loads = 0;

const draw = (options) => render(sky, model, layout.positions, options);
const update = () => {
  const fresh = layout.arrive(model, () => draw({ fit: false }), () => draw());
  draw({ fresh, fit: false }); // widen the view only once arrivals settle
};

// Fetch the snapshot: on first load, on every (re)connect of the stream, and when an event was missed.
async function reload() {
  const mine = ++loads; // if reloads overlap, only the newest one counts
  loading = true;
  try {
    const res = await fetch('/api/star-map');
    if (!res.ok) throw new Error(await res.text());
    const snapshot = await res.json();
    if (mine !== loads) return;
    const first = !model;
    model = createModel(snapshot);
    if (first) (layout.all(model), draw());
    else update();
    errorBox.hidden = true;
  } catch (err) {
    if (mine !== loads) return;
    errorBox.textContent = `Could not load the Star Map: ${err.message}`;
    errorBox.hidden = false;
  }
  loading = false;
  const events = queued;
  queued = [];
  if (model && events.length) receive(events);
}

function receive(events) {
  if (loading) return void queued.push(...events);
  if (!model) return; // no snapshot to apply them to: the next (re)connect fetches one
  events = events.filter((e) => e.seq > model.seq); // already in the snapshot
  if (!events.length) return;
  if (events[0].seq !== model.seq + 1) return void reload(); // missed one
  for (const event of events) applyEvent(model, event);
  update();
}

const stream = new EventSource('/api/events');
stream.onopen = reload;
stream.onmessage = (message) => receive(JSON.parse(message.data));
