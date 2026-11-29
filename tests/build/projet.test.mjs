import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readPage, listHtml, hrefs, srcs, DIST } from './dist.mjs';
import { projets } from './content.mjs';
import { buildWithFixture } from './fixture-build.mjs';

// WCAG 2.x relative luminance, independent from the site's own implementation.
const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const published = () => projets().filter(p => p.statut === 'publie');
const before = (html, a, b) => html.search(a) !== -1 && html.search(a) < html.search(b);

test('one page per published project, none for drafts', async () => {
  for (const p of published()) assert.ok(existsSync(join(DIST, 'projets', p.id, 'index.html')), p.id);
  for (const p of projets().filter(p => p.statut !== 'publie')) assert.ok(!existsSync(join(DIST, 'projets', p.id)), p.id);
});

test('page with a capture shows it before the first section', async () => {
  const withCapture = projets().filter(p => p.statut === 'publie' && readFileSync(`src/content/projets/${p.id}.md`, 'utf8').includes('capture:'));
  for (const p of withCapture) assert.ok(before(await readPage(`/projets/${p.id}/`), /<img[^>]*class="capture"/, /<h2/), p.id);
});

test('a capture opens the page, before the first section', () => {
  const r = buildWithFixture('valid-perso-capture.md');
  assert.equal(r.status, 0, r.output.slice(-800));
  const dir = join(r.outDir, 'projets');
  const page = readdirSync(dir).map(d => readFileSync(join(dir, d, 'index.html'), 'utf8')).find(h => h.includes('Logiciel capturé'));
  assert.ok(before(page, /<img[^>]*class="capture"[^>]*src="\/captures\/pokerixe\.webp"|<img[^>]*src="\/captures\/pokerixe\.webp"[^>]*class="capture"/, /<h2/));
});

test('pro page opens on its strong figure and carries no DA mark', () => {
  const r = buildWithFixture('valid-pro.md');
  assert.equal(r.status, 0, r.output.slice(-800));
  const dir = join(r.outDir, 'projets');
  const page = readdirSync(dir).map(d => readFileSync(join(dir, d, 'index.html'), 'utf8')).find(h => h.includes('Client témoin'));
  assert.ok(page, 'fixture page missing');
  assert.ok(before(page, /class="chiffre"/, /<h2|class="fiche"/));
  const head = page.match(/<header class="phead">([\s\S]*?)<\/header>/)?.[1] ?? '';
  assert.doesNotMatch(head, /<svg/);
  assert.match(page, /<a class="back" href="\/#pro"/);
});

test('a pale project colour is darkened to 3:1 and the glyph is drawn', () => {
  const r = buildWithFixture('valid-perso-pale.md');
  assert.equal(r.status, 0, r.output.slice(-800));
  const dir = join(r.outDir, 'projets');
  const page = readdirSync(dir).map(d => readFileSync(join(dir, d, 'index.html'), 'utf8')).find(h => h.includes('Logiciel pâle'));
  const head = page.match(/<header class="phead">([\s\S]*?)<\/header>/)?.[1] ?? '';
  // Mark.astro hands both adjusted corners to CSS: --cl on the light page, --cd on the dark one.
  const [, light, dark] = head.match(/class="mark" style="--cl:(#[0-9A-Fa-f]{6});--cd:(#[0-9A-Fa-f]{6})"/) ?? [];
  assert.ok(light && dark, 'corner colours missing');
  assert.notEqual(light.toUpperCase(), '#F2C200');
  // Literal backgrounds: an oracle independent of token(), which the site itself uses.
  assert.ok(contrast(light, '#FFFFFF') >= 3, `${light} under 3:1 on the light page`);
  assert.ok(contrast(dark, '#111111') >= 3, `${dark} under 3:1 on the dark page`);
  // #F2C200 already passes on #111111: the dark corner keeps the reference colour.
  assert.equal(dark.toUpperCase(), '#F2C200');
  assert.match(head, /M21 42V34H27V42Z/, 'pilot glyph missing');
});

test('perso page has the DA mark, a fiche and the next project link', async () => {
  const list = published();
  for (const [i, p] of list.entries()) {
    const h = await readPage(`/projets/${p.id}/`);
    if (p.type === 'perso') assert.match(h.match(/<header class="phead">([\s\S]*?)<\/header>/)?.[1] ?? '', /<svg/, p.id);
    assert.match(h, /<dt>Stack<\/dt>/, p.id);
    const next = list[(i + 1) % list.length];
    if (next.id === p.id) assert.doesNotMatch(h, /class="suite"/, p.id); // single page: no self link
    else assert.match(h, new RegExp(`<a class="next" href="/projets/${next.id}/"`), p.id);
  }
});

test('every internal link resolves', async () => {
  const idsOf = html => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  const home = readFileSync(join(DIST, 'index.html'), 'utf8');
  for (const file of await listHtml()) {
    const html = readFileSync(join(DIST, file), 'utf8');
    for (const href of hrefs(html)) {
      if (href.startsWith('#')) { assert.ok(idsOf(html).has(href.slice(1)), `${file}: ${href}`); continue; }
      if (!href.startsWith('/') || href.startsWith('//')) continue;
      const [path, hash] = href.split('#');
      const target = path.endsWith('/') ? join(DIST, path, 'index.html') : join(DIST, path);
      assert.ok(existsSync(target), `${file}: ${href}`);
      if (hash) assert.ok(idsOf(path === '/' ? home : readFileSync(target, 'utf8')).has(hash), `${file}: ${href}`);
    }
  }
});

test('every local image and script exists', async () => {
  for (const file of await listHtml()) {
    const html = readFileSync(join(DIST, file), 'utf8');
    for (const src of srcs(html).filter(s => s.startsWith('/') && !s.startsWith('//'))) {
      assert.ok(existsSync(join(DIST, src)), `${file}: ${src}`);
    }
  }
});

test('404 page exists and links home', () => {
  const h = readFileSync(join(DIST, '404.html'), 'utf8');
  assert.match(h, /href="\/"/);
});
