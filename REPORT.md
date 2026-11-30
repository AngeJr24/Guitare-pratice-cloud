# Rapport de projet — Guitar Practice Cloud


## 1. Origine du projet et évolution du sujet

Le projet n’a pas été conçu indépendamment des travaux du cours : il part du
socle Angular et de l’API étudiés dans les TP du professeur. Les TP avaient pour
but de construire progressivement un portail de pratique musicale, puis de
mettre en œuvre des fonctionnalités concrètes. À partir de ce socle, le travail
a évolué vers une application plus complète, pensée comme un espace de partage
et d’échange autour de la musique.

| Étape | Sujet de départ | Travail réalisé et prolongement |
|---|---|---|
| **TP1 — Authentification et profil** | Comprendre l’architecture Angular → service → API → MongoDB et réaliser l’inscription, la connexion et la gestion du profil. | Mise en place et consolidation des comptes, des routes protégées, de la gestion de session et du profil utilisateur. |
| **TP2 — Bibliothèque audio** | Utiliser la pagination serveur, envoyer des fichiers audio et lire les pistes de façon authentifiée. | Développement de la bibliothèque personnelle, de la validation des fichiers, de la recherche, de la lecture audio et de l’interface de gestion. |
| **TP3 — Fiabilisation** | Rendre la suppression et l’upload plus fiables et ajouter des tests indépendants de MongoDB. | Confirmation de suppression, états de progression, erreurs explicites, notifications et tests ciblés. |
| **Projet personnel — réseau social musical** | Aller au-delà des missions obligatoires des TP tout en conservant leur architecture et leurs acquis. | Ajout progressif des publications, des playlists partageables, des échanges privés, puis de l’ergonomie et du choix de langue. |

Le changement de périmètre a donc été progressif : le travail obligatoire sur
l’authentification, les pistes et la fiabilité du frontend a servi de fondation
au projet libre. Les fonctionnalités qui nécessitaient une évolution de l’API
ont été traitées comme des extensions du projet, et non comme des exigences
initiales des TP.

## 2. Besoin et objectif

L’application permet à un membre de conserver ses morceaux, de les organiser,
de partager des contenus musicaux et d’échanger avec d’autres membres. Elle
combine ainsi une bibliothèque audio personnelle avec des fonctions de
communauté.

L’objectif était de faire évoluer l’application par incréments, sans perdre les
fonctions réalisées dans les TP, en séparant l’interface, les services Angular
et les responsabilités de l’API. Les droits d’accès importants sont vérifiés
côté serveur ; masquer un bouton dans l’interface ne constitue pas une
protection suffisante.

## 3. Travail réalisé et fonctionnalités

### Comptes, profil et accès

- Inscription, connexion et déconnexion avec routes protégées.
- Gestion de la session et des requêtes authentifiées.
- Consultation et modification du profil, avec ajout, remplacement et
  suppression de la photo de profil.
- Parcours de demande et de confirmation de réinitialisation du mot de passe.
  L’envoi réel du courriel dépend d’une configuration SMTP locale.
- Sur la page de connexion, contrôle pour afficher ou masquer le mot de passe.

### Bibliothèque audio

- Import, pagination, recherche par titre ou nom de fichier, écoute et
  suppression des pistes personnelles.
- Validation des formats et tailles avant envoi, complétée par les contrôles
  côté serveur.
- Lecture protégée : le frontend récupère le fichier avec l’authentification,
  crée un `Blob` et un `ObjectURL`, puis les libère lorsqu’ils ne sont plus
  nécessaires.
- Affichage de l’état d’envoi, de sa progression lorsque le navigateur la
  fournit, puis de la confirmation du serveur.
- Suppression protégée ; une piste référencée par une playlist ou une
  publication ne peut pas être supprimée avant d’en être retirée.

### Playlists

- Création, modification, recherche et suppression de playlists.
- Trois niveaux de visibilité : privée, publique et collaborative.
- Dans une playlist collaborative, un membre peut contribuer avec ses propres
  pistes et retirer sa contribution ; le créateur conserve les droits de
  gestion de la playlist.
- Recherche des playlists et de leurs pistes, ainsi qu’une vue « Mes playlists »
  limitée aux créations du membre connecté.

### Communauté et messagerie

- Fil de publications textuelles et multimédias, avec contrôle de visibilité,
  modification, suppression, réactions et commentaires.
- Les fichiers et les publications privées sont protégés par l’API. La
  publication d’audio communautaire n’est pas activée dans le périmètre actuel ;
  les morceaux continuent d’être écoutés depuis la bibliothèque et les
  playlists.
- Messagerie privée entre membres, indicateurs de messages non lus et
  actualisation périodique.
- Recherche de membres, classement des contacts selon l’activité récente et
  bouton pour fermer la conversation affichée sans supprimer son historique.
- Insertion d’émojis dans le texte des messages. Les réactions aux messages ont
  été retirées de l’interface à la demande ; les réactions aux publications
  restent une fonctionnalité distincte.

### Langue et présentation

- Choix français/anglais, conservé dans le navigateur après rechargement.
- Traduction des libellés, états, messages courants et attributs accessibles ;
  formats de dates et de nombres adaptés à la langue.
- Améliorations de navigation et de présentation : état actif, adaptation aux
  petits écrans et repères de focus clavier.
- Le choix de thème (sombre, clair ou gris) reste disponible.

## 4. Choix techniques

| Domaine | Choix | Raison |
|---|---|---|
| Frontend | Angular standalone et TypeScript | S’appuie sur le starter du cours et permet de séparer les pages en composants. |
| État de l’interface | Signals, formulaires réactifs et RxJS | Gérer les états de chargement, les formulaires et les flux HTTP sans mélanger l’interface et les appels réseau. |
| Appels HTTP | Services Angular dédiés | Centraliser les routes API et éviter que les composants accèdent directement à `HttpClient`. |
| Backend | Node.js, Express et Mongoose | Continuer à utiliser l’API et les modèles MongoDB du projet. |
| Authentification | JWT sur les routes protégées | Identifier le membre connecté et appliquer les règles de propriété côté API. |
| Fichiers audio et médias | Stockage serveur et routes authentifiées | Contrôler l’accès aux contenus au lieu de les exposer comme fichiers publics. |
| Upload progressif | Événements HTTP Angular | Distinguer l’envoi, son avancement, la confirmation serveur et l’échec. |
| Lecture audio | `Blob` et `ObjectURL` | Charger le contenu avec l’intercepteur d’authentification avant de le transmettre au lecteur audio. |
| Internationalisation | Service Angular, signal, dictionnaire et pipes locaux | Ajouter le français et l’anglais sans dépendance de traduction supplémentaire et mémoriser le choix. |
| Tests | Vitest côté Angular et `node:test` côté API | Valider les comportements avec des réponses simulées, sans exiger une base MongoDB active pour les tests automatisés. |

Les services et les contrôles serveur gardent la logique sensible hors des
composants. Par exemple, l’API vérifie l’auteur d’une publication, le
propriétaire d’une piste et les droits des membres d’une playlist ; les
validations du frontend servent d’abord à fournir un retour rapide à
l’utilisateur.

## 5. Plan de travail adopté

Le travail a été conduit par incréments, en reprenant le principe du plan des
TP et en l’appliquant aux extensions du projet :

1. **Lire le besoin et les documents existants** : sujets des TP, contrat API,
   plan de travail et organisation du frontend/backend.
2. **Identifier le parcours et les responsabilités** : page ou composant,
   service Angular, route API, modèle et règles d’accès concernés.
3. **Préciser le comportement attendu** : cas nominal, chargement, erreur,
   droits d’accès, états vides et critères permettant de vérifier la tâche.
4. **Réaliser une fonctionnalité cohérente à la fois**, en réutilisant les
   conventions et les services existants. Une modification backend était
   réservée aux fonctionnalités qui l’exigeaient, après clarification du
   périmètre.
5. **Ajouter ou adapter des tests ciblés** pour les comportements modifiés,
   notamment les réponses HTTP, les erreurs, les règles d’accès et les
   régressions constatées.
6. **Valider** avec les tests, le build et, lorsque pertinent, un parcours
   navigateur ou les requêtes Network.
7. **Consigner l’avancement**, les décisions, les prompts et les validations
   dans `PLAN_DE_TRAVAIL.md` et dans le rapport.

Une tâche est considérée terminée lorsque le comportement attendu est couvert
par des tests appropriés, que le build passe si le frontend est modifié et que
les limites des vérifications manuelles sont indiquées plutôt que supposées.
Le détail chronologique se trouve dans
[PLAN_DE_TRAVAIL.md](PLAN_DE_TRAVAIL.md).

## 6. Exemples de prompts utilisés

Les demandes ont servi à comprendre les TP, définir le comportement souhaité,
signaler des problèmes d’usage et décider des améliorations. Voici des extraits
représentatifs ; le plan conserve d’autres prompts et leur contexte.

| Phase | Prompt utilisateur (extrait) | Suite donnée |
|---|---|---|
| Idée de projet | « Fais moi des propositions de noms plus originaux pour le projet » | Réflexion sur l’identité et le nom du projet. |
| TP1 | « Explique-moi l’architecture du projet et les points clés pour démarrer le TP. » | Cartographie du flux Angular, des services, de l’API et de MongoDB. |
| TP2 | « Explique-moi le TP2, les endpoints backend déjà fournis, et ce qu’il faut compléter côté Angular pour la pagination, l’upload et la lecture audio. » | Travail sur la bibliothèque, l’import et la lecture authentifiée. |
| TP3 | « On va bosser aujourd'hui sur le tp3, déjà commence par m'expliquer ce qu'il faut faire, et on va compléter progressivement nos fichier plan de travail et rapport ia modele » | Découpage des missions et suivi des modifications et validations. |
| Playlists | « Lorsqu'une playlist a été défini collaborative par un user il faut que les autres quand il viennent sur la playlist ils aient la possibilité d'ajouter des sons eux aussi » | Diagnostic puis correction de la sélection de piste après le chargement tardif de la bibliothèque. |
| Playlists | « J'ai crée une playlist avec un premier utilisateur, je l'ai rendu public mais les autres utilisateurs ne la voit pas. […] faisons pareil aussi avec les deux onglets bibliothèque et playlist […] » | Correction de la découverte et regroupement de la navigation bibliothèque/playlists. |
| Recherche | « Aujourd'hui on va gérer la recherche et la communauté […] ajouter l'option de recherche pour permettre à un user de chercher un son dans son repertoire […] et […] dans les playlist. » | Recherche dans la bibliothèque et dans les playlists. |
| Démonstration | « Alors créer des comptes par exemple 10 comptes. » | Préparation de comptes et de données synthétiques de démonstration ; les accès ne sont pas consignés ici. |
| Bibliothèque | « […] dans la pages bibliothèque ajoute aussi en plus de playlist longlet mes playlist qui vont lister les playlist de l'utilisateur connécté […] » | Ajout de la vue « Mes playlists », limitée au membre connecté. |
| Messagerie | « […] la liste soit ordonnée non pas par ordre alphabétique mais par ordre de discussion […] un peu comme sur whatapps » | Classement des contacts selon l’activité récente. |
| Messagerie | « […] quand la personne t'ecrive elle passe en tête de liste […] un bouton pour te permettre de sortir de la discussion. Enlève le truc de réaction ça ne fait pas beau. » | Actualisation du classement, fermeture de l’affichage de la conversation et retrait des réactions aux messages. |
| Messagerie | « Peut-on ajouter dans la messagerie la […] possibilité de mettre des emojis dans les messages ? » | Ajout d’un sélecteur d’émojis dans le composeur. |
| Messagerie | « […] possibilité pour un utilisateur de pouvoir rechercher le nom de la personne avec qui il souhaite converser. » | Recherche des membres dans la liste des conversations. |
| Compte | « Si un user oublie son mot de passe on doit lui donner la possibilité de le reinitialiser et de le changer afin d'avoir de nouveau accès à son compte. » | Parcours de réinitialisation du mot de passe par courriel. |
| Connexion | « […] donne la possibilité à l'utilisateur de pouvoir voir le mot de passe qu'il saisit avec l'œil qu'on peut cacher ou mettre à découvert […] » | Ajout d’un contrôle accessible pour afficher ou masquer le mot de passe. |
| Design | « Selon toi le design de mon site est propre ? Penses-tu qu'il y'a des trucs à ameliorer encore ? » | Discussion sur la cohérence visuelle, le responsive, l’accessibilité et l’expérience de navigation. |
| Langues | « […] donner la possibilité à l'utilisateur d'afficher le site selon la langue qu'il veut […] français et anglais de base […] aussi des modifs du design […] » | Choix de langue persistant et améliorations d’interface. |
| Documentation | « Le prof a demandé également de soigner notre fichier README aide moi aussi à le bien rédiger. » | Réorganisation du README pour présenter le projet, son installation et ses commandes. |
| Rapport | « […] le fichier report.md devrait contenir le travail effectué […] les choix techniques, les fonctionnalités implémentées, les résultats des tests […] le plan de travail adopté, les prompts utilisés et autres » | Reprise de ce rapport pour présenter l’origine TP, l’évolution, les choix et les validations. |

Ces formulations sont des demandes de l’utilisateur, pas des spécifications
inventées après coup. Le plan de travail contient notamment des échanges
supplémentaires relatifs aux playlists, à la récupération de mot de passe, aux
comptes de démonstration et au README.

## 7. Résultats des tests et validations

Validations exécutées le **30 novembre 2026** :

| Vérification | Résultat |
|---|---:|
| `backend` — `npm test` (`node:test`) | **46 tests réussis, 0 échec** |
| `frontend-starter` — `npm test` (Vitest) | **15 fichiers, 59 tests réussis** |
| `frontend-starter` — `npm run build` | **Réussi** |

Les tests couvrent notamment les contrats API et l’authentification, les
recherches, les règles de visibilité et de contribution, les compteurs de
messages, les erreurs et états de l’interface, les opérations sur les pistes
et playlists, ainsi que l’internationalisation. Les tests backend ne nécessitent
pas de connexion à MongoDB.

### Vérifications manuelles consignées

- Une piste présente sur une page ultérieure a été retrouvée par la recherche ;
  la recherche de playlists et de pistes dans une playlist a également été
  vérifiée.
- Avec des comptes de test distincts, la visibilité privée, publique et
  collaborative a été contrôlée ; l’ajout et le retrait d’une contribution
  collaborative ont été confirmés.
- Un upload de test a affiché une progression intermédiaire, puis la
  confirmation serveur ; la suppression a actualisé la bibliothèque.
- La suppression d’une piste encore utilisée a été refusée, et la piste est
  restée présente.
- Le changement de langue vers l’anglais, sa persistance après rechargement et
  l’absence de débordement horizontal à une largeur de 390 px ont été vérifiés
  dans le navigateur.

Les scénarios de démonstration multi-comptes, statuts HTTP et nettoyage sont
décrits plus en détail dans `PLAN_DE_TRAVAIL.md`.

## 8. Limites et éléments à finaliser avant la remise

- Faire une dernière démonstration dans le navigateur des parcours demandés par
  le professeur et conserver les captures Network nécessaires, notamment pour
  l’upload et la suppression.
- Vérifier les parcours multi-comptes qui restent pertinents pour la version
  finale, notamment les accès aux publications privées et aux conversations.
- Le transport SMTP est testé avec un transport simulé ; un envoi réel de
  réinitialisation n’a pas été validé dans cette série de tests.
- Refaire tests et build après tout changement de code avant la remise.
- Préparer l’explication orale : séparation composant/service/API, contrôle
  serveur des droits, `Blob`/`ObjectURL`, progression d’upload, et différence
  entre tests unitaires et tests d’intégration.

## 9. Documents de référence

- [PLAN_DE_TRAVAIL.md](PLAN_DE_TRAVAIL.md) — journal chronologique, tâches et
  prompts supplémentaires.
- [SUJET_ETUDIANT_TP1.md](SUJET_ETUDIANT_TP1.md),
  [SUJET_ETUDIANT_TP2.md](SUJET_ETUDIANT_TP2.md) et
  [SUJET_ETUDIANT_TP3.md](SUJET_ETUDIANT_TP3.md) — sujets des travaux pratiques.
- [PROJET.md](PROJET.md) — vision et périmètre fonctionnel du réseau musical.
- [API_CONTRACT.md](API_CONTRACT.md) — routes et règles d’accès de l’API.
- [README.md](README.md) — prérequis, configuration et commandes de lancement.
