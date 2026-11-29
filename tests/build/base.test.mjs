import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { readPage, DIST } from './dist.mjs';

test('home loads DA tokens and declares French', async () => {
  const html = await readPage('/');
  assert.match(html, /<html lang="fr"/);
  assert.match(html, /href="\/da\/tokens\.css"/);
});

test('font and its OFL licence ship together', async () => {
  await access(`${DIST}/da/fonts/SchibstedGrotesk-VF.ttf`);
  await access(`${DIST}/da/fonts/OFL-SchibstedGrotesk.txt`);
});

// WCAG contrast, written here so the test does not trust the site's own contrast code.
const lumHex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
  .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratioHex = (a, b) => { const [x, y] = [lumHex(a), lumHex(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// A media query only knows the system theme, not the tab colour (light macOS + dark browser
// theme hid the ink frame): the favicon carries its own ink background instead.
test('favicon is the inverse logo on an ink tile, readable on any tab', async () => {
  const svg = readFileSync(`${DIST}/favicon.svg`, 'utf8');
  assert.doesNotMatch(svg, /@media/);
  const tile = svg.match(/<rect[^>]*fill="(#[0-9A-Fa-f]{6})"/)?.[1];
  assert.equal(tile?.toUpperCase(), '#111111');
  const frame = svg.match(/<path d="M36 12H12V52H52V28"[^>]*stroke="(#[0-9A-Fa-f]{6})"/)?.[1];
  const corner = svg.match(/<path d="M42 6H58V22"[^>]*stroke="(#[0-9A-Fa-f]{6})"/)?.[1];
  assert.equal(frame?.toUpperCase(), '#FFFFFF');
  assert.ok(ratioHex(corner, tile) >= 3, `corner ${corner} under 3:1 on the tile`);
  // Centred on its visible mass (regles/02 §4): centre (35, 29) on the 64 grid.
  const [tx, ty, s] = svg.match(/translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)/).slice(1).map(Number);
  assert.ok(Math.abs(35 * s + tx - 32) <= 0.5 && Math.abs(29 * s + ty - 32) <= 0.5, `mass centre at ${35 * s + tx}, ${29 * s + ty}`);
});

test('the theme is set in <head> before the stylesheet, so the page never flashes', async () => {
  const h = await readPage('/');
  const head = h.slice(0, h.indexOf('</head>'));
  const script = head.indexOf("localStorage.getItem('theme')");
  assert.ok(script > -1, 'no theme script in <head>');
  assert.ok(script < head.indexOf('/da/tokens.css'), 'theme script runs after the stylesheet');
});
