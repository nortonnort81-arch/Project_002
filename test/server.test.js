import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../src/server.js';
import { makeRepo } from './helpers.js';

test('the server serves the snapshot, the page and d3-force-3d with its d3 dependencies', async (t) => {
  const repo = makeRepo(t, { '.scratch/a/map.md': '# A', '.scratch/a/issues/01-one.md': '# One' });
  const { url, close } = await startServer({ repo, port: 0 });
  t.after(close);
  assert.match(url, /^http:\/\/localhost:\d+\/$/);

  const snapshot = await (await fetch(new URL('api/star-map', url))).json();
  assert.deepEqual(snapshot.stars.map((s) => s.title), ['A', 'One']);
  assert.equal(snapshot.links.length, 1);

  const page = await fetch(url);
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type'), /text\/html/);
  const html = await page.text();
  const imports = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
  assert.ok(imports['d3-force-3d']);
  for (const [name, path] of Object.entries(imports)) {
    const res = await fetch(new URL(path, url));
    assert.equal(res.status, 200, `${name} at ${path}`);
    assert.match(res.headers.get('content-type'), /javascript/, name);
  }
  for (const module of html.matchAll(/<script type="module" src="([^"]+)"/g)) {
    assert.equal((await fetch(new URL(module[1], url))).status, 200, module[1]);
  }
});
