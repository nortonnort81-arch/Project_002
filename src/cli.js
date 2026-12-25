#!/usr/bin/env node
// star-map start [repo path]: serve the Star Map of a repo (the current folder by default) on localhost.
import { resolve } from 'node:path';
import { startServer } from './server.js';

const [command, path = '.'] = process.argv.slice(2);
if (command !== 'start') {
  console.error('Usage: star-map start [repo path]');
  process.exit(1);
}
try {
  const { url } = await startServer({ repo: resolve(path) });
  console.log(`Star Map: ${url}  (Ctrl+C to stop)`);
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
