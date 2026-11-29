---
nom: Pilot
type: perso
statut: publie
ordre: 10
annee: 2026
phrase: Mes devis, mes factures et mon chiffre d'affaires de freelance, au même endroit.
stack: [Rust, Axum, SQLx, React, TypeScript, PostgreSQL, Typst]
couleur: "#D99A00"
glyphe: pilot
note: devis et factures
---

## Le contexte

L'idée de départ était simple : transformer mon temps de travail en heures facturées. Dès le
début, je voulais pouvoir générer, suivre et émettre devis et factures dans le même outil, de
manière pratique. J'ai ensuite ajouté des fonctionnalités pour suivre mon activité de freelance
de bout en bout.

## Ce que j'ai fait

- **Clients et projets** : chaque client a ses projets, et tout ce qui suit s'y rattache.
- **Suivi du temps** : un chrono qu'on lance sur un projet, qu'on peut corriger après coup.
- **Devis** : rédigés dans l'outil, avec les conditions de paiement, et numérotés sans
  jamais réutiliser un numéro.
- **Factures** : créées en un clic à partir d'un devis accepté, puis générées en PDF avec
  les mentions obligatoires et le devis d'origine.
- **Suivi de l'activité** : des rapports sur le temps passé et les montants qui y
  correspondent.

## Comment

Le serveur est écrit en Rust et l'interface en React, sur une base PostgreSQL. Les PDF des
factures sont composés avec Typst, pour un rendu net et toujours identique. L'outil est
fait pour tourner sur mon homelab, derrière une connexion unique. Chaque modification passe par une revue et
par des tests automatiques avant d'être fusionnée : une facture fausse ne se rattrape pas.

## Le résultat

Un devis devient une facture sans rien recopier, et mon activité tient sur un seul écran.
