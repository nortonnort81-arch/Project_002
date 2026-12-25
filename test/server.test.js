import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../src/server.js';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { makeRepo, tempDir } from './helpers.js';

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

// Opens the SSE stream; the returned function waits for the first event that matches, failing after a few seconds.
async function openEvents(t, url) {
  const abort = new AbortController();
  t.after(() => abort.abort());
  const res = await fetch(new URL('api/events', url), { signal: abort.signal });
  assert.match(res.headers.get('content-type'), /text\/event-stream/);
  const seen = [];
  (async () => {
    let buffer = '';
    for await (const chunk of res.body.pipeThrough(new TextDecoderStream())) {
      buffer += chunk;
      for (let end; (end = buffer.indexOf('\n\n')) >= 0; buffer = buffer.slice(end + 2)) {
        const data = buffer.slice(0, end).match(/^data: (.*)$/m);
        if (data) seen.push(...JSON.parse(data[1]));
      }
    }
  })().catch(() => {}); // aborted when the test ends
  const next = async (match) => {
    const ms = 3000;
    for (const until = Date.now() + ms; Date.now() < until; await new Promise((r) => setTimeout(r, 50))) {
      const event = seen.find(match);
      if (event) return event;
    }
    assert.fail(`no matching event within ${ms} ms; saw ${JSON.stringify(seen)}`);
  };
  return { next, seen };
}

const live = async (t, files) => {
  const repo = makeRepo(t, files);
  const { url, close } = await startServer({ repo, port: 0 });
  t.after(close);
  return { repo, url, ...(await openEvents(t, url)) };
};

test('adding a ticket file sends a Star-added event and its Link, numbered, and the snapshot catches up', async (t) => {
  const { repo, url, next, seen } = await live(t, { '.scratch/a/map.md': '# A' });
  writeFileSync(join(repo, 'README.md'), 'not a Star'); // changes nothing in the Star Map: no event
  await new Promise((r) => setTimeout(r, 600));
  mkdirSync(join(repo, '.scratch/a/issues'));
  writeFileSync(join(repo, '.scratch/a/issues/01-one.md'), '# One');
  const added = await next((e) => e.type === 'star-added');
  assert.deepEqual([added.star.id, added.star.title], ['.scratch/a/issues/01-one.md', 'One']);
  const link = await next((e) => e.type === 'link-added');
  assert.deepEqual([link.link.from, link.link.to, link.link.kind], ['.scratch/a/map.md', '.scratch/a/issues/01-one.md', 'contains']);
  assert.equal(seen[0], added, 'the README change sent nothing');
  assert.deepEqual(seen.map((e) => e.seq), [1, 2]);

  const snapshot = await (await fetch(new URL('api/star-map', url))).json();
  assert.equal(snapshot.seq, 2);
  assert.deepEqual(snapshot.stars.map((s) => s.title), ['A', 'One']);
});

test('changing a ticket sends a Star-changed event', async (t) => {
  const { repo, next } = await live(t, { '.scratch/a/issues/01-one.md': '# One\n\nStatus: open\n' });
  writeFileSync(join(repo, '.scratch/a/issues/01-one.md'), '# One\n\nStatus: done\n');
  const changed = await next((e) => e.type === 'star-changed');
  assert.deepEqual([changed.star.id, changed.star.status], ['.scratch/a/issues/01-one.md', 'resolved']);
});

test('deleting a file sends a Star-removed event and removes its Links', async (t) => {
  const { repo, next } = await live(t, { '.scratch/a/map.md': '# A', '.scratch/a/issues/01-one.md': '# One' });
  rmSync(join(repo, '.scratch/a/issues/01-one.md'));
  const removed = await next((e) => e.type === 'star-removed');
  assert.equal(removed.id, '.scratch/a/issues/01-one.md');
  const link = await next((e) => e.type === 'link-removed');
  assert.equal(link.link.to, '.scratch/a/issues/01-one.md');
});

test('a repo that itself lives under an ignored folder name is still watched', async (t) => {
  const repo = join(tempDir(t), 'node_modules', 'repo');
  mkdirSync(join(repo, '.scratch/a/issues'), { recursive: true });
  execFileSync('git', ['init', '-q'], { cwd: repo });
  const { url, close } = await startServer({ repo, port: 0 });
  t.after(close);
  const { next } = await openEvents(t, url);
  writeFileSync(join(repo, '.scratch/a/issues/01-one.md'), '# One');
  assert.equal((await next((e) => e.type === 'star-added')).star.title, 'One'); // within 3 s: the watcher, not the 5 s re-scan
});
