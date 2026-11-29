import { ensureContrast } from './contrast';
import { token } from './tokens';

/**
 * Inline style declaring `--<p>l` and `--<p>d`: `hex` adjusted to 3:1 on the light and on the
 * dark page background (regles/03 §4). global.css picks one of the two from data-theme. The one
 * place that knows which backgrounds and which ratio, for logo corners, project rows and tools.
 */
export const themedColours = (hex: string, p: string): string =>
  `--${p}l:${ensureContrast(hex, token('--bg'))};--${p}d:${ensureContrast(hex, token('--bg-dark'))}`;
