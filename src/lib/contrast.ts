// WCAG 2.x contrast, and the rule of regles/03-couleurs.md §4: a colour too pale for its
// background is mixed by 5 % steps towards black or white, whichever contrasts more with that
// background, until it reaches the ratio. The project's own colour stays the reference.

const channels = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c: number[]) => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const lum = (hex: string) =>
  channels(hex).map(v => v / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);

export function contrast(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Returns `hex` if it reaches `min`:1 on `bg`, else the first 5 % step that does; throws if none can. */
export function ensureContrast(hex: string, bg: string, min = 3): string {
  if (contrast(hex, bg) >= min) return hex.toUpperCase();
  // Not luminance > 0.5: black and white contrast equally around 0.18, so compare them directly.
  const [black, white] = [[0, 0, 0], [255, 255, 255]];
  const target = contrast(toHex(black), bg) >= contrast(toHex(white), bg) ? black : white;
  const src = channels(hex);
  for (let step = 1; step <= 20; step++) {
    const mixed = toHex(src.map((v, i) => v + (target[i] - v) * step * 0.05));
    if (contrast(mixed, bg) >= min) return mixed;
  }
  throw new Error(`${hex} cannot reach ${min}:1 on ${bg}`);
}
