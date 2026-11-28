# Rapport IA — TP3 et incréments du projet

## 1. Objet et méthode

Ce rapport rassemble le cadrage, les décisions techniques, les fonctionnalités
réalisées et les validations du projet. Le code avait déjà été développé avant
la rédaction de ce document. La discussion de conception ci-dessous est donc une
reconstitution fidèle à partir du sujet TP3, du contrat API, du plan de travail
et des échanges conservés ; elle ne prétend pas avoir précédé les premières
modifications.

Le périmètre TP3 consiste à fiabiliser le frontend sans régression : supprimer
une piste de manière sûre, montrer l’état de progression d’un upload et ajouter
des tests automatisés indépendants d’un serveur MongoDB. Les demandes ultérieures
ont étendu l’application à la recherche et aux playlists collaboratives.

## 2. Fonctionnalités et critères d’acceptation

### Objectifs TP3

- Une piste peut être supprimée depuis sa carte, après confirmation. L’interface
  empêche les doubles clics, affiche le résultat et recharge la liste.
- L’upload distingue l’attente, le transfert (progression chiffrée ou
  indéterminée), la confirmation serveur et l’échec. Les contrôles concernés
  sont désactivés pendant l’envoi.
- Les opérations HTTP passent par les services Angular ; l’API vérifie
  l’authentification et les droits de propriété.
- Les tests vérifient les URL, paramètres, états et résultats simulés sans
  dépendre d’un backend ou d’une base de données en fonctionnement.

### Extensions réalisées

- Bibliothèque audio personnelle avec pagination, import et lecture protégée ;
  recherche par titre ou nom de fichier sur l’ensemble du répertoire.
- Playlists privées, publiques et collaboratives ; recherche par nom/créateur
  et recherche de pistes dans la playlist sélectionnée. La bibliothèque offre
  une vue dédiée aux playlists créées par le membre connecté.
- Dans une playlist collaborative, un membre peut ajouter une piste de sa
  bibliothèque et retirer sa propre contribution. Le créateur conserve la
  gestion complète de la playlist.
- Profil avec photo, publications multimédias, messagerie et indication des
  messages non lus ; recherche des membres par nom dans la messagerie.
- Récupération de compte par courriel : demande de lien, choix d’un nouveau
  mot de passe et invalidation du lien après son usage.

## 3. Discussion des interfaces utilisateur

| Besoin | Possibilité envisagée | Choix retenu |
|---|---|---|
| Supprimer une piste | Écran de gestion séparé ou action sur chaque piste | Action sur chaque carte, avec confirmation explicite, état occupé et notification |
| Montrer l’upload | Indicateur générique ou pourcentage | Barre avec pourcentage quand le navigateur le fournit ; état indéterminé sinon ; 100 % seulement après confirmation serveur |
| Rechercher un son | Filtrer uniquement les résultats déjà affichés ou rechercher dans toute la bibliothèque | Champ dans la bibliothèque ; recherche API avant pagination, sur titre et nom de fichier |
| Rechercher une playlist | Recherche dans les noms ou dans les pistes | Deux champs distincts : playlists par nom/créateur, pistes par titre/nom du fichier |
| Retrouver ses playlists | Parcourir les playlists accessibles ou séparer ses créations | Entrée « Mes playlists » dans la navigation de la bibliothèque, filtrée selon le propriétaire connecté |
| Contribuer à une playlist | Contrôles réservés au créateur ou disponibles aux collaborateurs | Contrôles présentés au créateur et aux membres d’une playlist collaborative ; la sélection est initialisée après le chargement de la bibliothèque |

Les éléments de playlist sont disposés pour rester utilisables dans des cartes
étroites ; les actions sont empilées lorsque l’espace manque.

## 4. Choix techniques

- **Frontend :** Angular avec composants autonomes, signaux pour les états
  réactifs, formulaires réactifs pour l’édition et services dédiés aux requêtes.
- **Upload avec progression :** les événements HTTP sont traités par
  `TrackService`. Le client Angular utilise XHR pour obtenir les événements de
  progression d’envoi ; le succès n’est affiché qu’après la réponse serveur
  `201` contenant la piste enregistrée.
- **API :** Express authentifie les requêtes. Les filtres MongoDB s’appliquent
  au membre connecté ; les opérations de playlist vérifient également la
  visibilité, le propriétaire de la piste et l’auteur d’une contribution.
- **Recherche audio :** le terme est limité à 100 caractères et échappé comme
  texte littéral avant d’être utilisé dans la recherche insensible à la casse.
  Le filtrage précède la pagination afin que les pages contiennent tous les
  résultats pertinents.
- **Mes playlists :** une route dédiée réutilise le composant de playlists et
  filtre les résultats selon l’identifiant du propriétaire, sans modifier la
  liste générale des playlists accessibles.
- **Récupération du mot de passe :** Nodemailer envoie les liens via SMTP
  configuré dans l’environnement backend. Le jeton aléatoire n’est jamais
  conservé en clair, expire après 30 minutes, et la réponse de demande ne
  distingue pas une adresse inscrite d’une adresse inconnue.
- **Tests :** Vitest pour les services et composants frontend ; `node:test`
  pour les contrats API, avec des modèles simulés quand MongoDB n’est pas requis.

## 5. Découpage et état des tâches

| Étape | Travail | État |
|---|---|---|
| 1 | Relire le sujet et le contrat, inventorier le code existant et fixer les critères d’acceptation | Réalisé dans le cadre de ce rattrapage documentaire ; les fonctionnalités existaient déjà |
| 2 | Fiabiliser la suppression : confirmation, état en cours, notification, rafraîchissement et erreurs | Réalisé |
| 3 | Ajouter les états de progression et de confirmation d’upload | Réalisé |
| 4 | Ajouter les tests unitaires et de contrat pour les comportements modifiés | Réalisé ; voir les validations |
| 5 | Rechercher dans toute la bibliothèque et dans les playlists | Réalisé |
| 6 | Corriger l’initialisation de la piste sélectionnée pour un contributeur collaboratif | Réalisé et couvert par un test de régression |
| 7 | Effectuer les scénarios manuels finaux, conserver les preuves Network et préparer la restitution | À finaliser avant la remise |

La première étape a été réalisée en priorité lors de ce rattrapage : le périmètre,
les options UI, les choix techniques et les critères sont maintenant écrits.
Les étapes d’implémentation précédentes sont rapportées honnêtement comme des
travaux déjà effectués, et non comme de nouveaux changements.

## 6. Tests et résultats

Derniers résultats consignés le 28 novembre 2026 :

- `backend`: `npm test` — **45 tests réussis**.
- `frontend-starter`: `npm test` — **13 fichiers, 53 tests réussis**.
- `frontend-starter`: `npm run build` — **réussi**.

Les tests ciblés couvrent notamment les paramètres de pagination et de
recherche, l’échappement de caractères spéciaux dans la recherche API, la
confirmation et l’actualisation après suppression, les événements de progression
d’upload et leurs erreurs, le filtrage des playlists et des pistes, ainsi que
l’ajout d’une piste par un membre lorsque sa bibliothèque se charge après
l’ouverture de la playlist, et la vue « Mes playlists » qui exclut les
playlists des autres membres. La récupération de mot de passe vérifie également
le hashage et l’usage unique du jeton, l’expiration, la réponse générique pour
les comptes inconnus et le comportement quand SMTP n’est pas configuré.

Ces tests automatisés ne remplacent pas une validation complète dans le
navigateur avec deux comptes.

## 7. Vérifications manuelles du 28 novembre 2026

Les scénarios ont été joués dans le navigateur sur l’application connectée à sa
base configurée. Le serveur API local a été redémarré pendant la vérification,
car le processus initial ne contenait pas la dernière version de la recherche.

- **Recherche dans la bibliothèque :** une piste connue uniquement sur la page 2
  a été recherchée par son titre ; elle est revenue seule, sur la page 1/1.
- **Recherche playlist :** la recherche « God » a isolé la playlist
  correspondante ; la recherche « Oh quelle joie » a isolé une piste réelle.
- **Droits multi-comptes :** un compte temporaire a vu la playlist publique et
  la playlist collaborative d’un autre membre. Il a ajouté une piste audio
  synthétique à la playlist collaborative (`POST` — `200`) puis retiré sa
  contribution (`DELETE` — `200`).
- **Confidentialité :** le compte temporaire n’a pas vu la playlist privée
  temporaire créée par le compte de démonstration, tandis que les playlists
  publiques et collaboratives restaient visibles. La playlist de test a ensuite
  été supprimée via l’interface (`DELETE` — `204`).
- **Suppression protégée :** la suppression d’une piste préexistante encore
  référencée par une playlist a été refusée (`DELETE` — `409`). La piste est
  restée dans la bibliothèque et le message de l’interface demande de la retirer
  d’abord des playlists.
- **Upload et suppression :** l’upload synthétique de 7 938 044 octets a affiché
  une progression intermédiaire observée à 53 %, puis la confirmation finale
  après `POST` — `201`. La suppression depuis l’interface a renvoyé `DELETE` —
  `204` et la piste a disparu après actualisation.
- **Nettoyage :** les deux pistes audio temporaires ont été supprimées ; la
  contribution collaborative a été retirée avant suppression de la piste ; le
  compte temporaire a été supprimé par son adresse unique après vérification
  qu’il ne possédait plus de pistes ni de contribution. Le compte utilisé pour
  le test de confidentialité a également été supprimé après vérification de
  l’absence de pistes et contributions ; sa playlist privée temporaire a été
  supprimée par le propriétaire. Les playlists et pistes préexistantes n’ont
  pas été supprimées.

Les statuts et réponses Network ont été vérifiés avec l’automatisation du
navigateur. Une capture d’écran DevTools Network reste à réaliser si elle est
exigée comme pièce de remise.

## 8. À compléter avant la remise

- Capturer dans DevTools Network une suppression (`DELETE`) et un upload
  (`POST`), avec la progression visible si possible.
- Refaire un build et les deux suites de tests avant la remise si du code change.
- Préparer l’explication orale : rôle des services, contrôle serveur des droits,
  progression HTTP et différence entre test unitaire et test d’intégration.
- Configurer SMTP dans `backend/.env` puis réaliser un essai réel de livraison et
  d’utilisation du lien. Les tests automatisés emploient un mailer simulé ;
  aucun courriel réel n’a été envoyé pendant cette session.

## 9. Correction TypeScript du 28 novembre 2026

Le diagnostic TypeScript 6.0.3 TS5011 signalait que le répertoire source commun
de `tsconfig.app.json` (`src`) devait être défini explicitement pour déterminer
la disposition des fichiers générés. `rootDir: "./src"` a été ajouté dans
`frontend-starter/tsconfig.app.json`.

Après la correction, `npm run build` et
`npx tsc -p tsconfig.app.json --pretty false` réussissent ; le panneau Problems
de VS Code ne signale plus d’erreur pour ce fichier.

