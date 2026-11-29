---
nom: Jeu de la vie
type: perso
statut: publie
ordre: 50
annee: 2025
phrase: L'automate cellulaire de Conway en C++, avec une interface graphique pour dessiner, lancer et sauvegarder ses grilles.
stack: [C++, SFML, CMake]
couleur: "#9333EA"
glyphe: jeu-de-la-vie
capture: /captures/jeu-de-la-vie.webp
liens:
  - { label: Code source, url: "https://github.com/BaptouK/game_of_life" }
---

## Le contexte

Le Jeu de la vie, imaginé par le mathématicien John Conway en 1970, n'a ni joueur ni
victoire. C'est une grille de cellules vivantes ou mortes, qui évolue toute seule selon
quatre règles : une cellule meurt si elle a moins de deux ou plus de trois voisines vivantes,
survit avec deux ou trois, et naît avec exactement trois. De ces quatre règles sortent des
formes qui oscillent, se déplacent ou en fabriquent d'autres. Je voulais consolider mes bases
en C++ sur un problème bien défini, et découvrir une bibliothèque graphique.

## Ce que j'ai fait

- **La simulation** : chaque génération est calculée dans une grille neuve, pour qu'une
  cellule déjà mise à jour ne fausse pas le calcul de ses voisines.
- **Une interface graphique** avec SFML : on dessine les cellules à la souris, on lance ou on
  met en pause, on accélère ou on ralentit, et le compteur de générations avance.
- **Des grilles prêtes à jouer** : remplissage aléatoire, effacement, choix de la taille.
- **Deux emplacements de sauvegarde**, pour garder une forme intéressante et y revenir.

## Comment

En C++23 avec SFML 2.6, compilé avec CMake. La simulation tourne dans son propre fil
d'exécution, séparé de l'affichage, et un verrou protège la grille que les deux partagent :
l'interface reste fluide même quand la simulation va vite.

## Le résultat

Une fenêtre où l'on voit les cellules naître et mourir à chaque génération, et un premier
projet complet en C++ : la logique, l'affichage et l'interaction.
