import { getCollection, type CollectionEntry } from 'astro:content';

export type Projet = CollectionEntry<'projets'>;

/**
 * All projects sorted by `ordre`. Drafts (texts still being collected, hub/perso/da#1)
 * are visible in `astro dev` and never reach the production build.
 */
export async function getProjets(): Promise<Projet[]> {
  const all = await getCollection('projets', p => !import.meta.env.PROD || p.data.statut !== 'brouillon');
  return all.sort((a, b) => a.data.ordre - b.data.ordre);
}



/** "Mes projets" index: Baptiste's own software with a published page. */
export const logiciels = (ps: Projet[]) => ps.filter(p => p.data.type === 'perso' && p.data.statut === 'publie');

/** "Aussi" list, under "Mes projets": my own software only mentioned, or coming soon. */
export const aussi = (ps: Projet[]) => ps.filter(p => p.data.type === 'perso' && (p.data.statut === 'cite' || p.data.statut === 'bientot'));

/** Projects that get their own page, in display order. Drafts only exist here in dev. */
export const pages = (ps: Projet[]) => ps.filter(p => p.data.statut === 'publie' || p.data.statut === 'brouillon');

/** "Missions" cards: employer and client projects that have a page. */
export const pro = (ps: Projet[]) => pages(ps).filter(p => p.data.type === 'pro');
