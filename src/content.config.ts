import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { GLYPH_IDS } from './lib/glyphes';
import { token } from './lib/tokens';

/**
 * One Markdown file per project. Besides the shape of the front-matter, the schema
 * enforces the DA rules a careless edit would break, so the build fails instead of
 * shipping a half-filled page:
 * - a pro project (employer, client) never carries the DA mark (regles/06-portfolio.md §4);
 * - a published software of Baptiste has its colour, never the reserved personal one;
 * - a published pro project names Baptiste's role;
 * - a published page opens on a capture or a strong figure (regles/06-portfolio.md §3).
 */
const projets = defineCollection({
  // Drafts live in brouillons/ (git-ignored); the id drops the folder so a page keeps its URL when published.
  loader: glob({
    base: './src/content/projets',
    pattern: '**/*.md',
    generateId: ({ entry }) => entry.replace(/^brouillons\//, '').replace(/\.md$/, ''),
  }),
  schema: z
    .object({
      nom: z.string(),
      type: z.enum(['pro', 'perso']),
      statut: z.enum(['publie', 'bientot', 'cite', 'brouillon']),
      ordre: z.number(),
      phrase: z.string().max(160).optional(),
      periode: z.string().optional(),
      annee: z.number().int().optional(),
      role: z.string().optional(),
      // What a personal project is, shown where a pro project shows its role.
      genre: z.string().default('Logiciel personnel'),
      stack: z.array(z.string()).default([]),
      liens: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
      couleur: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
      glyphe: z.enum(GLYPH_IDS).optional(),
      capture: z.string().startsWith('/captures/').optional(),
      chiffre: z.object({ valeur: z.string(), texte: z.string() }).optional(),
      note: z.string().optional(),
    })
    .superRefine((p, ctx) => {
      if (p.type === 'pro' && (p.couleur || p.glyphe)) {
        ctx.addIssue({ code: 'custom', path: ['couleur'], message: 'un projet pro ne porte ni couleur ni glyphe de la DA' });
      }
      if (p.type === 'pro' && (p.statut === 'cite' || p.statut === 'bientot')) {
        ctx.addIssue({ code: 'custom', path: ['statut'], message: "un projet pro a une page (publie) ou attend la sienne (brouillon) : l'accueil n'a pas de place pour le citer" });
      }
      if (p.type === 'pro' && p.statut === 'publie' && !p.role) {
        ctx.addIssue({ code: 'custom', path: ['role'], message: 'un projet pro publié doit avoir son role' });
      }
      if (p.couleur && p.couleur.toUpperCase() === token('--perso').toUpperCase()) {
        ctx.addIssue({ code: 'custom', path: ['couleur'], message: 'la couleur perso est réservée à Baptiste (regles/03 §2)' });
      }
      if (p.type === 'perso' && p.statut === 'publie' && !p.couleur) {
        ctx.addIssue({ code: 'custom', path: ['couleur'], message: 'un logiciel publié doit avoir sa couleur' });
      }
      // Baptiste's own software shows its logo at the top; it may wait for its capture (Pilot, 2026-11-29).
      if (p.type === 'pro' && p.statut === 'publie' && !p.capture && !p.chiffre) {
        ctx.addIssue({ code: 'custom', path: ['capture'], message: 'une page client publiée doit avoir une capture ou un chiffre' });
      }
      if (p.statut === 'publie' && !p.phrase) {
        ctx.addIssue({ code: 'custom', path: ['phrase'], message: 'une page publiée doit avoir sa phrase' });
      }
    }),
});

export const collections = { projets };
