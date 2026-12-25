// Server: serves the page, its modules, d3 from node_modules, and the Star Map snapshot.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { scan } from './scan.js';

const root = resolve(import.meta.dirname, '..');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css' };

export async function startServer({ repo, port = 5178 }) {
  scan(repo); // fail fast with a clear error before listening
  const server = createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    try {
      if (pathname === '/api/star-map') {
        return res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(scan(repo)));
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
  return {
    url: `http://localhost:${/** @type {import('node:net').AddressInfo} */ (server.address()).port}/`,
    close: () => new Promise((done) => server.close(done)),
  };
}
