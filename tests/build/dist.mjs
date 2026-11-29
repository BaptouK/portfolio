// Helpers that read the built site. Tests assert on what GitHub Pages will actually serve.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

export const DIST = process.env.DIST_DIR ?? 'dist';

/** Reads the HTML of a route: "/" → dist/index.html, "/projets/pilot/" → dist/projets/pilot/index.html. */
export async function readPage(route) {
  const clean = route.replace(/^\/|\/$/g, '');
  return readFile(join(DIST, clean, 'index.html'), 'utf8');
}

/** Lists every .html file under dist, as paths relative to dist ("/index.html", "/projets/pilot/index.html"). */
export async function listHtml(dir = DIST, prefix = '') {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const rel = `${prefix}/${e.name}`;
    if (e.isDirectory()) out.push(...(await listHtml(join(dir, e.name), rel)));
    else if (e.name.endsWith('.html')) out.push(rel);
  }
  return out;
}

/** Every href value in a page, in document order. */
export function hrefs(html) {
  return [...html.matchAll(/\shref="([^"]*)"/g)].map(m => m[1]);
}

/** Every src value in a page (images, scripts). */
export function srcs(html) {
  return [...html.matchAll(/\ssrc="([^"]*)"/g)].map(m => m[1]);
}
