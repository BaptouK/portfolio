// Source: the CV shipped in public/cv/ (2026-11-29 version). Update both together.
// Volunteering is left out on purpose (Baptiste, 2026-12-01, journal of the da repo).

export interface Etape {
  nom: string;
  titre: string;
  periode: string;
  /** Id of the project page to link to, when that page is built (drafts are not, in production). */
  projet?: string;
  /** Outside page for a school or a certification. Checked by hand on 2026-12-01 (200). */
  url?: string;
}

/** Most recent first in each list; work comes before school, like "Missions" before "Mes projets". */
export const PRO: Etape[] = [
  {
    nom: "Netir",
    titre: "Développeur Full-Stack en alternance chez NoBullshit Collective",
    periode: "Depuis septembre 2026",
    projet: "netir",
  },
  {
    nom: "97immo",
    titre: "Développeur Full-Stack freelance",
    periode: "Depuis mai 2026",
    projet: "97immo",
  },
];

export const ETUDES: Etape[] = [
  {
    nom: "Sup de Vinci, Nantes",
    titre: "Bachelor Développement, titre RNCP niveau 6",
    periode: "2024 à 2027",
    url: "https://www.supdevinci.fr/",
  },
  {
    nom: "CCNA1, Cisco",
    titre: "Certification réseau",
    periode: "Mars 2026",
    url: "https://www.netacad.com/courses/ccna-introduction-networks",
  },
  {
    nom: "Lycée Jeanne d'Arc, Brétigny-sur-Orge",
    titre: "Bac général Maths et NSI, mention assez bien",
    periode: "2021 à 2024",
  },
];
