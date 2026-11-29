import { readFileSync } from "node:fs";
import { join } from "node:path";

// Build-time read of the DA tokens (public/da/tokens.css, synced from the da repo), for the
// few values code needs as data rather than as CSS: the contrast check and the colour rules.
// Resolved from the project root: after bundling, import.meta.url points inside dist/.
const css = readFileSync(join(process.cwd(), "public/da/tokens.css"), "utf8");

/** First declared value of `name` in `css`. Comments are dropped first, so a comment that
 *  mentions `--name: …` never reads as its value. Throws when the token is not declared. */
export function parseToken(css: string, name: `--${string}`): string {
  const code = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const value = code.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1]?.trim();
  if (!value)
    throw new Error(`DA token ${name} missing from public/da/tokens.css`);
  return value;
}

export const token = (name: `--${string}`): string => parseToken(css, name);
