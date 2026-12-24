// Appends one JSON line per skill run to .star-map/skill-runs.jsonl (git-ignored).
// Hook payloads carry no time or branch, so this adds both.
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const payload = JSON.parse(readFileSync(0, 'utf8'));
const root = process.env.CLAUDE_PROJECT_DIR || payload.cwd;
let branch = null;
try {
  branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: payload.cwd || root, encoding: 'utf8' }).trim();
} catch {}
const skill = payload.command_name ?? payload.tool_input?.skill ?? null;
const dir = join(root, '.star-map');
mkdirSync(dir, { recursive: true });
appendFileSync(join(dir, 'skill-runs.jsonl'), JSON.stringify({ ts: new Date().toISOString(), branch, skill, payload }) + '\n');
