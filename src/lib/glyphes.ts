/**
 * Software "empreintes" (regles/02-logo.md §5): inner SVG drawn on the 64x64 logo grid,
 * inside the frame, in `currentColor` (the ink). Only Baptiste's own software has one; a
 * project without a glyph shows the bare frame and corner until its glyph is drawn.
 */
export const GLYPHES = {
  pilot: '<path d="M21 42V34H27V42ZM29 42V28H35V42ZM37 42V22H43V42Z" fill="currentColor"/>',
  mrw: '<path d="M24 21V29L32 37V44M40 21V29L32 37" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="square"/>',
} as const;

export type GlyphId = keyof typeof GLYPHES;
export const GLYPH_IDS = Object.keys(GLYPHES) as [GlyphId, ...GlyphId[]];
