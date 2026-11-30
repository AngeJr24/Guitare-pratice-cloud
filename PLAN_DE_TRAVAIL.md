# Plan de travail — des TP au projet Cloud musical et salon de chat

## Objectif du document

Ce plan rassemble la progression depuis les TP1, TP2 et TP3 jusqu’au projet
libre, les principales demandes adressées à l’assistant IA, les décisions
prises, les validations et les points restant à préparer pour la remise. Les
résultats intermédiaires sont conservés comme historique ; le dernier bilan
validé est indiqué séparément ci-dessous.

## État final vérifié — 30 novembre 2026

- **Origine :** le projet s’appuie sur le socle des TP du cours (authentification,
  profil, bibliothèque audio et fiabilisation), prolongé en réseau social
  musical.
- **Périmètre livré :** comptes et profils, bibliothèque audio, recherche,
  playlists privées/publiques/collaboratives, publications multimédias,
  commentaires et réactions aux publications, messagerie privée, émojis dans
  les messages et interface français/anglais.
- **Validation automatisée :** backend, `npm test` — 46 tests réussis ; frontend,
  `npm test` — 15 fichiers et 59 tests réussis ; `npm run build` — réussi.
- **Vérifications navigateur :** scénarios de recherche, visibilité et
  contribution collaborative, progression d’upload, suppression protégée,
  bascule FR/EN persistante et affichage mobile contrôlés. Les détails et les
  limites sont consignés dans `REPORT.md`.
- **Mise à jour des documents :** README, rapport de projet, rapport d’usage de
  l’IA et présent plan harmonisés au 30 novembre.

Les entrées datées plus bas décrivent l’état au moment de chaque étape. Leurs
anciens nombres de tests ne remplacent pas le bilan final ci-dessus.

## À préparer avant la remise

1. Refaire une courte démonstration finale et s’assurer que les captures
   Network de l’upload et de la suppression montrent clairement les méthodes
   (`POST`/`DELETE`), les statuts et, si possible, la progression avant
   confirmation.
2. Vérifier les parcours multi-comptes encore requis pour la démonstration,
   notamment la confidentialité des publications et des conversations.
3. Si la récupération de mot de passe doit être démontrée, configurer SMTP dans
   l’environnement local et vérifier la réception réelle du courriel. Les tests
   automatisés utilisent un transport simulé.
4. Rejouer les tests backend/frontend et le build si le code change après ces
   validations.
5. Préparer l’explication orale des choix techniques et des limites consignées
   dans `REPORT.md` et `RAPPORT_IA_MODELE.md`.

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
- Les flux d’authentification et de profil sont documentés dans
  `RAPPORT_IA_MODELE.md`.
- Le schéma de connexion est disponible dans
  `traces-tp1/schema-flux-connexion-tp1.md` et les captures existantes sont
  conservées dans `captures/`.
- Vérifier uniquement si le professeur exige une capture Network supplémentaire.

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
- Le fonctionnement `Blob` / `ObjectURL`, la pagination et l’upload authentifié
  sont expliqués dans `RAPPORT_IA_MODELE.md`.
- Des captures de pagination, de lecture et d’upload sont présentes dans
  `captures/`. Vérifier leur lisibilité et leur adéquation avec les consignes
  finales du professeur.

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
- Les missions de suppression, de progression d’upload et de tests ciblés sont
  implémentées et leurs résultats sont consignés dans `RAPPORT_IA_MODELE.md`.
- Une capture combinant upload et suppression existe. Pour la preuve finale,
  vérifier si les méthodes `POST`/`DELETE` et une progression intermédiaire
  doivent être rendues plus visibles.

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
- Extrait de la demande : « Implémente la notion de playlist […] chaque utilisateur pourra ajouter les sons déjà uploadés dans sa base personnelle […] privé, public ou collaboratif […] le créateur seul aura le droit de supprimer la playlist définitivement et chaque utilisateur est libre de retirer le son qu'il a lui-même uploadé. »
- “1- J'ai crée une playlist avec un premier utilisateur, je l'ai rendu public mais les autres utilisateurs ne la voit pas. 2-De la même manière qu'on a disposé dans l'onglet fil social les différentes fenêtres, faisons pareil aussi avec les deux onglets bibliothèque et playlist faisons un seul titre dans la barre de navigation et quand on va cliquer dessus on aura une page ou on pourra consulter les deux à l'image de la disposition de fil social”

### Compléments — présentation et expérience utilisateur
- « Fais moi des propositions de noms plus originaux pour le projet »
- « On va peaufiner un peu la messagerie […] la liste […] ordonnée non pas par ordre alphabétique mais par ordre de discussion […] un peu comme sur whatapps »
- « Il faudrait aussi que quand la personne t'ecrive elle passe en tête de liste […] un bouton pour te permettre de sortir de la discussion. Enlève le truc de réaction ça ne fait pas beau. »
- « Peut-on ajouter dans la messagerie la possibilité de mettre des emojis dans les messages ? »
- « On va ameliorer la page de connxion […] pouvoir voir le mot de passe qu'il saisit avec l'oeil qu'on peut cacher ou mettre a decouvert »
- « Selon toi le design de mon site est propre ? Penses-tu qu'il y'a des trucs à ameliorer encore ? »
- « Par rapport à la langue on va donne la possibilité à l'utilisateur d'afficher le site selon la langue qu'il veut […] français et anglais de base […] aussi des modifs du design […] »

### Compléments — préparation de la remise
- « Le prof a demandé à ce que le readme soit : Soigner et doit présenter le projet et ses points les plus originaux »
- « […] le fichier report.md devrait contenir le travail effectué […] les choix techniques, les fonctionnalités implémentées, les résultats des tests […] le plan de travail adopté, les prompts utilisés et autres »
- « Arrange aussi le rapport_Ia modele et le plan de travail pour que je puisse avoir un rendu propre final à envoyer au prof pour que tout soit clean »

---

## Tâches manuelles restantes

- [ ] Vérifier que les captures Network finales montrent les méthodes `POST` et
  `DELETE`, les statuts et, si possible, une progression avant la confirmation.
- [ ] Effectuer les scénarios multi-comptes que le professeur souhaite voir en
  démonstration, notamment la confidentialité des publications et des messages.
- [ ] Configurer SMTP et tester la réception réelle d’un lien uniquement si cette
  fonctionnalité fait partie de la démonstration demandée.
- [ ] Faire la relecture finale des documents et des captures avant l’envoi.

Les validations automatisées à jour sont indiquées dans « État final vérifié »
en tête du document. Les anciennes cases et les nombres associés aux étapes
intermédiaires ont été retirés afin de ne pas être confondus avec le bilan final.

---

## Notes de projet
- Les modifications principales sont dans le frontend Angular, dans `frontend-starter`.
- Le backend ne doit pas être modifié pour les missions principales du TP2.
- Les preuves de validation passent par build, tests et vérification dans le navigateur.
- Il faut toujours conserver des traces dans le rapport IA pour garder la logique de travail visible.

---

## Projet libre — Communauté musicale (Scrum)

### Vision produit — périmètre actuel
Faire évoluer Guitar Practice Cloud en une communauté ouverte à tous les styles
de musique, et pas seulement à la guitare. Les membres pourront partager des
publications textuelles et multimédias, organiser des pistes en playlists et
échanger autour de la musique. L’interface actuelle est identifiée comme
Guitar Practice Cloud et propose le français et l’anglais. La publication
d’audio communautaire n’est pas activée dans le périmètre actuel.

### Décisions initiales prises le 2026-10-14 (historique)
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

### État final des fonctionnalités du projet libre — 30 novembre 2026

| Domaine | Fonctionnalités présentes | État |
|---|---|---|
| Bibliothèque audio | Import, lecture authentifiée, pagination, recherche et suppression protégée. | Implémenté et testé. |
| Playlists | Gestion, recherche, trois visibilités, contributions collaboratives et vue « Mes playlists ». | Implémenté ; règles d’accès testées. |
| Fil social | Publications texte et photo/vidéo, visibilité, modification/suppression, réactions et commentaires. | Implémenté ; la publication d’audio communautaire est désactivée. |
| Messagerie | Conversations privées, recherche des membres, tri par activité récente, compteurs non lus, fermeture d’affichage et émojis dans le texte. | Implémenté ; actualisation périodique des données. |
| Compte et présentation | Profil, photo, récupération du mot de passe, thèmes, français/anglais, formats localisés et adaptation mobile. | Implémenté ; livraison SMTP réelle à valider si exigée. |

### Incrément 1 — Fil et publications texte (historique du cadrage initial)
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

### Mise à jour de clôture — 2026-11-29 au 2026-11-30

**Messagerie et confort de connexion**
- Classement des membres selon l’activité récente de la conversation, avec
  rafraîchissement périodique des compteurs et des conversations.
- Possibilité de fermer la conversation affichée sans effacer l’historique ;
  insertion d’émojis dans le texte des messages.
- Les réactions aux messages ont été retirées à la demande. Les réactions aux
  publications sont conservées comme fonctionnalité distincte.
- Ajout du contrôle accessible pour afficher ou masquer le mot de passe à la
  connexion.

**Langue et présentation**
- Choix français/anglais mémorisé dans le navigateur, avec mise à jour de la
  langue du document, des dates et des nombres.
- Traduction des principaux écrans et de leurs libellés, états et messages.
- Ajustements de navigation, d’affichage mobile et de focus clavier.
- Vérification navigateur : bascule en anglais conservée après rechargement ;
  à 390 px, la page de connexion ne présente pas de débordement horizontal.

**Documents et validation**
- README enrichi pour présenter l’origine TP, le produit et ses fonctionnalités
  distinctives.
- `REPORT.md`, `RAPPORT_IA_MODELE.md` et ce plan harmonisés pour la remise.
- Backend `npm test` : **46 tests réussis**.
- Frontend `npm test` : **15 fichiers, 59 tests réussis**.
- Frontend `npm run build` : **réussi**.
- SMTP réel et dernières captures Network restent à vérifier si requis pour la
  démonstration finale.

**Prompts de cette étape**
- « Il faudrait aussi que quand la personne t'ecrive elle passe en tête de liste […] un bouton pour te permettre de sortir de la discussion. Enlève le truc de réaction ça ne fait pas beau. »
- « Peut-on ajouter dans la messagerie la possibilité de mettre des emojis dans les messages ? »
- « […] pouvoir voir le mot de passe qu'il saisit avec l'œil qu'on peut cacher ou mettre à découvert […] »
- « Par rapport à la langue on va donne la possibilité à l'utilisateur d'afficher le site selon la langue qu'il veut […] français et anglais de base […] »
- « Le prof a demandé à ce que le readme soit : Soigner et doit présenter le projet et ses points les plus originaux »
