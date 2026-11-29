# Portfolio de Baptiste Dupuis

Site statique (Astro) publié sur GitHub Pages. La direction artistique vient du repo `da`
(`gitlab.baptouk.live/hub/perso/da`) : règles dans `regles/`, maquette validée dans
`explorations/2026-11-21-portfolio/`.

## Lancer en local

```bash
npm install
npm run dev        # http://localhost:4321, brouillons visibles
npm run build      # vérifie les types et construit dist/ (brouillons exclus)
```

## Écrire une page projet

Un fichier Markdown par projet dans `src/content/projets/`. Un brouillon va dans
`src/content/projets/brouillons/` : ce dossier est ignoré par Git (le dépôt est public), le
brouillon reste sur cette machine et s'affiche seulement en local. Le haut du fichier (front-matter) :

| Champ                  | Rôle                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- |
| `nom`                  | Nom affiché                                                                                                   |
| `type`                 | `pro` (employeur, client) ou `perso` (mes logiciels)                                                          |
| `statut`               | `publie` (page + liste), `bientot` et `cite` (cités dans « Aussi »), `brouillon` (visible en local seulement) |
| `ordre`                | Position dans les listes, du plus petit au plus grand                                                         |
| `phrase`               | Une phrase claire, 160 caractères au plus                                                                     |
| `periode` ou `annee`   | « Depuis septembre 2026 » ou `2026`                                                                           |
| `role`                 | Pour un projet pro : mon rôle                                                                                 |
| `genre`                | Pour un projet perso : sa nature, « Logiciel personnel » par défaut                                           |
| `stack`, `liens`       | Technos ; liens `{ label, url }`                                                                              |
| `couleur`, `glyphe`    | Logiciels perso seulement : couleur `#RRGGBB` et empreinte (`src/lib/glyphes.ts`)                             |
| `capture` ou `chiffre` | Capture dans `public/captures/`, ou `{ valeur, texte }` quand il n'y a pas de visuel                          |
| `note`                 | Précision courte dans la liste « Aussi »                                                                      |

Le corps : des sections `## Le contexte`, `## Ce que j'ai fait`, `## Comment`, `## Le résultat`.
Les numéros 01 à 04 sont ajoutés automatiquement. Une section sans contenu réel s'omet.

Le build refuse un projet qui casse la DA :

1. un projet `pro` avec `couleur` ou `glyphe` (le logo signe « fait par Baptiste ») ;
2. un logiciel `perso` publié sans `couleur` ;
3. une page client (`pro`) publiée sans `capture` ni `chiffre`, ou toute page publiée sans `phrase` (un logiciel perso peut attendre sa capture : son logo tient la tête de page) ;
4. un projet `pro` publié sans `role`, ou en `cite` / `bientot` (l'accueil n'a pas de place pour un client seulement cité) ;
5. une `couleur` égale à la couleur perso (`--perso`), réservée à Baptiste.

Pour publier un brouillon : sortir son fichier de `brouillons/` et passer `statut` à `publie`.

## Réglages

- Disponibilité : `DISPONIBLE` dans `src/config.ts`.
- Contact et CV : `CONTACT` dans `src/config.ts`, CV dans `public/cv/`.
- Photo : `public/photo/baptiste.webp`, tirée de `da/assets/photo/baptiste-nb.jpg` (675×900, `cwebp -q 82`).
- Logos de « Mes technologies » : liste dans `src/lib/technos.ts`. Les logos viennent de
  [Simple Icons](https://simpleicons.org/) (paquet `simple-icons`, licence CC0-1.0), lus au
  build : aucun code d'icône n'est envoyé au visiteur. Ajouter un outil = importer son `si…` et
  l'ajouter à la liste, à côté des outils du même type (la liste est triée par type).

## Mettre à jour la DA

```bash
./scripts/sync-da.sh   # copie tokens.css et la police depuis ../da/tokens/
```

`public/da/` n'est jamais modifié à la main.

## Tests

```bash
npm run build && npm run test:build   # site construit : contenu, liens, schéma, brouillons
npm run test:e2e                      # navigateur, dans le conteneur Playwright 1.60.0
```

Les tests e2e tournent uniquement dans `mcr.microsoft.com/playwright:v1.60.0-noble`, contre
`dist/` servi par `tests/e2e/serve.mjs`.

## Déploiement

`.github/workflows/deploy.yml` construit, teste et publie à chaque push sur `main` du dépôt
GitHub `BaptouK/portfolio`, avec un simple `git push`. Sur GitHub : Settings → Pages → Source « GitHub Actions ». Le domaine personnalisé se
règle au même endroit (champ « Custom domain ») : avec un workflow Actions, un fichier `CNAME`
dans le site est ignoré (doc GitHub Pages, « Managing a custom domain »).
