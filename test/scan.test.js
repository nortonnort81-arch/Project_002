import { test } from 'node:test';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { scan } from '../src/scan.js';
import { makeRepo, tempDir } from './helpers.js';

// Only the fields under test, so later Star fields don't break these tests.
const brief = ({ id, kind, title }) => ({ id, kind, title });

test('a wayfinder map becomes a map Star titled by its first heading', (t) => {
  const repo = makeRepo(t, { '.scratch/star-map/map.md': 'intro\n# Star Map\n\nbody\n# Later' });
  const { stars } = scan(repo);
  assert.deepEqual(stars.map(brief), [{ id: '.scratch/star-map/map.md', kind: 'map', title: 'Star Map' }]);
});

test('each numbered issue file becomes a ticket Star; other files in issues/ do not', (t) => {
  const repo = makeRepo(t, {
    '.scratch/effort/issues/01-first.md': '# First question?\n\nStatus: open\n',
    '.scratch/effort/issues/02-second.md': 'no heading here',
    '.scratch/effort/issues/notes.md': '# Not a ticket',
    '.scratch/effort/issues/3-short.md': '# Not a ticket either',
  });
  const { stars } = scan(repo);
  assert.deepEqual(stars.map(brief), [
    { id: '.scratch/effort/issues/01-first.md', kind: 'ticket', title: 'First question?' },
    { id: '.scratch/effort/issues/02-second.md', kind: 'ticket', title: 'unknown' },
  ]);
});

test('a map contains each ticket in its own folder, not tickets of other folders', (t) => {
  const repo = makeRepo(t, {
    '.scratch/a/map.md': '# A',
    '.scratch/a/issues/01-one.md': '# One',
    '.scratch/a/issues/02-two.md': '# Two',
    '.scratch/b/issues/01-orphan.md': '# Orphan',
  });
  const { links } = scan(repo);
  assert.deepEqual(links.map(({ from, to, kind }) => ({ from, to, kind })), [
    { from: '.scratch/a/map.md', to: '.scratch/a/issues/01-one.md', kind: 'contains' },
    { from: '.scratch/a/map.md', to: '.scratch/a/issues/02-two.md', kind: 'contains' },
  ]);
});

test('a repo with no .scratch folder has no Stars or Links', (t) => {
  const { stars, links } = scan(makeRepo(t));
  assert.deepEqual([stars, links], [[], []]);
});

test('scanning a folder that is not a git repo fails with a clear error', (t) => {
  const dir = tempDir(t);
  assert.throws(() => scan(dir), { message: `Not a git repo: ${dir}` });
});

test('scanning a subfolder of a repo reads the whole repo, with repo-relative ids', (t) => {
  const repo = makeRepo(t, { '.scratch/a/map.md': '# A', 'sub/readme.md': 'x' });
  assert.deepEqual(scan(join(repo, 'sub')).stars.map((s) => s.id), ['.scratch/a/map.md']);
});
