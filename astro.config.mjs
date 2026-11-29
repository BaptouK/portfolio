// @ts-check
import { defineConfig } from 'astro/config';

// Static output only (GitHub Pages). No `base`: the site is served on a custom domain.
// ASTRO_OUT_DIR lets fixture builds in tests write elsewhere than dist/.
export default defineConfig({
  outDir: process.env.ASTRO_OUT_DIR ?? './dist',
});
