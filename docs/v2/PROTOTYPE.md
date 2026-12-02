# Refonte v2 — Technique, prototype & production

Siège **Technique, prototype & production**. Construit sur `docs/v2/BRIEF.md` (décisions 1 à 11 non
rejouées). Objet : dire ce qu’on garde du code 0.6, où et comment on construit le prototype, avec
quelle architecture, comment on le teste, en combien de temps, et sur quels chiffres on décide qu’il
remplace la 0.6.

## 0. Hypothèses sur les autres sièges (à confirmer)

Les sièges travaillent en parallèle ; ce document part des hypothèses suivantes. Chacune est reprise
en **Dépendances** (§ 10) ; si un siège tranche autrement, la section concernée est indiquée.

| # | Hypothèse | Siège | Impact si faux |
|---|---|---|---|
| H1 | Grille logique de 8×8 à 10×10 cases, taille fixe par énigme | Magie | § 3.4 rastérisation, § 3.7 perfs (négligeable) ; § 9.4 lisibilité mobile (majeur) |
| H2 | 12 à 15 glyphes, chacun dessinable en 1 à 3 traits, sans dépendre du sens du tracé | Magie / Interaction | § 3.3 choix du reconnaisseur |
| H3 | Un sort = **un contour fermé** (zone) + **0 à 3 glyphes à l’intérieur** + **0 ou 1 trait orienté** (direction) | Magie | § 3.2 segmentation ; un sort à plusieurs contours double la segmentation |
| H4 | Encre = longueur réelle du trait, en unités « case » ; budget par énigme | Magie | § 3.5 lecture, § 5.3 coût dans le solveur |
| H5 | L’état d’une case = terrain + étiquettes (« sec », « gelé ») ; effets par règles étiquette × glyphe, comme `world.ts` en 0.6 | Magie | § 3.6 simulation ; un monde continu (physique) changerait tout |
| H6 | Simulation **au tour** (un lancer → un nouvel état), pas en temps réel | Magie | § 3.6, solveur § 5.3 |
| H7 | Public cible 10–14 ans, plus des adultes curieux ; sessions de 20–40 min | Pédagogie | § 7 protocole |
| H8 | Patrons = formes affichées en filigrane, à 4 niveaux d’estompage | Pédagogie / Interaction | § 3.8 |
| H9 | Annuler = retirer le dernier élément reconnu (pas le dernier point) ; pincer = zoom, deux doigts ne tracent jamais | Interaction | § 3.1 capture |

## 1. Inventaire mesuré de l’existant (jalon 0.6)

Mesuré le 2 décembre 2026 sur `7612d93` (copie de travail hors dépôt, rien n’a été modifié ici).

### 1.1 Chiffres

| Zone | Fichiers | Lignes |
|---|---|---|
| `src/core/` (moteur) | 13 | 3 363 |
| `src/data/` (contenu FR) | 18 | 9 429 |
| `src/ui/` (écrans, composants) | 24 | 3 839 |
| `src/i18n/` (mécanisme + surcouche EN) | 12 | 5 995 |
| `src/styles/main.css` | 1 | 519 |
| `tests/unit/` | 20 | 3 576 |
| `tests/e2e/smoke.mjs` | 1 | 170 |
| **Total** `src`+`tests`+`scripts`+CI | — | **≈ 27 100** |

- `npm test` : **19 fichiers, 451 tests, tous verts, 10,3 s** (Vitest 5.1.2).
- `vite build` : **un seul bloc JS de 1 076 kB minifiés / 349 kB gzip** (avertissement > 500 kB). L’essentiel
  est de la donnée (leçons, énigmes, traductions), chargée d’un coup.
- Contenu : 29 glyphes, 18 leçons, 44 énigmes officielles (chacune avec `solution:` rejouée en test).
- Dépendances d’exécution : **aucune**. Dépendances de dev : TypeScript 5.9, Vite 8 (Rolldown), Vitest 5 ;
  Playwright 1.63 installé à la volée en CI.

### 1.2 Constats d’architecture qui comptent pour la v2

1. **Le moteur n’est pas totalement pur** : 9 des 13 fichiers de `src/core/` importent `t()` depuis
   `src/i18n` (messages de lecture, notes, erreurs rédigés dans le moteur). La traduction anglaise a dû
   couvrir « tous les messages produits par le moteur » (ARCHITECTURE.md). → En v2, **le moteur renvoie
   des codes + paramètres**, l’interface rédige.
2. **Le moteur dépend du contenu** (`spell.ts` importe `data/glyphs`, `world.ts` importe `data/reactions`).
   Pratique pour un jeu fini, gênant pour tester un moteur avec un vocabulaire jouet. → En v2, le
   vocabulaire est **injecté** (paramètre), jamais importé.
3. **L’échantillonnage des modèles de glyphes dépend du DOM** (`ui/tracer.ts::sampleGlyph` utilise
   `SVGPathElement.getPointAtLength`). Inutilisable en Node, donc pas de test de reconnaissance sans
   navigateur. → En v2, modèles stockés en **polylignes** (ou échantillonneur de chemin pur).
4. `game.ts` (935 lignes) concentre économie, quêtes, rangs, commissions, encrier : la dette « découper
   game.ts » de ROADMAP.md n’a jamais été payée. Rien à en reprendre sauf le motif « un point de mutation
   + événements ».
5. **Incohérence documentaire** : QA.md dit « la fumée e2e reste locale » alors que `deploy.yml` lance
   Playwright en CI (`npm run test:e2e`). À corriger au passage (§ 8).
6. Le stockage local de la 0.6 utilise les clés `atelier-des-sceaux/*` : un prototype sous une autre clé
   ne peut pas l’abîmer.

### 1.3 Verdict module par module

Légende : **G** garder tel quel (copie ou import) · **A** adapter · **R** réécrire (idée gardée, code neuf)
· **X** abandonner. Effort en jours-développeur (j) pour la part v2.

| Module (lignes) | Verdict | Justification | Effort v2 |
|---|---|---|---|
| `core/rng.ts` (29) | **G** | mulberry32 + hash FNV-1a, purs, testés. Copié dans `src/v2/core/rng.ts` (cf. § 2.3 : pas d’import croisé). | 0 |
| `core/trace.ts` (82) | **A** | `resample()` est réutilisable tel quel (rééchantillonnage par pas). `scoreTrace` (couverture/précision/ratio d’encre) devient **une composante de la qualité de tracé** (décision 4 du brief : *comment*), pas la reconnaissance (*quel*). La borne `MAX_INK_RATIO` (leçon QA : un gribouillis couvre tout) est à garder dans l’esprit. | 1 j |
| `ui/tracer.ts` (100) | **A** | Bon squelette de capture (pointer capture, canvas ×2). À refaire : coalesced events, rendu incrémental, multi-traits, pincement, sortie en coordonnées de grille quantifiées. `sampleGlyph` (DOM) est remplacé. | 2 j (dans P0) |
| `core/spell.ts` (528) | **X** | Grammaire du cercle à emplacements, harmonies d’adjacence, ligatures : sans objet sur une grille. On garde deux idées : la **lecture explicative** (`SealNote` → `Explanation`) et la structure de **statut à seuils** (stable / instable / échec). | — |
| `core/world.ts` (310) | **R** | Le modèle « étiquettes + règles de réaction + découvertes nommées » est exactement ce qu’il faut (H5) mais porté par des **entités sans espace**. On le réécrit **par case**, avec propagation de voisinage et direction. Les `ReactionRule` (élément × étiquettes requises/interdites → ajout/retrait) servent de modèle de format. | 4 j (dans P2) |
| `core/solver.ts` (163) | **R** | Architecture à garder : recherche à coût uniforme bornée (encre, états, lancers), élagage des lancers sans effet, clé d’état. Mais les candidats ne sont plus « cœur × forme × extra » : ce sont des **sorts abstraits** (zone × glyphes × direction), espace bien plus grand (§ 5.3). | 4 j (dans P3) |
| `core/generator.ts` (140) | **X pour le prototype**, **A** après go | Graine → énigme validée par solveur, « par » = optimum : motif excellent pour le défi du jour, hors du périmètre d’un prototype de 10 énigmes faites main. | 0 (prototype) |
| `core/share.ts` (138) | **A** après go | Le format `PRÉFIXE-base64url-somme` est bon ; la charge utile change (dessin quantifié). Un dessin de 6 traits × 40 points quantifiés, delta + varint ≈ 0,5 ko → ≈ 700 caractères : trop long pour se copier à la main, correct pour une URL. Prototype : seul usage = exporter un dessin pour un rapport de bug (`DESSIN-…`). | 0,5 j |
| `core/save.ts` (49) | **A** | Motif à garder : `localStorage` tolérant aux pannes (navigation privée), version + `migrate()`, export/import base64. Nouvelle clé `krazyspell-v2/…`. | 0,5 j |
| `core/game.ts` (935) | **X** | Économie, quêtes, rangs, commissions, encrier, Nouvelle partie + : tout dépend de l’ancien modèle. On garde seulement le motif **« un seul point de mutation + `emit` »**, en ~80 lignes. | — |
| `core/types.ts` (633) | **X** | Types de l’ancien modèle. Nouveau contrat § 3.9. | — |
| `core/duel.ts`, `pact.ts`, `newgameplus.ts` (356) | **X** | Systèmes propres au récit et à la grammaire 0.6. | — |
| `src/data/*` (9 429) | **X** | Contenu lié au lore abandonné et à l’ancienne grammaire. À signaler au siège Magie : `data/reactions.ts` (788 l.) est un **catalogue d’étiquettes et de réactions éprouvé** (feu × combustible, eau × braise…) où piocher. Les 29 tracés SVG de `data/glyphs.ts` peuvent inspirer des formes, pas être repris tels quels (pensés pour être *copiés*, pas *reconnus* entre eux). | — |
| `ui/dom.ts` (100) | **G** | `h()` / `s()` sans dépendance : copié. | 0 |
| `ui/app.ts` (346) | **A** | Routeur par ancre (compatible GitHub Pages), abonnement aux changements : on en extrait ~60 lignes. Barre de navigation, notices, rangs : abandonnés. | 0,5 j |
| `ui/audio.ts` (177) | **G** (copie, branchée en P4) | Son 100 % synthétisé WebAudio, sans fichier, avec déverrouillage après interaction. Le « grattement de plume » se branche sur la vitesse du trait. Dépend de `GameState['settings']` : à recâbler. | 0,5 j |
| `ui/settings.ts`, `styles/main.css` (530) | **A** | Les jetons de couleur (`--paper`, `--ink`, contrastes audités ≥ 4,5:1) et le thème sombre sont repris comme point de départ ; la direction artistique viendra du siège Univers. | 0,5 j |
| `ui/sealEditor.ts` (644), `sceneView.ts`, `sealPreview.ts`, `glyph.ts`, `puzzleSource.ts`, `ngplus.ts`, `common.ts` | **X** | Éditeur à emplacements et rendu de scène à entités. | — |
| `ui/screens/*` (12 écrans, ≈ 2 080 l.) | **X** | Tous liés au modèle 0.6. | — |
| `i18n/index.ts` (68) + `scripts/i18n-extract.mjs` (59) | **A** | Mécanisme gettext (`t('phrase FR')`, extraction, test de couverture) : gardé. La surcouche `applyLanguage` qui **mute les tableaux de données** est remplacée par une résolution à la lecture. | 0,5 j |
| `i18n/en/*` (5 900) | **X** | Traductions d’un contenu abandonné. | — |
| `tests/unit/*` (451 tests) | **G pour la 0.6** | Restent la garde de la 0.6 tant qu’elle est servie. Aucun n’est transposable tel quel ; **les motifs le sont** : « chaque énigme rejouée avec sa solution » (content.test), « partie simulée » (playthrough), « un test par bug » (qa.test). | — |
| `tests/e2e/smoke.mjs` (170) | **A** | Le harnais est bon (port libre, `vite preview` lancé par Node sans orphelin, collecte des erreurs console, captures). On ajoute `tests/e2e/v2-smoke.mjs` sur le même modèle, avec tracé souris **et** tactile (§ 5.4). | 1 j (dans P0/P1) |
| `.github/workflows/deploy.yml` | **G** + ajout | typecheck → test → build → Playwright → Pages. On ajoute l’e2e v2 ; rien d’autre. | 0,25 j |

**Bilan** : sur ≈ 27 100 lignes, ≈ 600 sont réutilisées (copie ou adaptation : rng, resample, dom, routeur,
save, audio, jetons CSS, i18n, harnais e2e) ; ≈ 800 donnent un **motif** à réécrire (world, solver, trace,
share) ; le reste est abandonné pour la v2 mais **continue de servir la 0.6** jusqu’à la bascule.

### 1.4 Infrastructure à garder

| Brique | Verdict | Remarque |
|---|---|---|
| Vite 8 + TypeScript strict | Garder | Ajout d’un second point d’entrée HTML (§ 2). |
| Vitest | Garder | `tests/v2/**` ; `tsconfig.json` inclut `tests/unit` seulement → ajouter `tests/v2`. |
| Playwright (CI) | Garder | Même version épinglée (1.63.0). |
| CI GitHub Actions + Pages | Garder | Un seul déploiement sert 0.6 et prototype. |
| i18n gettext | Garder le mécanisme | § 8.2. |
| Sauvegarde locale versionnée | Garder le motif | Clé séparée. |
| Code de partage avec somme de contrôle | Garder le format | Charge utile nouvelle. |
| RNG déterministe | Garder | Graines des tracés synthétiques et du tremblé des tampons. |
| Solveur borné | Réécrire, même principe | Pièce centrale des tests d’énigmes. |
| Générateur | Après go | — |
| Zéro dépendance d’exécution | Garder comme règle | Pas de bibliothèque de reconnaissance ni de moteur de rendu ; ~400 lignes de reconnaissance maison suffisent (§ 3.3). |

## 2. Stratégie : prototype isolé, cohabitation, bascule

### 2.1 Où

**Recommandation : sur `main`, dans `src/v2/`, avec un second point d’entrée `v2.html`.**

```
index.html            → 0.6 (inchangée)
v2.html               → prototype (nouveau)
src/v2/core/          → moteur pur (aucun import DOM, aucun import hors src/v2)
src/v2/content/       → glyphes, patrons, énigmes du prototype (données)
src/v2/ui/            → capture, rendu, écrans
src/v2/main.ts
tests/v2/unit/        → Vitest
tests/v2/fixtures/    → tracés enregistrés (JSON)
tests/e2e/v2-smoke.mjs
```

`vite.config.ts` déclare les deux entrées (`build.rollupOptions.input`, accepté par Vite 8 / Rolldown) ;
GitHub Pages sert `…/index.html` (0.6) et `…/v2.html` (prototype) depuis **le même build**. Les deux
bundles sont séparés : le prototype ne charge pas les 349 kB gzip de la 0.6.

Options écartées :

| Option | Pourquoi non |
|---|---|
| Branche longue `v2` | Deux CI, deux déploiements, et la 0.6 n’évolue plus guère : la branche n’apporte que des conflits futurs (`package.json`, CI). |
| Route `#/v2` dans l’app 0.6 | Couplage au routeur et au bundle 0.6 ; on hériterait de `applyLanguage` et de l’état global. |
| Dépôt séparé | Perd l’historique, la CI, le déploiement et la possibilité de copier/comparer ; aucun gain d’isolation que le dossier ne donne pas. |

### 2.2 Cohabitation

- La 0.6 reste **jouable et gelée** (corrections de bugs bloquants uniquement). Ses 451 tests tournent
  toujours en CI.
- Lien discret « Prototype v2 » nulle part dans la 0.6 pendant P0–P4 ; l’URL `v2.html` est partagée à la
  main aux testeurs. On ajoute un lien à l’écran titre seulement pour P5.
- Stockage : clés `krazyspell-v2/*` ; aucun accès aux clés `atelier-des-sceaux/*`.

### 2.3 Règle d’isolation (vérifiée par test)

`src/v2/**` n’importe **rien** hors de `src/v2/**`. Les ~600 lignes reprises sont **copiées** (avec une
ligne d’origine en tête). Raison : à la bascule, la 0.6 sera archivée ou supprimée ; un import croisé
empêcherait de la retirer proprement. Vérification : un test Vitest (`tests/v2/unit/isolation.test.ts`)
lit les sources de `src/v2` et échoue sur tout import `../../core`, `../../ui`, `../../data`, `../../i18n`.
Même test : `src/v2/core/**` n’importe ni `document`, ni `window`, ni `src/v2/ui`. (Pas d’ESLint dans le
dépôt ; ce test de 30 lignes évite d’en ajouter un.)

### 2.4 Bascule ou abandon

- **Go** (critères § 7) : `index.html` pointe sur le v2 ; la 0.6 est **figée à `legacy/0.6/`** du site
  (build de l’étiquette `v0.6.0`, servi statiquement, plus de tests en CI) avec un lien « ancienne
  version ». `src/core`, `src/data`, `src/ui`, `src/i18n` 0.6 sont supprimés de `main` ; `src/v2/` devient
  `src/`. Une étiquette Git `v0.6.0` est posée **avant** (aujourd’hui `package.json` dit 0.6.0 mais il
  n’y a pas d’étiquette à vérifier — à poser dès P0).
- **Itérer** : un critère bloquant manque de peu → un jalon P4′ ciblé (≤ 2 semaines) puis nouveau test.
- **No-go** : `src/v2/` est supprimé de `main` (il reste dans l’historique), les apprentissages sont
  consignés dans `docs/v2/RETOUR.md` ; la 0.6 reprend sa feuille de route 0.7.
- Le prototype n’a **pas** de migration de sauvegarde depuis la 0.6 : modèles incompatibles, et
  annoncer « ta partie continue » serait faux.

## 3. Architecture cible du prototype

### 3.1 Chaîne de traitement

```
 pointer events (DOM)
   │  capture.ts : coalesced events, pointerType, rejet du 2e doigt (→ geste de zoom)
   ▼
 Stroke (points quantifiés en 1/64 de case, temps en ms entiers)            ── pur à partir d’ici ──
   │  segment.ts : regroupe les traits en éléments candidats (contour / glyphe / flèche / parasite)
   ▼
 Candidate[]
   │  recognize.ts : glyphe le plus proche + alternatives + confiance ; qualité de tracé séparée
   ▼
 RecognizedElement[]
   │  rasterize.ts : contour → ensemble de cases ; flèche → direction 8 ; glyphe → case d’ancrage
   ▼
 read.ts : SpellReading (cases touchées, glyphes, direction, encre, qualité, effet prévu, explications)
   │                       ▲ simulate.ts appelé à blanc sur une copie de la grille (prévisualisation)
   ▼
 « Lancer » → simulate.ts : Grid → Grid' + Observation[]  ──▶ notebook.ts (carnet)
   ▼
 render/*.ts (Canvas 2D) + overlay DOM accessible
```

Tout ce qui est sous la ligne « pur » est une fonction `(entrée, vocabulaire, réglages) → sortie`, sans
état caché, testable en Node. Le DOM ne fait que **capturer** et **afficher**.

### 3.2 Segmentation (le point le plus risqué après la reconnaissance)

Règles proposées (à valider avec Interaction, H3) :

1. Un trait est **contour** s’il est presque fermé (distance début–fin ≤ max(0,5 case, 15 % de son
   périmètre)) **et** englobe au moins une case entière. Fermeture automatique du petit écart ;
   l’écart compte dans la *qualité*, pas dans le *quoi*.
2. Un trait est **flèche** s’il est ouvert, quasi rectiligne (rapport longueur / distance extrémités
   ≤ 1,15) et suivi (ou terminé) d’une pointe ; sinon la direction = sens du tracé (dernier point).
   À trancher par Interaction : pointe obligatoire ou non.
3. Les traits restants à l’intérieur d’un contour sont regroupés en **glyphes** par proximité spatiale
   (boîtes englobantes qui se chevauchent à 0,3 case près) **et** temporelle (< 1,2 s entre deux traits) ;
   un glyphe est fermé quand le joueur commence un trait ailleurs ou lève le doigt > 1,2 s.
4. Ce qui reste est **parasite** : affiché en gris, coûte son encre, aucun effet, explication « trait non
   lu ». Jamais d’échec global pour un trait parasite.

La segmentation est **incrémentale** : seul le dernier trait est classé à chaque `pointerup`, en
réexaminant au plus le groupe de glyphe ouvert. Le joueur voit le classement immédiatement (couleur
du trait), ce qui rend toute erreur de segmentation visible et annulable (décision 4).

### 3.3 Reconnaissance

**Recommandation : reconnaisseur à nuage de points de la famille $P / $Q** (Vatavu, Anthony, Wobbrock),
écrit à la main (~250 lignes), modèles issus de tracés réels.

- Insensible à l’ordre et au sens des traits, multi-trait : adapté aux enfants et au tactile (H2).
- Pas d’apprentissage, pas de dépendance, déterministe, explicable (« ressemble à X à 82 %, à Y à 61 % »).
- Coût : 15 glyphes × 4 modèles × nuage de 32 points ≈ 60 appariements gloutons de 32² ≈ 0,4 M
  opérations élémentaires par glyphe → **< 2 ms** sur un mobile moyen, une fois par `pointerup`.
- Normalisation : translation au centroïde, mise à l’échelle uniforme par la boîte englobante.
  **Pas de normalisation de rotation** : l’orientation d’un glyphe peut porter du sens (Magie à
  confirmer) ; on l’accepte à ±25° près via des modèles tournés si nécessaire.
- Sortie : `best`, `alternatives` (top 3), `confidence` = marge entre 1er et 2e. Sous un seuil de marge,
  le jeu **montre les deux** et demande un toucher (« Flamme ou Vague ? ») plutôt que de deviner :
  jamais punitif (décision 4).
- **Vocabulaire restreint au contexte** : on ne compare qu’aux glyphes **connus** du joueur (≤ 15, souvent
  4–8 dans le prototype). Réduit les confusions mécaniquement.
- La **qualité** (comment) est calculée à part, sur le seul glyphe reconnu : fermeture, régularité
  (variance de courbure), proportions (rapport d’aspect vs modèle), dérivés de `trace.ts`
  (couverture/précision contre le modèle mis à l’échelle). Résultat 0–100 entier.

Option écartée pour le prototype : apprentissage automatique (TF.js, ~1 Mo, entraînement, opacité,
non-déterminisme entre moteurs WebGL). À reconsidérer seulement si $P échoue au critère P1.

### 3.4 Rastérisation sur grille (reproductible)

- Coordonnées internes : **entiers en 1/64 de case** (`Q`), quantifiés à la capture. Une grille 10×10
  tient en 640 unités : tout produit vectoriel reste < 2³¹, donc exact en double précision.
- Contour → cases : **une case est dans la zone si son centre est à l’intérieur du polygone** (règle
  pair-impair, test de demi-droite en arithmétique entière). Centre exactement sur le bord : règle
  « haut-gauche » fixe. Aucun flottant, aucun cas d’égalité ambigu.
- Option de lecture à arbitrer avec Magie : seuil de **recouvrement ≥ 50 %** d’une case au lieu du centre.
  Plus intuitif sur les bords, mais calcul d’aire de polygone découpé (toujours exact en entiers ×2).
  Recommandation : centre pour P0–P2, comparer sur fixtures en P3.
- Flèche → direction **8 secteurs** (pas d’`atan2` : comparaison de |dx|, |dy| et de leur rapport avec
  tan(22,5°) ≈ 53/128 en entiers).
- Encre = somme des longueurs de segments en `Q`, arrondie à l’entier. `Math.sqrt` est correctement
  arrondi en IEEE 754 ; on **interdit** `Math.hypot`, `sin`, `cos`, `atan2`, `pow` dans les chemins de
  décision (leur précision n’est pas garantie identique entre moteurs JS). Un test parcourt
  `src/v2/core` et échoue s’il trouve ces appels hors d’une liste blanche (affichage).

### 3.5 Lecture du sort

`read(drawing, grid, vocab, ctx) → SpellReading`, pure, appelée à chaque `pointerup` :

- statut : `vide` / `incomplet` (contour sans glyphe, glyphe hors contour) / `prêt` / `insuffisant`
  (encre dépassée) ;
- cases touchées (pour la surbrillance), glyphes avec leur case d’ancrage, direction ;
- encre utilisée / budget, avec la part de chaque élément (le joueur voit ce qui coûte) ;
- stabilité ou efficacité dérivée de la qualité (formule : Magie) ;
- **effet prévu** = `simulate()` exécutée sur une copie : liste de `CellChange` affichés en fantôme ;
- `explanations[]` : codes + paramètres (`{ code: 'glyph.outsideZone', glyph: 'flamme' }`), rédigés par
  l’interface. Toute erreur a une explication (décision 3).

### 3.6 Simulation

- Grille immuable (`readonly`) ; `simulate(grid, reading, rules) → { grid, changes, observations }`.
- Ordre de résolution fixe et documenté (ordre ligne par ligne, puis propagation en vagues bornées,
  max N vagues) : aucune dépendance à l’ordre d’insertion d’un `Set` ou d’un objet.
- Règles au format données, inspirées de `ReactionRule` 0.6 : `{ glyph, requiresTags, forbidsTags,
  add, remove, spread?: { dir, max } , discovery: 'id' }`.
- Chaque application de règle produit une `Observation` (pour le carnet) : ce qui a été vu, où, avec quoi.

### 3.7 Rendu : Canvas 2D (recommandé)

| Critère | Canvas 2D | SVG |
|---|---|---|
| Trait qui suit le doigt à 60 fps | Ajout d’un segment par frame, coût constant | Mise à jour d’un `path` `d` qui grossit : coût linéaire, reflow |
| 100 cases + terrains + fantômes | Calque de fond mis en cache (`OffscreenCanvas` ou canvas caché), redessiné seulement si la grille change | 100–300 nœuds, correct mais animé = coûteux |
| Accessibilité | Nulle → **surcouche DOM** obligatoire | Native partielle |
| Export d’image (partage, rapport) | `toBlob` direct | Sérialisation |

**Choix : Canvas 2D sur trois calques** (fond/terrain statique, encre et fantômes, trait en cours),
`devicePixelRatio` géré, `touch-action: none` sur la zone de jeu. **DOM** pour tout le reste : boutons,
carnet, lecture du sort en texte (`aria-live`), et une **description textuelle de la grille** pour les
lecteurs d’écran (« Ligne 3 : eau, eau, rocher… »).

Budget de performance (mobile de référence : Android milieu de gamme 2022, Chrome ; iPad 9e gén., Safari) :

| Étape | Quand | Budget |
|---|---|---|
| Dessin du segment courant | chaque `pointermove` (regroupés par rAF) | < 1 ms |
| Segmentation + reconnaissance + rastérisation + lecture + simulation à blanc | chaque `pointerup` | < 8 ms au total |
| Redessin complet (zoom, annulation) | rare | < 12 ms |
| Frame p95 pendant le tracé | — | ≤ 16,7 ms ; p99 ≤ 25 ms |

« Reconnaissance incrémentale à 60 fps » se lit ainsi : **rien de lourd pendant le geste**, tout au lever
du doigt. Seul retour pendant le geste : la jauge d’encre (somme incrémentale) et l’indice de fermeture
du contour (distance au point de départ, O(1)). Si Interaction veut une reconnaissance **pendant** le
trait (glyphe qui « s’allume » avant le lever), on l’exécute au plus une fois toutes les 100 ms dans un
créneau `requestIdleCallback` / rAF, sur un nuage sous-échantillonné.

### 3.8 Patrons, mode tampon, carnet

- **Patron** : données `{ id, strokes: Polyline[] (repère 0–1), context? }`. Le joueur choisit position et
  taille (décision 7) : le patron est un **calque guide** transformé (translation + échelle uniforme),
  rendu à 4 niveaux (plein → pointillé → points de départ → rien). Le patron ne dit pas ce qu’il fait :
  aucune donnée d’effet dans l’objet patron (vérifié par type).
- **Tampon** : produit des `Stroke` de `device: 'stamp'` à partir d’un patron ou d’un glyphe connu,
  avec un **tremblé déterministe** (mulberry32, graine = id + position) calibré pour donner une qualité
  fixe `STAMP_QUALITY` (ex. 60/100), et **plafonnée** : `quality = min(STAMP_QUALITY, médiane manuelle du
  joueur pour ce glyphe)` si Pédagogie veut que le tampon ne dépasse jamais la main (décision 11).
  L’encre d’un tampon = la longueur du patron mis à l’échelle : **pas de rabais**.
  Avantage technique : le tampon passe par **la même chaîne** que le tracé (segmentation → lecture) ; un
  seul chemin de code à tester.
- **Carnet** : `notebook.ts` pur. `Observation { id, glyph, before: Tag[], after: Tag[], terrain, at }`
  (journal), `Hypothesis { id, subject: GlyphId, claim: ClaimId, evidence: ObservationId[] }` (choix
  structurés dans des listes, pas de texte libre à interpréter), `validate(hyp, observations, truth) →
  'confirmée' | 'contredite' | 'pas assez de preuves'` avec seuil `k` observations concordantes sans
  contradiction (k = 2 ou 3, Pédagogie). Pas de traitement de langue naturelle.

### 3.9 Contrat de types (esquisse)

```ts
// ── Unités ──────────────────────────────────────────────
/** Coordonnée entière en 1/64 de case. (0,0) = coin haut-gauche de la grille. */
export type Q = number;
export const Q_PER_CELL = 64;
export type CellIndex = number;              // y * width + x
export type GlyphId = string;                // fourni par le vocabulaire injecté
export type Tag = string;
export type Dir8 = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SO' | 'O' | 'NO';

// ── Entrée ──────────────────────────────────────────────
export interface InputPoint { x: Q; y: Q; t: number /* ms entiers depuis le début du dessin */ }
export type InputDevice = 'mouse' | 'touch' | 'pen' | 'stamp';
export interface Stroke { id: number; device: InputDevice; points: readonly InputPoint[] }
export interface Drawing { width: number; height: number; strokes: readonly Stroke[] }

// ── Reconnaissance ─────────────────────────────────────
export type ElementKind = 'contour' | 'glyph' | 'arrow' | 'stray';
export interface Quality { closure: number; regularity: number; proportion: number; overall: number } // 0–100 entiers
export interface RecognizedElement {
  kind: ElementKind;
  strokeIds: readonly number[];
  glyph?: GlyphId;                                   // si kind === 'glyph'
  alternatives?: readonly { glyph: GlyphId; score: number }[];
  confidence?: number;                               // 0–100, marge top1–top2
  needsChoice?: boolean;                             // ambiguïté → le joueur tranche
  direction?: Dir8;                                  // si kind === 'arrow'
  quality: Quality;
  ink: number;                                       // longueur en Q
  bbox: { x0: Q; y0: Q; x1: Q; y1: Q };
}

// ── Lecture ────────────────────────────────────────────
export interface Explanation { code: string; params?: Record<string, string | number>; cells?: CellIndex[] }
export interface CellChange { cell: CellIndex; add: Tag[]; remove: Tag[]; rule: string }
export interface SpellReading {
  status: 'vide' | 'incomplet' | 'pret' | 'insuffisant';
  zone: readonly CellIndex[];
  glyphs: readonly { glyph: GlyphId; anchor: CellIndex; quality: number }[];
  direction?: Dir8;
  ink: { used: number; budget: number; byElement: readonly number[] };
  stability: number;                                 // 0–100
  predicted: readonly CellChange[];
  explanations: readonly Explanation[];
}
/** Sort sans dessin : ce que manipule le solveur et ce que sait synthétiser le banc de test. */
export interface AbstractSpell {
  zone: { shape: 'rect' | 'disc' | 'poly'; cells: readonly CellIndex[] };
  glyphs: readonly GlyphId[];
  direction?: Dir8;
}

// ── Monde ──────────────────────────────────────────────
export interface Cell { terrain: string; tags: readonly Tag[] /* triés */ }
export interface Grid { width: number; height: number; cells: readonly Cell[] }
export interface Rule {
  id: string; glyph: GlyphId | '*';
  requires?: Tag[]; forbids?: Tag[]; add?: Tag[]; remove?: Tag[];
  spread?: { along: 'direction' | 'neighbors'; max: number };
  minStability?: number; discovery?: string;
}
export interface Goal { cells: CellIndex[]; has?: Tag[]; lacks?: Tag[] }
export interface Puzzle {
  id: string; grid: Grid; inkBudget: number; goals: Goal[];
  knownGlyphs: GlyphId[]; patterns?: { pattern: string; where: 'mur' | 'page' | 'geste' }[];
  rules?: Rule[];
  /** Au moins deux solutions de référence, distinctes au sens de § 5.3. */
  solutions: readonly [AbstractSpell[], AbstractSpell[], ...AbstractSpell[][]];
}

// ── Vocabulaire injecté ────────────────────────────────
export interface GlyphDef { id: GlyphId; templates: readonly (readonly [number, number][])[][]; minCells?: number }
export interface Vocabulary { glyphs: readonly GlyphDef[]; rules: readonly Rule[] }
```

Remarque : `solutions` typé comme tuple d’au moins deux éléments rend l’exigence « ≥ 2 solutions »
visible dès la saisie d’une énigme.

## 4. Déterminisme

Le brief exige « même dessin → même effet » et « lecture avant lancement ». Garanties :

1. Quantification à la capture (entiers `Q`, temps entiers) : le `Drawing` stocké **est** la vérité ;
   rejouer un `Drawing` donne bit pour bit la même `SpellReading` sur tout moteur JS.
2. Arithmétique de décision en entiers ou en `+ − × ÷ √` seulement (§ 3.4), testée par analyse statique.
3. Reconnaissance $P : distances en flottants, mais **décision par comparaison de scores arrondis à
   10⁻⁶** puis départage par ordre lexicographique de l’`id` ; aucune égalité laissée au hasard.
4. Simulation : ordres d’itération explicites, étiquettes triées, pas de `Math.random`, pas de `Date`.
   Le seul aléa (tremblé des tampons, futur générateur) passe par `mulberry32` avec graine explicite.
5. Tests « dorés » : pour chaque fixture, `SpellReading` sérialisée est comparée à un instantané
   (`toMatchSnapshot`) ; CI sur Chromium, et une passe manuelle Firefox/Safari à P5 pour vérifier la
   reproductibilité inter-moteurs (exécuter la suite dorée dans la page via `v2.html#/autotest`).

## 5. Stratégie de test

### 5.1 Unitaires du moteur (Vitest, Node)

Par module pur : `segment`, `recognize`, `rasterize`, `read`, `simulate`, `notebook`, `stamp`, `save`.
Cas exemples : carré de 3×3 cases tracé en 1 trait → 9 cases ; même carré avec écart de 0,4 case →
fermé, qualité `closure` < 100 ; contour qui ne contient aucun centre de case → `incomplet` +
explication ; flèche à 30° → `NE` ; glyphe à cheval sur le contour → ancré à la case de son centroïde
+ explication. Cible : moteur couvert à > 90 % des lignes, suite < 5 s.

### 5.2 Jeux de tracés enregistrés (fixtures)

- **Outil d’enregistrement** dans le prototype (`v2.html#/capture`) : demande « trace X » N fois,
  enregistre `Drawing` + appareil + taille d’écran + étiquette attendue, exporte un JSON. Sans
  identité (pseudonyme de session aléatoire).
- **Corpus cible** : ≥ 12 personnes (dont ≥ 6 enfants dans la tranche visée, avec accord parental),
  15 glyphes × 3 répétitions × 2 modes (doigt, souris) ≈ **1 000 glyphes**, plus 100 contours, 100 flèches
  et 50 gribouillis volontaires. Stockés dans `tests/v2/fixtures/strokes/<appareil>/<personne>.json`
  (~1–2 Mo au total, acceptable dans le dépôt ; sinon compression delta).
- **Séparation stricte** : les modèles du reconnaisseur viennent d’un sous-ensemble « modèles » (2–3
  personnes) jamais utilisé en évaluation.
- **Tests** :
  - `recognition.test.ts` : taux top-1 et top-2 par glyphe, par appareil ; **matrice de confusion**
    écrite dans `tests/v2/reports/confusion.md` ; le test échoue sous le seuil (§ 6, P1).
  - Seuil de non-régression : le taux ne baisse jamais de plus de 1 point d’un commit à l’autre
    (valeur de référence enregistrée dans le dépôt).
  - Gribouillis : ≤ 5 % classés comme glyphe avec confiance haute.
  - Dorés : chaque fixture de « sort complet » → instantané de `SpellReading`.

### 5.3 Non-régression des énigmes par solveur

- **Solveur** sur `AbstractSpell` : candidats = zones canoniques (rectangles de 1×1 à 4×4 et disques
  de rayon 1–2, positionnés partout) × sous-ensembles de 1–2 glyphes connus × direction (9 valeurs).
  Ordre de grandeur sur 10×10 : rectangles ≤ 4×4 ≈ 1 300 positions, × ~15 combinaisons de glyphes × 9
  ≈ 175 000 candidats par lancer : trop pour un Dijkstra naïf. Élagage : (a) seules les zones qui
  couvrent au moins une case d’objectif ou une case dont les étiquettes déclenchent une règle ;
  (b) dominance — pour un même ensemble de cases affectées, seul le moins cher en encre est gardé ;
  (c) ≤ 3 lancers. Estimation après élagage : quelques milliers de candidats, < 1 s par énigme.
- Coût d’encre d’un `AbstractSpell` = périmètre de la zone + longueur canonique des glyphes à la taille
  minimale + flèche : **borne basse** du coût réel d’un tracé. Le budget de l’énigme laisse une marge
  (ex. ×1,4) que Magie fixe.
- **Tests par énigme** (`puzzles.test.ts`, une ligne par énigme) :
  1. chaque solution de référence résout l’énigme dans le budget ;
  2. **≥ 2 solutions distinctes** : différentes par l’ensemble de glyphes **ou** par la classe de zone
     (forme ou recouvrement < 50 % des cases) — un simple décalage d’une case ne compte pas ;
  3. le solveur trouve lui-même ≥ 2 solutions distinctes (preuve indépendante des solutions saisies) ;
  4. pas de solution « triviale » : aucune solution à un seul glyphe si l’énigme est censée en
     combiner deux (champ `minGlyphs`) ;
  5. **aller-retour par le dessin** : chaque solution de référence est **synthétisée en tracé**
     (modèles de glyphes + tremblé déterministe, puis aussi à partir d’une fixture humaine du même
     glyphe), relue par la chaîne complète, et doit redonner la même `SpellReading` et résoudre
     l’énigme. C’est le test qui relie reconnaissance et énigmes.

### 5.4 Bout en bout (Playwright, `tests/e2e/v2-smoke.mjs`)

Même harnais que la 0.6 (port libre, `vite preview` lancé par Node, erreurs console = échec, captures).

- **Souris** : `page.mouse.move/down/up` avec `steps` pour tracer un contour carré, puis un glyphe
  rejoué depuis une fixture humaine (coordonnées converties en pixels via `boundingBox`) ; vérifier la
  lecture dans la région `aria-live` (« 9 cases, Flamme, encre 14/20 ») ; lancer ; vérifier l’état d’une
  case par `window.__v2.grid()` (accès de test, comme `__atelier` en 0.6).
- **Doigt** : contexte `hasTouch: true, isMobile: true`, 390×844 ; `page.touchscreen` ne sait que taper,
  donc tracé via **CDP** (`Input.dispatchTouchEvent` `touchStart` / `touchMove` × n / `touchEnd`), qui
  produit de vrais `PointerEvent` `pointerType: 'touch'`. Vérifier : tolérance tactile appliquée, aucun
  défilement de page pendant le tracé, deux doigts → zoom et **aucun** trait créé.
- Annulation (bouton et Ctrl+Z), mode tampon (poser, déplacer, redimensionner, lancer), une énigme
  complète, carnet (une observation apparaît après un lancer), rechargement → état restauré.
- Durée cible < 30 s ; ajoutée à `deploy.yml` après la fumée 0.6.

### 5.5 Mesures de performance automatisées

Test Playwright avec `page.evaluate` qui rejoue 20 dessins et mesure `performance.now()` autour du
traitement `pointerup` (p95 < 8 ms en CI, valeur indicative) ; mesure réelle sur appareils de
référence à P5 via un écran caché `#/perf` (affiche p50/p95/p99 des frames et du traitement).

## 6. Plan de production par jalons

Estimations pour **un développeur** à temps plein, assisté ; incertitude ±30 %. Chaque jalon finit par
une démonstration jouable sur `v2.html` en CI verte.

| Jalon | Contenu | Critère de sortie | Estimation |
|---|---|---|---|
| **P0 — Tracé + grille** | `v2.html`, entrée Vite, `src/v2` (copies : dom, rng, routeur, save), test d’isolation ; capture pointeur (coalesced, quantification `Q`, rejet 2e doigt) ; rendu Canvas 3 calques ; grille 10×10 factice ; jauge d’encre = longueur ; annulation ; zoom pincer/molette ; fumée e2e souris + doigt (CDP) ; étiquette `v0.6.0` | Trait fluide sur l’appareil Android de référence (p95 frame ≤ 16,7 ms mesuré via `#/perf`) ; jauge d’encre exacte au pixel sur un carré tracé par CDP ; e2e vert en CI | **4 j** |
| **P1 — Reconnaissance** | Outil `#/capture` ; collecte du corpus (§ 5.2, en parallèle : 1 semaine calendaire) ; segmentation ; reconnaisseur $P/$Q ; qualité de tracé ; choix en cas d’ambiguïté ; matrice de confusion | Sur le corpus d’évaluation : **top-1 ≥ 90 % souris, ≥ 85 % doigt ; top-2 ≥ 97 %** ; gribouillis faux positifs ≤ 5 % ; < 2 ms par glyphe. **Point d’arrêt** : si top-1 doigt < 80 % après deux itérations sur les modèles, on remonte le problème au porteur (réduire le vocabulaire, imposer une taille minimale, changer les formes avec Magie) avant P2 | **6 j** + collecte |
| **P2 — Lecture + simulation** | Rastérisation ; lecture complète avec explications ; simulation par case ; règles en données ; prévisualisation fantôme ; lancer ; 4–6 glyphes et ~15 règles fournis par Magie ; tests dorés | Pour 20 sorts de fixtures : lecture correcte (vérifiée à la main une fois, puis dorée) ; chaque refus a une explication non vide ; traitement `pointerup` < 8 ms p95 sur Android de référence | **6 j** |
| **P3 — 10 énigmes** | Solveur sur `AbstractSpell` ; synthétiseur de tracé ; format `Puzzle` ; 10 énigmes (conception Magie/Pédagogie, saisie et vérification ici) ; écran d’énigme ; sauvegarde de progression | `puzzles.test.ts` vert : 10/10 énigmes avec ≥ 2 solutions distinctes prouvées par le solveur **et** aller-retour par le dessin ; jeu de bout en bout par 3 personnes de l’équipe sans aide | **7 j** |
| **P4 — Patrons, carnet, mode tampon** | Patrons et 4 niveaux d’estompage ; découverte de patrons dans la scène ; carnet (observations, hypothèses à choix, validation à k preuves) ; mode tampon (même chaîne, qualité plafonnée, encre identique) ; son ; télémétrie locale opt-in (§ 7.2) ; i18n FR des ~150 chaînes | Une session de 30 min jouable de bout en bout sans intervention ; e2e couvre tampon et carnet ; aucune donnée de télémétrie n’est écrite sans consentement (test) | **7 j** |
| **P5 — Test utilisateur** | Préparation (consentements, questionnaires, appareils, script d’animation), 12–16 sessions, analyse, rapport go/no-go | Rapport `docs/v2/TEST-P5.md` avec chaque critère § 7.1 mesuré et la décision proposée | **5 j** + 2 semaines calendaires |

**Total : ≈ 35 jours-développeur, ≈ 9–10 semaines calendaires** (collecte du corpus et sessions de test
imposent leurs délais). Le chemin critique est **P1** : tout le reste suppose une reconnaissance fiable.
C’est pourquoi P1 a un point d’arrêt explicite.

Ce qui est **hors prototype** : générateur, défi du jour, partage d’énigmes, éditeur, anglais, récit
au-delà de quelques textes de contexte, sauvegarde inter-appareils.

## 7. Critères go/no-go et protocole

### 7.1 Critères

Mesurés à P5 sur 12–16 testeurs (dont ≥ 8 dans la tranche d’âge cible), chacun 40 min de v2. Les
seuils sont des **propositions** à valider par Pédagogie et Interaction. B = bloquant.

| # | Critère | Mesure | Seuil go |
|---|---|---|---|
| C1 B | Reconnaissance en situation | % de glyphes dont la 1re lecture n’est **ni annulée ni corrigée** dans les 5 s (télémétrie) ; recoupé avec la vérité terrain des enregistrements vidéo/écran sur 3 sessions | ≥ 90 % souris, ≥ 85 % doigt |
| C2 | Frustration de reconnaissance | Annulations attribuées à une mauvaise lecture, par sort lancé | ≤ 0,3 en moyenne |
| C3 | Fluidité du geste | Temps médian du 1er point au « Lancer » pour un sort contour + 2 glyphes + flèche, dans les 10 dernières minutes | ≤ 20 s (et en baisse ≥ 30 % entre début et fin de session) |
| C4 B | Création | Part des testeurs qui résolvent ≥ 1 énigme avec un sort **non canonique** (lecture abstraite différente de toutes les solutions de patron montrées) | ≥ 50 % |
| C5 | Variété | Part des énigmes résolues par une solution non canonique | ≥ 25 % |
| C6 B | Compréhension | Test de prédiction en fin de session : 6 sorts inédits dessinés, « quelles cases changent et comment ? » (choix sur une grille papier) | ≥ 70 % de bonnes réponses en moyenne, et ≥ 20 points de mieux qu’au même test en début de session |
| C7 B | Plaisir | Échelle à 5 visages « J’ai aimé » + « Je voudrais continuer » (oui/non) | médiane ≥ 4 ; ≥ 70 % « continuer » |
| C8 | Préférence | Testeurs ayant joué 15 min à la 0.6 (ordre contrebalancé) : « Laquelle veux-tu rejouer ? » | ≥ 2/3 pour la v2 |
| C9 | Mode tampon | Les testeurs qui l’utilisent résolvent autant d’énigmes que la médiane ; aucun ne dit « je n’ai pas besoin de comprendre avec les tampons » | — (qualitatif, éclaire Pédagogie) |
| C10 B | Technique | Frame p95 ≤ 16,7 ms pendant le tracé sur Android de référence ; 0 erreur console sur les sessions ; 10/10 énigmes prouvées | tout vert |

**Règle de décision** : **go** si tous les B passent et au moins 3 des 5 autres ; **itérer** (P4′, ≤ 2
semaines, puis retest à 6 personnes) si un seul B manque de moins de 10 points relatifs ; **no-go** si
C1 < 80 %, ou C7 médiane < 3, ou deux B échouent. Avec 12–16 personnes, les chiffres sont des
**indicateurs**, pas des preuves statistiques : on les lit avec les observations qualitatives (notes de
l’animateur sur les blocages).

### 7.2 Protocole de mesure

- **Télémétrie locale, anonyme, opt-in** : désactivée par défaut ; case « aider les créateurs » à
  l’entrée de session (pour P5, cochée par l’animateur avec l’accord du responsable légal). Événements :
  `stroke_end` (durée, longueur, appareil), `recognized` (glyphe, confiance, ambiguïté), `undo`
  (élément, délai depuis la lecture), `cast` (lecture abstraite, encre, résultat), `puzzle_solved`
  (canonique ou non), `hypothesis` (formulée, validée). **Aucun tracé brut** par défaut (option
  séparée pour enrichir le corpus), aucun identifiant, pas de réseau : stockage local puis **export
  manuel** (bouton → fichier JSON) récupéré par l’animateur. Compatible GitHub Pages (site statique) et
  sans traitement de données personnelles côté serveur.
- **Questionnaires** : papier ou écran final du prototype, 6 questions maximum, visages pour les enfants.
- **Test de prédiction** (C6) : 6 items préparés par Pédagogie, passés en début et fin (items
  équivalents, pas identiques).
- **Observation** : un animateur, consigne « pense à voix haute » pour les adultes seulement ; grille
  d’observation (blocages, aides demandées, moments de surprise).
- **Analyse** : script Node `scripts/v2-analyse.mjs` qui agrège les exports JSON en tableau des
  critères ; reproductible, versionné.

## 8. Gestion de projet

### 8.1 Documentation

| Document | Action | Quand |
|---|---|---|
| `docs/v2/ARCHITECTURE.md` | Créer à partir de § 3 de ce document, tenu à jour | P0 |
| `docs/ARCHITECTURE.md` | Ajouter un encart « la v2 vit dans `src/v2`, voir docs/v2 » ; corriger « moteur pur » (il importe `i18n`) | P0 |
| `docs/QA.md` | Corriger : l’e2e **tourne** en CI ; ajouter la section v2 (fixtures, solveur, e2e tactile) | P0 / P3 |
| `README.md` | Mentionner `v2.html` (prototype, non stable) | P0 |
| `docs/ROADMAP.md` | Ajouter la piste « v2 prototype P0–P5 » ; geler la piste 0.7 | P0 |
| `docs/GAME_DESIGN.md`, `LORE.md`, `PEDAGOGY.md`, `COUNCIL.md` | **Obsolètes pour la v2** (grammaire du cercle, Val de Vélin, progression 0.6). Bandeau « 0.6 — archivé » ; déplacés dans `docs/v06/` **au go** seulement | Go |
| `docs/i18n/catalogue.json` | Spécifique 0.6 ; un catalogue v2 séparé | P4 |
| `docs/v2/TEST-P5.md`, `RETOUR.md` | Créés par P5 / en cas de no-go | P5 |

### 8.2 i18n dès le départ ?

**Oui pour la structure, non pour la traduction.** Dès P0 : aucun texte dans `src/v2/core` (codes
d’explication seulement), toutes les chaînes d’interface via `t('…')` (copie du mécanisme), langue
résolue **à la lecture** et non par mutation des données. Coût quasi nul, et évite de refaire le
chantier 0.5–0.6 (5 900 lignes de surcouche, messages moteur à extraire a posteriori). La traduction
anglaise attend le go : le texte du prototype changera trop.

### 8.3 Discipline

- Une PR par sous-étape, CI verte obligatoire (typecheck, 0.6 + v2 unitaires, build, e2e 0.6 + v2).
- Chaque bug trouvé en test devient un test (règle `qa.test.ts` reprise).
- Chaque énigme ajoutée l’est avec ses ≥ 2 solutions et passe le solveur avant revue.
- Budget de bundle v2 : **≤ 120 kB gzip** au P5 (alerte en CI au-delà).

## 9. Risques techniques

| # | Risque | Prob. | Impact | Parade |
|---|---|---|---|---|
| R1 | Reconnaissance insuffisante au doigt chez les enfants (glyphes petits, tremblés) | Moyenne | Fort | Vocabulaire contextuel, ambiguïté → choix, taille minimale de glyphe, point d’arrêt P1, formes choisies avec Magie pour être **mutuellement distinctes** (vérifié sur la matrice de confusion avant de figer le vocabulaire) |
| R2 | **Tension encre = longueur vs lisibilité** : l’économie pousse à dessiner minuscule, ce qui dégrade la reconnaissance | Forte | Fort | Taille minimale par glyphe (`minCells`) ou encre des glyphes **forfaitaire** et seule celle du contour proportionnelle. À trancher avec Magie (point de friction n° 1) |
| R3 | Grille 10×10 sur téléphone 390 px : cases ≈ 35 px, un glyphe dans une zone 2×2 ≈ 70 px, sous la précision du doigt | Forte | Fort | Zoom obligatoire au tracé de glyphe, ou glyphes dessinés **à une échelle libre** puis ancrés à une case, ou 8×8 sur mobile. À trancher avec Interaction et Magie |
| R4 | Segmentation ambiguë (glyphe qui touche le contour, contour en 2 traits, flèche prise pour un glyphe) | Moyenne | Moyen | Classement affiché en couleur à chaque trait, annulation par élément, fixtures de cas limites |
| R5 | Conflit geste de tracé / pincer / défilement / paume (stylet) sur iOS Safari | Moyenne | Moyen | `touch-action: none`, 2e pointeur = geste, test réel iPad dès P0 |
| R6 | Explosion combinatoire du solveur sur grille | Moyenne | Moyen | Zones canoniques, dominance, ≤ 3 lancers ; à défaut, preuve par les seules solutions saisies + aller-retour par le dessin |
| R7 | Non-déterminisme inter-navigateurs | Faible | Fort (promesse du brief) | Entiers, interdiction des fonctions transcendantes, suite dorée exécutée dans Safari et Firefox à P5 |
| R8 | Échantillon de test trop petit pour conclure | Forte | Moyen | Critères à seuils larges, lecture qualitative, retest court prévu (P4′) |
| R9 | Dérive de périmètre (récit, générateur, anglais tirés dans le prototype) | Moyenne | Moyen | Liste « hors prototype » § 6 ; toute addition passe par le porteur |
| R10 | Données d’enfants (corpus, télémétrie) | Faible | Fort | Opt-in, pas d’identité, pas de serveur, accord parental écrit pour le corpus ; tracés bruts versionnés seulement s’ils sont anonymes |
| R11 | La 0.6 se dégrade pendant le prototype (CI, dépendances) | Faible | Faible | Tests 0.6 gardés en CI jusqu’à la bascule |

## 10. Dépendances

**Envers Magie (MAGIE.md)**
- Taille de grille et sa variation éventuelle par énigme (H1) ; règle d’appartenance d’une case à une
  zone (centre vs recouvrement, § 3.4).
- Liste des glyphes du prototype (6 pour P2, 12–15 à terme) **avec leurs formes** dessinées, nombre de
  traits, sens significatif ou non, rotation significative ou non (H2).
- Grammaire d’un sort : un contour ou plusieurs ? glyphes hors contour ? combien de glyphes ? flèche
  avec pointe ? (H3).
- Formule de l’encre (H4) et réponse au risque R2 ; budget et marge par énigme.
- Format et liste des règles (étiquettes de case, propagation, effets de la qualité) (H5, H6).
- Conception des 10 énigmes de P3 avec ≥ 2 solutions chacune et l’intention pédagogique.

**Envers Pédagogie (PEDAGOGIE.md)**
- Tranche d’âge et durée de session (H7) ; items du test de prédiction (C6) ; seuils C4–C7.
- Niveaux d’estompage des patrons et règle de passage (H8) ; seuil `k` de validation des hypothèses ;
  plafond de qualité du mode tampon.
- Ordre des 10 énigmes et ce que chacune enseigne.

**Envers Univers (UNIVERS.md)**
- Support du dessin (craie, carte, encre) : il fixe le rendu du trait (épaisseur, texture), la
  palette et le fond de grille — à connaître avant P0 pour ne pas refaire le rendu.
- Où apparaissent les patrons dans la scène (mur, page, geste) et sous quelle forme technique (image
  fixe, animation de tracé) ; nom du prototype et clé de stockage.

**Envers Interaction (INTERACTION.md)**
- Tolérances par appareil (fermeture, regroupement des traits, seuil d’ambiguïté) ; retour pendant le
  tracé (reconnaissance au lever ou pendant ?) ; gestes (annuler, zoomer, poignées de
  redimensionnement, tampon) (H9) ; réponse au risque R3 (taille sur mobile).
- Accessibilité : alternative au tracé au-delà du mode tampon (clavier ?) ; contenu de la description
  textuelle de la grille.

## 11. Risques (synthèse)

Les trois risques qui peuvent tuer le prototype : **R1** (reconnaissance au doigt), **R2** (encre =
longueur pousse au minuscule), **R3** (taille de grille sur téléphone). Ils sont liés : tous trois se
jouent sur la **taille physique d’un glyphe à l’écran**. Ils sont traités en premier (P0 mesure, P1
décide) plutôt que découverts en P5.

## 12. Décisions à trancher par le porteur du projet

| # | Décision | Options | Recommandation |
|---|---|---|---|
| D1 | Emplacement du prototype | (a) `src/v2` + `v2.html` sur `main` ; (b) branche longue ; (c) dépôt séparé | **(a)** : une CI, un déploiement, isolation garantie par test, bascule = déplacement de dossier |
| D2 | Rendu | Canvas 2D + surcouche DOM ; SVG ; WebGL | **Canvas 2D** : trait incrémental à coût constant, calques en cache ; DOM pour l’accessibilité |
| D3 | Reconnaisseur | $P/$Q à modèles ; règles géométriques ad hoc ; apprentissage automatique | **$P/$Q** maison, modèles tirés du corpus ; ML seulement si P1 échoue |
| D4 | Télémétrie | Aucune (questionnaires seuls) ; locale opt-in avec export manuel ; serveur | **Locale opt-in, export manuel** : mesure C1–C5 sans serveur ni donnée personnelle |
| D5 | i18n | Dès P0 complète ; structure seule ; rien | **Structure dès P0, FR seul** jusqu’au go |
| D6 | Sort de la 0.6 au go | Archive figée `legacy/0.6/` ; suppression ; maintenance parallèle | **Archive figée** (coût nul, respecte les joueurs existants), code retiré de `main` |
| D7 | Appareils de référence | — | Android milieu de gamme 2022 (Chrome), iPad 9e gén. (Safari), ordinateur + souris ; **à acheter/emprunter avant P0** |
| D8 | Encre des glyphes | Proportionnelle à la longueur ; forfaitaire par glyphe ; proportionnelle avec taille minimale | Point d’arbitrage CONSEIL avec Magie ; préférence technique : **proportionnelle avec taille minimale** (garde la piste du brief, protège la reconnaissance) |
| D9 | Taille de grille sur téléphone | 10×10 + zoom ; 8×8 ; glyphes à échelle libre ancrés à une case | Arbitrage CONSEIL avec Interaction et Magie ; mesure en P0 sur l’appareil de référence avant de figer |
| D10 | Moyens | 1 développeur ~10 semaines ; 2 développeurs ~6 semaines (P1 et P2 en parallèle après P0) | Selon disponibilité ; le corpus de tracés (P1) et le recrutement des testeurs (P5) sont à lancer **dès maintenant**, ils ne dépendent pas du code |
