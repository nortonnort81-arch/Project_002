// Server: serves the page, its modules, d3 from node_modules, the Star Map snapshot, and an SSE stream of diff events.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, relative, resolve, sep } from 'node:path';
import { watch } from 'chokidar';
import { scan } from './scan.js';
import { diff } from './diff.js';

const root = resolve(import.meta.dirname, '..');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css' };
// Big or busy folders the Star Map never reads. A .git event is only a cue to re-scan, so its objects can go.
const IGNORED = /[\\/](node_modules|dist|build|coverage|target|\.next|\.venv|\.git[\\/]objects|\.claude[\\/]worktrees)([\\/]|$)/;
const DEBOUNCE_MS = 150, RESCAN_MS = 5000;

export async function startServer({ repo, port = 5178 }) {
  let starMap = scan(repo); // fail fast with a clear error before listening
  let seq = 0;
  const clients = new Set();
  const rescan = () => {
    let next;
    try {
      next = scan(repo);
    } catch {
      return; // e.g. a folder deleted mid-scan: the next change or the timed re-scan tries again
    }
    const events = diff(starMap, next).map((event) => ({ seq: ++seq, ...event }));
    starMap = next;
    if (!events.length) return;
    const message = `id: ${seq}\ndata: ${JSON.stringify(events)}\n\n`;
    for (const res of clients) res.write(message);
  };

  const server = createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    try {
      if (pathname === '/api/star-map') {
        return res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ seq, ...starMap }));
      }
      if (pathname === '/api/events') {
        res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' }).write(': connected\n\n');
        clients.add(res);
        return req.on('close', () => clients.delete(res));
      }
      const file = pathname === '/' ? join(root, 'page', 'index.html') : resolve(root, '.' + decodeURIComponent(pathname));
      const allowed = [join(root, 'page') + sep, join(root, 'node_modules') + sep];
      if (!allowed.some((dir) => file.startsWith(dir))) return res.writeHead(404).end('not found');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }).end(body);
    } catch (err) {
      if (err.code === 'ENOENT' || err.code === 'EISDIR') return res.writeHead(404).end('not found');
      res.writeHead(500).end(String(err.message));
    }
  });
  await /** @type {Promise<void>} */ (new Promise((done, fail) => {
    server.once('error', (/** @type {NodeJS.ErrnoException} */ err) => {
      if (err.code !== 'EADDRINUSE' || port === 0) return fail(err);
      server.listen(0, 'localhost', () => done()); // the usual port is taken: take any free one
    });
    server.listen(port, 'localhost', () => done());
  }));

  let timer;
  const watcher = watch(repo, { ignored: (path) => IGNORED.test(sep + relative(repo, path)), ignoreInitial: true })
    .on('all', () => (clearTimeout(timer), (timer = setTimeout(rescan, DEBOUNCE_MS))))
    .on('error', () => {}); // a folder we may not watch: the timed re-scan still covers it
  await new Promise((ready) => watcher.once('ready', () => ready(undefined)));
  const rescanTimer = setInterval(rescan, RESCAN_MS); // safety net for missed file events

  return {
    url: `http://localhost:${/** @type {import('node:net').AddressInfo} */ (server.address()).port}/`,
    close: async () => {
      clearInterval(rescanTimer);
      clearTimeout(timer);
      await watcher.close();
      server.closeAllConnections(); // SSE streams never end on their own
      await new Promise((done) => server.close(done));
    },
  };
}
