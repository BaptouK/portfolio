import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parseToken } from '../../src/lib/tokens.ts';

const files = dir => readdirSync(dir).flatMap(f => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? files(p) : /\.(astro|ts|css)$/.test(p) ? [p] : [];
});

// Colours live in public/da/tokens.css (synced from the da repo). A literal in src/ would not
// follow the next sync. Project colours in Markdown front-matter are data, not styling.
test('no colour literal outside the DA tokens', () => {
  const hits = files('src').flatMap(f => readFileSync(f, 'utf8').split('\n')
    .map((l, i) => [l, i + 1])
    .filter(([l]) => /#[0-9A-Fa-f]{6}\b|rgba?\(/.test(l) && !/regex\(/.test(l))
    .map(([l, n]) => `${f}:${n}: ${l.trim()}`));
  assert.deepEqual(hits, []);
});

test('a token is read from its declaration, never from a comment', () => {
  const css = '/* measured on --bg-dark: #FFFFFF; */ :root { --bg: #FFFFFF; --bg-dark: #111111; }';
  assert.equal(parseToken(css, '--bg-dark'), '#111111');
  assert.equal(parseToken(css, '--bg'), '#FFFFFF');
  assert.throws(() => parseToken(':root { --bg-dark: #111111; }', '--bg'));
});
