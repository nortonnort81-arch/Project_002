import { createModel } from './model.js';
import { layout } from './layout.js';
import { render } from './render.js';

try {
  const res = await fetch('/api/star-map');
  if (!res.ok) throw new Error(await res.text());
  const model = createModel(await res.json());
  render(document.getElementById('sky'), model, layout(model));
} catch (err) {
  const box = document.getElementById('error');
  box.textContent = `Could not load the Star Map: ${err.message}`;
  box.hidden = false;
}
