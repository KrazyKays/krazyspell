# Refonte v2 — Technique, prototype & production

Siège **Technique, prototype & production**. Construit sur `docs/v2/BRIEF.md`, **dont la « Révision du
porteur » (R1–R7) fait autorité**, et sur `docs/v2/CONSEIL.md` (§ 0 et arbitrages encore valides). Objet :
dire ce qu’on garde du code 0.6, où et comment on construit le prototype, avec quelle architecture,
comment on le teste, en combien de temps, et sur quels chiffres on décide qu’il remplace la 0.6.
Ce qui a changé avec la révision est résumé en § 14.

## 0. Ce qui est fixé (et que ce document applique)

| Sujet | Choix retenu | Source |
|---|---|---|
| Aperçu de l’effet | **Aucun, jamais.** Avant le lancement, rien ne dit ce que fera le sort : ni effet, ni nom, ni couleur, ni « ? », ni conséquence | **R1** |
| Le *où* | pas de surbrillance de cases : à la levée du doigt, **le contour se cale sur les lignes de la grille** (il épouse exactement les cases incluses) ; la flèche **se redresse** sur l’une des 8 directions, longueur en cases entières | **R2**, A19 |
| Le *quoi lu* | le glyphe reconnu **se nettoie** (forme propre, à sa place, sa taille, son orientation), **sans nom, couleur ni effet** : confirme ce que le jeu a lu, jamais ce que ça fait | **R3** |
| Carnet | **bloc-notes libre** : dessin au doigt, texte, et un seul outil factuel, **coller une copie d’un de ses tracés** (le dessin tel quel). Le jeu ne lit ni ne juge le carnet. Stockage local | **R4** |
| Lancement | **irréversible** (pas de rembobinage) ; **recommencer la scène** depuis le début (feuille vierge, budget rendu) est toujours possible. Avant lancement, annulation gratuite | **R5**, A21 |
| Apprentissage | **les cours enseignent** : sorts nommés **et** ce que font les glyphes enseignés ; **terrain d’entraînement** sans conséquence ; **7 glyphes enseignés, 7 trouvés** ; l’interface ne nomme jamais un glyphe trouvé | **R6**, A24 résiduel, A33 |
| Public, appareil, univers | **adultes** occasionnels à réguliers ; **téléphone d’abord, en portrait** ; *Les Arpenteurs* (scène = feuille vue du dessus, papier, sépia ; tranche verticale **Val-Croisé, feuille 12**) | **R7**, A12, A30 |
| Grille | **9×9** (a–i / 1–9), case centrale e5 ; loupe d’écriture ; **repli 7×7** si la case fait < 5,5 mm sans loupe sur le téléphone de référence, ou si la loupe sert à > 50 % des contours au doigt en P0 | A1, A1 bis |
| Case dans la zone | **≥ 50 % d’aire**, enroulement non nul, échantillonnage 16 × 16 entier ; le calage (R2) **montre** le résultat, il n’y a plus de « cases limites » affichées | A2 modifié |
| Éléments d’un sceau | **contour** (≤ 4, + double contour de renfort), **glyphe** (≤ 4 par contour), **flèche** (≤ 2 par contour : canal, vecteur ou relais), **axe** (Miroir hors contour, vaut pour tout le sceau) | A7, A10, A22 |
| Vocabulaire | **14 glyphes** : 6 matières (Feu, Eau, Vent, Pierre, Lumière, Sève) + 8 opérateurs (Inversion, Élan, Tourbillon, Tenue, Guet, Bord, Garde, Miroir) | MAGIE § 2.2 |
| Reconnaissance | **$Q** + filtres structurels + rotations ; **candidats = les 14 glyphes** ; contour et flèche **mesurés**, jamais classés ; chiralité du Tourbillon = paramètre | A11, A13, INTERACTION § 2–3 |
| Encre | contour : **périmètre du contour calé, en côtés de case** (entier, « on paie ce qu’on voit ») ; flèche : longueur de la flèche redressée + 1,3 ; glyphe à force : **L₁ × palier** (×0,5 / ×1 / ×1,5) ; opérateur : **L₁ fixe** ; net (q ≥ 0,85) −20 % sur les glyphes seulement ; arrondi au supérieur par lancer ; **chaque lancer coûte pour de bon** (R5) | A34, A3 bis, MAGIE § 4.1–4.2 |
| Qualité | q ∈ [0, 1] par élément ; ne change jamais classe, cases, direction ; tremblé (< 0,35) −1 force ; net −20 % encre | MAGIE § 4.5 |
| Mode timbre | q = 0,6 fixe, encre ×1,0, aucun autre plafond | A5 |
| Monde | terrain + entités multi-cases ; 4-voisinage (propagation), 8 directions (flèches) ; tour en 8 phases ; Tenue, Guet, créatures déterministes ; le vivant n’est jamais ciblé, il réagit au terrain | MAGIE § 5, A9 |
| Énigmes | **10 énigmes 9×9** (MAGIE § 7), ≥ 2 solutions ; budget = max(1,5 × par ; solution la plus chère + 2 ; piège + réparation), **pars et budgets fixés dans MAGIE § 7** ; un glyphe trouvé n’est jamais exigé par l’énigme qui le fait découvrir ; impasses listées et signalées ; rythme des glyphes A27 | A39, A36, MAGIE § 4.7, 7, A27 |
| Entrées | doigt d’abord, puis souris, stylet, **clavier** ; deux doigts = vue ; annulation par trait, appui long = effacer l’élément ; rature ; lancer par maintien **800 ms** hors grille, bouton inactif pendant le tracé | INTERACTION § 6, A21, A37 |
| Rythme | sessions courtes (10–20 min) qui se ferment sur une découverte, reprise facile | CONSEIL § 2 bis |

**Abandonné par la révision** (ne figure plus nulle part dans ce document) : lecture avant lancement
(niveaux L1/L2/L3, « ? », conséquences, épreuves à lecture voilée), types `Visible<T>` et `Designation`,
carnet à pages validées (cartes de sens, observations automatiques, garde anti-force-brute), rembobinage
gratuit, cases limites affichées.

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
   `src/i18n`. La traduction anglaise a dû couvrir « tous les messages produits par le moteur ». → En v2,
   **le moteur renvoie des codes + paramètres** (les codes d’avertissement de MAGIE § 3.5 : `zone-vide`,
   `glyphe-flottant`, `trop-lourd`…), l’interface rédige.
2. **Le moteur dépend du contenu** (`spell.ts` importe `data/glyphs`, `world.ts` importe `data/reactions`).
   → En v2, vocabulaire, règles et gabarits sont **injectés** (paramètres), jamais importés.
3. **L’échantillonnage des modèles de glyphes dépend du DOM** (`ui/tracer.ts::sampleGlyph` utilise
   `SVGPathElement.getPointAtLength`). → En v2, gabarits **précalculés en polylignes** par un script de
   build (demande d’INTERACTION), le moteur ne lit jamais de SVG.
4. `game.ts` (935 lignes) concentre économie, quêtes, rangs, commissions : on n’en garde que le motif
   « un point de mutation + événements ».
5. **Incohérence documentaire** : QA.md dit « la fumée e2e reste locale » alors que `deploy.yml` lance
   Playwright en CI. À corriger (§ 8).
6. Clés de stockage 0.6 : `atelier-des-sceaux/*` ; le prototype en utilise d’autres.

### 1.3 Verdict module par module

Légende : **G** garder (copie) · **A** adapter · **R** réécrire (idée gardée, code neuf) · **X** abandonner.
Effort en jours-développeur (j) pour la part v2, inclus dans les jalons § 6.

| Module (lignes) | Verdict | Justification | Effort |
|---|---|---|---|
| `core/rng.ts` (29) | **G** | mulberry32 + FNV-1a, purs. Graines du tremblé des tracés synthétiques de test, de l’augmentation de corpus, du mélange de l’atlas de formes. | 0 |
| `core/trace.ts` (82) | **A** | `resample()` généralisé au multitrait (rééchantillonnage à 32 points au prorata des longueurs, INTERACTION § 2.2). La borne `MAX_INK_RATIO` devient le critère « économie » de la qualité et du rejet de gribouillis (INTERACTION § 5.3). `scoreTrace` disparaît au profit des 6 composantes de qualité. | 1 j |
| `ui/tracer.ts` (100) | **A** | Squelette de capture (pointer capture, canvas ×2) repris ; à ajouter : coalesced events, One Euro, prédiction 40 ms, multi-pointeurs, quantification. | 2 j |
| `core/spell.ts` (528) | **X** | Grammaire du cercle à emplacements : sans objet (MAGIE § 8 la transforme intégralement). On garde l’idée d’une **explication après coup** (revoir le dernier lancer), jamais avant. | — |
| `core/world.ts` (310) | **R** | MAGIE garde le format `ReactionRule` (« première règle qui correspond », règles d’énigme avant règles globales, découvertes nommées) avec trois ajouts : `layer`, `propage`, `bloque`. Le moteur est réécrit **par case et par entité**, avec les 8 phases du tour. | 8 j |
| `core/solver.ts` (163) | **R** | Même architecture (coût uniforme borné, élagage des lancers sans effet, clé d’état), sur `SortLu` et une **bibliothèque de zones** (MAGIE § 9.3). | 5 j |
| `core/generator.ts` (140) | **X au prototype**, **A** après go | Défis à contrainte et énigmes inversées (MAGIE § 9.2) : après le go. | 0 |
| `core/share.ts` (138) | **A** après go | Format `PRÉFIXE-base64url-somme` gardé ; la charge utile sera un `SortLu` (compact, ~150 caractères) et non un dessin. Prototype : seul export de dessin pour rapport de bug. | 0,5 j |
| `core/save.ts` (49) | **A** | `localStorage` tolérant, version + `migrate()`, export base64. Clé `krazyspell-v2/…`. Stocke aussi la partie (lancers persistés à chaque lancer, R5) et les gabarits personnels ; le carnet libre (R4) va dans IndexedDB, à part. | 0,5 j |
| `core/game.ts` (935) | **X** | Seul le motif « un point de mutation + `emit` » est repris (~100 lignes). | — |
| `core/types.ts` (633) | **X** | Nouveau contrat § 3.10. | — |
| `core/duel.ts`, `pact.ts`, `newgameplus.ts` (356) | **X** | Duels reportés en « joute de calques » (MAGIE D11), hors prototype. | — |
| `src/data/*` (9 429) | **X** pour le contenu | Contenu lié au lore et à la grammaire abandonnés. `reactions.ts` sert de **source** au catalogue réduit (~40 règles, MAGIE § 5.4) ; `elements.ts` à la table des 11 fusions. UNIVERS note que la **structure** de `story.ts`, `characters.ts`, `endings.ts` est réutilisable : hors prototype (la tranche verticale n’a que quelques répliques). | — |
| `ui/dom.ts` (100) | **G** | `h()` / `s()` sans dépendance. | 0 |
| `ui/app.ts` (346) | **A** | Routeur par ancre ; ~60 lignes extraites. | 0,5 j |
| `ui/audio.ts` (177) | **G** (copie) | Son synthétisé WebAudio ; la plume qui gratte se branche sur la qualité du trait (UNIVERS § 5.10). À recâbler sur les réglages v2. | 0,5 j |
| `ui/settings.ts`, `styles/main.css` (530) | **A** | Jetons de couleur et contrastes audités repris comme point de départ ; palette « papier, sépia, couleurs conventionnelles doublées par la forme » d’UNIVERS. | 0,5 j |
| `ui/sealEditor.ts` (644) et autres composants, `ui/screens/*` (≈ 2 080) | **X** | Liés au modèle 0.6. | — |
| `i18n/index.ts` (68) + `scripts/i18n-extract.mjs` (59) | **A** | Mécanisme gettext gardé ; la surcouche qui **mute les données** est remplacée par une résolution à la lecture. | 0,5 j |
| `i18n/en/*` (5 900) | **X** | Traductions d’un contenu abandonné. | — |
| `tests/unit/*` (451 tests) | **G pour la 0.6** | Restent la garde de la 0.6. **Motifs** repris : « chaque énigme rejouée avec sa solution », « partie simulée », « un test par bug », « chaque défi faisable avec les glyphes connus » (que PEDAGOGIE demande d’étendre au tracé **et** au timbre). Le générateur de gribouillis de `trace.test.ts` est réutilisé (INTERACTION § 12.2). | — |
| `tests/e2e/smoke.mjs` (170) | **A** | Harnais (port libre, `vite preview` lancé par Node, erreurs console = échec, captures) copié dans `tests/e2e/v2-smoke.mjs`. | 1 j |
| `.github/workflows/deploy.yml` | **G** + ajout | Ajout de l’e2e v2. | 0,25 j |

**Bilan** : sur ≈ 27 100 lignes, ≈ 600 sont reprises (copie ou adaptation), ≈ 800 donnent un **motif** à
réécrire (world, solver, trace, share) ; le reste est abandonné pour la v2 mais **continue de servir la
0.6** jusqu’à la bascule.

### 1.4 Infrastructure à garder

| Brique | Verdict | Remarque |
|---|---|---|
| Vite 8 + TypeScript strict | Garder | Second point d’entrée HTML (§ 2) ; script de build des gabarits. |
| Vitest | Garder | `tests/v2/**` ; `tsconfig.json` inclut `tests/unit` seulement → ajouter `tests/v2`. |
| Playwright (CI) | Garder | Même version épinglée (1.63.0). |
| CI GitHub Actions + Pages | Garder | Un seul déploiement sert 0.6 et prototype. |
| i18n gettext | Garder le mécanisme | § 8.2. |
| Sauvegarde locale versionnée | Garder le motif | Clé séparée. |
| Code de partage avec somme de contrôle | Garder le format | Charge utile `SortLu`, après go. |
| RNG déterministe | Garder | — |
| Solveur borné | Réécrire, même principe | Pièce centrale des tests d’énigmes. |
| Zéro dépendance d’exécution | Garder comme règle | $Q, One Euro, Douglas–Peucker, rastérisation : ~900 lignes maison, aucune bibliothèque. |

## 2. Stratégie : prototype isolé, cohabitation, bascule

> **Décision du porteur (après P0, 0.7.0) : la 0.6 est supprimée sans attendre le go.** Il n'y a ni
> cohabitation, ni `legacy/0.6/`, ni lien « ancienne version » : la 0.6 reste seulement dans
> l'historique git (dernier commit qui la contient : `7612d93`). Les chemins ci-dessous se lisent sans
> le préfixe `v2` : `index.html` sert le prototype, `src/core/`, `src/ui/`, `src/main.ts`, `tests/unit/`,
> `tests/e2e/smoke.mjs`. La règle d'isolation (§ 2.3) se réduit au moteur : `src/core` n'importe que
> `src/core`, sans DOM ni fonction transcendante. Les clés de stockage `krazyspell-v2/*` sont gardées.
> En cas de no-go (§ 2.4), on itère sur le prototype : il n'y a plus de 0.6 vers laquelle revenir.

### 2.1 Où

**Sur `main`, dans `src/v2/`, avec un second point d’entrée `v2.html`** (accord des cinq sièges, CONSEIL § 1).

```
index.html            → 0.6 (inchangée)
v2.html               → prototype
src/v2/core/          → moteur pur (aucun import DOM, aucun import hors src/v2)
src/v2/content/       → glyphes (gabarits générés), règles, énigmes, patrons, textes de scène
src/v2/ui/            → capture, rendu, écrans (portrait d’abord)
src/v2/notebook/      → carnet libre (R4), jamais importé par core
src/v2/course/, training/ → cours scriptés et terrain d’entraînement (R6)
src/v2/main.ts
scripts/v2-templates.mjs → SVG de référence → polylignes JSON (au build, Node)
tests/v2/unit/        → Vitest
tests/v2/fixtures/    → contours dorés (MAGIE annexe A), sorts complets, corpus réduit anonymisé
tests/e2e/v2-smoke.mjs
```

`vite.config.ts` déclare les deux entrées (`build.rollupOptions.input`, accepté par Vite 8 / Rolldown).
Les deux bundles sont séparés : le prototype ne charge pas les 349 kB gzip de la 0.6.

Options écartées : **branche longue** (deux CI, conflits futurs sans bénéfice, la 0.6 étant gelée) ;
**route `#/v2` dans l’app 0.6** (couplage au routeur, à `applyLanguage`, au bundle) ; **dépôt séparé**
(perte d’historique, de CI et de déploiement, sans gain d’isolation).

### 2.2 Cohabitation

- La 0.6 reste **jouable et gelée** (corrections bloquantes seulement), ses 451 tests tournent en CI.
- L’URL `v2.html` est partagée à la main aux testeurs pendant P0–P4 ; lien à l’écran titre pour P5.
- Stockage : clés `krazyspell-v2/*` ; aucun accès aux clés `atelier-des-sceaux/*`.

### 2.3 Règle d’isolation (vérifiée par test)

`src/v2/**` n’importe **rien** hors de `src/v2/**` ; les ~600 lignes reprises sont **copiées** (ligne
d’origine en tête). `tests/v2/unit/isolation.test.ts` lit les sources et échoue sur tout import vers
`src/core`, `src/ui`, `src/data`, `src/i18n`, et sur toute référence à `document`, `window` ou
`src/v2/ui` depuis `src/v2/core`. (Pas d’ESLint dans le dépôt ; ce test de 30 lignes évite d’en ajouter un.)

### 2.4 Bascule ou abandon

- **Go** (critères § 7) : `index.html` pointe sur le v2 ; la 0.6 est **figée à `legacy/0.6/`** (build de
  l’étiquette `v0.6.0`, plus testée) avec un lien « ancienne version » (recommandation CONSEIL Q8). Le
  code 0.6 est retiré de `main` ; `src/v2/` devient `src/`. L’étiquette `v0.6.0` (absente aujourd’hui)
  est posée **dès P0**.
- **Itérer** : un critère bloquant manque de peu → jalon P4′ (≤ 2 semaines) puis retest court.
- **No-go** : `src/v2/` retiré de `main` (reste dans l’historique), apprentissages dans
  `docs/v2/RETOUR.md` ; la 0.6 reprend sa feuille de route 0.7.
- Pas de migration de sauvegarde 0.6 → v2 : modèles incompatibles.


## 3. Architecture cible du prototype

### 3.1 Chaîne de traitement

```
 pointer events / clavier / timbre (DOM, téléphone en portrait d’abord)
   │  capture.ts : coalesced events, pointerType, 2e doigt → vue, rejet de paume, stabilisateur,
   │               quantification ; timbre et clavier produisent directement des éléments
   ▼
 Stroke (entiers 1/64 c, temps en ms entiers) + CaptureContext   ── pur à partir d’ici ──
   │  smooth.ts : One Euro (arithmétique seule) ; Douglas–Peucker pour l’encre
   │  classify.ts : rature ? → contour ? → flèche ? → sinon groupe de glyphe (INTERACTION § 3.1)
   ▼
 éléments candidats
   │  recognize.ts : filtre structurel → $Q × rotations tabulées → classe, palier, orientation,
   │                 chiralité, pivot ; quality.ts : 6 composantes (séparé)
   ▼
 Element[] (contours, glyphes, flèches, axe)
   │  rasterize.ts : contour → cases (≥ 50 %, 16×16) ; reflets par l’axe
   │  snap.ts      : cases → **contour calé** (bord de l’ensemble de cases, sur les lignes de grille, R2) ;
   │                 flèche → **redressée** (8 directions, L entier) ; axe → ligne de grille
   │  sheet.ts     : **SheetView** = ce que la feuille montre avant lancement (formes calées et nettoyées,
   │                 encre, avertissements de lecture du dessin) — ne contient aucun effet (R1)
   │  compose.ts   : appartenance des glyphes, double contour, ensembles, relais, force, encre → SortLu
   ▼
 « Lancer » (maintien 800 ms, irréversible) → simulate.ts : tour en 8 phases sur l’état réel
   → animation pas à pas ; la scène garde l’état ; « Recommencer » restaure l’état initial (R5)
   ▼
 render/*.ts (Canvas 2D) + surcouche DOM accessible (role="grid")
 notebook/ (bloc-notes libre, R4) · course/ (cours scriptés, R6) · training/ (terrain, R6)
```

Tout ce qui est sous la ligne « pur » est une fonction `(entrée, contenu injecté, contexte) → sortie`,
testable en Node. Deux pivots :

- **`SheetView`** est la seule donnée que l’interface reçoit avant le lancement. Son type **ne contient
  aucun champ de matière, d’effet, de couleur d’effet ni de force chiffrée** : R1 est garanti par
  construction, puis vérifié par test (§ 5.1, § 5.4). La différence entre deux sceaux qui ne diffèrent
  que par un glyphe se réduit, dans `SheetView`, au **tracé propre** de ce glyphe.
- **`SortLu`** (contrat de MAGIE § 1.8) reste le pivot du moteur : solveur, timbre, clavier, tests dorés et
  partage le manipulent sans dessin. Il ne quitte jamais le moteur vers le DOM avant le lancement ; la
  télémétrie l’enregistre.

### 3.2 Capture (téléphone en portrait d’abord, R7)

- Mise en page de référence : **390×844 CSS, portrait**. Grille pleine largeur en haut (≈ 40 px par case,
  ≈ 6,3 mm), barre d’outils au-dessous (crayon, timbre, gomme, annuler, carnet, recommencer), bouton
  Lancer hors grille à ≥ 12 mm des outils, jauge d’encre en trait. Paysage et bureau sont des
  adaptations, testées en second.
- `touch-action: none` sur la grille seule ; deux doigts = vue (si le second arrive < 150 ms et < 10 px,
  le trait commencé est annulé) ; tap deux doigts = annuler ; rejet de paume après stylet.
- Quantification à la capture en **entiers de 1/64 c** (`Q`) **après** stabilisateur et lissage : le
  `Stroke` stocké est la vérité rejouable.
- **Contexte de capture** enregistré avec le dessin (`pointerType` par trait, mm par case pour le plancher
  physique, réglage « reconnaissance tolérante », empreinte des gabarits personnels) : « même dessin →
  même sort » reste vrai à contexte égal, et un rapport de bug se rejoue exactement.
- **Loupe d’écriture** : zoom ×1,5–2 à la fermeture d’un contour ; ne change que la vue.
- Annulation **par trait** (A21) : bouton, Ctrl+Z, tap deux doigts retirent le dernier trait ; **appui long**
  sur un élément l’efface entier. Après chaque annulation, le classement est recalculé sur les traits
  restants. Encre intégralement rendue **tant que le sort n’est pas lancé**.
- **Pas d’aperçu des cases pendant le trait** (l’aperçu d’INTERACTION § 3.2 était une surbrillance, R2) :
  le seul retour pendant le geste est le trait lui-même et la jauge d’encre.

### 3.3 Classement des traits (segmentation)

Règles d’INTERACTION § 3, avec les ajouts du conseil :

1. **Rature** : gribouillis serré (≥ 3 allers-retours) sur un élément → suppression + bandeau Annuler.
2. **Contour** : fermé (écart ≤ max(0,35 c ; 8 % du périmètre)), boîte ≥ 1,5 c ; 2 à 4 traits joints
   fusionnés. À la levée du doigt : rastérisation puis **calage** (§ 3.5).
3. **Double contour** (MAGIE § 1.4, redéfini en cases) : deux contours calés Z ⊆ Z′ dont l’écart est une
   bande d’au plus une case (ou mêmes cases) → un contour **renforcé**, dessiné en **double trait**.
4. **Flèche** : ouverte, longueur ≥ 1 c, longueur/corde ≤ 1,25, **pointe** ; direction par la pointe ;
   **redressée** à la levée du doigt (§ 3.5) ; queue dans un contour ; pointe dans un autre → relais.
5. Sinon, **groupe de glyphe** (proximité 30 %, délai 1,5 s, ≤ 3 traits, repli par partitions) ; à
   l’acceptation, **nettoyage** (§ 3.4).
6. **Axe** : Miroir tracé **hors de tout contour** → élément `axe`, **calé sur une ligne de grille** (H, V,
   ou diagonale par un point du réseau) et prolongé en tireté sur toute la feuille ; il vaut pour tout le
   sceau. Un Miroir posé **dans** un contour n’est **pas lu** (reste brut) (A38).
7. Appartenance : un glyphe appartient au plus petit contour (**calé**) qui contient son centroïde ; hors
   contour et non-Miroir → affiché, non lu.

**Phasage (A7)** : P2 livre un contour par sceau (É1–É4) ; P3 ajoute multi-contours, double contour,
relais et axe. Le modèle de données est multi-contours dès P2.

**Ce que la feuille dit du dessin** (avertissements autorisés par R1, car ils portent sur la *lecture du
tracé*, jamais sur l’effet) : trait non lu, contour ouvert, contour qui ne prend aucune case, glyphe hors
de toute zone, flèche sans pointe, trop de contours, l’encre ne prend pas sur une case non inscriptible.
Les refus mécaniques qui dépendent du monde (`trop-lourd`, `pas-entierement`, `pierre-occupee`) ne sont
**pas** annoncés avant le lancer : ils se constatent après.

### 3.4 Reconnaissance et nettoyage des glyphes (R3)

**$Q** (Vatavu, Anthony, Wobbrock 2018), écrit à la main, selon INTERACTION § 2 :

- Normalisation à 32 points, centroïde, échelle uniforme ; position, taille et orientation mesurées et
  rendues comme paramètres.
- **Filtre structurel** avant appariement (traits ±1, ouvert/fermé, angles vifs ±1, croisements ±1,
  longueur/diagonale).
- **Rotation** : 24 angles puis affinage sur une grille fixe de pas 2,5°, cos/sin tirés d’une **table de
  constantes** (A18).
- **Candidats : les 14 glyphes** (A13). En cas d’ambiguïté, les deux formes propres sont proposées au
  toucher, **parmi les glyphes déjà vus** par le joueur (dans un cours, sur un patron ou dans ses propres
  tracés) ; jamais de nom.
- **Chiralité** (A11) : deux gabarits d’une même classe pour Tourbillon ; point de contrôle P1 (> 3 %
  d’erreur → flèche courbe).
- **Palier de taille** : plus grand côté du glyphe / plus petit côté de la boîte du contour calé →
  petit / moyen / grand, avec hystérésis.
- **Gabarits personnels** : ≤ 3 par classe, garde-fou de distance (INTERACTION § 3.7).
- **Nettoyage** : après 350 ms sans trait voisin, morphose de 250 ms du tracé brut vers le **gabarit propre
  posé à la position, à la taille et à l’orientation mesurées** ; le tracé brut reste en filigrane léger
  (la qualité reste visible). Le gabarit est dessiné à l’**encre neutre de la feuille** : même couleur pour
  les 14 glyphes, aucune étiquette. `prefers-reduced-motion` : remplacement instantané.
- Glyphe non lu : tracé brut en tirets, rien d’autre. Sépare l’erreur de tracé (« le jeu n’a pas lu ma
  forme ») de l’erreur de compréhension (« ma forme était lue, l’effet n’est pas celui que j’attendais »).

La **qualité** (6 composantes, INTERACTION § 5.2) est calculée à part, contre le gabarit de référence ;
elle n’entre jamais dans `recognize`. Ses paliers (tremblé / net) jouent sur force et encre ; ils
n’apparaissent **pas** sous forme d’effet avant le lancer (la force n’est pas affichée en chiffre ; la
taille du glyphe nettoyé la montre).

### 3.5 Rastérisation et calage (A2, R2)

**Rastérisation** (MAGIE § 1.3) : 16 × 16 échantillons par case en entiers 1/64 c décalés de 2,
enroulement non nul, dedans si ≥ 128/256. Mise en œuvre par **balayage par lignes d’échantillons** (144
lignes × ~60 segments ≈ 9 000 opérations, < 0,2 ms), avec l’implémentation point par point comme oracle
de test. Cache par contour.

**Calage du contour** (`snap.ts`, nouveau) : l’ensemble de cases S d’un contour est transformé en son
**bord sur les lignes de grille** :
1. pour chaque case de S et chacun de ses 4 côtés, le côté est une arête du bord si la case voisine n’est
   pas dans S (ou hors grille) ;
2. les arêtes sont chaînées en boucles fermées orientées (règle fixe aux sommets où deux boucles se
   touchent par un coin : on tourne toujours à gauche), en coordonnées entières de case ;
3. résultat : 1 boucle pour une zone simple, plusieurs pour une zone à trou ou en morceaux ; vide si S est
   vide (le trait reste affiché « ne prend aucune case »).

Propriétés testées : chaque boucle est fermée et suit la grille ; rastériser le contour calé redonne
**exactement** S (idempotence) ; le calage d’un reflet est le reflet du calage. Rendu : le trait du joueur
se **rétracte** en 220 ms sur le contour calé (même interpolation que la morphose des glyphes) ; son tracé
brut reste en filigrane à 15 % (réglable), pour qu’on comprenne d’où vient le calage.

**Chevauchements** : deux contours calés qui partagent des arêtes sont dessinés côte à côte (décalage
de ±1,5 px vers l’intérieur de chacun), même encre ; leur intersection se lit sur le dessin, sans teinte.

**Flèche redressée** : de la case de queue, segment dans la direction quantifiée sur L cases entières
(A19), pointe dessinée ; le tracé brut en filigrane. **Axe calé** : ligne de grille en pointillé.

**Canaux, reflets** : calculés dans le moteur (MAGIE § 1.5–1.6) mais **jamais montrés** avant le lancer :
ni canal, ni copie reflétée par l’axe (ce serait montrer l’effet, R1 ; INTERACTION § 3.4 b). Les **cases
non inscriptibles** se voient par le calage (encoche ou trou ; le trait posé dessus reste brut et pâle).

### 3.6 Encre

| Élément | Formule (gouttes) |
|---|---|
| Contour | **périmètre calé** : nombre de côtés de case du bord (trous et morceaux compris) (A34) ; 1 case = 4, 3×3 = 12, losange de 13 = 20 |
| Flèche | L (ou L√2) + 1,3 c, sur la flèche redressée |
| Glyphe à force (matières, Élan) | **L₁(classe) × palier** : petit ×0,5, moyen ×1, grand ×1,5 ; sous le plancher (0,5 c et plancher physique), non lu |
| Glyphe opérateur | **L₁(classe)** |
| Copie par Miroir | 0 |
| Net (q ≥ 0,85) | −20 % sur le **glyphe** seulement ; jamais pour le timbre ni le clavier (q = 0,6) |
| Total | somme, **arrondie au supérieur** par lancer ; **débitée définitivement au lancer** (R5) |

Formules de MAGIE § 4.1–4.2 (A34, A3 bis) ; ses coûts de référence (§ 4.2) sont des fixtures. Le
périmètre calé est **entier et indépendant de l’appareil** : l’encre du contour ne dépend plus ni du
lissage ni de la tolérance de Douglas–Peucker (qui ne sert plus qu’à la longueur affichée du trait brut et
au classement). Il se calcule dans `snap.ts` (nombre d’arêtes des boucles), sans coût supplémentaire.

### 3.7 Avant et après le lancement (R1, R5)

**Avant** : la feuille montre `SheetView` et rien d’autre — contours calés, glyphes nettoyés, flèches
redressées, axe calé (sans copie reflétée), jauge d’encre (ce que ça **coûte**, pas ce que ça **fait**), avertissements
de lecture du dessin (§ 3.3). Aucune teinte de case, aucun fantôme d’entité, aucune conséquence.

**Lancer** : maintien 800 ms hors grille (A37, INTERACTION § 6.5), bouton inactif pendant le tracé et
400 ms après ; les éléments restés bruts pulsent pendant le maintien. Le lancer est **irréversible** : l’encre est débitée, l’état de la scène change, le dessin passe
« à l’encre » (style *mise au net* d’UNIVERS) puis s’efface de la feuille.

**Après** : la simulation est **animée phase par phase** (≈ 0,2 s par pas de propagation), sur la scène
elle-même : ce qui brûle brûle, ce qui glisse glisse. Le joueur peut **revoir le dernier lancer** (rejouer
l’animation, sans rien modifier). Aucun texte ne nomme une matière d’un glyphe **trouvé** ; un glyphe
**enseigné** peut être nommé par les textes de cours (R6, A29 assoupli). Les refus mécaniques se voient
(la caisse ne bouge pas) ; un pictogramme neutre peut marquer l’objet concerné (« n’a pas bougé »),
sans dire pourquoi.

**Recommencer** (R5) : bouton toujours visible ; confirmation simple ; restaure la scène **à l’identique de
son état initial** (terrain, entités, créatures, budget, tour 0), vide la feuille. Le nombre de
recommencements est compté (télémétrie), jamais pénalisé.

**Pas d’impasse cachée** (MAGIE § 4.7) : après chaque lancer et chaque « Attendre », le solveur cherche,
dans un **Web Worker** borné à 1 s, une suite de lancers qui atteint l’objectif avec l’encre restante. S’il
**prouve** qu’il n’y en a pas, ou si un objectif est définitivement perdu, la scène le dit (« cette feuille
ne peut plus aboutir ») et met Recommencer en avant, sans jamais dire pourquoi en termes d’effet ; s’il ne
conclut pas dans le temps, il ne dit rien. Même solveur que les tests (§ 5.3), sur l’état réel.

### 3.8 Simulation

Ordre de résolution de MAGIE § 5.3, une fonction par phase : 0 lecture → 1 gardes → 2 canaux →
3 matières (mélange par case, première règle qui correspond, synchrone) → 4 mouvements (Tourbillons puis
Élans) → 5 propagation (≤ 16 pas) → 6 tour du monde (Tenue, créatures, Guet, règles de scène) →
7 objectifs. État immuable, étiquettes triées, aucun aléa, aucune `Date`. Règles au format `ReactionRule`
étendu (`layer`, `propage`, `bloque`), ~40 au total, ~15 pour P2. Chaque phase produit des **pas
d’animation** (liste ordonnée de changements) que le rendu joue. Le vivant n’est jamais ciblé (A9).

### 3.9 Rendu et performances

**Canvas 2D** sur trois calques (feuille et terrain en cache ; encre calée/nettoyée et animations ; trait
en cours), `devicePixelRatio` géré. **DOM** pour la barre d’outils, le carnet (texte), les cours, et la
grille accessible `role="grid"` qui sert au mode clavier. Style d’UNIVERS : tuiles pré-rendues, vignettes
de lancement.

Appareils de référence (CONSEIL Q5, R7) : **téléphone Android milieu de gamme 2022 (Chrome) et iPhone
récent (Safari) en portrait** — appareils principaux — ; iPad et ordinateur + souris en second ; un
téléphone d’entrée de gamme 2020 pour la borne basse.

| Étape | Quand | Budget (milieu de gamme) | Borne basse |
|---|---|---|---|
| Segment courant + jauge d’encre | `pointermove`, regroupé par rAF | < 1 ms | < 2 ms |
| Classement + $Q + qualité + rastérisation + calage + `SheetView` | levée de doigt | **< 12 ms p95** | **< 30 ms p95** |
| Morphoses (glyphe 250 ms, contour 220 ms) | après la levée | frame ≤ 16,7 ms | ≤ 25 ms |
| Simulation complète d’un lancer | au lancer | < 5 ms (l’animation dure, le calcul non) | < 10 ms |
| Détection d’impasse (solveur, Web Worker) | après lancer / « Attendre » | ≤ 1 s, sinon silence | ≤ 1 s |
| Frame pendant le tracé | — | p95 ≤ 16,7 ms, p99 ≤ 25 ms | p95 ≤ 25 ms |

La suppression de la simulation à blanc à chaque levée de doigt (R1) **allège** la boucle interactive.

### 3.10 Contrat de types (esquisse, révisée R1–R7)

```ts
// ── Unités ──────────────────────────────────────────────
export type Q = number;                              // entier, 1/64 de case ; (0,0) = coin haut-gauche de a1
export const Q_PER_CELL = 64;
export const GRID = 9;                               // A1 ; 7 en repli
export type CellIndex = number;                      // 0..80
export type GridPoint = [number, number];            // sommet du réseau, en cases entières
export type GlyphId = 'feu' | 'eau' | 'vent' | 'pierre' | 'lumiere' | 'seve'
  | 'inversion' | 'elan' | 'tourbillon' | 'tenue' | 'guet' | 'bord' | 'garde' | 'miroir';
export type Matiere = string;
export type Dir8 = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SO' | 'O' | 'NO';
export type Palier = 1 | 2 | 3;
export type Sens = 'horaire' | 'antihoraire';
export type Origine = 'trace' | 'timbre' | 'clavier';

// ── Entrée ──────────────────────────────────────────────
export interface InputPoint { x: Q; y: Q; t: number }
export interface Stroke { id: number; device: 'mouse' | 'touch' | 'pen'; points: readonly InputPoint[] }
export interface CaptureContext { mmPerCell: number; tolerant: boolean; personalTemplatesHash: string }
export type PlacedElement =                          // timbre et clavier, q = 0,6
  | { kind: 'contour'; cells: CellIndex[]; origine: Exclude<Origine, 'trace'> }    // déjà calé
  | { kind: 'glyphe'; glyph: GlyphId; at: [Q, Q]; palier: Palier; dir?: Dir8; sens?: Sens; origine: Exclude<Origine, 'trace'> }
  | { kind: 'fleche'; tail: CellIndex; dir: Dir8; L: number; origine: Exclude<Origine, 'trace'> };
export interface Drawing { strokes: readonly Stroke[]; placed: readonly PlacedElement[]; ctx: CaptureContext }

// ── Éléments lus (moteur seulement) ────────────────────
export interface Quality { forme: number; proportions: number; fermeture: number; angles: number;
  regularite: number; economie: number; q: number }
export type RecoStatus = 'accepte' | 'ambigu' | 'attente' | 'non-lu';
export interface Contour { kind: 'contour'; id: string; strokeIds: number[]; polygon: readonly [Q, Q][];
  coverage: Uint16Array; cells: CellIndex[]; snapped: GridPoint[][] /* boucles calées */;
  renfort: boolean; quality: Quality; origine: Origine }
export interface Glyphe { kind: 'glyphe'; strokeIds: number[]; status: RecoStatus; glyph?: GlyphId;
  alternatives: GlyphId[]; centroid: [Q, Q]; size: Q; angle: number; host?: string; palier?: Palier;
  dir?: Dir8; sens?: Sens; pivot2?: [number, number]; quality: Quality; origine: Origine }
export interface Fleche { kind: 'fleche'; strokeIds: number[]; source?: string; tail: CellIndex;
  dir: Dir8; L: number; quality: Quality; origine: Origine }
export interface Axe { kind: 'axe'; orientation: 'H' | 'V' | 'D1' | 'D2'; offset2: number; quality: Quality; origine: Origine }
export type Element = Contour | Glyphe | Fleche | Axe;

// ── Ce que voit le joueur avant le lancer (R1, R2, R3) ─
/** Aucun champ de matière, d’effet, de couleur d’effet ou de force : R1 par construction. */
export interface SheetView {
  contours: { id: string; loops: GridPoint[][]; double: boolean; raw: readonly [Q, Q][] }[];
  glyphes: { strokeIds: number[]; shape: 'propre' | 'brut' | 'tirets';
    template?: TemplateRef;                          // gabarit propre + transformation, pas d’identité lisible
    choices?: TemplateRef[] }[];                     // ambiguïté : formes à toucher
  fleches: { from: [number, number]; to: [number, number] }[];       // en demi-cases, redressées
  axe?: { from: GridPoint; to: GridPoint };          // sans copie reflétée (R1, A38)
  encre: { used: number; budget: number };
  avertissements: { code: 'non-lu' | 'ouvert' | 'zone-vide' | 'hors-zone' | 'sans-pointe' | 'trop-de-contours' | 'non-inscriptible'; at?: [Q, Q] }[];
}
/** Référence opaque à un gabarit : un index dans un atlas de formes mélangé à chaque session, pour que le
 *  DOM et la mémoire de l’interface ne portent pas l’identifiant du glyphe (inspection, lecteur d’écran). */
export interface TemplateRef { atlasIndex: number; at: [Q, Q]; scale: Q; angle: number; mirrored: boolean }

// ── Sort lu (contrat MAGIE § 1.8 ; reste dans le moteur et la télémétrie) ─
export interface ZoneLue { id: string; cases: CellIndex[]; matieres: { id: Matiere; force: 1 | 2 | 3 | 4 }[];
  inversion: boolean; tenue: boolean; guet: boolean; bord: boolean; garde: boolean;
  elan?: { force: 1 | 2 | 3 | 4 }; tourbillon?: { sens: Sens; pivot2: [number, number] };
  renfort: boolean; dormante: boolean; reflet: boolean }
export interface FlecheLue { source: string; dir: Dir8; L: number; type: 'canal' | 'vecteur' | 'relais'; cible?: string; cases: CellIndex[] }
export interface SortLu { zones: ZoneLue[]; fleches: FlecheLue[]; axe?: { orientation: 'H' | 'V' | 'D1' | 'D2'; offset2: number };
  encre: number; encreDetail: { element: string; gouttes: number; net: boolean }[] }

// ── Monde et scène (R5) ────────────────────────────────
export interface Terrain { type: string; tags: readonly string[]; inscriptible: boolean; bloquant: boolean }
export interface Entite { id: string; archetype: string; cases: CellIndex[]; tags: readonly string[];
  poids: 0 | 1 | 2 | 3 | 4; orientation?: Dir8;
  comportement?: { kind: 'trajet'; cases: CellIndex[] } | { kind: 'vers'; cible: string } | { kind: 'fuit'; matiere: Matiere } }
export interface SceneState { terrain: readonly Terrain[]; entites: readonly Entite[];
  tenues: readonly { zone: ZoneLue; restant: number }[]; guets: readonly ZoneLue[]; tour: number; encre: number }
export interface Regle { id: string; layer: 'case' | 'entite'; element: Matiere | Matiere[] | '*';
  requires?: string[]; forbids?: string[]; minPower?: number; add?: string[]; remove?: string[];
  propage?: { voisinage: 4 | 8; vers: string[] }; bloque?: boolean }
export interface PasAnimation { phase: number; pas: number; cible: CellIndex | string; add: string[]; remove: string[]; move?: CellIndex[] }
export interface Lancer { drawing: Drawing; sort: SortLu; pas: PasAnimation[] }
/** Une tentative = depuis l’état initial ou depuis le dernier « Recommencer ». */
export interface Tentative { n: number; lancers: Lancer[]; etat: SceneState }
export interface Partie { scene: string; initial: SceneState; tentatives: Tentative[] }   // jamais de retour arrière

// ── Énigme, terrain d’entraînement, cours ──────────────
export interface Objectif { cible: string | CellIndex[]; has?: string[]; lacks?: string[]; chemin?: { de: string; vers: string; absent: boolean } }
export interface Enigme { id: string; scene: SceneState; regles?: Regle[]; objectifs: Objectif[];
  budget: number; par: number; glyphesGarantis: GlyphId[];
  patrons?: { patron: string; support: 'borne' | 'minute' | 'enseigne' | 'geste' | 'poussiere' }[];
  solutions: readonly [SortLu[], SortLu[], ...SortLu[][]];   // ≥ 2 signatures, sans rembobinage
  naive?: SortLu[] }
export interface Terrain_ { id: string; scene: SceneState; encre: 'illimitee' }   // terrain d’entraînement (R6)
export type EtapeCours =
  | { kind: 'replique'; perso: string; texteId: string }
  | { kind: 'demonstration'; perso: string; drawing: Drawing; nomSort?: string }  // rejouée trait par trait
  | { kind: 'explication'; texteId: string; glyphesEnseignes: GlyphId[] }         // R6 : dit ce que fait le glyphe
  | { kind: 'pratique'; scene: SceneState; objectif: Objectif[]; patron?: { drawing: Drawing; niveau: 'complet' | 'partiel' | 'aucun' } };
export interface Cours { id: string; etapes: EtapeCours[]; enseigne: GlyphId[] }

// ── Carnet (R4) : jamais lu par le moteur ──────────────
export type ItemCarnet =
  | { kind: 'encre'; strokes: Stroke[] }                         // dessin au doigt, sans reconnaissance
  | { kind: 'texte'; at: [number, number]; texte: string }
  | { kind: 'copie'; at: [number, number]; scale: number; source: { scene: string; tentative: number; lancer: number } | 'feuille';
      strokes: Stroke[] };                                       // le dessin tel quel, sans interprétation
export interface PageCarnet { id: string; items: ItemCarnet[]; modifiee: number }
export interface Carnet { version: 1; pages: PageCarnet[] }

// ── Contenu injecté ────────────────────────────────────
export interface GlyphDef { id: GlyphId; famille: 'matiere' | 'operateur'; L1: number;
  rotation: 'aucune' | 'orientee'; templates: readonly (readonly [number, number][])[][]; porteForce: boolean;
  enseigne: boolean }                                // 7 enseignés, 7 trouvés (R6, A33)
export interface Contenu { glyphes: readonly GlyphDef[]; regles: readonly Regle[]; fusions: Record<string, Matiere> }
```

Choix de typage : `SheetView` n’a **aucun chemin de type** vers `Matiere`, `GlyphId` ou `SortLu` (vérifié
par un test de type `expectTypeOf`), et les gabarits y sont des **références opaques** ; `solutions` reste
un tuple d’au moins deux éléments ; `Partie` n’a pas d’opération de retour arrière, seulement
`recommencer() → nouvelle Tentative` depuis `initial`. `ItemCarnet.copie` copie des `Stroke` bruts, jamais
un `SortLu` ni un nom.

### 3.11 Cours, terrain d’entraînement, patrons, carnet, timbre, clavier

- **Cours** (R6, `course/`) : suite d’étapes en données. Une **démonstration** rejoue un `Drawing` trait par
  trait **dans le même pipeline** (calage, nettoyage, lancer, animation) : on voit un personnage tracer,
  puis l’effet. Les **explications** nomment le sort et disent ce que font les glyphes **enseignés**. Les
  **pratiques** donnent un objectif sur une petite scène, avec un patron complet, partiel ou absent
  (l’estompage est **écrit dans le cours**, pas calculé : pas d’ordonnanceur au prototype). Sept glyphes
  enseignés ; les sept autres n’apparaissent que dans le monde (patrons) et ne sont jamais nommés.
- **Terrain d’entraînement** (R6, `training/`) : une scène ouverte depuis la carte à tout moment, encre
  **illimitée**, objets variés (bûches, eau, herbe, caisse, graine, statue…), glyphes connus du joueur (en
  pratique : tout ce qu’il sait tracer). Lancers réels (même moteur), **Recommencer** instantané, **aucune
  conséquence** sur la progression ni sur les énigmes (vérifié par test). C’est le lieu de l’expérience
  libre : aucune aide, aucun aperçu.
- **Patrons** : formes trouvées dans le monde (bornes, minutes, enseignes, gestes), sans donnée d’effet
  (vérifié par type). Le joueur peut **poser un patron en filigrane** sur la feuille, à la position et à la
  taille qu’il choisit (le patron donne la forme, pas l’emplacement).
- **Carnet** (R4, `notebook/`) : **bloc-notes libre**, pages qui défilent. Outils : crayon (dessin au doigt,
  même capture que la feuille, **sans reconnaissance ni calage**), gomme, texte (clavier virtuel : la page
  suit `visualViewport` pour ne pas être masquée), **coller une copie d’un tracé** (choisi dans la feuille
  en cours ou dans les lancers de la partie : les traits bruts, posés où le joueur veut, redimensionnables),
  annuler. Le moteur **n’importe jamais** `notebook/` (test d’isolation) ; la télémétrie ne compte que des
  événements (page ouverte, nombre de traits, collage), **jamais le contenu**.
  Stockage : **IndexedDB** (quota bien supérieur à `localStorage`, écriture asynchrone), repli
  `localStorage` ; traits quantifiés et compressés (delta + varint : ~10 ko pour une page dense) ;
  **export/import** du carnet en fichier (partage du téléphone), demande `navigator.storage.persist()`.
  Risque Safari (§ 9, R13) : sans installation sur l’écran d’accueil, iOS peut effacer les données d’un
  site non visité depuis 7 jours — d’où l’export et la proposition d’installation (PWA).
- **Reprise** (§ 2 bis du CONSEIL) : à l’ouverture, retour à la dernière scène et, sur demande, au carnet
  ouvert à la dernière page modifiée ; la scène en cours garde son état (les lancers sont irréversibles,
  donc persistés à chaque lancer).
- **Timbre** : produit des `PlacedElement` (contours **directement calés** : rectangle, losange, polygone
  par sommets de cases ; glyphes à 3 paliers et 8 rotations ; flèches) ; q = 0,6, encre ×1,0. Même chemin
  `SheetView` → lancer.
- **Clavier** : même mécanisme que le timbre (curseur de case, `C`, `G`, `F`) ; moyen déterministe des
  tests e2e.

## 4. Déterminisme

1. **Entrée quantifiée** + **contexte de capture** : rejouer un `Drawing` donne bit pour bit le même
   `SortLu` et la même `SheetView` sur tout moteur JS.
2. **Arithmétique de décision** : entiers, ou `+ − × ÷ √`. Interdits dans `src/v2/core` hors liste blanche :
   `Math.sin/cos/tan/atan2/hypot/exp/log/pow` (A18) ; tables précalculées. Test d’analyse statique.
3. **Décisions à seuil** : scores arrondis à 10⁻⁶, départage par `id`, hystérésis.
4. **Calage** : purement entier (cases → arêtes → boucles), règle de virage fixe aux sommets ambigus.
5. **Simulation** : ordres explicites, étiquettes triées, aucun aléa ; seuls aléas (tracés synthétiques
   de test, mélange de l’atlas de `TemplateRef`) par `mulberry32` à graine explicite.
6. **Recommencer** : l’état initial est une donnée immuable ; `recommencer()` renvoie un objet égal en
   profondeur à `initial` (test).
7. **Tests dorés** : contours de MAGIE annexe A, calages, sorts complets, énigmes ; instantanés de
   `SortLu`, `SheetView` et des `PasAnimation`. CI Chromium/Node ; à P5, **Safari iOS et Chrome Android**
   via `v2.html#/autotest`.

## 5. Stratégie de test

### 5.1 Unitaires du moteur (Vitest, Node)

Par module pur : `smooth`, `classify`, `recognize`, `quality`, `rasterize`, `snap`, `sheet`, `compose`,
`simulate`, `partie` (lancers, recommencer), `placed`, `course`, `save`.
- **Rastérisation** : 6 cas dorés de MAGIE § 1.3 ; équivalence balayage / point par point sur 10 000
  polygones aléatoires.
- **Calage** : boucles fermées sur la grille ; **idempotence** (rastériser le calage redonne exactement les
  cases) ; trous et morceaux ; contact par un coin ; reflet du calage = calage du reflet ; flèche redressée
  (8 directions, L entier) ; axe sur ligne de grille.
- **R1 par construction** : `expectTypeOf<SheetView>()` ne contient aucun `Matiere`/`GlyphId`/`SortLu` ;
  propriété : deux dessins identiques sauf la classe d’un glyphe donnent des `SheetView` qui ne diffèrent
  **que** par `TemplateRef.atlasIndex` de ce glyphe ; deux sceaux de forces différentes (palier) ne
  diffèrent que par la taille du gabarit et l’encre.
- **Composition, encre** : intersection, différence, annulation, force = max, double contour ; coûts de
  référence de MAGIE § 4.2.
- **Irréversibilité** : aucune API ne retire un lancer d’une tentative ; l’encre débitée ne revient que par
  `recommencer()` ; `recommencer()` = état initial exact.
- **Terrain d’entraînement** : 100 lancers aléatoires (graine fixe) ne modifient ni la sauvegarde de
  progression ni aucune énigme.
- **Simulation** : une table par phase ; propagation ≤ 16 pas ; créatures (égalités N > E > S > O).
- **Carnet** : aller-retour sauvegarde/chargement bit pour bit ; une copie collée = les `Stroke` source
  exactement ; isolation (`src/v2/core` n’importe pas `notebook/`) ; quota plein → export proposé, aucune
  perte silencieuse.

### 5.2 Corpus de tracés et reconnaissance

Protocole d’INTERACTION § 12.2, borné par CONSEIL Q6 :
- Outil `v2.html#/calibration`, export JSON, identifiant aléatoire, tranche d’âge, main dominante,
  appareil, habitude de jeu. **Adultes volontaires uniquement**, consentement écrit, tracés anonymes.
  Prototype : ≥ 12 adultes, **majoritairement au doigt sur téléphone** (R7) ; corpus complet (24, ≥ 4
  gauchers, ≥ 3 avec trouble moteur, moitié occasionnels) avant une bêta.
- Par participant : 14 glyphes × 5 (dont 2 sous rotation imposée, 1 petit), 10 contours, 10 flèches,
  10 gribouillis ; avec patron et de mémoire.
- Stockage : corpus brut hors dépôt ; ~300 tracés anonymisés en CI.
- Tests : top-1 par glyphe et appareil, **matrice de confusion 14×14**, échec si une paire ≥ 3 % ou si le
  top-1 baisse de > 1 point ; tests de propriété (ordre, sens, rotation, échelle) ; chiralité < 3 % ;
  gribouillis < 2 % ; flèches < 1 % d’erreur de direction ; **contours : erreur de case après calage
  < 2 %** (case calée ≠ case visée par la consigne).

### 5.3 Non-régression des énigmes par solveur (sans rembobinage)

- Solveur sur `SortLu` : bibliothèque de zones, contenus utiles, flèches, ≤ 4 zones, ≤ 3 lancers ;
  élagage et dominance. Le budget est **cumulatif sur la tentative** : chaque lancer coûte pour de bon
  (R5) ; le par est calculé à q = 0,6.
- Tests par énigme (`puzzles.test.ts`) :
  1. chaque solution documentée (suite de lancers depuis l’état initial) résout l’énigme dans le budget ;
  2. le solveur trouve **≥ 2 signatures distinctes** dans le budget ;
  3. la solution naïve échoue comme annoncé ;
  4. budget = valeur de MAGIE § 7, et budget ≥ max(1,5 × par ; solution documentée la plus chère + 2 ;
     piège principal + réparation la moins chère) (A39) ;
  5. aller-retour par le dessin (tracé synthétique puis tracés réels → même `SortLu` → résolue) ;
  6. faisable en timbre et au clavier ;
  7. aucune solution n’exige q > 0,6 ;
  8. **pièges et impasses** : après le piège documenté, la réparation annoncée tient dans le budget
     restant ; chaque impasse listée par MAGIE § 7 est détectée par le solveur embarqué en < 1 s ;
  9. **glyphe trouvé non exigé** (A36) : l’énigme qui fait découvrir un glyphe garde ≥ 1 solution sans lui.

### 5.4 Bout en bout (Playwright, `tests/e2e/v2-smoke.mjs`)

Viewport **principal : 390×844, `hasTouch`, `isMobile`** (R7) ; secondaire : bureau 1360×900 souris.
- **Doigt** : tracé par CDP (`Input.dispatchTouchEvent`) → vrais `PointerEvent` tactiles ; contour → le
  trait se **cale** (vérifié sur `window.__v2.sheet()`), glyphe → **nettoyé**, flèche → redressée ; loupe ;
  deux doigts → vue sans trait ; tap deux doigts → annuler ; appui long → effacer l’élément.
- **R1 dans le DOM** : avant le lancer, `document.body.innerText`, les attributs `aria-*`, `title`, les
  classes CSS et le stockage de l’interface ne contiennent **aucun** des 23 noms de matières, aucun
  identifiant de glyphe, aucune classe de couleur d’effet ; et deux sceaux Feu / Eau dans le même contour
  produisent des DOM **identiques** hors du canvas.
- Lancer par maintien → animation → état vérifié ; tentative d’annuler après le lancer → sans effet ;
  **Recommencer** → scène et budget initiaux.
- Carnet : dessiner, écrire (clavier virtuel simulé), coller la copie du dernier tracé, recharger → tout est
  là ; export/import du fichier.
- Terrain d’entraînement : lancer, recommencer, revenir à une énigme inchangée.
- Clavier : une énigme complète. Bureau : un contour et un glyphe à la souris.
- Durée cible < 45 s ; dans `deploy.yml`.

### 5.5 Mesures de performance

Écran caché `#/perf` (p50/p95/p99 des frames, du traitement à la levée, usage de la loupe) sur les
téléphones de référence à chaque jalon ; alerte CI indicative au-delà de 12 ms p95.

## 6. Plan de production par jalons

Estimations pour **un développeur** à temps plein, assisté ; ±30 %. Chaque jalon finit par une
démonstration sur `v2.html`, au téléphone en portrait, en CI verte.

| Jalon | Contenu | Critère de sortie | Estimation |
|---|---|---|---|
| **P0 — Tracé + grille** | `v2.html`, entrée Vite, `src/v2` (copies), test d’isolation, étiquette `v0.6.0` ; **mise en page portrait** ; capture doigt/souris/stylet (One Euro, quantification, deux doigts = vue, rejet de paume) ; grille 9×9 avec loupe ; Canvas 3 calques ; contour → rastérisation 50 % → **calage** ; jauge d’encre ; annulation par trait, appui long ; `#/perf` ; e2e portrait tactile (CDP) | Décide **A1 bis** : repli 7×7 si case < 5,5 mm sans loupe sur le téléphone de référence, ou loupe sur > 50 % des contours au doigt (3 testeurs internes) ; p95 frame ≤ 16,7 ms ; cas dorés de rastérisation et de calage verts | **5 j** |
| **P1 — Reconnaissance** | Gabarits au build ; `#/calibration` ; collecte (à lancer **avant P0**) ; classement ; $Q + filtres + rotations tabulées ; palier, orientation, chiralité ; qualité ; ambiguïté ; gabarits personnels ; **nettoyage** (morphose) ; flèche redressée ; matrice de confusion | **Top-1 ≥ 90 % souris, ≥ 85 % doigt** ; paires < 3 % ; chiralité < 3 % ; < 30 ms p95 sur entrée de gamme. **Arrêt si < 80 % au doigt** après deux itérations | **8 j** + collecte |
| **P2 — Lancer + simulation** | Composition à un contour, `SortLu`, encre, `SheetView` (R1 par construction) ; simulation 8 phases (sans Tenue/Guet/créatures) ; **lancer irréversible**, animation pas à pas, revoir le dernier lancer ; **Recommencer** ; ~15 règles d’É1–É4 ; persistance de la partie à chaque lancer | Tests R1 (type + propriété + DOM) verts ; É1–É4 jouables et prouvées (≥ 2 signatures, budgets de MAGIE § 7) ; levée de doigt < 12 ms p95 | **6 j** |
| **P3 — 10 énigmes** | Multi-contours (calage par contour, chevauchements dessinés), double contour, relais, axe calé et copie ; Tourbillon, Élan multi-cases, Tenue, Guet, créatures, propagation ; ~40 règles ; solveur complet ; synthétiseur de tracé ; **10 énigmes de MAGIE § 7** avec les pars et budgets de MAGIE § 7 (A39), détection d’impasse embarquée, et patrons placés selon A27 | `puzzles.test.ts` 10/10 (tests 1–9 de § 5.3) ; 3 personnes de l’équipe finissent les 10 énigmes au téléphone sans aide | **10 j** |
| **P4 — Cours, terrain, carnet, timbre** | **Cours scriptés** (démonstrations rejouées, explications des 7 glyphes enseignés, pratiques avec patron complet/partiel/absent) ; **terrain d’entraînement** ; **carnet libre** (crayon, texte, coller une copie, IndexedDB, export, `persist()`) ; patrons du monde posables en filigrane ; **timbre** et **clavier** ; reprise ; manifeste PWA (installation) ; tranche verticale Val-Croisé ; son ; télémétrie opt-in ; ~120 chaînes FR | La tranche verticale se joue **au téléphone**, en tracé comme en timbre, sans intervention ; e2e couvre cours, terrain, carnet, timbre, clavier ; aucune télémétrie sans consentement ; aucun contenu du carnet dans la télémétrie (test) | **8 j** |
| **P5 — Test utilisateur** | Recrutement (10 adultes minimum, 12–16 visés, moitié occasionnels, moitié réguliers), **deux séances par joueur** (S1 courte 15–20 min ; S2 de reprise 3 à 7 jours plus tard, 30–40 min), sur **leur propre téléphone** si possible ; analyse ; rapport | `docs/v2/TEST-P5.md` : chaque critère § 7.1 mesuré, décision proposée | **5 j** + 3 semaines calendaires |

**Total : ≈ 42 jours-développeur**, soit **≈ 10 semaines calendaires** seul, **≈ 6 semaines** à deux (P1 et
le moteur de P2 en parallèle après P0, puis P3 et P4 en parallèle). Baisse de 4 j par rapport à la
version précédente (46 j) : −2 j sur la lecture avant lancement (plus de simulation à blanc, de masquage,
de niveaux L1–L3), −3 j sur le carnet validé (pages, cartes, garde, épreuves voilées), −1,5 j sur
l’ordonnanceur et l’étayage calculé, −0,5 j sans aperçu des cases pendant le trait ; +1 j pour le calage,
+1 j pour le carnet libre (texte, collage, IndexedDB, export), +1 j pour les cours scriptés et le terrain
d’entraînement, partiellement compensés par la réutilisation du pipeline (démonstrations, carnet, terrain) ;
+1 j en P3 pour la détection d’impasse embarquée (solveur en Web Worker, MAGIE § 4.7).

Chemin critique : **P1**, puis **P3**. Collecte du corpus : les tracés du porteur, seul testeur (§ 6.1).

Hors prototype : générateur, défis du jour, partage, éditeur, médailles, anglais, duels, récit au-delà de
la tranche verticale, synchronisation entre appareils.

### 6.1 État des jalons

**P0 — livré (0.7.0).** Feuille d'essai, calage, écran de mesure. Verdict A1 bis en attente des mesures
sur le téléphone du porteur.

**P1 — livré en première itération (0.8.0), critères de sortie à mesurer.** Décision du porteur : **il
est le seul testeur** tant que le jeu ne lui convient pas pleinement (il est aussi, pour l'instant, le seul
joueur). Le corpus de § 5.2 (≥ 12 adultes) est donc remplacé par **ses propres tracés** : les critères de
P1 se mesurent sur sa main, dans `#/calibration` ; la généralisation à d'autres mains n'est **pas**
mesurée et redevient un risque ouvert à traiter avant tout test avec d'autres joueurs (P5).

Ce qui est livré :
- `src/core/glyphs.ts` : les 14 gabarits de référence (MAGIE § 2.2), identifiants neutres `g01`…`g14`
  (aucun nom dans le code de jeu, R1/R3) ; deux gabarits pour la spirale (A11).
- `src/core/recognize.ts` : $Q écrit à la main (32 points, appariement glouton pondéré, abandon
  précoce), recherche de rotation sur 360° (24 angles puis ±7,5° par pas de 2,5°, table de constantes
  `trig.ts`, A18), filtre structurel, score, statut lu / ambigu / non lu, forme propre posée à la
  position, la taille et l'orientation mesurées, indice géométrique du sens de la spirale, gabarits
  personnels.
- `src/core/arrow.ts` : flèches en un ou plusieurs traits, direction par la pointe, 8 directions.
- `src/core/sheet.ts` : contours, flèches, groupes de traits (1,5 s, boîtes voisines, 3 traits),
  appartenance au plus petit contour, limites (4 glyphes, 2 flèches par contour), palier de taille,
  flèche redressée (L, relais), encre (A3, A34) arrondie à la goutte supérieure.
- Feuille : nettoyage 350 ms après le dernier trait voisin, flèche redressée, choix entre deux formes
  ambiguës (formes seules, sans nom), effacement d'un élément entier à l'appui long.
- `#/calibration` : plan de 105 tracés (15 formes × 5 dont petit, tourné, de mémoire ; 10 contours ;
  10 flèches ; 10 gribouillis), résultats (top-1 référence et personnel en validation croisée, paires
  ≥ 3 %, sens de la spirale, flèches, gribouillis, erreur de case après calage, vitesse p95),
  activation des modèles personnels, export, import.
- Tests : `tests/unit/p1-recognition.test.ts` sur tracés synthétiques (rotation quelconque, taille,
  étirement, ondulation, tremblement, ordre et sens des traits) : top-1 ≥ 97 % (99,7 % mesuré en 0.8.1),
  aucune paire ≥ 3 %, sens de la spirale toujours juste, ~8 ms par glyphe sous Node ; e2e au doigt
  (glyphe nettoyé, flèche, étalonnage).

Écarts assumés par rapport à § 3.4 et à INTERACTION § 2–3 :
- **Échelle** : rayon quadratique moyen au lieu de la boîte englobante, qui change quand on tourne la
  forme (une croix penchée paraissait 1,4 fois plus grande ; 90 % → 99 % à rotation quelconque).
- **Score** : `s = 1 − 0,45 · d / (1,5 · d95)` ; avec `d / d95`, 5 % des tracés sincères étaient
  rejetés par construction.
- **Filtre structurel** : traits ± 1 et croisements ± 2 éliminatoires, pénalité au-delà ; les angles
  vifs, trop instables d'une main à l'autre, sont retirés ; pénalité d'encre (longueur / diagonale)
  contre les gribouillis. Croisements attendus fixés à 1 pour l'œil et la Tenue (contact ambigu).
- **Lissage** : gain de vitesse du filtre One Euro porté de 0,02 à 0,1 ; à 0,02, un zigzag tracé vite
  perdait un tiers de sa hauteur et devenait une vague.
- **Nettoyage** : fondu enchaîné du tracé brut vers la forme propre (250 ms), pas encore de morphose
  point à point.
- **Rature** : un aller-retour ouvert (pointes à 30° ou plus) est géométriquement un zigzag à 3 pointes
  (Feu) et se lit ainsi, c'est voulu. Une rature serrée se reconnaît à ses demi-tours (virages de plus
  de 162°) : au moins deux, et au moins un virage sur trois, l'écartent de tout glyphe. Ratures
  synthétiques serrées d'au moins une case : 2,3 % lues comme un glyphe. Sous une case, le tremblement
  brouille les demi-tours. Le plafond de 2 % se mesure sur les gribouillis réels.
- **Pas encore faits** : repli par partitions d'un groupe, geste de rature (suppression), hystérésis du
  palier, axe du Miroir (P3), correction « Ce n'est pas ça » à l'appui long (l'appui long efface).

**Premier corpus du porteur (3 décembre 2026, 105 tracés au doigt) et réglage qui a suivi (0.8.1).**

| Mesure | Avant réglage | Après |
|---|---|---|
| Glyphes, top-1 référence | 43 % (presque tout « non lu ») | 96 % |
| Glyphes, top-1 avec modèles personnels (validation croisée) | 88 % | 97 % |
| Flèches lues, bonne direction | 0/10 | 10/10 |
| Gribouillis acceptés | 0/10 | 0/10 |
| Contours calés exacts | 10/10 | 10/10 |
| Sens de la spirale faux | 0 | 0 |
| Paires ≥ 3 % | Feu/Tourbillon | Croix/Bord, Garde/Œil (1 tracé sur 10 chacune) |

Ce qui a changé :
- **Seuils d95** : le maximum du seuil synthétique et du 80ᵉ centile des distances de la main du
  porteur. Ses tracés sont bien plus loin des gabarits que le bruit synthétique (Feu irrégulier et
  presque carré, Sève, Œil, Garde, Miroir) ; la main d'un autre joueur n'est pas mesurée (P5).
- **Classement** : par distance brute, les formes sous leur seuil de rejet d'abord ; ambigu si la
  deuxième forme acceptable est à moins de 1,2 fois la distance de la première (au lieu d'un écart de
  score, qui comparait des seuils différents).
- **Double barre** : un second gabarit aux barres très espacées (proportion de la main du porteur). Le
  plan d'étalonnage ne demande les variantes que pour la spirale (sens), pas les proportions.
- **Flèches** : la pointe se lit sur toute l'encre hors de la hampe (barbes courbes, longues jusqu'à 75 %
  de la hampe, presque parallèles jusqu'à 6°, aller-retour, petit crochet au départ de la queue
  ignoré) ; plafond d'encre de 3,5 hampes contre les hachures.
- Le corpus brut n'est pas versé au dépôt (dépôt public) ; seuls les seuils qui en dérivent le sont.

Sortie de P1 : sur le téléphone du porteur, top-1 ≥ 85 % au doigt (référence ou personnel), paires
< 3 %, sens de la spirale < 3 %, gribouillis < 2 %, erreur de case < 2 %, reconnaissance < 30 ms p95.

## 7. Critères go/no-go et protocole

### 7.1 Critères

Mesurés à P5 sur **10 adultes au minimum, 12–16 visés** (A30), **moitié occasionnels, moitié réguliers**
(questionnaire de recrutement ; « occasionnel » = moins d’une heure de jeu par semaine ou seulement sur
téléphone), **au téléphone en portrait**. Deux séances : S1 courte (15–20 min), S2 de reprise 3 à 7 jours
plus tard (30–40 min), sans rappel entre les deux. Seuils « x/10 » en proportion. B = bloquant. Un go exige
que les critères B tiennent **dans les deux groupes**. Les chiffres sont des **indicateurs**, lus avec les
observations.

La révision R1–R4 retire les mesures qui reposaient sur la lecture avant lancement et le carnet validé ;
elles sont remplacées par des **mesures de comportement** (ce que le joueur fait) et une vérité terrain
hors jeu.

| # | Critère | Mesure | Seuil go | Source |
|---|---|---|---|---|
| C1 B | Reconnaissance en situation | % de glyphes dont la forme nettoyée n’est ni annulée ni effacée dans les 5 s | ≥ 85 % au doigt (≥ 90 % souris si mesurée) | CONSEIL P1 |
| C2 | Lisibilité du calage | contours redessinés ou effacés dans les 5 s après leur calage (le joueur ne voulait pas ces cases) | < 1 pour 5 contours | R2 |
| C3 B | Lancers accidentels | lancers signalés « pas voulu » (observation, pensée à voix haute) | 0 | R5, INTERACTION § 12.3 |
| C4 B | Glyphes trouvés compris (comportement) | parmi les joueurs qui ont relevé un glyphe **trouvé** (non enseigné), part qui l’utilisent ensuite **à bon escient** dans une situation nouvelle (lancer où ce glyphe contribue à un objectif atteint) | ≥ 60 % | R6 |
| C5 B | Création | joueurs qui résolvent ≥ 1 énigme avec une **signature non répertoriée** ou une combinaison jamais montrée en cours | ≥ 50 % | brief pt 5 |
| C6 B | Compréhension (vérité terrain hors jeu) | fin de S2 : « que fait ce signe ? » pour 3 glyphes **trouvés**, réponse libre jugée par l’animateur ; et le test de prédiction de PEDAGOGIE § 6.5 (6 items reformulés en « dessine ce qui aura changé », versions A/B, début de S1 / fin de S2) | ≥ 7/10 donnent le sens juste d’au moins 2 glyphes trouvés ; prédiction ≥ 70 % en fin et ≥ +20 points | PEDAGOGIE |
| C7 | Expérimentation | joueurs qui vont **spontanément** au terrain d’entraînement avant un lancer d’énigme | ≥ 7/10 | R6 |
| C8 | Carnet libre | joueurs qui écrivent ou dessinent dans le carnet sans y être invités ; joueurs qui collent au moins une copie de tracé | ≥ 5/10 ; ≥ 3/10 (indicatif : R4 ne fait pas du carnet une obligation) | R4 |
| C9 | Frustration (irréversibilité) | recommencements par énigme (médiane) ; temps passé dans un état **insoluble** avant de recommencer (calculé hors ligne par le solveur ; le jeu ne signale que les impasses prouvées en < 1 s) | médiane ≤ 2 ; médiane ≤ 2 min | R5 |
| C10 B | Plaisir | 1 à 5 « J’ai aimé » + « Je relancerais le jeu de moi-même », après S1 et S2 | médiane ≥ 4 ; ≥ 7/10 « relancerais » après S2 | — |
| C11 B | Reprise | début de S2 : temps jusqu’au premier lancer utile ; « où en étais-tu, que cherchais-tu ? » répondu (avec ou sans le carnet) | médiane ≤ 2 min ; ≥ 7/10 retrouvent leur fil | CONSEIL § 2 bis |
| C12 | Session courte | S1 arrêtée à 15–20 min se termine sur une **découverte** (glyphe relevé, énigme résolue, cours achevé dans les 3 dernières minutes) et le joueur nomme une intention pour la suite | ≥ 8/10 ; ≥ 7/10 | CONSEIL § 2 bis |
| C13 | Fluidité | temps médian du 1er point au lancer (contour + 2 glyphes + flèche), fin de S2 | ≤ 20 s, en baisse ≥ 30 % sur les séances | — |
| C14 | Timbre | joueurs qui l’utilisent atteignent la fin de la tranche autant que les autres | qualitatif | R11 du brief |
| C15 B | Technique | frame p95 ≤ 16,7 ms au tracé (téléphone milieu de gamme) ; 0 erreur console ; 10/10 énigmes prouvées ; suite dorée identique Chrome Android / Safari iOS ; **aucune perte de partie ni de carnet** entre S1 et S2 | tout vert | R4, R5, R7 |

**Règle** : **go** si tous les B passent (dans les deux groupes) et au moins 5 des 8 autres ; **itérer** (P4′,
≤ 2 semaines, retest à 5 joueurs) si un seul B manque de peu ; **no-go** si C1 < 80 % au doigt, ou C10
médiane < 3, ou deux B échouent.

### 7.2 Protocole de mesure

- **Télémétrie locale, anonyme, opt-in** (Q7), activée avec le consentement écrit du joueur. Événements :
  levée de doigt (durée, longueur, appareil), reconnaissance (classe, s₁, marge, statut), calage puis
  redessin/effacement (délai), annulations avant lancer, lancer (`SortLu`, signature, encre),
  recommencer, énigme résolue (signature répertoriée ou non), cours (étape), terrain (entrée, lancers),
  carnet (**compteurs seulement** : ouverture, traits, textes, collages ; jamais le contenu), glyphe
  trouvé relevé, début/fin de séance. Aucun identifiant, aucun réseau : export manuel en fichier.
- **Analyse hors ligne** : `scripts/v2-analyse.mjs` agrège les exports ; le solveur rejoue chaque tentative
  pour mesurer le temps passé en état insoluble (C9) et l’usage « à bon escient » d’un glyphe trouvé (C4 :
  le glyphe contribue-t-il à une règle qui touche un objectif ?).
- **Questionnaires** de fin de S1 et S2 (≤ 6 questions, 1 à 5), questions hors jeu, questions de reprise.
- **Observation** : un animateur, pensée à voix haute, grille (blocages, lancers non voulus, surprise
  après lancer, « je ne voulais pas cette case », usage spontané du terrain et du carnet).

## 8. Gestion de projet

### 8.1 Documentation

| Document | Action | Quand |
|---|---|---|
| `docs/v2/ARCHITECTURE.md` | Créer à partir de § 3, tenu à jour | P0 |
| `docs/v2/MAGIE.md`, `INTERACTION.md`, `PEDAGOGIE.md`, `UNIVERS.md` | Spécifications ; **à réaligner sur R1–R7** (§ 13.2) ; tout écart d’implémentation y est reporté | continu |
| `docs/ARCHITECTURE.md` | Encart « la v2 vit dans `src/v2` » ; corriger « moteur pur » | P0 |
| `docs/QA.md` | Corriger : l’e2e tourne en CI ; section v2 | P0 / P3 |
| `README.md` | Mentionner `v2.html` (prototype, téléphone) | P0 |
| `docs/ROADMAP.md` | Piste « v2 P0–P5 » ; geler la 0.7 | P0 |
| `docs/GAME_DESIGN.md`, `LORE.md`, `PEDAGOGY.md`, `COUNCIL.md` | Obsolètes pour la v2 ; bandeau « 0.6 — archivé » ; `docs/v06/` au go | Go |
| `docs/v2/TEST-P5.md`, `RETOUR.md` | Rapport de test / retour en cas de no-go | P5 |

### 8.2 i18n dès le départ ?

**Structure oui, traduction non.** Aucun texte dans `src/v2/core` ; chaînes d’interface via `t('…')`. Les
textes des cours (R6) sont du contenu, rangés par identifiant (`texteId`). Les glyphes trouvés n’ont jamais
de nom affiché. Traduction anglaise après le go.

### 8.3 Discipline

- Une PR par sous-étape ; CI verte (typecheck, unitaires 0.6 + v2, build, e2e 0.6 + v2).
- Chaque bug trouvé en test devient un test.
- Chaque énigme entre avec ses ≥ 2 solutions, sa solution naïve, son piège, sa réparation et ses impasses (§ 5.3-8).
- Bundle v2 ≤ 150 kB gzip à P5, alerte en CI au-delà.
- Toute nouvelle donnée affichée avant le lancer passe par `SheetView` (revue : un champ d’effet = refus).

## 9. Risques techniques

| # | Risque | Prob. | Impact | Parade |
|---|---|---|---|---|
| R1 | Reconnaissance au doigt < 85 % (téléphone, glyphes petits, paires Feu/Eau, Sève/Élan) | Moyenne | Fort | C1–C11 d’INTERACTION ; matrice de confusion ; loupe ; plancher physique ; gabarits personnels ; arrêt P1 |
| R2 | Grille 9×9 trop petite au téléphone | Moyenne | Fort | Mesure P0 selon A1 bis ; repli 7×7 ; énigmes à vérifier en 7×7 dès P3 |
| R3 | Segmentation multi-contours ; chevauchements de contours calés peu lisibles | Moyenne | Fort | Phasage A7 ; décalage des bords partagés ; fixtures de cas limites ; repli MAGIE R10 |
| R4 | Ampleur du moteur de monde | Moyenne | Moyen | Phase par phase ; É9–É10 reportables (−3 j) |
| R5 | Lecture dépendante du contexte (plancher physique, gabarits personnels) | Certaine | Faible | Contexte enregistré ; solveur et partage sur `SortLu` |
| R6 | **Fuite d’effet avant lancer** (R1) par le DOM, l’accessibilité, une classe CSS, un son, une vibration différente selon le glyphe | Moyenne | Fort | `SheetView` sans champ d’effet ; `TemplateRef` opaque ; sons et haptique **identiques** pour tous les glyphes avant le lancer ; test e2e de DOM identiques |
| R7 | Non-déterminisme inter-navigateurs | Faible | Fort | Entiers, tables, suite dorée sur téléphones |
| R8 | Solveur avec ≤ 4 zones et budget cumulatif | Moyenne | Moyen | Bibliothèque de zones, dominance, ≤ 3 lancers |
| R9 | Échantillon de 10–16 joueurs en deux groupes | Forte | Moyen | Seuils larges, lecture qualitative par groupe, recrutement tôt |
| R10 | Données personnelles des testeurs | Faible | Moyen | Adultes, consentement, opt-in, pas de serveur, carnet jamais collecté |
| R11 | Dérive de périmètre | Moyenne | Moyen | Liste « hors prototype » |
| R12 | Abandon entre S1 et S2 | Moyenne | Moyen | Rendez-vous fixé au recrutement ; +20 % de recrues |
| R13 | **Effacement des données sur iOS Safari** (stockage d’un site non visité depuis 7 jours, hors écran d’accueil) : partie et carnet perdus entre deux séances | Moyenne | Fort (R4, reprise) | Installation PWA proposée ; `persist()` ; export du carnet et de la partie ; S2 à ≤ 7 jours ; test réel en P4 |
| R14 | **Frustration de l’irréversibilité** (R5) sans aperçu (R1) : beaucoup de recommencements | Moyenne | Fort | Terrain d’entraînement accessible partout ; recommencer instantané ; budgets avec piège + réparation (A39) ; impasses signalées ; C9 mesuré |
| R15 | Clavier virtuel du téléphone qui masque la page du carnet | Forte | Faible | `visualViewport` ; texte saisi dans une barre au-dessus du clavier |

## 10. Dépendances

**Envers Magie**
- Pars, budgets, pièges et impasses des 10 énigmes : **fournis** (MAGIE § 7, A39) ; ils deviennent des
  fixtures. Tout changement de règle les recalcule par le solveur.
- Chemins SVG des 14 glyphes, deux gabarits du Tourbillon ; catalogue des ~40 règles ; vérification 7×7.

**Envers Pédagogie**
- Contenu des **cours** (R6) : quels 7 glyphes sont enseignés (A33), sorts nommés, textes d’explication,
  pratiques et niveau de patron de chaque étape ; contenu du terrain d’entraînement.
- Items « que fait ce signe ? » pour les glyphes trouvés (C6) ; aide graduée portée par les personnages
  et déclenchée par les recommencements (PEDAGOGIE § 5) : le prototype compte les recommencements.

**Envers Univers**
- Rendu du **calage** (trait d’arpenteur qui se pose sur le carroyage), de la **mise au net** au lancement,
  du bouton **Recommencer** (nouvelle minute ?) et du carnet de terrain (papier, crayon) ; personnages
  des démonstrations ; tuiles de Val-Croisé.

**Envers Interaction**
- Fournie (révision R1–R7) : calage 220 ms, flèche redressée, axe calé sans copie, lancer 800 ms,
  carnet libre (plume, texte, gomme, lasso, coller un tracé, calque), maquettes en portrait. Reste :
  valeurs du filigrane du tracé brut et de la loupe, mesurées en P0.

## 11. Risques (synthèse)

Trois risques peuvent tuer le prototype : la **reconnaissance au doigt** (R1) et la **taille de grille au
téléphone** (R2), mesurées en P0–P1 avant d’écrire le moteur ; et, nouveau avec la révision, la
**frustration** d’un sort irréversible sans aperçu (R14), mesurée par C9 et compensée par le terrain
d’entraînement et le recommencement. Le risque de **perte de données sur iOS** (R13) touche directement
le carnet et la reprise : il se traite en P4, pas au test.

## 12. Décisions à trancher par le porteur du projet

| # | Décision | Options | Recommandation |
|---|---|---|---|
| D1 | Emplacement du prototype | `src/v2` + `v2.html` sur `main` ; branche ; dépôt | **`src/v2` sur `main`** |
| D2 | Moyens et calendrier | 1 développeur ≈ 10 semaines ; 2 ≈ 6 semaines ; calendrier serré en reportant É9–É10 | Selon disponibilité |
| D3 | Télémétrie (Q7) | aucune ; locale opt-in + export ; serveur | **Locale opt-in, export manuel**, carnet jamais collecté |
| D4 | Sort de la 0.6 (Q8) | archive figée ; suppression ; maintenance | **Archive figée `legacy/0.6/`** |
| D5 | Appareils de référence | — | **Android milieu de gamme 2022 et iPhone récent en portrait** (principaux), iPad et ordinateur (secondaires), téléphone d’entrée de gamme 2020 (borne basse) |
| D6 | Stockage du corpus (Q6) | dans le dépôt ; hors dépôt | **Hors dépôt**, sous-ensemble anonymisé en CI |
| D7 | i18n | complète ; structure ; rien | **Structure seule** |
| D8 | ~~Encre du contour calé~~ | — | **Tranchée par A34** : périmètre calé en côtés de case (§ 3.6) |
| D9 | **Application installable (PWA)** (nouveau, R4, R7) | site seul ; site + manifeste et service worker | **PWA** : protège le carnet et la partie de l’effacement iOS, plein écran au téléphone ; coût ≈ 0,5 j (inclus en P4) |
| D10 | **Revoir le dernier lancer** (nouveau, R5) | non ; rejouer l’animation sans rien modifier | **Oui** : c’est ce qui rend l’erreur explicable après coup sans aperçu avant |

## 13. Relecture croisée

### 13.1 Historique des alignements

- Version 1 : hypothèses H1–H9.
- Version 2 (conseil A1–A33) : grille 9×9, rastérisation 50 %, encre A3/A3 bis, multi-contours et axe,
  $Q, chiralité, monde de MAGIE § 5, public adulte, 46 jours.
- Version 3 (révision du porteur R1–R7) : voir § 14.

### 13.2 Contradictions entre documents

Réglées par CONSEIL.md : encre des glyphes (A3 bis), estimation (Q5), seuils de reconnaissance (A17),
fonctions transcendantes (A18), longueur de flèche (A19), carroyage d’UNIVERS, première heure de
PEDAGOGIE, nombre de testeurs (A30). Rendues **caduques** par la révision : lecture avant lancement (A6,
A24), carnet validé (A26), cases limites (A2 modifié), rembobinage (A32 → A39). Tranchées depuis : encre du
contour = périmètre calé (A34), recommencer gratuit (A35), glyphe trouvé non exigé (A36), lancer 800 ms
(A37), axe hors contour seulement (A38), formule de budget et budgets dans MAGIE § 7 (A39).

Restent ouvertes (après réalignement de MAGIE, INTERACTION et PEDAGOGIE sur R1–R7) :

1. **Sens du Tourbillon nettoyé** : PEDAGOGIE demande une flèche de sens sur la forme propre ; MAGIE et
   INTERACTION disent que la spirale montre son sens. Coût nul côté technique (un gabarit par chiralité
   existe déjà) ; à trancher par Interaction.
2. **Terrain d’entraînement** : MAGIE § 9.2 (bancs des cours + banc libre, encre comptée mais illimitée),
   INTERACTION (encre illimitée), PEDAGOGIE § 4.4 (table à sable) et UNIVERS § 5.12 (« Jo y prépare chaque
   feuille » : copie de la scène de l’énigme en cours ?) ; ce document prévoit une scène ouverte et la
   copie de scène hors prototype tant qu’elle n’est pas arbitrée (+0,5 j si retenue).
3. **Données de `src/data`** : UNIVERS juge réutilisable la structure de `story.ts`, `characters.ts`,
   `endings.ts` ; les cours scriptés (R6) pourraient s’en inspirer ; ce document les laisse hors prototype.

## 14. Révision R1–R7

Ce que la révision du porteur a changé dans ce document :

| Point | Avant | Maintenant |
|---|---|---|
| **R1** aucun aperçu | `read()` avec niveaux L1/L2/L3, `Visible<T>`, `Designation`, simulation à blanc à chaque levée de doigt, épreuves voilées | **Supprimés.** Nouveau module `sheet.ts` : `SheetView` ne porte que formes, encre et avertissements de lecture du dessin ; R1 garanti par le type, une propriété et un test e2e de DOM identiques ; `TemplateRef` opaque ; sons et haptique identiques avant lancer |
| **R2** calage | cases teintées, cases limites, aperçu pendant le trait | **`snap.ts`** : bord de l’ensemble de cases sur les lignes de grille (entier, idempotent), flèche redressée, axe sur ligne de grille ; plus d’aperçu ni de cases limites ; encre du contour = périmètre calé (A34) ; axe hors contour seulement (A38) |
| **R3** nettoyage | morphose déjà prévue | Confirmée, **sans nom ni couleur** (encre neutre unique) ; alternatives d’ambiguïté parmi les formes vues |
| **R4** carnet libre | `notebook.ts` à pages validées, cartes, observations automatiques | **`notebook/`** bloc-notes : crayon, texte, coller une copie de tracé ; jamais lu par le moteur ; IndexedDB + export + `persist()` ; PWA (D9) contre l’effacement iOS (R13) |
| **R5** irréversible | rembobinage gratuit, médailles sur la solution finale | **Lancer irréversible**, `Partie`/`Tentative` sans retour arrière, **Recommencer** = état initial exact ; budget cumulatif dans le solveur ; « erreur typique » par énigme ; revoir le dernier lancer (D10) ; médailles hors prototype |
| **R6** cours qui enseignent | étayage N0–N4 calculé, ordonnanceur | **Cours scriptés** (démonstrations rejouées dans le pipeline, explications des 7 glyphes enseignés, pratiques avec patron écrit) ; **terrain d’entraînement** sans conséquence ; glyphes trouvés jamais nommés |
| **R7** téléphone, adultes, *Arpenteurs* | appareils mixtes, mise en page adaptative | **Portrait 390×844 de référence**, e2e principal tactile, perfs mesurées sur téléphones, test P5 sur les téléphones des joueurs |
| Tests | tests de masquage de la lecture, carnet par pages | Tests R1 (type, propriété, DOM), calage, irréversibilité, terrain sans effet, carnet (aller-retour, collage exact, isolation) |
| Go/no-go | C5 bis prédiction avec lecture, C7 page confirmée | **Mesures de comportement** : glyphe trouvé utilisé à bon escient (C4), lisibilité du calage (C2), terrain spontané (C7), carnet spontané (C8), frustration mesurée par le solveur hors ligne (C9) ; vérité terrain hors jeu (C6) |
| Énigmes | budgets à recalculer | pars et budgets de MAGIE § 7 (A39) en fixtures ; impasses détectées en jeu (< 1 s) ; glyphe trouvé non exigé (A36) |
| Estimation | 46 j (11–12 semaines seul) | **42 j (≈ 10 semaines seul, ≈ 6 à deux)** |
