import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';

// A throwaway git repo in a temp folder; files is { 'repo/relative/path': 'content' }.
export function makeRepo(t, files = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'star-map-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'pipe' });
  git('init', '-q');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), content);
  }
  git('add', '-A');
  git('commit', '-q', '--allow-empty', '-m', 'init');
  return dir;
}

export function tempDir(t) {
  const dir = mkdtempSync(join(tmpdir(), 'star-map-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
