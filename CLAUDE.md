# Mon baromètre 2027

Sous-titre (aussi meta description) : « Décrypter les programmes, mesure par mesure, et découvrir de quel candidat on se sent le plus proche. » Anciens noms : « Pour ou contre ? Présidentielle 2027 », « Qui propose quoi ».

Application web d'une seule page (un seul fichier `index.html`, ~190 Ko, sans build ni dépendance). Elle aide les citoyens à comprendre les programmes des candidats et ce que chaque mesure changerait, avec des sources. Projet personnel, en français. Positions recoupées au 8 novembre 2026 ; liste des candidats mise à jour le 11 décembre 2026.

## Objectif
1. Naviguer par thème (8) ou par candidat (15), chaque position avec sa source.
2. Baromètre pour/contre aveugle (44 mesures, réponses Pour, Contre ou Sans avis ; « Sans avis » ne compte pas dans le résultat ; candidats non nommés pendant les choix) qui indique quel candidat est le plus proche des convictions de la personne. **Jamais une recommandation de vote.**
3. Objectif principal : expliquer chaque mesure en langage simple, avec des sources officielles, et dire ce qu'elle changerait par rapport à la situation actuelle. Public visé : des adultes dès 18 ans, sans culture technique.

## Règles éditoriales (à ne pas casser)
- **Équilibre** : même structure de fiche pour tous les candidats, ordre alphabétique par nom, couleurs de parti appliquées de la même façon, aucun jugement.
- **Chaque fait a une source** (`S[id]`). Un fait sans source va dans l'encadré « À savoir » (source vide `""`), jamais dans le corps des fiches.
- Deux types de source : `"p"` = presse ou officiel (pastille pleine), `"c"` = comparateur ou think-tank (pastille en pointillés).
- **Dire les lacunes** : « non chiffré ici », « dépend du projet », données anciennes signalées (ARS 2011, centres de santé 2021, règles de vote UE non sourcées).
- Un « calcul indicatif » est une opération simple sur des chiffres cités, et doit être étiqueté ainsi.
- Pas de photo de personnalité publique téléchargée sur le web : seule l'éditrice fournit les photos. `PH` contient depuis le 11 décembre 2026 les 15 photos qu'elle a fournies (data URI JPEG 136 px, recadrage carré identique centré sur le visage). Chaque photo est créditée dans « Crédits photo » (`#credits-photo`, rubrique À propos). Si un candidat n'a pas de photo, revenir aux initiales pour tous.
- Texte en français, phrases courtes, pas de jargon sans définition. Pas de « tu » ni « vous » dans les fiches ; formulation impersonnelle. Ailleurs (baromètre, résultat, pied de page) : vouvoiement (choix de Lara, 12 déc. 2026). Seuls les appels au partage (story, « Partager le site », og/twitter description, `SITE_TXT`) tutoient.

## Structure de `index.html`
Repères par nom (les numéros de ligne bougent) :
- `THEMES`, `TS` : 8 thèmes et leurs noms courts.
- `S` : sources `S[id] = [libellé, url, "p"|"c"]`. `srcChips("id1,id2")` affiche les pastilles.
- `C` : 15 candidats (attal, batho, becht, glucksmann, lepen, lisnard, melenchon, philippe, polony, retailleau, riner, roussel, tondelier, villepin, zemmour), ordre alphabétique par nom (de Villepin rangé à V). Champ optionnel `maj` : date de recoupement affichée dans la fiche (défaut « 8 novembre 2026 »). `PC` : couleur et nom court du parti. `PH` : photos (data URI, voir règles éditoriales).
- Les textes qui comptent les candidats utilisent `C.length` (accueil, baromètre).
- `P` : 44 mesures au baromètre, ajoutées par `prop(id, theme, texte, positions)`. Répartition validée par Lara le 12 décembre 2026 : 6 questions pour retraites, santé, éducation, sécurité, immigration et économie, 4 pour écologie et institutions. Huit mesures sont sorties du baromètre (`OUT`, gardées dans `PX`) : leur explication reste visible sous « Pour aller plus loin, hors baromètre » (`outCard()`), dans la liste de l'accueil et dans la recherche.
- Réponses : `state.ans[id]` vaut 1, -1 ou 0 (« Sans avis »). `answered()` ne compte que ±1 (calcul) ; `responded()` compte aussi les « sans avis » (progression).
- Page de résultat (`resView()`, demandes de Lara du 12 décembre 2026) : calcul = taux d'accord sur les positions comparées (réponse pour/contre ET position documentée) ; « sans avis » et mesures sans position ne comptent ni pour ni contre ; seuil `RMIN` = 5 positions comparées (ou moins si peu de réponses) pour être classé, sinon « Non classés ». Liste unique (`candRow()`) : rang, taux, ✓/✕, sans avis ; dépliée : accord par thème, désaccords, accords, mesures sans avis. Puis volet « Mesure par mesure » (`mesView()`). La grille « Par thème, les 3 premiers » (`themeGrid()`, gardée dans le code) n'est plus affichée depuis le 12 déc. (doublon de l'accord par thème de chaque candidat).
- « Recommencer le baromètre » (`restartBox()`, demande de Lara du 12 décembre 2026) : en haut des questions, en haut du résultat et en bas des questions, dès qu'une réponse existe. Confirmation dans la page (pas de fenêtre), puis effacement des réponses (`prog2027-reponses`) et retour aux questions ; le choix de version est conservé. Les réponses restent sinon gardées d'une visite à l'autre.
- Fiche candidat : en tête de chaque thème, ses positions sur les mesures du baromètre (`baroPos()` : ✓ Pour en violet, ✕ Contre en rouge, nombre de mesures sans position connue) ; toucher une ligne ouvre l'explication de la mesure.
- Matrice candidats × thèmes (`matrixView()`, route `#matrice`, demande de Lara du 12 décembre 2026, remplace le « Profil par thème » jugé illisible) : candidats en lignes, thèmes en colonnes (noms verticaux), une case par thème à 4 niveaux (`mxLevel` : positions sourcées de la fiche + questions du baromètre documentées ; 0, 1-2, 3-4, 5 et plus), légende courte, une phrase de limite. Variante `MXV` = "c" (choix de Lara : cases nuancées avec le nombre de positions écrit, phrase de lecture en haut). Accès : pastille « Vue d'ensemble » de la barre Candidats, bouton sous « 15 candidats » de l'accueil, lien dans chaque fiche. Toucher une case ouvre la fiche au thème. Arrivé ainsi, un bouton fixe « ← Vue d'ensemble » (`mxBack()`, `state.fromMx`) reste en bas des fiches et des thèmes ; les noms de thèmes en tête de la matrice ouvrent la page du thème.
- Page d'un thème (demande de Lara, 12 déc. 2026) : commence par « Qui se positionne, mesure par mesure » (`cmpBlock()`) : pour chaque mesure du baromètre du thème, barre de répartition, candidats Pour (couleur du site), Contre (rouge, `--no`, choix de Lara), position non connue ; toucher un nom ouvre la fiche au thème. Toucher l'intitulé d'une mesure ouvre son explication (`data-measure`). Les textes candidat par candidat sont repliés dans « Le détail des programmes » (`#tdet`).
- Retour « J'ai compris / Je n'ai pas compris » (`crBlock()`, fin de chaque « Comprendre cette mesure ») : un retour par mesure et par navigateur (`localStorage` `prog2027-compris`), envoyé à GoatCounter comme événement `compris/<id>` ou `incompris/<id>`. Affiché seulement sur le site publié ou en fichier local (`CR_ON`), pas dans l'artefact. « Je n'ai pas compris » propose le formulaire Tally avec `?mesure=<id>` (champ caché `mesure` à créer dans Tally).
- `EX[id] = {now, change, how}` : listes de `[texte, "src1,src2"]`. `EXH[id] = {bref, key:[[valeur, libellé],…], table?, clair, moi:[…]}`.
  - `clair` : explication en langage simple (2-3 phrases).
  - `moi` : « Pour moi, concrètement », 2 à 4 puces d'impact. Masqué quand `CQ[id]` existe (fusion demandée par Lara le 12 déc. 2026, doublon) ; gardé dans le code.
  - Le détail technique (`bref`, chiffres clés, `now`, `change`, `how`, À savoir) est dans un volet replié « Chiffres officiels, situation actuelle et sources ».
- Carte d'une mesure (demande de Lara, 12 déc. 2026) : hors baromètre, toucher une mesure (`data-measure` : fiches, comparaison, liste de l'accueil) ouvre une carte par-dessus la page (`openSheet()`, `sheetHtml()`, `#sheet`) : qui est pour (violet) ou contre (rouge), puis `explainBlock` ouvert, puis « Donner mon avis dans le baromètre ». Fermeture par ×, fond, Échap ou bouton retour (entrée d'historique `history.pushState({sheet})`, `popstate`). Dans le baromètre, `data-measure` garde l'ancien comportement (aveugle).
- `CQ[id] = {bref:[phrases], pour:[texte, src], contre:[texte, src], rows:[[catégorie, sens, texte, src, qui, srcQui?], …]}` (demande de Lara, 12 déc. 2026) : bloc « Ce que cela changerait pour vous » (`cqBlock(id)`, dans `explainBlock` juste après « En clair », donc sous « Qui est pour, qui est contre » dans la carte d'une mesure). Pour les 44 mesures : ce que défend une personne pour et une personne contre, puis 2 à 4 effets concrets (impôts, pouvoir d'achat, services publics, recettes, dépenses ou déficit de l'État, personnes concernées). Sens (`CQP`) : `up` ↑ hausse, `down` ↓ baisse, `eq` = inchangé, `nc` ? non chiffré, `info` i repère ; couleur neutre, jamais de jugement. Chaque chiffre est sourcé ; sinon « non chiffré ici » avec source vide, jamais d'extrapolation. Une nouvelle mesure doit avoir son `CQ`. `bref` (demande de Lara, 12 déc. 2026, pour un lecteur non averti) : encart « En bref, pour vous » en tête du bloc, 2 à 3 phrases simples au vouvoiement, presque sans chiffres et sans fait qui ne soit pas sourcé plus bas ; les effets suivent sous « Dans le détail, chiffres sourcés ». `qui` s'affiche « Concerne : … » en violet (catégories concernées). Beaucoup de lignes sont des « Repère » (`info`) tirés de sources officielles vérifiées (COR, DREES, Unédic, Insee, Cour des comptes, CRE…) ; écartés : Institut Montaigne 2022, chiffres étrangers, chiffrages de partis ou d'associations. La page `/mesures/<id>/` (tools/seo/build.js) affiche bref, pour/contre et lignes à la place de « Pour moi ».
- `explainBlock(id)` rend le bloc, `propCard(p)` la carte d'une mesure, `homeView()` l'accueil.
- Retour arrière (contrôle de fluidité du 12 déc. 2026) : chaque page retrouve sa position de défilement (`keepY()` la garde dans `history.state.y`, `route()` la rétablit ; `go()` d'une page vers elle-même repart en haut du contenu).
- Routage par hash ASCII : `#accueil` (défaut), `#t-<theme>`, `#c-<candidat>`, `#p` (baromètre). Fonctions `route()` et `go()`.
- État : `state = {view, theme, cand, hidden, filterOpen, sub, ans}`. `localStorage` : `prog2027-reponses` et `prog2027-theme` (toujours en try/catch).
- `INST` et `instBlock()` : encart de l'accueil « Après l'élection : le président ne décide pas seul » (gouvernement, vote des lois, majorité), sourcé comme les fiches.
- Pied de page : « À savoir » (`#limites`) puis « À propos et mentions légales » (`#a-propos`). Aucun nom affiché (choix de Lara : initiative citoyenne, éditeur particulier non professionnel). Texte « Qui a fait ce site ? » version A, registre soutenu ; mentionne l’appui d’outils d’IA sans nommer Claude ni Anthropic. Contact : formulaire Tally https://tally.so/r/jeBMNa (bouton « Proposer une amélioration »).
- Accueil : bloc « Les dates clés » (`KEYDATES`, `datesBlock()`) juste sous l'en-tête, avec compte à rebours. Pied de page replié en deux volets (`#d-limites`, `#a-propos`), ouverts par `openFold()` quand on y saute.
- Étiquettes latérales à droite (ordinateur seulement ; masquées sur téléphone ≤ 640 px depuis le 12 déc., où la note 1 à 5 est en bas du résultat, `.avis-line`) : « Sommaire » (`#toc-tab`, `buildToc()`, libellés de l'accueil dans `NAMES`, saut par `tocGo()` qui garde la barre affichée) et « Mon avis » (`#fb-wrap`, note 1 à 5 vers Tally `?note=N`, champ caché `note` à créer dans Tally ; masquable, choix gardé dans `localStorage` `prog2027-avis-masque`).
- Recherche locale (`searchSite()`, index `buildIndex()` : candidats, thèmes, mesures, positions, pages ; `norm()` sans accents, `SYN` synonymes, `lev()` tolère 1 à 2 fautes). Ouverte par la loupe `#srchbtn` (remplace le lien « Limites » de l'en-tête) et le Sommaire (le champ de l'accueil a été retiré le 12 déc., doublon de la loupe). Résultat de position : `pendingJump` puis `tocGo()` vers `sec-<thème>`.
- Haut de l'accueil (choix de Lara, 12 déc.) : sous le `<h2>`, trois tuiles `.uses` qui disent à quoi sert le site : « Faire le baromètre » (mise en avant, `#p`), « Comprendre les mesures » (`data-uses="h-mes"` : ouvre la liste et y saute), « Préparer son vote » (`#vote`). Elles remplacent le paragraphe et le bouton de l'en-tête.
- Accueil (choix de Lara, 12 déc.) : thèmes en bandeau de pastilles « Explorer par thème » (`.thband`) juste sous l'en-tête, puis dates clés, candidats, « Partager le site », « Comprendre une mesure », encart institutions (paragraphe replié).
- Simplification téléphone (validée par Lara le 12 déc.) : encart 18-25 ans de l'accueil supprimé (doublon des tuiles), « Légende des sources » déplacée en tête de « À savoir » (`#legend-li`), baromètre titré « 44 mesures, pour ou contre » avec une ligne de version (`.vline`) et une phrase d'introduction, barre « Voir mon résultat » (`#stick`) masquée tant qu'aucune réponse, résultat titré « Mon résultat » avec une phrase d'introduction.
- Accueil sur téléphone (≤ 640 px) : paragraphe 18-25 ans masqué, dates en une carte, thèmes en noms courts (`TS`), candidats en bandeau horizontal (`.tiles.cands`).
- Mesure d'audience GoatCounter (compte de Lara : https://monbarometre2027.goatcounter.com) : script injecté seulement si le domaine est celui du site publié (`GC_HOSTS`), jamais dans l'artefact ni en local ; chaque route `#…` compte comme une page (`gcCount()`). Rubrique « Données personnelles » mise à jour en conséquence (le texte de l'artefact, sans GoatCounter, n'a pas cette phrase).
- Partage (demande de Lara, 12 déc. 2026, pour toucher les 18-25 ans) : tout est fabriqué dans le navigateur, rien n'est envoyé ni enregistré ; le lien partagé est toujours `SITE` (https://monbarometre2027.fr/), même depuis l'artefact.
  - Mesure : bouton rond `.shm` (`shareMBtn()`) en haut à droite de chaque carte (`.qrow`), partage natif (`navigator.share`) sinon lien copié + lien WhatsApp. Lien profond `#m-<id>` : `route()` ouvre le baromètre sur la mesure, explication dépliée, sans la carte de choix de version.
  - Résultat : encart `#shr` (`shareResBox()`), bouton d'accès « Partager mon résultat » en haut du résultat. `drawResult()` dessine une image story 1080 × 1920 (canvas, Inter, aucune couleur de parti), version B choisie par Lara : fond violet, badge « Présidentielle 2027 », accroche « Avant de voter, j'ai voulu comprendre. », podium des 3 premiers (photo + %), en bas, au tutoiement (choix de Lara) : « Et toi, tu veux comprendre ? », bouton « Fais ton baromètre → », adresse, « pas une recommandation de vote » en petit. Pas de nombre de réponses ni de détails techniques (demande de Lara). Partage natif du fichier ou téléchargement.
  - GoatCounter : événements anonymes `partage/mesure/<id>`, `partage/resultat/image|envoi|telechargement` (sans contenu de réponse).
  - Partage du site : bouton « Partager le site » (`.shsite`, `data-shsite`) sous les candidats de l'accueil, texte `SITE_TXT`. Accroche choisie par Lara le 12 déc. : « Et toi, tu veux comprendre ? » (aussi dans `og:description` et `twitter:description`). Événement GoatCounter `partage/site`.
  - Aperçu de lien : `apercu-lien.png` (1200 × 630, à la racine, fond violet comme la story, badge « Élection présidentielle 2027 », accroche « Et toi, tu veux comprendre ? ») dans `og:image` et `twitter:image`, `twitter:card` summary_large_image. Elle mentionne « 44 mesures » : à refaire si ce nombre change.
- Mode clair/sombre : tokens CSS sur `:root`, blocs sombres via `prefers-color-scheme` et `[data-theme="dark"]`, bouton `#themebtn`.

## Version 18-25 ans et premier vote (11 décembre 2026)
- Demande de Lara : rendre le site utile aux 18-25 ans et aux primo-votants, dans un registre soutenu (jamais enfantin).
- `EXJ[id]` : encadré « Pour les 18-25 ans » de chaque fiche (après « Pour moi, concrètement »), liste de `[texte, "sources"]`. Source vide `""` seulement pour une phrase sans fait (lacune, « non chiffré ici », absence d'effet propre).
- `QJ[id] = [question, exemple, "sources"]` : baromètre version 18-25 ans, activé par le bouton « Version 18-25 ans » (`state.jeune`, `localStorage` `prog2027-jeune`). Au premier lancement du baromètre (aucun choix enregistré), carte « Quelle version du baromètre ? » (`pickView()`, `state.jeuneSet`) : « Version tous publics » (nom choisi par Lara le 12 déc., remplace « Version standard ») ou « Version 18-25 ans ». Un lien direct vers une mesure saute cette carte. Mêmes mesures, positions et calcul ; réponses partagées ; la formulation d'origine reste affichée.
- `VOTE` et `voteView()` : page « Premier vote » (`#vote`), six étapes sourcées (service-public.fr, info.gouv.fr). Décret de convocation non publié au 11 décembre 2026 : dates à revérifier.
- Accès : tuile « Préparer son vote » de l'accueil et carte de choix de version au lancement du baromètre (l'encart d'accueil `#h-jeu` a été supprimé le 12 déc.).

## Contraintes techniques (artefact claude.ai)
Si la page est republiée comme artefact : un seul fichier HTML, polices Google Fonts uniquement (Inter pour tout le site depuis le 11 décembre 2026, choix de Lara ; avant : Bricolage Grotesque, Hanken Grotesk, IBM Plex Mono), scripts uniquement depuis les CDN autorisés (aucun utilisé), barre collante avec `top: env(safe-area-inset-top)`, aucun débordement horizontal à 400 px. Titre : « Mon baromètre 2027 » (même titre dans `<title>`, le `<h1>` de la barre et l'artefact ; le sous-titre est le `<h2>` de l'accueil et la meta description). Hors artefact, ces contraintes ne s'imposent pas.

## Ajouter ou modifier
- **Une source** : ajouter `S.monid = ["Libellé", "https://…", "p"]`.
- **Une explication** : renseigner `EX["id-mesure"]` puis `EXH["id-mesure"]` (`bref`, `key` à 2-3 tuiles, `clair`, `moi`). Tout identifiant de source cité doit exister dans `S`.
- **Une mesure** : `prop(id, theme, texte, {candidat: [position, "sources", note?]})`, puis son explication. Mettre à jour les textes qui comptent les mesures s'il y en a.
- **Un candidat** : l'ajouter à `C` et `PC`, puis ses positions dans les mesures concernées. Ne pas mettre de position sans source.

## Publication
- GitHub Pages : dépôt `lucyflows-sudo/Pour-ou-contre-2027` (public), branche `main`, racine. Domaine : https://monbarometre2027.fr/ (acheté chez OVH, fichier `CNAME` à la racine ; ne pas le supprimer). Adresse GitHub de secours : https://lucyflows-sudo.github.io/Pour-ou-contre-2027/
- Artefact claude.ai (copie privée) : https://claude.ai/artifact/2NfxiRXDZ7Jut7Ye9iBLA5
- Après chaque modification : lancer le contrôle, pousser sur `main`, puis republier l'artefact si on le garde à jour.

## Référencement (12 décembre 2026, demande de Lara)
- Le site reste une application d'une page, mais `tools/seo/build.js` génère à partir des données de `index.html` des pages statiques lisibles par Google : `/candidats/<id>/`, `/mesures/<id>/` (44 + 8 hors baromètre), `/themes/<id>/`, `/premier-vote/` (FAQ structurée `FAQPage`), `/plan-du-site/`, plus les index `/candidats/`, `/mesures/`, `/themes/`, et `sitemap.xml`, `robots.txt`. Style commun : `seo.css`. Fil d'Ariane `BreadcrumbList` sur chaque page.
- Ne jamais modifier ces dossiers à la main : relancer `node tools/seo/build.js` (Playwright requis). Le workflow `.github/workflows/pages-seo.yml` le fait tout seul à chaque poussée de `index.html` sur `main`.
- Pied de page de `index.html` : ligne « Toutes les pages » (`.seo-nav`, liens absolus vers monbarometre2027.fr, donc valables aussi dans l'artefact).
- Les aperçus de lien (`og:image`) sont gérés à part ; le script recopie l'`og:image` de `index.html` s'il existe.
- Google Search Console : à faire par Lara (propriété de domaine, validation DNS chez OVH, puis envoi de `sitemap.xml`).

## Vérification
`tests/check.js` (Playwright, chromium) ouvre la page à 400×800 en clair et en sombre, puis contrôle : 44 fiches présentes, aucune source manquante dans `S`, pas de texte `undefined` ou `[object`, pas de débordement horizontal, aucune erreur de page. Lancer : `cd tests && node check.js` (le script lit `../index.html` et écrit une capture `home30.png` dans le dossier courant). Une erreur réseau sur les polices Google en environnement sans internet est normale.

## État au 8 novembre 2026
- 40 mesures (44 depuis le 12 décembre 2026), toutes avec fiche (« En clair », « Pour moi, concrètement », détail sourcé).
- Réseaux sociaux avant 15 ans : loi votée le 21 juillet 2026, article 1er censuré par le Conseil constitutionnel le 14 août 2026 (décision 2026-911 DC). Le sort du reste de la loi est à vérifier sur la décision complète.

## Mise à jour du 11 décembre 2026 (candidats)
- François Ruffin retiré le 21 novembre 2026 (LCP) : supprimé des fiches et du baromètre, mentionné dans « À savoir ». Karim Bouamrane retiré le 3 décembre 2026.
- Ajoutés : Delphine Batho, Olivier Becht, Natacha Polony, Teddy Riner, Dominique de Villepin. Becht et Riner n'ont aucune position comparable au baromètre (pas de programme publié).
- Non ajoutés : Xavier Bertrand (« Je serai candidat » le 27 août 2026, pas encore classé officiel par Toute l'Europe) ; Bernard Cazeneuve (retrait le 2 décembre signalé par Votons 2027 seulement, non confirmé par la presse).
- 12 décembre 2026 : fiches et baromètre complétés pour Batho, Becht et Polony (France-Vote, Repère 2027, Sud Radio). Positions au baromètre : Batho 11, Villepin 8, Becht 5, Polony 2, Riner 0.
- Marine Tondelier : vote des adhérents écologistes du 10 au 13 décembre 2026 sur l'accord avec LFI, qui prévoit son retrait au profit de Mélenchon. À revérifier.

## Lacunes connues
- ARS : pas d'effectifs actuels (dernier bilan trouvé : 2011). Centres et maisons de santé : chiffres 2021. Police de proximité : repères 2010-2011.
- SNU : sort non vérifié ; seul le Service civique est documenté.
- Règles de vote de l'UE (majorité qualifiée, unanimité) : écrites de mémoire, sans source cliquable (le site officiel n'était pas accessible).
- Plusieurs sources sont des think-tanks ou des juristes (taxe Zucman, blocage des prix, proportionnelle) : pastilles en pointillés.
- Positions de certains candidats datent du programme de 2022 : c'est indiqué dans le détail.
- Seuls 15 candidats sont couverts. La fiche Batho repose encore surtout sur des comparateurs (France-Vote, Votons 2027, Poligraph) : son site ne détaille pas encore de programme.
- 12 décembre 2026 (demande de Lara) : sources secondaires remplacées par des sources de première main quand elles existent (sites de campagne, discours d'Orléans de Marine Le Pen, scrutins de l'Assemblée nationale, presse). Une position n'a été remplacée que si la source primaire dit la même chose ; sinon la formulation est corrigée. Restent en pointillés 75 positions du baromètre sur 197 et 52 faits de fiche sur 214. Teddy Riner reste sans position.

## Pistes non réalisées
- Pour chaque mesure : arguments des partisans et des opposants, sourcés et équilibrés.
- Baromètre : pondération par importance, résultats par thème, oppositions explicites.
- Programmes officiels en PDF comme sources primaires.
- Plus de candidats.
