// Star Map scan: given a repo path, return its Star Map (Stars and Links).
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

export function scan(path) {
  let repo;
  try {
    repo = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: path, stdio: 'pipe', encoding: 'utf8' }).trim();
  } catch {
    throw new Error(`Not a git repo: ${path}`);
  }
  const stars = [];
  const links = [];
  const scratch = join(repo, '.scratch');
  const folders = existsSync(scratch)
    ? readdirSync(scratch, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
    : [];
  for (const folder of folders) {
    const mapPath = `.scratch/${folder}/map.md`;
    const map = existsSync(join(repo, mapPath)) ? fileStar(repo, mapPath, 'map') : null;
    if (map) stars.push(map);
    const issues = join(scratch, folder, 'issues');
    if (!existsSync(issues)) continue;
    for (const name of readdirSync(issues).filter((n) => /^\d{2}-.*\.md$/.test(n)).sort()) {
      const ticket = fileStar(repo, `.scratch/${folder}/issues/${name}`, 'ticket');
      stars.push(ticket);
      if (map) links.push({ from: map.id, to: ticket.id, kind: 'contains' });
    }
  }
  return { stars, links };
}

function fileStar(repo, path, kind) {
  let text = '';
  try {
    text = readFileSync(join(repo, path), 'utf8');
  } catch {} // placement, not parsing, makes a Star: an unreadable file is all "unknown"
  const heading = text.match(/^# (.+)$/m);
  const title = heading?.[1].trim() || 'unknown';
  if (kind !== 'ticket') return { id: path, kind, title, path, status: 'exists', fields: {} };
  const body = (heading ? text.slice(heading.index + heading[0].length) : text).trim() || 'unknown';
  const field = (name) => text.match(new RegExp(`^(?:\\*\\*)?${name}:(?:\\*\\*)?[ \\t]*(.*)$`, 'mi'))?.[1].trim() || 'unknown';
  const fields = { type: field('Type'), status: field('Status'), blockedBy: field('Blocked by'), body };
  const status = fields.status === 'unknown' ? 'unknown'
    : ['resolved', 'done', 'closed'].includes(fields.status.toLowerCase()) ? 'resolved' : 'open';
  return { id: path, kind, title, path, status, fields };
}
