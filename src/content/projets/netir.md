---
nom: Netir
type: pro
statut: publie
ordre: 10
role: Développeur Full-Stack en alternance chez NoBullshit Collective
periode: Depuis septembre 2026
phrase: Netir met en relation freelances, clients, apporteurs d'affaires et mentors. Je conçois des outils et je les emmène jusqu'en production.
stack:
  [
    Rust,
    Axum,
    SQLx,
    React,
    TypeScript,
    PostgreSQL,
    Stripe,
    Playwright,
    Kubernetes,
    GitLab CI,
  ]
liens:
  - label: netir.fr
    url: https://netir.fr
  - label: La boutique du livre
    url: https://getnobullshit.com
---

## Le contexte

NoBullshit Collective édite Netir, une plateforme qui met en relation freelances,
clients, apporteurs d'affaires et mentors. J'y suis développeur full-stack en alternance
depuis septembre 2026 : je conçois une solution, je la développe et je l'emmène jusqu'en
production.

## Ce que j'ai fait

- **La boutique du livre No Bullshit Tech Lead.** Le livre se vend en version numérique, en
  version papier reliée et avec des posters. Le client paie, son compte est créé, et il
  reçoit des fichiers personnalisés à son nom. La version papier part chez l'imprimeur sans
  ressaisie, avec le suivi de l'expédition. J'ai aussi préparé l'édition papier elle-même :
  mise en page pour l'imprimeur, ISBN, code-barres.
- **L'organisation des soirées Tech & Chill**, des soirées de talks de 8 minutes suivies d'un
  apéro. J'ai écrit l'outil qui gère toute la logistique : invitations, relances, factures,
  enquête de satisfaction, demandes de devis aux salles. Un agent IA prépare les envois, et
  rien ne part sans la validation d'une personne de l'équipe.
- **La plateforme Netir.** J'en assure la maintenance et j'y développe de nouvelles
  fonctionnalités, notamment autour de la facturation.

## Comment

Chaque fonctionnalité arrive avec ses tests, écrits contre une vraie base de données plutôt
que contre des imitations. Sur la boutique du livre, les tests automatiques
tournent à chaque modification, et un achat complet, du paiement au mail de confirmation,
est rejoué sur un environnement de test avant chaque mise en ligne.

Quand tout passe, la nouvelle version part en production d'elle-même : une correction peut
être en ligne le jour où elle est écrite.

## Le résultat

- Acheter le livre en numérique est entièrement automatique, du paiement au téléchargement.
- La version papier se commande à l'imprimeur en un clic, à l'unité ou par lot, et son
  expédition se suit sans quitter la boutique.
- Une soirée Tech & Chill s'organise depuis un seul outil, chaque envoi validé en un clic.
