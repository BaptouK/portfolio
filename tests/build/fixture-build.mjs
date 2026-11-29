// Builds the site with one extra project file, to prove what the schema accepts or rejects.
// The output goes to a temp dir so dist/ (read by the other tests) is never touched.
// Results are cached per fixture: several tests read the same fixture build.
import { spawnSync } from 'node:child_process';
import { copyFileSync, rmSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after } from 'node:test';

const DIR = 'src/content/projets';
const cache = new Map();
after(() => { for (const r of cache.values()) rmSync(r.outDir, { recursive: true, force: true }); });

export function buildWithFixture(name) {
  if (cache.has(name)) return cache.get(name);
  // A killed run (Ctrl-C during spawnSync) skips `finally`: clear any leftover first.
  for (const f of readdirSync(DIR)) if (f.startsWith('__fixture-')) rmSync(join(DIR, f));
  const target = join(DIR, `__fixture-${name}`);
  const outDir = mkdtempSync(join(tmpdir(), 'portfolio-fixture-'));
  copyFileSync(`tests/fixtures/${name}`, target);
  try {
    const r = spawnSync('npx', ['astro', 'build'], { encoding: 'utf8', env: { ...process.env, ASTRO_OUT_DIR: outDir } });
    const result = { status: r.status, output: `${r.stdout}\n${r.stderr}`, outDir };
    cache.set(name, result);
    return result;
  } finally {
    rmSync(target, { force: true });
  }
}
