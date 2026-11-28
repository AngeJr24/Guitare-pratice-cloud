# Plan de travail — TP1 / TP2 / TP3

## Objectif
Ce fichier sert à garder une trace claire de l’avancement du projet, des validations faites, des prompts IA utilisés, et des étapes restantes. Il permet de reprendre le travail facilement à une prochaine session sans perdre le fil.

---

## État actuel

### Dernière vérification réussie
- Date de dernière mise à jour : 2026-11-28.
- Périmètre actuel : bibliothèque audio personnelle, playlists privées/publiques/collaboratives avec une vue « Mes playlists », profil avec photo, avatars dans la messagerie et le fil social, publications texte/photo/vidéo et messagerie privée.
- Le retrait des téléchargements communautaires ne supprime pas les fichiers ni les documents historiques déjà présents.
- Validation automatisée la plus récente : backend 45 tests réussis ; frontend 53 tests réussis.
- Build Angular : `npm run build` réussi.
- Diagnostic TypeScript 6.0.3 TS5011 corrigé : `rootDir: "./src"` explicite dans `frontend-starter/tsconfig.app.json` ; `npx tsc -p tsconfig.app.json --pretty false`, build Angular et vérification VS Code réussis.
- Vérifications manuelles du 2026-11-28 : recherches, visibilité privée/public/collaborative, ajout/retrait collaboratif, upload avec progression, suppression et refus de suppression d’une piste référencée exécutés dans le navigateur.

### À venir
- Capturer dans DevTools Network une suppression (`DELETE`) et un upload (`POST`) pour le livrable final ; une progression intermédiaire a été observée avec l’automatisation du navigateur.
- Vérifier dans le navigateur l’ajout, le remplacement et la suppression de la photo de profil.
- Vérifier l’affichage des avatars dans les conversations et les publications avec deux comptes.
- Vérifier l’upload et l’affichage d’images/vidéos dans le navigateur.
- Tester la notification de messages non lus et le passage au statut lu avec deux comptes.
- Vérifier les droits de lecture des posts privés et des conversations avec deux comptes.
- Compléter les captures Network de la démonstration finale.
- Configurer les paramètres SMTP locaux et valider la livraison réelle d’un lien de réinitialisation.

---

## TP1 — État

### Fait
- Architecture du projet comprise.
- Flux Angular → service → API → MongoDB compris.
- Authentification implémentée et validée.
- JWT géré côté frontend.
- Routes protégées avec guard.
- Profil utilisateur récupéré et modifiable.
- Rapport IA TP1 structuré.
- Schéma de flux de connexion créé dans `traces-tp1/schema-flux-connexion-tp1.md`.

### À revoir / à consolider
- Vérifier et éventuellement ajouter une capture Network plus propre si nécessaire.
- Vérifier le wording final du rapport IA pour qu’il soit très lisible pour le professeur.
- Vérifier la cohérence entre le rapport IA et les fichiers de code réellement créés.

---

## TP2 — État

### Fait
- Base TP2 mise en place côté frontend.
- Service de pistes validé.
- Pagination de base fonctionnelle.
- Validation des fichiers audio en frontend ajoutée.
- Messages d’erreur et succès ajoutés.
- Upload audio validé côté logique.
- Lecture audio via Blob + ObjectURL ajoutée.
- Build Angular validée.
- Tests de validation audio passés.

### Vérifié
- Le changement de page modifie bien les paramètres `page` et `limit`.
- Le multipart upload contient `audio` et `title`.
- Le flux de lecture audio est bien un blob audio protégé par JWT.
- Le cas de fichier invalide est géré par validation frontend.
- La piste est bien lue uniquement dans le contexte autorisé du frontend connecté.

### À finaliser
- Captures finales ou preuve visuelle si besoin pour le rendu.
- Expliquer clairement le mécanisme Blob / ObjectURL pour le rapport.
- Ajouter les traces IA correspondantes dans le rapport IA.

---

## TP3 — État

### Objectif
Fiabiliser le frontend sans régression des TP1 et TP2, en traitant trois missions :
- suppression de piste avec confirmation, état dédié, notification et actualisation de la liste ;
- progression de l’upload avec états inactif, en cours (pourcentage), réussite et échec ;
- au moins trois tests frontend automatisés, indépendants du backend et de MongoDB.

Le backend fourni reste inchangé pour les missions obligatoires. Consulter `SUJET_ETUDIANT_TP3.md` et `API_CONTRACT.md` avant les modifications.

### Avancement au 2026-10-08
- Sujet TP3 lu et objectifs clarifiés.
- La suppression est déjà reliée au bouton de chaque piste et passe par `TrackService.delete()`. Une confirmation et un rechargement de la liste existent.
- Composant concerné identifié : `TracksPageComponent` gère la confirmation et les états UI ; service concerné : `TrackService` centralise le `DELETE /api/tracks/:id`. Le composant ne dépend pas directement de `HttpClient`.
- Mission 5 complétée côté code : état de suppression qui bloque les doubles clics, SnackBar Angular de succès/erreur, messages adaptés aux erreurs et rechargement après succès comme après échec. Le rechargement revient aussi à la dernière page valide si la suppression vide la page courante.
- Le backend renvoie `404` pour une piste supprimée ou non détenue par l’utilisateur ; le message frontend ne distingue volontairement pas ces cas.
- Compilation Angular après les changements : `npm run build` réussie. Capture combinée fournie et examinée : elle montre l’état final d’upload, les statuts Network `201` et `204`, puis le rechargement de la liste. Les méthodes HTTP ne sont toutefois pas visibles dans la liste des requêtes.
- À l’état initial du TP3, le frontend ne comportait que `track-validation.spec.ts` avec 4 tests ; ce test de validation audio ne couvre pas la suppression.
- Mission 6 : `TrackService.upload()` transmet les événements HTTP et demande le suivi de progression. Angular 22 utilisant Fetch par défaut (sans progression d’upload), `provideHttpClient()` est configuré avec `withXhr()`.
- Le formulaire montre une progression indéterminée si le navigateur ne fournit pas le total ; sinon elle est plafonnée à 99 % pendant le transfert et n’atteint 100 % qu’après le `201` serveur avec l’identifiant de la piste.
- Le backend écrit d’abord le fichier via Multer/diskStorage, crée ensuite les métadonnées, puis répond `201`. En cas d’échec lors de la création des métadonnées, il tente de nettoyer le fichier et renvoie une erreur. Ce contrat est documenté dans `API_CONTRACT.md`.
- Les champs du titre et du fichier ainsi que le bouton sont désactivés pendant l’upload.
- Tests frontend après missions 6 et 7 : `npm test` — 3 fichiers, 9 tests réussis. Les assertions couvrent pagination, upload/progression, erreurs, suppression et actualisation de la liste.
- Pour rendre le script `npm test` exécutable, ajout de `jsdom` comme dépendance de développement et configuration explicite de sa cible de build Angular.
- Build Angular après mission 6 : `npm run build` réussie.
- Capture d’écran du flux réel présente dans `captures/Capture d'ecran network d'un upload et d'une suppression.png`. Elle confirme l’affichage final « Enregistrement confirmé par le serveur : 100 % », un `201`, un `204` et des requêtes de liste ultérieures. Pour rendre la preuve entièrement explicite, garder également une capture du détail des requêtes (méthodes `POST`/`DELETE`) et, si possible, de la progression avant la réponse finale.
- Mission 7 complétée par des tests pour la pagination (`page` et `limit`), la gestion d’échec d’upload et la suppression confirmée suivie du rechargement. Les tests de progression couvrent en plus les options HTTP et l’attente du `201`.
- À la première lecture du sujet, aucun changement TP3 ni aucune validation TP3 n’étaient encore déclarés (historique).

### Prochaines étapes
1. Vérifier dans le navigateur la confirmation, l’état en cours, le SnackBar et la disparition après suppression ; garder une preuve Network.
2. Vérifier l’upload réel dans le navigateur/Network, dont l’événement de progression et la réponse `201`.
3. Compléter la preuve Network avec les méthodes `POST`/`DELETE` visibles et si possible une capture de progression avant 100 %.
4. Compléter le rapport IA avec les résultats et preuves des vérifications manuelles.

---

## Journal de travail

### Session du 2026-11-17 — playlists privées, publiques et collaboratives
- Ajout du modèle `Playlist` et des routes authentifiées de création, consultation, modification, suppression, ajout/retrait de pistes et lecture audio.
- Une playlist privée est réservée à son créateur ; les playlists publiques et collaboratives sont consultables par les membres connectés.
- Le créateur conserve la gestion complète. Les autres membres ne peuvent contribuer que dans une playlist collaborative, avec leurs propres pistes ; ils peuvent retirer leurs propres contributions.
- Les pistes restent dans les bibliothèques personnelles. Une piste déjà référencée ne peut pas être supprimée avant son retrait de ses playlists.
- Ajout de l’écran Angular `/playlists` avec création, choix de visibilité, consultation, édition, ajout/retrait et lecteur audio authentifié.
- La sélection de pistes récupère toutes les pages de la bibliothèque personnelle, sans limiter les membres à la première page.
- Contrat API mis à jour dans `API_CONTRACT.md`.
- Tests : backend `npm test` — 37 tests réussis ; frontend `npm test` — 10 fichiers, 43 tests réussis ; `npm run build` — réussi.
- Vérification manuelle multi-comptes et Network non réalisée dans cette session.
- Suite au retour d’usage : test dédié de la mise en visibilité publique et de la découverte par un autre membre ; ajout d’une navigation unique « Bibliothèque & playlists », avec deux vues internes et redirections conservant `/tracks` et `/playlists`.
- Cause identifiée pour le changement de visibilité : le formulaire d’édition n’était pas lié à un `FormGroup`, donc son `ngSubmit` ne transmettait pas la modification. Le formulaire est maintenant relié à un groupe réactif et un test vérifie l’envoi de la visibilité `public`.
- Validation après correction : backend `npm test` — 39 tests réussis ; frontend `npm test` — 10 fichiers, 44 tests réussis ; `npm run build` — réussi.
- Le test manuel avec les deux comptes reste à effectuer pour confirmer le scénario complet sur MongoDB et dans le navigateur.
- Première proposition responsive pour l’écran étroit : empilement basé sur la largeur du conteneur ; proposition ensuite remplacée pour conserver une présentation plus proche de la bibliothèque audio.
- Prompt : “Ici faut revoir l'affichage on n'arrive pas à bien lire essaie de jouer sur les dimensions pour voiir et que ça garde la reponsivité et aussi n'oublie pas de bien conserver dans notre fichier plan de travail”.
- Prompt : “Je préfère l'affichage d'avant essaie de voir si tu ne peux pas la garder, je veux que l'affichage de ma playlist ressemble a ma bibliothèque audio”.
- Présentation playlist rapprochée de la bibliothèque audio : mêmes proportions de colonnes, dimensions de cartes, espacements et style des lignes ; conservation du passage en une colonne au breakpoint mobile de la bibliothèque.
- Validation après harmonisation visuelle : frontend `npm test` — 10 fichiers, 44 tests réussis ; `npm run build` — réussi. Vérification visuelle dans le navigateur à compléter.
- Prompt : “Les deux boutons sont les problèmes reorganoise leur dsiposition pour que ça s'affiche bien sinon comme proposition tu peux metre l'un au dessus de l'autre”.
- Première correction CSS validée techniquement (44 tests et build), mais l’affichage restait incorrect d’après le retour utilisateur.
- Reprise structurelle du rendu HTML : regroupement explicite des boutons « Enregistrer les réglages » et « Supprimer la playlist » sous les champs, avec empilement permanent ; actions « Écouter » et « Retirer » aussi disposées en colonne, sans dépendance à une requête de conteneur.
- Validation après reprise HTML : frontend `npm test` — 10 fichiers, 44 tests réussis ; `npm run build` — réussi.

### Session du 2026-11-28 — recherche dans la bibliothèque et les playlists
- Prompt : “Hello bro on va vers la derniere phase du projet : Aujourd'hui on va gérer la recherche et la communauté et continue toujours d'ameliorer notre fichier plan de travail. 1- On va ajouter l'option de recherche pour permettre à un user de chercher un son dans son repertoire 2-On va ajouter l'option de recherche aussi dans les playlist.”
- Bibliothèque audio : recherche insensible à la casse sur le titre et le nom de fichier, appliquée côté API avant pagination afin de couvrir tout le répertoire personnel ; terme limité à 100 caractères et échappé comme texte littéral.
- Playlists : recherche par nom/créateur dans les playlists accessibles et recherche par titre/nom du fichier parmi les pistes de la playlist sélectionnée.
- Contrat API mis à jour pour documenter `search` dans `GET /tracks`.
- Validation : backend `npm test` — 40 tests réussis ; frontend `npm test` — 10 fichiers, 47 tests réussis ; `npm run build` — réussi. Vérification visuelle et parcours navigateur à compléter.
- Vérification navigateur : une piste présente seulement sur la page 2 est trouvée par recherche et les résultats affichent la pagination réduite ; recherche playlist « God » et recherche de piste « Oh quelle joie » confirmées sur les données existantes.
- Vérification manuelle multi-comptes : un compte QA temporaire a trouvé la playlist publique et la playlist collaborative du propriétaire, ajouté une piste synthétique (`POST` 200) puis retiré sa contribution (`DELETE` 200).
- Upload synthétique de 7 938 044 octets : progression intermédiaire observée à 53 %, puis `POST` 201 et confirmation 100 %. Suppression de cette piste par l’interface : `DELETE` 204 et liste actualisée.
- Nettoyage vérifié : les deux pistes audio temporaires ont été supprimées, la contribution a été retirée et le compte QA a été supprimé par son adresse unique après vérification de l’absence de pistes/contributions restantes. Aucun morceau ou playlist préexistants n’a été supprimé.
- Vérification de confidentialité : un second compte n’a pas vu la playlist privée temporaire du compte de démonstration ; il voyait toujours les playlists publiques et collaboratives. Le compte QA et la playlist privée temporaire ont ensuite été supprimés ; suppression de la playlist confirmée par `DELETE` 204.
- Suppression protégée : la tentative de supprimer une piste encore référencée par une playlist a renvoyé `DELETE` 409 ; la piste est restée dans la bibliothèque et l’interface a indiqué qu’il fallait d’abord la retirer des playlists.
- Une capture DevTools Network dédiée reste à produire pour la remise ; les requêtes et statuts ont été relevés par l’automatisation du navigateur.
- Prompt : “Je viens de constater un souci et on doit le corriger : Lorsqu'une playlist a été defini collaborative par un user il faut que les autres quand il viennent sur la playlist ils aient la possibilité d'ajouter des sons eux aussi”
- Diagnostic : l’API autorisait déjà l’ajout par un membre dans une playlist collaborative et l’interface affichait les contrôles. En revanche, si les détails de playlist arrivaient avant les pistes personnelles, aucun identifiant n’était sélectionné après le chargement des pistes et le bouton Ajouter restait désactivé.
- Correction : choisir automatiquement une piste disponible lorsque la bibliothèque finit de charger, en conservant la sélection courante si elle reste disponible. Ajout d’un test de régression simulant le chargement tardif et l’envoi de l’ajout par un membre non créateur.
- Validation après correction collaborative : frontend ciblé — 5 tests réussis ; suite frontend complète — 10 fichiers, 48 tests réussis ; `npm run build` — réussi. Backend inchangé depuis les 40 tests réussis ci-dessus.
- Prompt : “Voici ce que je devrais faire au depart que je n'ai pas faire mais avec ton aide, aide-moi à rattraper : Avant de commencer l’implémentation, discutez avec votre assistant IA des fonctionnalités souhaitées, des interfaces proposées, des choix techniques et du découpage ; ajoutez des tests unitaires et rédigez un rapport `REPORT.md`.”
- Rattrapage documentaire : création de `REPORT.md` avec une reconstitution explicitement rétrospective du cadrage, les options UI, l’architecture, le découpage des tâches, les fonctionnalités réalisées, les tests et les vérifications manuelles encore à faire. Aucun échange antérieur n’est présenté comme ayant eu lieu avant l’implémentation.
- Première étape de cadrage accomplie ; les fonctionnalités et leurs tests existaient déjà dans les sessions précédentes. Résultats reportés : backend 40 tests, frontend 48 tests, build Angular réussi.
- Prompt : “Le prof a demandé également de soigner notre fichier README aide moi aussi à le bien rédiger.”
- README restructuré : présentation des fonctionnalités et de leurs règles d’accès, technologies, configuration de MongoDB et JWT, lancement des deux applications, tests, build, stockage, limites de fichiers et liens vers les documents du projet. Ajout d’un avertissement sur les identifiants de démonstration, à réserver au développement.
- Prompt : “Alors créer des comptes par exemple 10 comptes.” Confirmation reçue : utiliser l’instance MongoDB Atlas configurée et créer aussi des morceaux synthétiques, playlists et publications.
- Jeu de démonstration ajouté via l’API : 10 comptes, 10 fichiers WAV synthétiques, 10 playlists personnelles avec les trois visibilités, 1 playlist collaborative contenant les 10 pistes, 10 publications publiques, 2 privées, 4 commentaires et 4 réactions.
- Vérification après création : connexion réussie pour les 10 comptes ; une piste et une playlist personnelle retrouvées par compte ; playlist privée invisible aux autres comptes ; playlist collaborative visible et contenant les 10 contributions. Mot de passe de démonstration communiqué séparément ; aucune donnée d’identification ajoutée aux fichiers versionnés.
- Prompt : “Pour la partie messagerie ajoute aussi la possibilité pour un utilisateur de pouvoir rechercher le nom de la personne avec qui il souhaite converser.”
- Messagerie : ajout d’un champ de recherche qui filtre les membres chargés par prénom/nom, sans distinction de casse ni d’accent ; l’état de la conversation sélectionnée reste indépendant du filtre. Vérification navigateur : résultat unique, message sans résultat et réinitialisation de la recherche confirmés.
- Validation : frontend `npm test` — 11 fichiers, 49 tests réussis ; `npm run build` — réussi ; diagnostics IDE sans erreur.
- Prompt : “Si un user oublie son mot de passe on doit lui donner la possibilité de le reinitialiser et de le changer afin d'avoir de nouveau accès à son compte.”
- Choix confirmé : récupération par courriel via SMTP, configuré uniquement dans `backend/.env`. L’interface propose la demande de lien et le choix d’un nouveau mot de passe ; l’API émet un jeton à usage unique, stocke uniquement son hash et l’expire après 30 minutes.
- Vérification navigateur : les pages de demande de courriel et de lien incomplet s’affichent correctement ; aucune demande réelle n’a été envoyée.
- Validation : backend `npm test` — 45 tests réussis ; frontend `npm test` — 13 fichiers, 52 tests réussis ; `npm run build` — réussi. Les tests utilisent un transport SMTP simulé ; la livraison réelle reste à vérifier après configuration des paramètres SMTP.
- Prompt : “Dans la pages bibliothèque ajoute aussi en plus de playlist longlet mes playlist qui vont lister les playlist de l'utilisateur connécté là il aura accès facilement à ce qui'il a crée”
- Bibliothèque : ajout de l’entrée « Mes playlists », qui réutilise l’écran existant mais ne liste que les playlists dont le propriétaire est le membre connecté. La vue « Playlists » générale et ses résultats partagés restent inchangés ; recherche, création et gestion sont disponibles dans les deux vues.
- Test de régression ajouté pour vérifier que la vue personnelle exclut les playlists créées par d’autres membres. Validation : frontend `npm test` — 13 fichiers, 53 tests réussis ; `npm run build` — réussi ; `git diff --check` sans erreur.

### Session du 2026-10-29 — pivot vers un réseau social musical
- Décision produit : abandonner la copie de sons depuis les publications ; conserver la bibliothèque audio personnelle.
- Fil social : ajout de photos/vidéos (JPEG, PNG, WebP, GIF, MP4, WebM), jusqu’à 5 fichiers de 25 Mo, stockage disque et accès authentifié.
- Messagerie : ajout du modèle Message, des routes membres/conversation/envoi et de l’écran Angular correspondant.
- Retrait des onglets et de la route « Mes téléchargements » ; aucune donnée audio historique n’a été effacée.
- Contrat API et documents de vision actualisés.
- Validation : backend `npm test` — 19 tests réussis ; frontend `npm test` — 22 tests réussis ; `npm run build` — réussi.
- Essais navigateur à deux comptes non réalisés dans cette session.

### Extension — notification des messages non lus
- Le modèle `Message` ajoute `readAt` ; les messages historiques sans ce champ sont aussi comptés non lus.
- `GET /api/messages/unread-counts` fournit le total et les nombres par expéditeur ; l’ouverture d’une conversation marque ses messages entrants comme lus.
- La navigation affiche un badge global et l’écran Messages affiche le compteur par membre ; actualisation toutes les 15 secondes.
- Validation après cette extension : backend 21 tests, frontend 22 tests et build Angular réussis.

### Session du 2026-10-02
- Analyse du TP1 et du TP2.
- Validation des livrables frontend.
- Structuration du rapport IA.
- Création du schéma annoté du flux de connexion TP1.
- Ajout d’une trace de travail dans le fichier de rapport IA.
- Validation des tests et build Angular pour le frontend.
- Vérification du TP2 dans le navigateur et validé.
- Ajout d’un petit polish design sur la page de bibliothèque audio.

### Session du 2026-10-08 — TP3
- Complétion de la suppression (mission 5) avec état d’attente, SnackBar et gestion des réponses API.
- Ajout du suivi de progression de l’upload (mission 6), confirmation `201` avant 100 % et tests dédiés.
- Ajout des scénarios frontend de pagination, erreur d’upload et suppression/actualisation (mission 7).
- Vérification : `npm test` (3 fichiers, 9 tests) et `npm run build` réussis.
- Capture Network examinée : résultat final d’upload et statuts `201`/`204` visibles ; méthodes et progression intermédiaire à rendre plus explicites.
- Tests backend `npm test` : 2 tests réussis (health sans MongoDB et schémas Mongoose).

### Session du 2026-10-23 — premières publications audio communautaires (approche remplacée)
- Extension du modèle `Post` avec métadonnées audio (`audio.name`, `type`, `size`, `storageName`) et validation de publication avec texte seul, audio seul ou les deux.
- Première approche : upload de fichier directement depuis le formulaire du post.
- Cette approche a été remplacée par la règle métier précisée ensuite : l’audio d’une publication doit être choisi parmi les imports personnels de « Mes tracklists ».
- Stabilisation du setup test Angular/Vitest du repo : activation du compilateur JIT et sécurisation des accès `document` / `confirm` pour les tests sans navigateur complet.

### Session du 2026-10-23 — tracklist communautaire et téléchargements (idée abandonnée le 2026-10-29)
- Ajout du concept de `tracklist` divisée en deux catégories : `uploaded` (fichiers directement importés) et `downloaded` (fichiers récupérés depuis la communauté).
- Backend ajouté : `GET /api/tracklists` renvoie les listes séparées, `GET /api/tracks?scope=uploaded|downloaded` filtre par catégorie, `POST /api/posts/:id/download` ne permet que les posts publics et ajoute automatiquement le son dans la tracklist du téléchargeur.
- Modèle `Track` enrichi avec `category`, `sourceType`, `downloadedFromPostId` et `downloadedFromUserId` pour distinguer les uploads directs des téléchargements communautaires.
- Contrôle de sécurité ajouté : les posts privés refusent les téléchargements et renvoient `403` avec un message explicite.
- Validation exécutée : `cd backend && npm test` et `cd frontend-starter && npx vitest run src/app/shared/services/track.service.spec.ts src/app/components/tracks-page/tracks-page.spec.ts src/app/shared/services/community.service.spec.ts src/app/components/community-page/community-page.spec.ts` → backend 9/9 OK, frontend 12/12 OK.

Cette fonctionnalité a été retirée du périmètre le 2026-10-29. Les lignes
ci-dessus décrivent l’historique de travail et non le comportement actuel.

---

## Prompts IA utilisés

### TP1
- “Explique-moi l’architecture du projet et les points clés pour démarrer le TP.”
- “Explique-moi le flux Angular → service → API → MongoDB du TP1.”

### TP2
- “Explique-moi le TP2, les endpoints backend déjà fournis, et ce qu’il faut compléter côté Angular pour la pagination, l’upload et la lecture audio.”

### TP3
- “On va bosser aujourd'hui sur le tp3, déjà commence par m'expliquer ce qu'il faut faire, et on va compléter progressivement nos fichier plan de travail et rapport ia modele”
- “Fais moi les test necessaires avec les détails expliquer et nos fichier plan de travail et rapport mis à jour”

### Playlists — 2026-11-17
- “playlist mais je t'explique”
- “1-Implémente la notion de playlist, chaque utilisateur pourra créer une playlist et y ajouter les sons déjà uploadés dans sa base personnelle, il pourra définir un nom pour sa playlist, et la supprimer ou ajouter un son a n'importe quel moment. 2- Il peut décider de la rendre privé (visible par lui seul), public (visible par tous le monde en mode consultation écoute simple) ou en mode collaboratif(c'est à dire public pour tous les user et en plus chaque user connecté pourra lui aussi ajouter des sons à la playlist) 3- Pour le mode collaboratif, le créateur seul aura le droit de supprimer la playlist définitivement et chaque utilisateur est libre de retirer le son qu'il a lui même uploadé 4- Mets à jour notre fichier plan de travail en notant chaque prompt et mettre les acti”
- La fin de ce prompt étant tronquée, la mise à jour du journal consigne les actions effectivement réalisées et les validations, sans compléter la demande manquante par supposition.
- “1- J'ai crée une playlist avec un premier utilisateur, je l'ai rendu public mais les autres utilisateurs ne la voit pas. 2-De la même manière qu'on a disposé dans l'onglet fil social les différentes fenêtres, faisons pareil aussi avec les deux onglets bibliothèque et playlist faisons un seul titre dans la barre de navigation et quand on va cliquer dessus on aura une page ou on pourra consulter les deux à l'image de la disposition de fil social”

---

## Tâches manuelles restantes

- [x] Ouvrir le navigateur et tester le flux TP2 de bout en bout.
- [x] Vérifier le Network pour la pagination et l’upload.
- [x] Vérifier la lecture audio en mode Blob / ObjectURL.
- [ ] Préparer les captures finales si nécessaires.
- [x] Finaliser le rapport IA TP2 avec les preuves de validation.
- [x] Lire le sujet TP3 et relever l’état initial des missions dans le code.
- [x] Compléter la suppression avec état en cours, notifications et gestion d’erreur.
- [x] Fournir une capture Network combinant upload et suppression.
- [ ] Rendre les méthodes `POST`/`DELETE` visibles dans Network et capturer la progression avant la réponse finale.
- [x] Ajouter l’affichage de progression de l’upload, le verrouillage des contrôles et la confirmation `201` avant 100 %.
- [ ] Vérifier l’upload réel dans le navigateur/Network et conserver une preuve.
- [x] Ajouter au moins trois tests frontend ciblés, indépendants du backend.
- [x] Exécuter `npm test` (3 fichiers, 9 tests) et `npm run build`.
- [x] Exécuter les tests backend disponibles : 2 tests réussis.
- [ ] Compléter les preuves Network détaillées de suppression et d’upload progressif.
- [ ] Compléter le rapport IA TP3 avec les résultats des vérifications manuelles.

---

## Notes de projet
- Les modifications principales sont dans le frontend Angular, dans `frontend-starter`.
- Le backend ne doit pas être modifié pour les missions principales du TP2.
- Les preuves de validation passent par build, tests et vérification dans le navigateur.
- Il faut toujours conserver des traces dans le rapport IA pour garder la logique de travail visible.

---

## Projet libre — Communauté musicale (Scrum)

### Vision produit
Faire évoluer Guitar Practice Cloud en une communauté ouverte à tous les styles
de musique, et pas seulement à la guitare. Les membres pourront partager des
publications textuelles et audio, découvrir celles des autres et échanger autour
de la musique. Le nom et l’identité visuelle du projet seront choisis plus tard.

### Décisions prises le 2026-10-14
- Chaque personne doit avoir un compte pour accéder à la communauté et interagir.
- Les publications pourront contenir du texte, un audio, ou les deux.
- Une publication pourra être publique ou privée.
- Les publications publiques seront visibles uniquement par les membres connectés.
- Une publication privée ne sera visible que par son auteur.
- Le MVP inclura un fil commun, les likes et les commentaires.
- Les abonnements, messages privés et playlists sont reportés après le MVP.
- La bibliothèque privée existante est conservée.
- La publication audio est reportée au prochain Scrum ; la fonctionnalité texte
  reste la priorité de l’incrément actuel.
- Le développement se fera progressivement : une fonctionnalité à la fois, tests
  et validation avant de commencer la suivante.

### Règles Scrum retenues
- Découper le produit en incréments verticaux utilisables, de l’API jusqu’à l’écran.
- Pour chaque incrément : préciser les critères d’acceptation, analyser les fichiers
  concernés, implémenter uniquement le périmètre choisi, puis tester.
- Corriger les échecs et faire valider le résultat avant de passer au prochain incrément.
- Mettre à jour ce plan et le rapport IA après chaque fonctionnalité.
- Ne pas considérer une fonctionnalité terminée sans ses tests et une vérification
  du parcours utilisateur correspondant.

### Definition of Done pour chaque fonctionnalité
- Les critères d’acceptation sont satisfaits.
- Les règles d’accès et la validation des entrées sont vérifiées côté backend.
- Les tests ciblés concernés passent ; le build frontend passe si le frontend est touché.
- Le parcours est vérifié manuellement lorsque cela est pertinent.
- Les erreurs sont affichées clairement et aucune fonctionnalité existante ne régresse.
- Le contrat API et le rapport IA sont mis à jour si la fonctionnalité les concerne.

### Backlog produit priorisé

| Ordre | Fonctionnalité | Critères d’acceptation résumés | État |
|---|---|---|---|
| 1 | Fil social multimédia | Un membre publie texte, piste personnelle, photos ou vidéos ; les droits de lecture sont contrôlés. | Implémenté côté API et Angular ; tests automatisés réussis, parcours navigateur restant |
| 2 | Gestion et visibilité des publications texte | L’auteur modifie ou supprime son post et choisit public/privé ; les autres ne voient que les posts publics. | Implémenté ; tests automatisés et parcours navigateur de l’auteur OK ; isolation à confirmer avec deux comptes |
| 3 | Messagerie privée | Choisir un membre, charger l’échange entre les deux participants et envoyer un texte. | Implémenté côté API et Angular ; test multi-comptes restant |
| 4 | Likes | Un membre peut aimer puis retirer son like ; le compteur et son état sont cohérents. | À faire |
| 5 | Commentaires | Un membre peut lire et ajouter un commentaire sur un post auquel il a accès. | À faire |
| 6 | Identité et présentation | Choisir un nom, adapter l’identité de l’application et préparer une démonstration complète. | À faire |
| 7 | Playlists privées, publiques et collaboratives | Créer, renommer et supprimer une playlist, ajouter une piste personnelle et appliquer les droits de visibilité et de contribution. | Implémenté côté API et Angular ; tests automatisés réussis, validation navigateur à faire |

### Incrément 1 — Fil et publications texte (audio reporté au prochain Scrum)
**Objectif produit corrigé le 2026-10-14 :** un membre connecté peut publier du
texte seul, un audio seul, ou les deux. Il faut fournir au moins l’un des deux.
Le fil affiche l’auteur et la date, et permet d’écouter l’audio. L’audio doit
réutiliser les formats et la limite de 25 Mo déjà appliqués à la bibliothèque.
Dans le périmètre initial, les posts étaient publics aux membres connectés ;
la confidentialité a ensuite été ajoutée dans l’incrément 2.

**Déjà implémenté :** modèle MongoDB `Post` lié à l’auteur ; `POST /api/posts`
pour les textes ; `GET /api/posts` paginé et trié du plus récent au plus ancien ;
écran Angular de publication textuelle et fil avec auteur/date.

**Correctif de publication (2026-10-14) :** le formulaire Angular associait
`(ngSubmit)` à une balise `<form>` qui n’était pas reliée à un `FormGroup`. La
soumission native du navigateur rechargeait la page sans appeler `publish()` ;
aucun `POST` n’était donc envoyé. La balise est maintenant liée au groupe
réactif. Le test navigateur a confirmé `POST /api/posts` en `201`, puis le
rechargement `GET /api/posts` en `200` avec le post affiché.

**Décision de planification :** l’audio des publications ne sera pas développé
dans le Scrum actuel ; il est reporté au prochain Scrum. Cette décision décale
la réalisation de l’objectif multimédia, sans changer la vision produit : à
terme, une publication pourra contenir du texte, un audio, ou les deux.

**Reste à faire au prochain Scrum :** audio associé aux publications, possibilité
de publier un audio seul, endpoint de lecture audio communautaire et tests
automatisés et manuels correspondants. Les fonctionnalités de gestion et de
visibilité du texte sont déjà implémentées dans l’incrément séparé ci-dessous.

**Fichiers principaux :** `backend/src/models/Post.js`, `backend/src/app.js`,
`backend/test/api.test.js`, `API_CONTRACT.md`,
`frontend-starter/src/app/components/community-page/`,
`frontend-starter/src/app/shared/models/community-post.model.ts` et
`frontend-starter/src/app/shared/services/community.service.ts`.

**Tests automatisés :**
- `npm --prefix backend test` — 5 tests réussis, dont schéma, authentification
  obligatoire et refus des textes vides/trop longs ;
- `npm --prefix frontend-starter test` — 5 fichiers et 12 tests réussis, incluant
  un test de régression pour la soumission du formulaire ;
- `npm --prefix frontend-starter run build` — build Angular réussie.

**Vérification manuelle effectuée :** publication d’un texte dans le navigateur,
réponse `201`, rechargement du fil en `200` et post visible après insertion dans
la base configurée. Le test a créé le post de diagnostic « Test de publication
apres correction du formulaire » pour le compte connecté. L’accès non connecté
est protégé par le guard ; la validation manuelle des autres parcours reste à
faire.

**Statut de la partie texte :** backend, 5 tests réussis ; frontend, 5 fichiers
/ 12 tests réussis ; build Angular réussie ; publication navigateur confirmée.
Cela ne valide pas encore la fonctionnalité audio.

**Prochain Scrum :** cadrer puis implémenter l’audio des publications : texte et
audio facultatifs (au moins l’un requis), stockage et lecture authentifiée,
tests ciblés, puis validation du parcours multimédia dans le navigateur.

### Incrément 2 — Modifier, supprimer et choisir la visibilité (texte)
**Périmètre :** l’auteur peut modifier le texte de son post, le rendre public ou
privé, et supprimer son post après confirmation. Les autres membres ne voient
que les posts publics ; chaque auteur voit également ses propres posts privés.
Les règles de propriété sont contrôlées par l’API, pas seulement par l’interface.

**Tests automatisés :** `npm --prefix backend test` — 9 tests réussis, dont
authentification, validation de visibilité, filtre du fil selon l’utilisateur
et vérification que modification/suppression incluent l’auteur dans le filtre
MongoDB. `npm --prefix frontend-starter test` — 5 fichiers, 16 tests réussis.
`npm --prefix frontend-starter run build` — réussie.

**Vérification navigateur :** l’auteur a modifié un post, l’a rendu privé puis
public à nouveau, et a supprimé un post temporaire après confirmation. La
publication de diagnostic existante a été remise en public ; le post temporaire
créé pour tester la suppression a bien disparu. Le test avec un second compte
pour vérifier l’isolation d’un post privé reste à faire. La suppression efface
le document dans MongoDB et ne peut être annulée.

### Session du 2026-10-23 — interface Angular tracklist et téléchargement
- « Mes tracklists » correspond strictement aux morceaux que le membre a importés lui-même ; « Mes téléchargements » contient les copies récupérées auprès des autres membres.
- Le formulaire demande le type de publication : texte, audio, ou audio accompagné d’un texte. Pour les deux modes audio, seule une piste issue de « Mes tracklists » est proposée ; les téléchargements d’amis ne peuvent pas être republiés depuis ce sélecteur.
- La bibliothèque affiche ces deux catégories avec pagination : « Mes tracklists » (uploads directs, y compris les pistes historiques sans catégorie) et « Mes téléchargements ».
- Une publication audio publique d’un autre membre propose « Ajouter à Mes téléchargements ». L’API crée une copie appartenant au membre, et l’interface indique le résultat. Les publications privées n’affichent pas l’action et l’API refuse quand même la requête avec `403`.
- L’écoute du son communautaire est chargée via `HttpClient` avec l’intercepteur JWT, puis lue depuis un `ObjectURL`. Les URL sont libérées à la destruction du composant.
- Le fichier source ne peut pas être supprimé tant qu’une publication le référence (`409`) ; supprimer le post ne supprime pas la piste personnelle. Les copies téléchargées restent autonomes après suppression du post source.
- Documentation actualisée dans `API_CONTRACT.md` et `PROJET.md`.
- Validations : backend `npm test` — 12 tests réussis ; frontend ciblé — 18 tests réussis ; `npm run build` — réussie.
- À faire avant de clore l’incrément : test navigateur authentifié avec deux membres, téléchargement public, refus privé, présence/lecture de la copie dans « Mes téléchargements » et suppression de la publication source.

### Correction de règle métier du 2026-10-23
- Clarification demandée : les téléchargements faits chez les amis restent dans « Mes téléchargements » et ne sont pas des « Mes tracklists ».
- Le formulaire de publication présente maintenant le choix explicite « Un texte », « Un audio » ou « Un audio accompagné d’un texte ».
- Les posts audio ne peuvent utiliser qu’un audio importé par l’auteur dans « Mes tracklists » ; contrôle appliqué dans le frontend et vérifié à nouveau par l’API, avec compatibilité des anciens uploads.
- Contrat API et libellés des écrans précisés en conséquence.
