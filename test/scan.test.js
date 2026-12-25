import { test } from 'node:test';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { scan } from '../src/scan.js';
import { makeRepo, tempDir } from './helpers.js';

// Only the fields under test, so later Star fields don't break these tests.
const brief = ({ id, kind, title }) => ({ id, kind, title });
const ticketFields = ({ fields: { type, status, blockedBy, body } }) => ({ type, status, blockedBy, body });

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

test('ticket status: resolved, done or closed is resolved, any other is open, none is unknown; plain or bold', (t) => {
  const repo = makeRepo(t, {
    '.scratch/e/issues/01-a.md': '# A\n\nStatus: resolved\n',
    '.scratch/e/issues/02-b.md': '# B\n\n**Status:** Done\n',
    '.scratch/e/issues/03-c.md': '# C\nStatus: closed',
    '.scratch/e/issues/04-d.md': '# D\n\n**Status:** ready-for-agent\n',
    '.scratch/e/issues/05-e.md': '# E\n\nStatus: open\n',
    '.scratch/e/issues/06-f.md': '# F\n\nno status line\n',
    '.scratch/e/issues/07-g.md': '# G\n\nStatus:\n',
  });
  assert.deepEqual(scan(repo).stars.map(({ title, status }) => [title, status]), [
    ['A', 'resolved'], ['B', 'resolved'], ['C', 'resolved'],
    ['D', 'open'], ['E', 'open'], ['F', 'unknown'], ['G', 'unknown'],
  ]);
});

test('ticket fields are read in plain or bold form; the body is what follows the title', (t) => {
  const repo = makeRepo(t, {
    '.scratch/e/issues/01-a.md': '# A\n\n**Type:** HITL\n**Status:** open\n**Blocked by:** 02 (B)\n\nDo the thing.\n',
    '.scratch/e/issues/02-b.md': '# B\nType: AFK\nBlocked by: None\nStatus: done\n',
  });
  assert.deepEqual(scan(repo).stars.map(ticketFields), [
    { type: 'HITL', status: 'open', blockedBy: '02 (B)', body: '**Type:** HITL\n**Status:** open\n**Blocked by:** 02 (B)\n\nDo the thing.' },
    { type: 'AFK', status: 'done', blockedBy: 'None', body: 'Type: AFK\nBlocked by: None\nStatus: done' },
  ]);
});

test('a malformed ticket file is still a Star, with each unreadable field unknown', (t) => {
  const repo = makeRepo(t, {
    '.scratch/e/issues/01-garbage.md': '\u0000\u0001 Status Type::: ##notatitle',
    '.scratch/e/issues/02-empty.md': '',
  });
  assert.deepEqual(scan(repo).stars.map((s) => ({ id: s.id, title: s.title, status: s.status, fields: ticketFields(s) })), [
    { id: '.scratch/e/issues/01-garbage.md', title: 'unknown', status: 'unknown',
      fields: { type: 'unknown', status: 'unknown', blockedBy: 'unknown', body: '\u0000\u0001 Status Type::: ##notatitle' } },
    { id: '.scratch/e/issues/02-empty.md', title: 'unknown', status: 'unknown',
      fields: { type: 'unknown', status: 'unknown', blockedBy: 'unknown', body: 'unknown' } },
  ]);
});
