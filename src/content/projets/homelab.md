---
nom: Homelab
type: perso
genre: Infrastructure personnelle
statut: publie
ordre: 40
periode: Depuis 2024
phrase: Un vieux PC portable devenu serveur, qui tourne jour et nuit et héberge les services que j'utilise au quotidien.
stack: [Proxmox, Docker, Traefik, WireGuard, Cloudflare, Debian]
couleur: "#12A150"
glyphe: homelab
---

## Le contexte

Mon homelab est un ancien PC portable recyclé en serveur : 16 Go de mémoire, un SSD, et
Proxmox à la place de Windows. Je voulais apprendre en faisant, garder la main sur mes
données et avoir un terrain d'essai pour expérimenter. Le principe : si un service peut
tourner chez moi, il tourne chez moi.

## Ce que j'ai fait

- **La virtualisation avec Proxmox** : chaque usage a sa machine virtuelle, isolée des
  autres. Une pour les services web, une pour les serveurs de jeux, une pour GitLab.
- **Un point d'entrée unique avec Traefik** : il envoie chaque requête vers le bon service
  selon le nom de domaine et renouvelle seul les certificats HTTPS. Un nouveau service se
  déclare en quelques lignes et Traefik le prend en charge tout seul.
- **Un accès à distance par VPN** avec WireGuard, dans un conteneur léger : les services
  internes restent invisibles depuis Internet, et je les utilise de partout comme si
  j'étais chez moi.
- **Une connexion unique** avec Authentik devant les outils qui le demandent.
- **L'hébergement de plusieurs applications** : gestionnaire de mots de passe, Outline pour
  mes notes, GitLab et ses pipelines, Pilot, serveurs de jeux.

## Comment

Tous les services tournent dans Docker, décrits dans des fichiers versionnés. Toute
l'infrastructure est documentée dans un dépôt dédié, avec un schéma et une fiche par
service, pour pouvoir tout reconstruire sans compter sur ma mémoire. Aucun secret n'y
entre : un contrôle automatique le vérifie à chaque modification.

## Le résultat

Un outil que j'utilise tous les jours, et un labo où chaque ajout est l'occasion de creuser
un sujet : réseau, sécurité, conteneurs, intégration continue. La suite est déjà écrite :
des sauvegardes chiffrées hors site, puis une supervision des services.
