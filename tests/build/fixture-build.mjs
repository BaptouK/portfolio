// Builds the site with one extra project file, to prove what the schema accepts or rejects.
// The output goes to a temp dir so dist/ (read by the other tests) is never touched. That dir
// sits inside the project: Astro moves files into it with rename(), which fails across disks
// (EXDEV) when the OS temp dir is on another filesystem, as in a container.
// Results are cached per fixture: several tests read the same fixture build.
import { spawnSync } from 'node:child_process';
import { copyFileSync, rmSync, mkdtempSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { after } from 'node:test';

const DIR = 'src/content/projets';
const TMP = 'node_modules/.cache/portfolio-fixtures';
const cache = new Map();
after(() => { for (const r of cache.values()) rmSync(r.outDir, { recursive: true, force: true }); });

export function buildWithFixture(name) {
  if (cache.has(name)) return cache.get(name);
  // A killed run (Ctrl-C during spawnSync) skips `finally`: clear any leftover first.
  for (const f of readdirSync(DIR)) if (f.startsWith('__fixture-')) rmSync(join(DIR, f));
  const target = join(DIR, `__fixture-${name}`);
  mkdirSync(TMP, { recursive: true });
  const outDir = mkdtempSync(join(TMP, 'build-'));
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
