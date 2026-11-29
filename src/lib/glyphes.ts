/**
 * Software "empreintes" (regles/02-logo.md §5): inner SVG drawn on the 64x64 logo grid,
 * inside the frame, in `currentColor` (the ink). Only Baptiste's own software has one; a
 * project without a glyph shows the bare frame and corner until its glyph is drawn.
 */
export const GLYPHES = {
  pilot: '<path d="M21 42V34H27V42ZM29 42V28H35V42ZM37 42V22H43V42Z" fill="currentColor"/>',
  mrw: '<path d="M24 21V29L32 37V44M40 21V29L32 37" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="square"/>',
  pokerixe: '<path d="M20 21L28 29H20ZM44 21L36 29H44ZM20 31H44L32 45Z" fill="currentColor"/>',
  homelab: '<path d="M21 30L32 22L43 30" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="square"/><path d="M21 34H43V38H21ZM21 41H35V45H21Z" fill="currentColor"/>',
  'jeu-de-la-vie': '<path d="M29 22H36V29H29ZM29 30H36V37H29ZM29 38H36V45H29Z" fill="currentColor"/>',
} as const;

export type GlyphId = keyof typeof GLYPHES;
export const GLYPH_IDS = Object.keys(GLYPHES) as [GlyphId, ...GlyphId[]];
