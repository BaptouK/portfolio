// Dependency-free static server for dist/, close to GitHub Pages: "/x/" serves x/index.html,
// unknown paths get 404.html with a 404 status. Used by Playwright inside the Linux container,
// where the macOS-built native binaries of node_modules (esbuild, rollup) cannot run.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = 'dist';
const PORT = Number(process.env.PORT ?? 4321);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.ttf': 'font/ttf', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8' };

createServer(async (req, res) => {
  // A URL pathname always starts with '/', so normalize() cannot climb above ROOT.
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  const file = join(ROOT, path.endsWith('/') ? join(path, 'index.html') : path);
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404, { 'content-type': TYPES['.html'] }).end(await readFile(join(ROOT, '404.html')));
  }
}).listen(PORT, () => console.log(`serving ${ROOT} on ${PORT}`));
