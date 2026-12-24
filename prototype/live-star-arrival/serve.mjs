// PROTOTYPE static server: serves this folder (page + node_modules) on localhost:5178.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const root = import.meta.dirname, types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html';
  if (path.startsWith('..')) return res.writeHead(403).end();
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }).end(body); }
  catch { res.writeHead(404).end('not found'); }
}).listen(5178, () => console.log('Live star arrival prototype: http://localhost:5178/'));
