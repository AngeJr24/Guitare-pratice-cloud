# Music cloud and chat room

Guitar Practice Cloud est une application web de partage et de pratique
musicale. Chaque membre dispose d’une bibliothèque audio personnelle, peut
organiser ses morceaux en playlists et échanger avec la communauté par des
publications et une messagerie privée.

## Fonctionnalités

- **Comptes et profils** : inscription, connexion, modification du profil et
  ajout, remplacement ou suppression de la photo de profil. Un lien de
  réinitialisation permet de retrouver l’accès au compte en cas d’oubli du mot
  de passe.
- **Bibliothèque audio personnelle** : import, recherche par titre ou nom de
  fichier, pagination, écoute protégée et suppression des morceaux.
- **Playlists** : création, renommage, recherche et suppression. Une playlist
  peut être privée, publique ou collaborative. La bibliothèque propose aussi
  une vue « Mes playlists » pour retrouver celles créées par le membre connecté.
  - *Privée* : visible uniquement par son créateur.
  - *Publique* : consultable par les membres connectés.
  - *Collaborative* : les membres connectés peuvent contribuer ; chacun peut
    retirer ses propres morceaux, tandis que le créateur conserve la gestion
    complète de la playlist.
- **Fil social** : publications textuelles et partage de photos ou vidéos,
  réactions, commentaires et contrôle de visibilité.
- **Messagerie privée** : conversations entre membres, indicateurs de messages
  non lus, recherche des membres par nom et actualisation périodique.

Les pistes ajoutées aux playlists restent dans la bibliothèque de leur
propriétaire : elles ne sont pas copiées. Une piste référencée dans une
playlist ne peut pas être supprimée avant d’en avoir été retirée.

## Technologies

- **Frontend** : Angular, TypeScript, RxJS et Vitest.
- **Backend** : Node.js, Express, Mongoose et Nodemailer pour l’envoi SMTP.
- **Base de données** : MongoDB (MongoDB Atlas pour le déploiement utilisé dans
  le cadre du projet).
- **Authentification** : jetons JWT transmis aux routes protégées.

Le navigateur communique avec l’API via `/api`. En développement, le proxy
Angular transmet ces requêtes à `http://localhost:3000`.

## Prérequis

- Node.js 22 ou une version ultérieure ;
- npm ;
- une base MongoDB accessible (voir [ATLAS_SETUP.md](ATLAS_SETUP.md)) ;
- Git et un navigateur récent.

## Installation et lancement

### 1. Configurer et démarrer l’API

Depuis la racine du dépôt, dans PowerShell :

```powershell
cd backend
Copy-Item .env.example .env
```

Ouvrez `backend/.env` et renseignez les valeurs suivantes :

```dotenv
MONGODB_URI=<URI de votre base MongoDB>
JWT_SECRET=<secret local long et aléatoire>
PORT=3000
```

Ne partagez pas le fichier `.env` et ne le versionnez jamais. Il contient des
informations sensibles. Installez les dépendances et démarrez l’API :

```powershell
npm ci
npm start
```

### Activer la récupération de mot de passe par courriel

Le backend envoie les liens de récupération via SMTP. Pour activer cette
fonctionnalité, renseignez dans `backend/.env` `SMTP_HOST`, `SMTP_PORT`,
`SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` et `SMTP_FROM`. Configurez aussi
`PUBLIC_APP_URL` avec l’adresse du frontend (en local :
`http://localhost:4200`). Ne partagez pas les identifiants SMTP et ne les
ajoutez jamais à Git. Sans SMTP configuré, la demande de réinitialisation
retourne une erreur explicite et aucun courriel ne peut être envoyé.

Le lien est aléatoire, à usage unique et valable 30 minutes. Seul son hash est
conservé en base ; l’API donne la même réponse pour une adresse existante ou
inconnue.

L’API est disponible sur `http://localhost:3000`. Pour vérifier qu’elle répond,
ouvrez `http://localhost:3000/api/health` ; une réponse
`{"status":"ok"}` confirme que le serveur fonctionne.

### 2. Démarrer l’application Angular

Dans un second terminal, depuis la racine du dépôt :

```powershell
cd frontend-starter
npm ci
npm start
```

Ouvrez ensuite `http://localhost:4200`. L’API doit rester démarrée dans le
premier terminal.

Pour les démonstrations locales, le backend prépare le compte suivant s’il
n’existe pas encore :

```text
Email : demo@example.com
Mot de passe : Demo1234!
```

Ce compte est réservé au développement et à la démonstration du projet. Ne
réutilisez pas ces identifiants en production.

### Jeu de données de démonstration MongoDB Atlas

L’instance Atlas utilisée pour la démonstration a été peuplée le 28 novembre
2026 avec dix comptes de test, dix courts fichiers WAV synthétiques, des
playlists privées/publiques/collaboratives, une playlist collaborative commune
à dix morceaux, dix publications publiques, deux publications privées et
quatre commentaires et quatre réactions. Ce jeu a été ajouté manuellement à cette
instance : il n’est pas recréé automatiquement au démarrage et ne sera pas
présent dans une autre base. Les identifiants de ces comptes sont communiqués
séparément et ne sont pas enregistrés dans le dépôt.

## Tests et build

Exécutez les commandes dans les dossiers correspondants :

```powershell
cd backend
npm test
```

Dans un autre terminal :

```powershell
cd frontend-starter
npm test
npm run build
```

Les dernières validations consignées (28 novembre 2026) sont de **45 tests
backend réussis**, **53 tests frontend réussis** et un **build Angular réussi**.
Les tests automatisés sont indépendants d’une connexion à MongoDB.

## Stockage et limites principales

- MongoDB conserve les comptes et les métadonnées des contenus.
- Les fichiers audio sont stockés sous `backend/data/uploads/`.
- Les photos de profil et les médias du fil sont stockés sous
  `backend/data/profile-photos/` et `backend/data/media/`.
- Les pistes audio acceptées sont MP3, WAV, OGG et M4A, jusqu’à 25 Mo.
- Les photos de profil acceptées sont JPEG, PNG et WebP, jusqu’à 5 Mo.
- Le fil accepte jusqu’à cinq photos ou vidéos par publication, jusqu’à 25 Mo
  par fichier.

L’accès aux contenus protégés passe par l’API authentifiée. Les fichiers ne
sont pas servis comme des ressources publiques directes. Les détails des
routes, formats, limites et règles d’autorisation sont décrits dans
[API_CONTRACT.md](API_CONTRACT.md).

## Organisation du dépôt

```text
backend/             API Express, modèles MongoDB et tests backend
frontend-starter/    Application Angular et tests frontend
API_CONTRACT.md      Contrat des routes et règles d’accès
PLAN_DE_TRAVAIL.md   Historique des prompts, tâches et validations
REPORT.md            Rapport de cadrage rétrospectif et résultats
PROJET.md             Présentation du périmètre fonctionnel
```

## Documentation du projet

- [PROJET.md](PROJET.md) — vision et périmètre fonctionnel ;
- [API_CONTRACT.md](API_CONTRACT.md) — routes, formats et autorisations ;
- [PLAN_DE_TRAVAIL.md](PLAN_DE_TRAVAIL.md) — prompts, tâches et suivi ;
- [REPORT.md](REPORT.md) — choix d’interface et techniques, découpage et
  résultats des tests ;
- [ATLAS_SETUP.md](ATLAS_SETUP.md) — configuration de MongoDB Atlas ;
- [SUJET_ETUDIANT_TP1.md](SUJET_ETUDIANT_TP1.md),
  [SUJET_ETUDIANT_TP2.md](SUJET_ETUDIANT_TP2.md) et
  [SUJET_ETUDIANT_TP3.md](SUJET_ETUDIANT_TP3.md) — sujets des travaux pratiques.
