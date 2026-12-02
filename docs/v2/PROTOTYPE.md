# Refonte v2 — Technique, prototype & production

Siège **Technique, prototype & production**. Construit sur `docs/v2/BRIEF.md` et aligné, après relecture
croisée, sur les arbitrages de `docs/v2/CONSEIL.md` (A1–A16, plan § 4), qui font autorité. Objet : dire
ce qu’on garde du code 0.6, où et comment on construit le prototype, avec quelle architecture, comment
on le teste, en combien de temps, et sur quels chiffres on décide qu’il remplace la 0.6.

## 0. Ce que les autres sièges ont fixé (et que ce document applique)

La première version de ce document reposait sur des hypothèses (H1–H9). Elles sont remplacées par les
choix réels ; les écarts sont listés en § 13.

| Sujet | Choix retenu | Source |
|---|---|---|
| Grille | **9×9** logique (a–i / 1–9), case centrale e5 ; loupe d’écriture sur téléphone ; **repli 7×7** si la case fait < 5,5 mm **sans** loupe sur le téléphone de référence, ou si la loupe sert à > 50 % des contours tracés au doigt en P0 | CONSEIL A1, A1 bis, MAGIE § 1.2 |
| Case dans la zone | **≥ 50 % d’aire**, enroulement non nul, échantillonnage 16 × 16 entier par case ; cases 35–65 % signalées « limites » | A2, MAGIE § 1.3, INTERACTION § 3.2 |
| Éléments d’un sceau | **contour** (≤ 4, + double contour de renfort), **glyphe** (≤ 4 par contour), **flèche** (≤ 2 par contour : canal, vecteur ou relais), **axe** (Miroir hors contour, 1 max) | A7, A10, MAGIE § 1 |
| Vocabulaire | **14 glyphes** : 6 matières (Feu, Eau, Vent, Pierre, Lumière, Sève) + 8 opérateurs (Inversion, Élan, Tourbillon, Tenue, Guet, Bord, Garde, Miroir) ; 1–2 traits ; 23 effets matériels | MAGIE § 2.2 |
| Reconnaissance | **$Q** + filtres structurels + recherche de rotation ; **candidats = tous les glyphes**, alternatives d’ambiguïté limitées aux glyphes vus ; gabarits personnels (≤ 3 par classe) ; contour et flèche **mesurés**, jamais classés | A13, INTERACTION § 2–3 |
| Paramètres d’un glyphe | position (centroïde), **palier de taille** relatif au contour (petit < 35 %, moyen, grand > 70 %), orientation (8 directions) si orienté, **chiralité** pour Tourbillon (une classe, deux gabarits) | A4, A11 |
| Encre | contour et flèche : **longueur du trait nettoyé** (Douglas–Peucker) ; glyphe à force (matières, Élan) : **L₁ × palier** (×0,5 / ×1 / ×1,5), opérateur : **L₁ fixe** ; plancher de taille ; tracé net (q ≥ 0,85) −20 % ; arrondi au supérieur par lancer | A3, A3 bis, MAGIE § 4.1–4.2 |
| Qualité | q ∈ [0, 1] par élément ; ne change **jamais** classe, cases, direction ; tremblé (< 0,35) −1 force ; net −20 % encre | MAGIE § 4.5, INTERACTION § 5 |
| Mode timbre (ex-tampon) | **q = 0,6 fixe, encre ×1,0** ; aucun contenu n’exige q > 0,6 | A5 |
| Lecture avant lancement | cases **toujours** ; effet d’un glyphe jamais observé : **« ? »** ; **aucun nom de matière avant validation de sa page** (forme ou étiquette du joueur), couleur d’effet seulement après une observation (A24) ; conséquences en chaîne seulement pour les **règles validées au carnet** ; épreuves à lecture voilée facultatives | A6 (exception au brief, Q3), A24 |
| Monde | terrain + entités multi-cases ; 4-voisinage (propagation), 8 directions (flèches) ; tour en 8 phases ; propagation jusqu’à stabilité (≤ 16 pas) ; Tenue, Guet, créatures déterministes | MAGIE § 5 |
| Vivant | jamais ciblé ; il **réagit au terrain** (s’écarte) | A9 |
| Énigmes | **10 énigmes 9×9** (MAGIE § 7), une notion chacune, ≥ 2 solutions, budget ≥ 1,5 × par ; É1–É4 à un contour | MAGIE § 7 |
| Carnet | validation **par page** de 3–4 glyphes (jamais hypothèse par hypothèse), nouvelle observation exigée après échec ; cartes de sens + leurres ; épreuves de prédiction pour les règles | A26, PEDAGOGIE § 4 |
| Étayage | N0 copier → N4 créer, par glyphe et par construction ; filigrane à 5 niveaux ; l’aide recule sur **reconnaissance + réussite, jamais sur la qualité** | A25, PEDAGOGIE § 2.3 |
| Rythme des glyphes | Pierre trouvée avant É4 (Inversion y devient facultative), Garde après É6, Miroir après É8 ; les énigmes ne changent pas | A27 |
| Entrées | souris, doigt, stylet **et clavier** (mode de premier rang) ; deux doigts = vue ; annulation **par trait**, appui long = effacer l’élément entier (A21) ; rature ; lancer par maintien 500 ms hors grille | INTERACTION § 6, § 8.1 |
| Public | **adultes, joueurs occasionnels à réguliers** (décision du porteur, Q2) ; éducatif = plaisir de comprendre, sans référence scolaire ; **sessions courtes** (10–20 min) qui se ferment sur une découverte, **reprise facile** après une pause, profondeur pour les réguliers | A12, A30, § 2 bis |
| Univers (si Q1 = *Arpenteurs*) | scène = feuille vue du dessus, papier/aquarelle/sépia ; lecture = « minute » au crayon, lancement = « mise au net » à l’encre ; tranche verticale **Val-Croisé, feuille 12** | UNIVERS § 5.10, CONSEIL § 5 |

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
| `core/rng.ts` (29) | **G** | mulberry32 + FNV-1a, purs. Graines du tremblé des tracés synthétiques de test, de l’augmentation de corpus, de l’ordonnanceur. | 0 |
| `core/trace.ts` (82) | **A** | `resample()` généralisé au multitrait (rééchantillonnage à 32 points au prorata des longueurs, INTERACTION § 2.2). La borne `MAX_INK_RATIO` devient le critère « économie » de la qualité et du rejet de gribouillis (INTERACTION § 5.3). `scoreTrace` disparaît au profit des 6 composantes de qualité. | 1 j |
| `ui/tracer.ts` (100) | **A** | Squelette de capture (pointer capture, canvas ×2) repris ; à ajouter : coalesced events, One Euro, prédiction 40 ms, multi-pointeurs, quantification. | 2 j |
| `core/spell.ts` (528) | **X** | Grammaire du cercle à emplacements : sans objet (MAGIE § 8 la transforme intégralement). On garde l’idée de la **lecture explicative**. | — |
| `core/world.ts` (310) | **R** | MAGIE garde le format `ReactionRule` (« première règle qui correspond », règles d’énigme avant règles globales, découvertes nommées) avec trois ajouts : `layer`, `propage`, `bloque`. Le moteur est réécrit **par case et par entité**, avec les 8 phases du tour. | 8 j |
| `core/solver.ts` (163) | **R** | Même architecture (coût uniforme borné, élagage des lancers sans effet, clé d’état), sur `SortLu` et une **bibliothèque de zones** (MAGIE § 9.3). | 5 j |
| `core/generator.ts` (140) | **X au prototype**, **A** après go | Défis à contrainte et énigmes inversées (MAGIE § 9.2) : après le go. | 0 |
| `core/share.ts` (138) | **A** après go | Format `PRÉFIXE-base64url-somme` gardé ; la charge utile sera un `SortLu` (compact, ~150 caractères) et non un dessin. Prototype : seul export de dessin pour rapport de bug. | 0,5 j |
| `core/save.ts` (49) | **A** | `localStorage` tolérant, version + `migrate()`, export base64. Clé `krazyspell-v2/…`. Stocke aussi carnet, niveaux N0–N4, gabarits personnels. | 0,5 j |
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

### 2.1 Où

**Sur `main`, dans `src/v2/`, avec un second point d’entrée `v2.html`** (accord des cinq sièges, CONSEIL § 1).

```
index.html            → 0.6 (inchangée)
v2.html               → prototype
src/v2/core/          → moteur pur (aucun import DOM, aucun import hors src/v2)
src/v2/content/       → glyphes (gabarits générés), règles, énigmes, patrons, textes de scène
src/v2/ui/            → capture, rendu, écrans, carnet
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
 pointer events / clavier / timbre (DOM)
   │  capture.ts : coalesced events, pointerType, 2e doigt → vue, rejet de paume, stabilisateur,
   │               quantification ; le timbre et le clavier produisent directement des éléments
   ▼
 Stroke (entiers 1/64 c, temps en ms entiers) + CaptureContext   ── pur à partir d’ici ──
   │  smooth.ts : One Euro (arithmétique seule) ; DP pour l’encre
   │  classify.ts : rature ? → contour ? → flèche ? → sinon groupe de glyphe (INTERACTION § 3.1)
   ▼
 éléments candidats
   │  recognize.ts : filtre structurel → $Q × rotations tabulées → classe, alternatives, palier,
   │                 orientation, chiralité, pivot ; quality.ts : 6 composantes (séparé)
   ▼
 Element[] (contours, glyphes, flèches, axe)
   │  rasterize.ts : contours → cases (50 %, 16×16) ; reflets par l’axe ; canaux des flèches
   │  compose.ts   : appartenance des glyphes, double contour, ensembles (union/∩/différence),
   │                 relais, force, encre
   ▼
 SortLu (contrat de MAGIE § 1.8 : discret, indépendant du dessin)
   │  simulate.ts : tour en 8 phases sur une copie → changements + observations
   │  read.ts     : masque selon le savoir du joueur (A6) → Lecture L1 / L2 / L3
   ▼
 « Lancer » (maintien 500 ms) → simulate.ts sur l’état réel → notebook.ts (carnet), scaffold.ts (N0–N4)
   ▼
 render/*.ts (Canvas 2D) + surcouche DOM accessible (role="grid", aria-live)
```

Tout ce qui est sous la ligne « pur » est une fonction `(entrée, contenu injecté, contexte) → sortie`,
testable en Node. **Le `SortLu` est le pivot** : le solveur, le timbre, le clavier, les tests dorés et le
partage le manipulent sans dessin ; seule la reconnaissance va du dessin au `SortLu`.

### 3.2 Capture

- `touch-action: none` sur la grille seule ; deux doigts = vue (si le second arrive < 150 ms et < 10 px
  de mouvement, le trait commencé est annulé) ; tap deux doigts = annuler ; rejet de paume après stylet.
- Quantification à la capture en **entiers de 1/64 c** (`Q`) **après** stabilisateur et lissage
  d’entrée : le `Stroke` stocké est la vérité rejouable.
- Le **contexte de capture** est enregistré avec le dessin, car plusieurs règles en dépendent :
  `pointerType` par trait (tolérances INTERACTION § 6.1, ε de Douglas–Peucker 0,1 / 0,15 c), **mm par
  case** au moment du tracé (plancher physique 8 mm doigt / 6 mm souris), réglage « reconnaissance
  tolérante » (seuil 0,45 au lieu de 0,55), empreinte des gabarits personnels. Ainsi, « même dessin →
  même sort » reste vrai **à contexte égal**, et un rapport de bug se rejoue exactement.
- **Loupe d’écriture** (téléphone) : zoom ×1,5–2 à la fermeture d’un contour ; ne change que la vue,
  pas les coordonnées de grille.
- Annulation **par trait** (A21, INTERACTION § 6.4) : le geste d’annulation (bouton, Ctrl+Z, tap deux
  doigts) retire le **dernier trait** ; un **appui long** sur un élément l’efface **entier** (contour,
  glyphe multitrait, flèche). Encre intégralement rendue ; gomme par trait ; rature. Après chaque
  annulation, le classement du § 3.3 est recalculé sur les traits restants (un glyphe à 2 traits privé
  de sa barre redevient un groupe « en attente »).

### 3.3 Classement des traits (segmentation)

Règles d’INTERACTION § 3 appliquées telles quelles, avec les ajouts du conseil :

1. **Rature** : gribouillis serré (≥ 3 allers-retours) sur un élément → suppression + bandeau Annuler.
2. **Contour** : fermé (écart ≤ max(0,35 c ; 8 % du périmètre), tolérance par mode), boîte ≥ 1,5 c ;
   **2 à 4 traits** dont les extrémités se rejoignent sont fusionnés. Aperçu des cases pendant le trait
   dès que la pointe revient à < 0,6 c du départ.
3. **Double contour** (MAGIE § 1.4) : deux contours emboîtés à écart ≤ 0,75 c sur ≥ 80 % du périmètre,
   sans glyphe dans la bande → un seul contour **renforcé** (+1 force).
4. **Flèche** : ouverte, longueur ≥ 1 c, longueur/corde ≤ 1,25, **pointe** ; direction **par la pointe**
   (jamais par le sens du tracé) ; **L en cases entières** (1–8, MAGIE § 1.5) ; queue dans un contour ;
   pointe dans un autre contour → **relais**.
5. Sinon, **groupe de glyphe** (proximité 30 %, délai 1,5 s, ≤ 3 traits, repli par partitions).
6. **Axe** (A10) : un groupe reconnu *Miroir* **hors de tout contour** devient l’élément `axe`
   (orientation H/V/D1/D2, position en demi-cases) ; dans un contour, c’est un glyphe ordinaire
   (avertissement : Miroir n’agit que dehors). Un seul axe par sceau.
7. Appartenance : un glyphe appartient au **plus petit contour qui contient son centroïde** ; hors
   contour et non-Miroir → `glyphe-flottant`, affiché, non lu.

**Phasage (A7)** : P2 livre un seul contour par sceau (énigmes É1–É4) ; P3 ajoute multi-contours (≤ 4),
imbrication, double contour, relais et axe. Le modèle de données est multi-contours **dès P2** (tableau de
longueur 1) pour ne pas refondre les types.

### 3.4 Reconnaissance des glyphes

**$Q** (Vatavu, Anthony, Wobbrock 2018), écrit à la main, selon INTERACTION § 2 :

- Normalisation : 32 points, centroïde à l’origine, échelle uniforme ; position, taille et orientation
  sont **mesurées** puis rendues comme paramètres.
- **Filtre structurel** avant appariement (nombre de traits ±1, ouvert/fermé, angles vifs ±1,
  croisements ±1, longueur/diagonale) : rejette tôt et fournit les mots de l’explication.
- **Rotation** : 24 angles (pas de 15°) puis affinage sur une **grille fixe de pas 2,5°** autour du
  meilleur. Écart assumé avec INTERACTION (section dorée) : les cos/sin viennent d’une **table de
  constantes littérales** générée une fois, ce qui rend la décision indépendante des `Math.sin/cos` du
  moteur JS (§ 4).
- **Candidats : les 14 glyphes** (A13). Les **alternatives** montrées en cas d’ambiguïté (s₁ − s₂ < 0,12)
  sont filtrées sur les glyphes **vus** par le joueur ; si l’alternative n’a jamais été vue, le tracé est
  lu comme s₁ sans proposition (pas de fuite de vocabulaire).
- **Chiralité** (A11) : Tourbillon a deux gabarits (spirale S et Z) d’**une même classe** ; le gabarit
  gagnant donne le paramètre `sens`. Contrôle P1 : erreur de chiralité > 3 % → repli sur une flèche
  courbe (décision du conseil, coût : un gabarit et une règle de lecture).
- **Palier de taille** : plus grand côté du glyphe / plus petit côté de la boîte du contour hôte →
  petit / moyen / grand ; hystérésis de 3 points sur les seuils 35 % / 70 % pour qu’un tracé à la limite
  ne clignote pas.
- **Gabarits personnels** : ≤ 3 par classe, avec le garde-fou de distance d’INTERACTION § 3.7, sauvegardés
  et versionnés (empreinte dans le contexte de capture).
- Coût annoncé par INTERACTION : 3–10 ms par décision sur mobile 2020 ; une décision par levée de doigt.

La **qualité** (6 composantes, moyenne géométrique pondérée, INTERACTION § 5.2) est calculée à part,
contre le gabarit **de référence**. Elle n’entre jamais dans `recognize`.

### 3.5 Rastérisation (A2, exacte et rapide)

Spécification de MAGIE § 1.3 : 16 × 16 échantillons par case, en coordonnées entières 1/64 c décalées de
2 (aucun échantillon sur un sommet possible), enroulement non nul, dedans si ≥ 128/256.

Mise en œuvre proposée, **résultat identique** à la spécification mais ~100× moins coûteuse que le test
point-par-point (≈ 1,2 M opérations) : **balayage par lignes d’échantillons**. Pour chacune des 9 × 16 =
144 lignes d’échantillons, on calcule une fois les croisements avec les segments du polygone (entiers,
avec leur signe d’enroulement), on les trie, puis on compte les échantillons intérieurs par case en
parcourant les intervalles. Coût ≈ 144 × ~60 segments ≈ 9 000 opérations : **< 0,2 ms**, assez pour
l’**aperçu des cases pendant le trait** à chaque frame. Les deux implémentations coexistent en test
(la naïve sert d’oracle sur les fixtures dorées et sur 10 000 polygones aléatoires).

- Résultat par contour : `coverage[81]` en 1/256, d’où `cells` (≥ 128) et `borderline` (90–166, soit
  35–65 %).
- Cache par contour : un trait ajouté ne rastérise que l’élément touché.
- Reflet par l’axe : transformation exacte en demi-cases (entiers), puis même rastérisation ; test : le
  reflet sur un axe du réseau donne exactement les cases reflétées.
- Cases non inscriptibles : un trait qui y passe est marqué, la zone peut les englober (MAGIE § 1.3).
- Canaux : demi-droite discrète depuis la première case hors du contour source, 8 directions, arrêt sur
  la première case bloquante (incluse) ou au bord.
- Arithmétique : coordonnées ≤ 9 × 64 = 576 ; produits ≤ 2²⁰ : exacts.

### 3.6 Encre (A3)

| Élément | Formule (gouttes, flottants exacts sur des entiers jusqu’à l’arrondi) |
|---|---|
| Contour | périmètre du polygone après Douglas–Peucker (ε selon `pointerType`), en c |
| Flèche | L (ou L√2) + 1,3 c, sur la flèche redressée |
| Glyphe à force (matières, Élan) | **L₁(classe) × facteur du palier** : petit ×0,5, moyen ×1, grand ×1,5 ; sous le plancher (0,5 c et plancher physique), non lu |
| Glyphe opérateur (sans force) | **L₁(classe)**, quelle que soit la taille |
| Copie par Miroir | 0 |
| Net (q ≥ 0,85) | −20 % sur l’élément ; jamais pour le timbre ni le clavier (q = 0,6) |
| Total | somme, **arrondie au supérieur** par lancer |

Formule de MAGIE § 4.1–4.2, confirmée par CONSEIL A3 bis : le coût d’un glyphe ne dépend que de sa
classe et de son palier, jamais du contour hôte ni de la taille exacte tracée. La loi d’échelle est portée
par le **périmètre du contour** ; le risque d’une force élevée bon marché sur une grande zone (MAGIE R11)
est tenu par le collatéral, la médaille « juste » et les budgets recalculés par le solveur. Les coûts de
référence de MAGIE § 4.2 (ex. Feu 1,75 / 3,5 / 5,25 ; Garde 2,0) sont des **fixtures** du test d’encre.
Côté code : `GlyphDef.porteForce` choisit entre les deux lignes ; le facteur est une constante, donc
aucune dépendance au contour à recalculer quand le contour change.
`√2` et les longueurs DP utilisent `Math.sqrt` (correctement arrondi en IEEE 754).

### 3.7 Lecture avant lancement (A6)

`read(sortLu, preview, knowledge) → Lecture`, pure. `preview` = résultat de `simulate()` sur une copie ;
`knowledge` = glyphes observés, **pages validées**, étiquettes données par le joueur, règles validées
au carnet, niveau d’étayage, épreuve voilée en cours.

| Niveau | Contenu | Masquage |
|---|---|---|
| **L1 le sort** | cases par zone (teinte par matière), mélanges (fusion / annulation / brouillé), cases gardées, **cases limites avec %**, canaux, fantômes des entités déplacées/tournées, pivot et sens, axe et copie, force **décomposée**, encre **décomposée**, avertissements | jamais masqué, sauf : **nom** de la matière (forme du glyphe ou étiquette du joueur tant que sa page n’est pas validée, A24) ; **couleur d’effet** et effet d’un glyphe jamais observé : « ? » |
| **L2 les contacts** | entités et terrains touchés, refus mécaniques (`trop-lourd`, `pas-entierement`, `pierre-occupee`) | jamais |
| **L3 les conséquences** | résultat des règles **validées au carnet** ; « ? » sur la case pour une règle non validée | selon étayage ; absent en épreuve voilée |

Contraintes techniques :
- Le masquage se fait **dans `read`**, pas dans le rendu : la donnée masquée **n’atteint jamais le
  DOM** (sinon un lecteur d’écran ou l’inspecteur la révèle) ni la télémétrie au-delà de l’indicateur.
- Après le lancer, `simulate` renvoie la **chaîne d’explication** par case (« d4 : Feu 2 sur herbe →
  brûle [feu-brule] → pas 3 : propagé depuis d3 ») : l’erreur reste toujours explicable (décision 3).
- Recalcul à chaque levée de doigt ; budget § 3.9.
- Rendu au **crayon** (minute) avant lancement, à l’**encre** au lancement (UNIVERS) : même donnée, deux
  styles.

### 3.8 Simulation

Ordre de résolution de MAGIE § 5.3, codé tel quel, une fonction par phase :
0 lecture → 1 gardes → 2 canaux (réflexions de Lumière) → 3 matières (mélange par case, **première règle
qui correspond**, synchrone sur l’état d’avant la phase) → 4 mouvements (Tourbillons puis Élans, ordre :
plus avancée d’abord, égalités ligne puis colonne) → 5 propagation (pas synchrones, ≤ 16) → 6 tour du
monde (Tenue, créatures `trajet`/`vers`/`fuit` avec égalités N > E > S > O, Guet, règles de scène,
propagation, décompte) → 7 objectifs.

- État immuable ; étiquettes triées ; aucune itération sur l’ordre d’insertion d’un `Set` ou d’un objet ;
  aucun `Math.random`, aucune `Date`.
- Règles au format `ReactionRule` étendu (`layer`, `propage`, `bloque`) ; ~40 règles au total, ~15 pour
  P2 (É1–É4).
- Chaque règle appliquée produit une `Observation` (carnet) et un maillon d’explication.
- Vivant (A9) : jamais ciblé ; règles `vivant` = s’écarter d’une case ; la Pierre ne se pose pas dessus.
- Le prochain pas de chaque créature est calculé et **affiché** (flèche fantôme).

### 3.9 Rendu et performances

**Canvas 2D** sur trois calques (fond de feuille et terrain en cache ; encre, fantômes, cases limites ;
trait en cours), `devicePixelRatio` géré. **DOM** pour tout le reste : barre d’outils, feuille de lecture,
carnet, et la grille accessible `role="grid"` (81 cellules) qui sert aussi au **mode clavier**
(INTERACTION § 8.1). SVG écarté pour le trait (coût linéaire d’un `path` qui grossit) ; il reste possible
pour les vignettes du carnet. Style feuille/aquarelle d’UNIVERS : tuiles pré-rendues + vignettes au
lancement, pas de rendu procédural coûteux.

Appareils de référence (CONSEIL Q5) : Android milieu de gamme 2022 (Chrome), iPad 9e gén. (Safari),
ordinateur + souris ; plus un **téléphone d’entrée de gamme 2020** pour la borne basse d’INTERACTION.

| Étape | Quand | Budget (milieu de gamme) | Borne basse (entrée 2020) |
|---|---|---|---|
| Segment courant + aperçu des cases d’un contour | `pointermove`, regroupé par rAF | < 2 ms | < 4 ms |
| Classement + $Q + qualité + rastérisation + composition + simulation à blanc + lecture | levée de doigt | **< 16 ms p95** | **< 30 ms p95** (cible INTERACTION) |
| Morphose « le glyphe se nettoie » (250 ms) | après 350 ms d’inactivité | frame ≤ 16,7 ms | — |
| Frame pendant le tracé | — | p95 ≤ 16,7 ms, p99 ≤ 25 ms | p95 ≤ 25 ms |

Le poste le plus lourd est $Q avec rotations (3–10 ms) ; la simulation à blanc est bornée par la
propagation (≤ 16 pas × 81 cases) et les tours de Tenue (≤ 3), soit < 1 ms. Si le budget est dépassé sur
l’entrée de gamme, $Q passe dans un `Worker` (fonction pure, sérialisable) — prévu, pas fait par défaut.

### 3.10 Contrat de types (esquisse, révisée)

`SortLu` reprend le contrat de MAGIE § 1.8 (noms français conservés : c’est le vocabulaire partagé avec
Magie et les tests dorés), complété des paramètres arbitrés.

```ts
// ── Unités ──────────────────────────────────────────────
/** Entier en 1/64 de case ; (0,0) = coin haut-gauche de a1. */
export type Q = number;
export const Q_PER_CELL = 64;
export const GRID = 9;                               // A1 ; 7 en repli
export type CellIndex = number;                      // 0..80, ligne * 9 + colonne
export type GlyphId = 'feu' | 'eau' | 'vent' | 'pierre' | 'lumiere' | 'seve'
  | 'inversion' | 'elan' | 'tourbillon' | 'tenue' | 'guet' | 'bord' | 'garde' | 'miroir';
export type Matiere = string;                        // 6 + 6 inversées + 11 fusions
export type Dir8 = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SO' | 'O' | 'NO';
export type Palier = 1 | 2 | 3;                      // petit, moyen, grand (A4)
export type Origine = 'trace' | 'timbre' | 'clavier';

// ── Entrée ──────────────────────────────────────────────
export interface InputPoint { x: Q; y: Q; t: number }            // t : ms entiers
export interface Stroke { id: number; device: 'mouse' | 'touch' | 'pen'; points: readonly InputPoint[] }
export interface CaptureContext {
  mmPerCell: number;                                 // arrondi au 1/10 mm ; plancher physique
  tolerant: boolean;                                 // seuil 0,45 au lieu de 0,55
  personalTemplatesHash: string;
}
/** Éléments posés sans tracé (timbre, clavier) : déjà paramétrés, q = 0,6. */
export type PlacedElement =
  | { kind: 'contour'; polygon: readonly [Q, Q][]; origine: Exclude<Origine, 'trace'> }
  | { kind: 'glyphe'; glyph: GlyphId; at: [Q, Q]; palier: Palier; dir?: Dir8; sens?: Sens; origine: Exclude<Origine, 'trace'> }
  | { kind: 'fleche'; tail: CellIndex; dir: Dir8; L: number; origine: Exclude<Origine, 'trace'> };
export interface Drawing { strokes: readonly Stroke[]; placed: readonly PlacedElement[]; ctx: CaptureContext }

// ── Reconnaissance (dessin → éléments) ─────────────────
export type Sens = 'horaire' | 'antihoraire';        // chiralité du Tourbillon (A11)
export interface Quality { forme: number; proportions: number; fermeture: number; angles: number;
  regularite: number; economie: number; q: number }  // 0..1 ; arrondis à 1e-3
export type RecoStatus = 'accepte' | 'ambigu' | 'attente' | 'non-lu';
export interface Contour { kind: 'contour'; id: string; strokeIds: number[]; polygon: readonly [Q, Q][];
  coverage: Uint16Array /* 81, en 1/256 */; cells: CellIndex[]; borderline: CellIndex[];
  renfort: boolean; quality: Quality; origine: Origine }
export interface Glyphe { kind: 'glyphe'; strokeIds: number[]; status: RecoStatus;
  glyph?: GlyphId; alternatives: { glyph: GlyphId; s: number }[];   // filtrées sur les glyphes vus
  centroid: [Q, Q]; host?: string /* id du contour */; palier?: Palier;
  dir?: Dir8; sens?: Sens; pivot2?: [number, number] /* demi-cases */; quality: Quality; origine: Origine }
export interface Fleche { kind: 'fleche'; strokeIds: number[]; source?: string; tail: CellIndex;
  dir: Dir8; L: number; quality: Quality; origine: Origine }
export interface Axe { kind: 'axe'; orientation: 'H' | 'V' | 'D1' | 'D2'; offset2: number; quality: Quality; origine: Origine }
export type Element = Contour | Glyphe | Fleche | Axe;

// ── Sort lu (contrat MAGIE § 1.8, + ajouts) ────────────
export interface ZoneLue {
  id: string; cases: CellIndex[]; limites: CellIndex[];
  matieres: { id: Matiere; force: 1 | 2 | 3 | 4 }[];
  inversion: boolean; tenue: boolean; guet: boolean; bord: boolean; garde: boolean;
  elan?: { force: 1 | 2 | 3 | 4 };
  tourbillon?: { sens: Sens; pivot2: [number, number] };
  renfort: boolean; dormante: boolean; reflet: boolean;
}
export interface FlecheLue { source: string; dir: Dir8; L: number; type: 'canal' | 'vecteur' | 'relais'; cible?: string; cases: CellIndex[] }
export interface Avertissement { code: string; params?: Record<string, string | number>; cases?: CellIndex[] }
export interface SortLu {
  zones: ZoneLue[];                                  // ≤ 4 tracées + reflets
  fleches: FlecheLue[];
  axe?: { orientation: 'H' | 'V' | 'D1' | 'D2'; offset2: number };
  encre: number;                                     // gouttes, entier
  encreDetail: { element: string; gouttes: number; net: boolean }[];
  avertissements: Avertissement[];
}

// ── Monde ──────────────────────────────────────────────
export interface Terrain { type: string; tags: readonly string[]; inscriptible: boolean; bloquant: boolean }
export interface Entite { id: string; archetype: string; cases: CellIndex[]; tags: readonly string[];
  poids: 0 | 1 | 2 | 3 | 4; orientation?: Dir8;
  comportement?: { kind: 'trajet'; cases: CellIndex[] } | { kind: 'vers'; cible: string } | { kind: 'fuit'; matiere: Matiere } }
export interface Scene { terrain: readonly Terrain[] /* 81 */; entites: readonly Entite[];
  tenues: readonly { zone: ZoneLue; restant: number }[]; guets: readonly ZoneLue[]; tour: number }
export interface Regle { id: string; layer: 'case' | 'entite'; element: Matiere | Matiere[] | '*';
  requires?: string[]; forbids?: string[]; minPower?: number; add?: string[]; remove?: string[];
  propage?: { voisinage: 4 | 8; vers: string[] }; bloque?: boolean; discovery?: string }
export interface Changement { cible: CellIndex | string; add: string[]; remove: string[]; regle: string; phase: number; pas?: number }
export interface Observation { id: string; source: 'lancer' | 'demonstration' | 'inscription' | 'bac-a-sable';
  glyphes: GlyphId[]; regle: string; avant: string[]; apres: string[]; cible: CellIndex | string; contexte: string }

// ── Lecture (A6) ───────────────────────────────────────
export type Visible<T> = { shown: true; value: T } | { shown: false };   // « ? »
/** Comment la lecture désigne une matière ou un glyphe (A24) : jamais le nom du jeu avant validation de la page. */
export type Designation =
  | { kind: 'forme'; glyph: GlyphId }                // vignette de la forme, sans nom ni couleur
  | { kind: 'etiquette'; text: string }              // nom donné par le joueur dans son carnet
  | { kind: 'nom'; matiere: Matiere };               // seulement si la page du glyphe est validée
export interface EffetLu {
  zone: string;
  designation: Designation;
  couleur: Visible<Matiere>;                         // teinte d’effet : après ≥ 1 observation
  effet: Visible<string>;                            // « ? » pour un glyphe jamais observé
}
export interface Lecture {
  sort: SortLu;                                      // géométrie L1 (cases, force, encre), jamais masquée
  effets: EffetLu[];                                 // désignation et effet filtrés par le savoir (A6, A24)
  contacts: { cible: string; matieres: Matiere[]; refus?: string }[];             // L2
  consequences: { cible: CellIndex | string; changement: Visible<Changement> }[];  // L3
  voilee: boolean;                                   // épreuve de prédiction
}

// ── Énigme ─────────────────────────────────────────────
export interface Objectif { cible: string | CellIndex[]; has?: string[]; lacks?: string[]; chemin?: { de: string; vers: string; absent: boolean } }
export interface Enigme {
  id: string; notion: string; scene: Scene; regles?: Regle[];
  objectifs: Objectif[]; budget: number; par: number; glyphesGarantis: GlyphId[];
  patrons?: { patron: string; support: 'borne' | 'minute' | 'enseigne' | 'geste' | 'poussiere' }[];
  /** ≥ 2 approches documentées, de signatures distinctes (MAGIE § 9.3). */
  solutions: readonly [SortLu[], SortLu[], ...SortLu[][]];
  naive?: SortLu[];                                  // doit échouer (piège instructif)
}

// ── Contenu injecté ────────────────────────────────────
export interface GlyphDef { id: GlyphId; famille: 'matiere' | 'operateur'; L1: number;
  rotation: 'aucune' | 'orientee'; templates: readonly (readonly [number, number][])[][] /* 1 ou 2 (chiralité) */;
  porteForce: boolean }
export interface Contenu { glyphes: readonly GlyphDef[]; regles: readonly Regle[]; fusions: Record<string, Matiere> }
```

Deux choix de typage utiles : `solutions` est un tuple d’au moins deux éléments (l’exigence ≥ 2 se voit
à la saisie) ; `Visible<T>` et `Designation` forcent chaque écran à traiter le cas « ? » et le cas
« pas encore nommé » au lieu de les oublier. Corollaire : `SortLu` (qui contient les identifiants de
matière) **ne sort jamais du moteur vers le DOM** ; l’interface ne reçoit que la `Lecture` filtrée (la
télémétrie, elle, enregistre le `SortLu`, hors de portée du joueur).

### 3.11 Patrons, étayage, carnet, timbre, clavier

- **Patron** : `{ id, strokes (repère 0–1), alt (texte de forme, UNIVERS) }`, **aucune donnée d’effet**
  (vérifié par type). Le joueur fixe position et taille ; le patron est rendu au niveau de filigrane
  demandé par `scaffold.ts` : complet, flottant, premier trait + points clés, amorce après 6 s, rien.
- **`scaffold.ts`** : niveaux N0–N4 par glyphe et par construction, transitions de PEDAGOGIE § 2.3
  (succès, ré-étayage local, retour après 14 jours), ordonnanceur d’espacement minimal. Entrées des
  transitions : **reconnaissance du glyphe et réussite de la situation** (contexte nouveau, peu de cycles
  lire-modifier) ; la qualité de tracé **n’est pas un paramètre** de `scaffold.ts` (A25, vérifié par sa
  signature de type). Pur, testé par tables de transitions.
- **`notebook.ts`** (A26) : l’unité de validation est la **page** (3–4 glyphes), jamais l’hypothèse
  isolée. Observations automatiques ; cartes de sens (débloquées par un effet observé, toujours plus de
  cartes que de glyphes) ; chaque attribution est `vide → supposée → étayée` ; quand **tous** les glyphes
  d’une page sont étayés, la page est vérifiée automatiquement : tout juste → page `confirmée` (et ses
  matières deviennent nommables, A24) ; une erreur au moins → « Pas encore », sans dire laquelle ni
  combien ; **garde anti-force-brute** : la page ne se revérifie qu’après **une nouvelle observation
  impliquant un de ses glyphes** (changer les cartes ne suffit pas) ; épreuves de prédiction à 3 vignettes pour les règles (lecture voilée). Aucun
  texte libre interprété.
- **Timbre** : produit des `PlacedElement` (rectangle / ellipse / polygone aimantés aux cases, glyphes à
  3 paliers et 8 rotations, flèches aimantées) ; **q = 0,6 fixe**, encre ×1,0, jamais « net » ; aucun autre
  plafond ni ajustement de qualité (A5). Il saute la
  reconnaissance mais **passe par `rasterize` → `compose` → `simulate` → `read`** : même chemin pour tout
  ce qui compte.
- **Clavier** : même mécanisme que le timbre (curseur de case, `C` contour, `G` glyphe, `F` flèche) ; il
  sert aussi de moyen **déterministe** pour les tests e2e.

## 4. Déterminisme

1. **Entrée quantifiée** (entiers `Q`, temps entiers) + **contexte de capture** enregistré : rejouer un
   `Drawing` donne bit pour bit le même `SortLu` sur tout moteur JS.
2. **Arithmétique de décision** : entiers, ou `+ − × ÷ √` sur des flottants. **Interdits** dans
   `src/v2/core` hors liste blanche (affichage) : `Math.sin/cos/tan/atan2/hypot/exp/log/pow` — leur
   précision n’est pas garantie identique entre moteurs. Rotations de $Q par table de constantes ;
   proportions de la qualité (`exp(−|ln r|/0,35)` chez INTERACTION) remplacées par une approximation
   rationnelle fixée ou une table — la qualité ne décide de rien d’irréversible, mais ses paliers (0,35 /
   0,85) changent la force et l’encre, donc elle doit être reproductible. Un test parcourt le code et
   échoue sur ces appels.
3. **Décisions à seuil** : scores arrondis à 10⁻⁶ avant comparaison, départage par ordre de l’`id` ;
   hystérésis sur les paliers de taille et les directions.
4. **Simulation** : ordres explicites (MAGIE § 5.3), étiquettes triées, pas d’aléa ; le seul aléa
   (tremblé synthétique, augmentation de corpus) passe par `mulberry32` à graine explicite.
5. **Tests dorés** : fixtures de contours de MAGIE annexe A, sorts complets, énigmes ; instantanés de
   `SortLu` et de `Lecture`. Exécutés en CI (Chromium/Node) et, à P5, **dans Firefox et Safari** via
   `v2.html#/autotest` (la suite dorée tourne dans la page et affiche un verdict).

## 5. Stratégie de test

### 5.1 Unitaires du moteur (Vitest, Node)

Par module pur : `smooth`, `classify`, `recognize`, `quality`, `rasterize`, `compose`, `simulate`,
`read`, `notebook`, `scaffold`, `placed` (timbre/clavier), `save`. Exemples :
- **Rastérisation** : les 6 cas dorés de MAGIE § 1.3 (cercle Ø 1,5 → {e5} ; Ø 2,1 → croix de 5 ; Ø 2,9 →
  3×3 ; losange 2,25 → 13 cases ; carré 1,42 → refusé ; bande hauteur 1,5 → c4…g4) ; équivalence balayage
  / point-par-point sur 10 000 polygones aléatoires (graine fixe) ; reflet exact.
- **Composition** : intersection Feu ∩ Eau → Vapeur en e5 seulement (É5) ; différence par Garde ;
  annulation des contraires ; force = max, jamais somme ; double contour +1 une fois.
- **Encre** : coûts de référence de MAGIE § 4.2 et des 10 sorts canoniques de § 3.6, à ±0,5 goutte avant
  arrondi.
- **Lecture** : un glyphe jamais observé → `effet.shown === false` ; page non validée →
  `designation.kind !== 'nom'` ; aucune observation → `couleur.shown === false` ; règle non validée →
  conséquence masquée ; épreuve voilée → `consequences` vide.
- **Carnet** : page avec une erreur → « Pas encore » sans détail ; revérification refusée sans nouvelle
  observation d’un glyphe de la page ; confirmée → irréversible.
- **Étayage** : à reconnaissance et réussite égales, deux qualités différentes donnent la même transition.
- **Simulation** : une table par phase ; propagation bornée à 16 pas ; créatures (égalités N > E > S > O).

### 5.2 Corpus de tracés et reconnaissance

Protocole d’INTERACTION § 12.2, borné par CONSEIL Q6 pour le prototype :
- Outil `v2.html#/calibration` (même pipeline d’entrée), export JSON, identifiant aléatoire, tranche
  d’âge, main dominante, appareil, habitude de jeu (occasionnel / régulier). **Adultes volontaires
  uniquement**, consentement écrit, tracés anonymes (CONSEIL Q6) ; aucune collecte auprès de mineurs.
  Prototype : ≥ 12 adultes ; corpus complet (24 participants, ≥ 4 gauchers, ≥ 3 avec trouble moteur
  ou dyspraxie déclaré, moitié occasionnels) **avant une bêta**.
- Par participant : 14 glyphes × 5 (dont 2 sous rotation imposée et 1 petit), 10 contours, 10 flèches,
  10 gribouillis ; avec patron et de mémoire.
- **Stockage** : corpus brut **hors dépôt** (INTERACTION, RGPD) ; dans le dépôt, seulement un
  **sous-ensemble anonymisé d’adultes consentants** (~300 tracés, < 500 ko) pour la non-régression CI.
- Séparation : gabarits de référence tirés de 2–3 personnes, jamais évaluées ; validation croisée en
  laissant un participant de côté.
- **Tests** :
  - `recognition.test.ts` : top-1 par glyphe et par appareil, **matrice de confusion 14×14** écrite dans
    `tests/v2/reports/confusion.md` ; échec si une paire ≥ 3 % (C11) ou si le top-1 baisse de > 1 point
    par rapport à la référence enregistrée.
  - **Tests de propriété** : permuter l’ordre et le sens des traits donne **exactement** la même classe ;
    rotation 0–360° → même classe, orientation rendue cohérente ; échelle ×0,5–×2 → même classe.
  - Chiralité : spirale S/Z, erreur < 3 % (point de contrôle A11).
  - Gribouillis (générateur de `trace.test.ts` + corpus) : < 2 % acceptés comme glyphes.
  - Flèches : erreur de direction < 1 % ; contours : erreur de case < 2 % hors cases limites.

### 5.3 Non-régression des énigmes par solveur

- **Solveur** sur `SortLu` : bibliothèque de zones (cercles centrés sur case ou coin, 13 rayons ;
  rectangles et bandes alignés ; losanges), contenus utiles (matières, forces, opérateurs garantis),
  flèches, ≤ 4 zones, ≤ 3 lancers. Élagage : zones qui ne touchent ni entité ni case d’objectif ni case
  déclenchant une règle ; dominance (même `SortLu` effectif → le moins cher) ; MAGIE estime quelques
  dizaines de milliers d’états, < 1 s par énigme. Le **par** est calculé à q = 0,6.
- **Signature** d’une solution (MAGIE § 8) : matières, opérateurs, structure (canal / chevauchement /
  reflet / relais). Deux solutions sont **distinctes** si leurs signatures diffèrent ; un décalage d’une
  case ne compte pas.
- **Tests par énigme** (`puzzles.test.ts`) :
  1. chaque solution documentée résout l’énigme dans le budget ;
  2. le solveur trouve lui-même **≥ 2 signatures distinctes** dans le budget ;
  3. la solution **naïve** documentée échoue, de la façon annoncée (avertissement ou objectif manqué) ;
  4. budget ≥ max(1,5 × par ; solution documentée la plus chère + 2) (MAGIE § 4.7) ;
  5. **aller-retour par le dessin** : chaque solution est synthétisée en tracé (gabarits + tremblé
     déterministe, puis à partir de tracés réels du sous-corpus), relue par la chaîne complète → même
     `SortLu` → énigme résolue ;
  6. **faisable en timbre et au clavier** (PEDAGOGIE) : la même solution posée en `PlacedElement`
     (q = 0,6, sans rabais « net ») tient dans le budget ;
  7. aucune solution n’exige q > 0,6 (A5).

### 5.4 Bout en bout (Playwright, `tests/e2e/v2-smoke.mjs`)

Même harnais que la 0.6.
- **Souris** : `page.mouse` avec `steps` ; contour, glyphe rejoué depuis un tracé du sous-corpus, flèche ;
  lecture vérifiée dans la région `aria-live` ; lancer par **maintien 500 ms** ; état vérifié par
  `window.__v2.scene()` (accès de test).
- **Doigt** : contexte `hasTouch: true, isMobile: true`, 390×844 ; `page.touchscreen` ne sait que taper,
  donc tracé par **CDP** (`Input.dispatchTouchEvent` start / move × n / end) qui produit de vrais
  `PointerEvent` `pointerType: 'touch'`. Vérifier : loupe à la fermeture du contour, aucun défilement,
  deux doigts → vue sans trait, tap deux doigts → annuler.
- **Clavier** : une énigme complète au clavier (rapide et parfaitement déterministe).
- Rature, gribouillis rejeté, glyphe flottant signalé, multi-contours (É5), timbre, carnet (une
  observation apparaît ; une page se vérifie), « ? » affiché pour un glyphe jamais observé, **aucun nom de matière dans le DOM** avant validation
  de la page (recherche des 23 noms dans `document.body.innerText` et les attributs `aria-*`), rechargement.
- Durée cible < 45 s ; ajouté à `deploy.yml`.

### 5.5 Mesures de performance

Écran caché `#/perf` (p50/p95/p99 des frames et du traitement à la levée) utilisé sur les appareils de
référence à chaque jalon ; en CI, un test Playwright rejoue 20 dessins et alerte au-delà de 16 ms p95
(indicatif, la machine CI n’est pas un téléphone).

## 6. Plan de production par jalons

Aligné sur CONSEIL § 4. Estimations pour **un développeur** à temps plein, assisté ; ±30 %. Chaque jalon
finit par une démonstration sur `v2.html` en CI verte.

| Jalon | Contenu | Critère de sortie | Estimation |
|---|---|---|---|
| **P0 — Tracé + grille** | `v2.html`, entrée Vite, `src/v2` (copies), test d’isolation, étiquette `v0.6.0` ; capture souris/doigt/stylet (coalesced, One Euro, quantification, deux doigts = vue, rejet de paume) ; grille **9×9** avec **loupe** ; rendu Canvas 3 calques ; contour → aperçu des cases (rastérisation 50 % par balayage) ; jauge d’encre ; annulation par trait et effacement d’élément par appui long (A21) ; `#/perf` ; statistique d’usage de la loupe ; e2e souris + doigt (CDP) | **Mesure du mm par case sur les 3 appareils → décide A1 bis** : repli **7×7** si la case fait **< 5,5 mm sans loupe** sur le téléphone de référence, **ou** si la loupe sert à **> 50 % des contours tracés au doigt** (session de 3 testeurs internes, compteur de `#/perf`) ; sinon 9×9 ; p95 frame ≤ 16,7 ms pendant le tracé ; 6 cas dorés de rastérisation verts | **5 j** |
| **P1 — Reconnaissance** | Gabarits générés au build ; `#/calibration` ; collecte (en parallèle, 1–2 semaines calendaires, à lancer **avant P0**) ; classement (rature / contour / flèche / groupe / axe) ; $Q + filtres + rotations tabulées ; palier, orientation, chiralité ; qualité 6 composantes ; ambiguïté et « ce n’est pas ça » ; gabarits personnels ; morphose ; matrice de confusion ; tests de propriété | **Top-1 au premier coup ≥ 90 % souris, ≥ 85 % doigt** (CONSEIL) ; toute paire < 3 % ; chiralité < 3 % d’erreur ; décision < 30 ms p95 sur entrée de gamme. **Arrêt si < 80 % au doigt** après deux itérations : retour au porteur (redessin des paires avec Magie, plancher de taille, gabarits personnels obligatoires) avant P2 | **8 j** + collecte |
| **P2 — Lecture + simulation** | Composition **à un contour** (glyphes, palier → force, flèches canal/vecteur, encre A3) ; `SortLu` ; simulation 8 phases (sans Tenue/Guet/créatures) ; ~15 règles d’É1–É4 ; lecture L1/L2/L3 avec « ? » (A6) et explications ; minute → mise au net ; feuille de lecture repliable ; lancer par maintien | Tests dorés de MAGIE annexe A et des 10 sorts canoniques à un contour verts ; É1–É4 jouables de bout en bout et prouvées par le solveur (≥ 2 signatures) ; levée de doigt < 16 ms p95 sur milieu de gamme | **8 j** |
| **P3 — 10 énigmes** | **Multi-contours** (≤ 4, union / intersection / différence, double contour, relais), **axe** Miroir et reflets, Tourbillon (pivot, sens), Élan multi-cases, Tenue, Guet, créatures, propagation 4/8 ; catalogue ~40 règles ; solveur complet ; synthétiseur de tracé ; saisie des **10 énigmes de MAGIE § 7**, avec les patrons placés selon A27 (Pierre avant É4, Garde après É6, Miroir après É8) ; écran d’énigme, rembobinage gratuit, médailles | `puzzles.test.ts` vert pour 10/10 (tests 1–7 de § 5.3) ; 3 personnes de l’équipe finissent les 10 énigmes sans aide | **10 j** |
| **P4 — Patrons, carnet, timbre** | Patrons et filigranes à 5 niveaux ; `scaffold.ts` (N0–N4, ordonnanceur) ; carnet **par pages** (A26 : cartes, leurres, garde anti-force-brute, épreuves voilées) ; lecture sans nom avant validation (A24) ; **reprise** : le carnet s’ouvre au retour sur la dernière page active, l’énigme en cours et la dernière observation (« où j’en étais »), et chaque séance propose un point d’arrêt naturel après une découverte (§ 2 bis) ; **mode timbre** (A5) et **clavier** ; **première heure de PEDAGOGIE § 8** (É1 → É5 + épreuve ouverte) comme tranche verticale (Val-Croisé, feuille 12, si Q1 = *Arpenteurs*) ; son ; télémétrie opt-in (§ 7.2) ; ~150 chaînes FR via `t()` | La première heure se joue **en tracé comme en timbre** (CONSEIL) sans intervention ; e2e couvre timbre, clavier, carnet ; aucune télémétrie écrite sans consentement (test) | **10 j** |
| **P5 — Test utilisateur** | Préparation (consentements, questionnaires, appareils, script d’animation), **10 adultes minimum, cible 12–16** (A30), moitié occasionnels, moitié réguliers ; **deux séances par joueur** : une courte (15–20 min) puis une reprise **3 à 7 jours plus tard** (30–40 min) ; + test d’usage d’INTERACTION § 12.3, analyse, rapport | `docs/v2/TEST-P5.md` : chaque critère § 7.1 mesuré, décision proposée | **5 j** + 3 semaines calendaires |

**Total : ≈ 46 jours-développeur**, soit **≈ 11–12 semaines calendaires** pour un développeur seul, ou
**≈ 7 semaines** à deux (P1 et le moteur de P2 en parallèle après P0, puis contenu P3 et carnet P4 en
parallèle). C’est plus que la première version de ce document (~10 / ~6 semaines) : +11 j dus aux multi-contours et à l’axe (A7, A10), au
monde de MAGIE § 5 (entités multi-cases, Tenue, Guet, créatures, propagation), au pipeline $Q complet
(rotation, filtres, partitions, gabarits personnels, chiralité) et au carnet par pages avec épreuves
(PEDAGOGIE § 4). CONSEIL Q5 a été corrigé en conséquence. Si le calendrier est fixe, l’allègement le moins coûteux est de **reporter É9–É10**
(Tenue, Guet, créatures : −3 j) et les **gabarits personnels** (−1 j).

Chemin critique : **P1** (tout suppose une reconnaissance fiable) puis **P3** (le monde). La collecte du
corpus et le recrutement des testeurs démarrent **maintenant** (CONSEIL § 4).

Hors prototype : générateur, défis du jour, partage, éditeur, bac à sable complet (une version réduite
suffit à la première heure), anglais, duels, récit au-delà de la tranche verticale, sauvegarde
inter-appareils.

## 7. Critères go/no-go et protocole

### 7.1 Critères

Mesurés à P5 sur **10 adultes au minimum, 12–16 visés** (A30), **moitié joueurs occasionnels, moitié
réguliers** (recrutement : questionnaire de 3 questions sur la fréquence de jeu ; « occasionnel » = moins
d’une heure par semaine ou seulement sur téléphone). Chaque joueur fait **deux séances** : S1 courte
(15–20 min, É1–É2 environ), puis S2 de reprise 3 à 7 jours plus tard (30–40 min, jusqu’à É5 et
l’épreuve ouverte), sans rappel entre les deux. Les seuils « x/10 » s’appliquent en proportion. B =
bloquant. Avec 10–16 personnes, les chiffres sont des **indicateurs** : on les lit avec les
observations qualitatives, et **séparément pour occasionnels et réguliers** (un go exige que les
critères B tiennent dans les deux groupes, pas seulement en moyenne).

| # | Critère | Mesure | Seuil go | Source |
|---|---|---|---|---|
| C1 B | Reconnaissance en situation | % de glyphes dont la 1re lecture n’est ni annulée ni corrigée dans les 5 s (télémétrie), recoupé sur 3 sessions filmées (écran) | ≥ 90 % souris, ≥ 85 % doigt | CONSEIL P1 |
| C2 | Corrections manuelles | « ce n’est pas ça » + annulations dues à une mauvaise lecture | < 1 pour 10 sorts | INTERACTION § 12.1 |
| C3 | Lancers accidentels | lancers rembobinés dans les 3 s et signalés « pas voulu » par l’animateur | 0 | INTERACTION § 12.3 |
| C4 B | Création | part des joueurs qui résolvent ≥ 1 situation avec une **signature non répertoriée** (médaille *Inventif*, MAGIE § 9.1) ou une combinaison jamais montrée (PEDAGOGIE N4) | ≥ 50 % | brief pt 5 |
| C5 B | Compréhension (vérité terrain) | questions hors jeu en fin de séance (PEDAGOGIE § 8.3) : sens du **Vent** (et d’Élan, Pierre) donné juste sans l’avoir lu nulle part | ≥ 7/10 pour le Vent | PEDAGOGIE § 8.3 |
| C5 bis B | Prédiction | 6 items de PEDAGOGIE § 6.5 (versions A/B équivalentes, grille papier 9×9) en début et en fin | ≥ 70 % en fin et ≥ +20 points | PEDAGOGIE § 6.5 |
| C6 | Géométrie | contour économe choisi spontanément dans la dernière situation | ≥ 6/10 | PEDAGOGIE |
| C7 | Démarche | au moins une page du carnet confirmée sans souffleur ; épreuves de prédiction justes ≥ 60 % | ≥ 8/10 joueurs | PEDAGOGIE § 4 |
| C8 B | Plaisir | échelle de 1 à 5 « J’ai aimé » + « Je relancerais le jeu de moi-même » (oui/non), après S1 et après S2 | médiane ≥ 4 ; ≥ 7/10 « relancerais » après S2 | — |
| C13 B | **Reprise** | début de S2, sans aide : temps jusqu’au premier lancer **utile** (qui fait avancer l’énigme en cours) ; et 2 questions « où en étais-tu, que cherchais-tu ? » répondues à l’aide du carnet | médiane ≤ 2 min ; ≥ 7/10 retrouvent leur fil (réponse juste) ; aucune page confirmée « oubliée » (réutilisée correctement dans S2) chez ≥ 7/10 | CONSEIL § 2 bis |
| C14 | **Session courte** | S1 arrêtée à 15–20 min : la séance se termine sur une **découverte** (page du carnet confirmée, glyphe nouveau relevé ou énigme résolue dans les 3 dernières minutes), et le joueur sait dire ce qu’il veut essayer ensuite | ≥ 8/10 fins de S1 sur une découverte ; ≥ 7/10 nomment une intention pour la suite | CONSEIL § 2 bis |
| C9 | Fluidité | temps médian du 1er point au lancer pour contour + 2 glyphes + flèche, dernières 10 min | ≤ 20 s, et en baisse ≥ 30 % sur la séance | — |
| C10 | Timbre | les joueurs qui l’utilisent atteignent l’épreuve de clôture autant que les autres ; aucun ne dit « pas besoin de comprendre avec le timbre » | qualitatif | brief pt 11 |
| C11 B | Technique | frame p95 ≤ 16,7 ms pendant le tracé (milieu de gamme) ; 0 erreur console ; 10/10 énigmes prouvées ; suite dorée identique sur Chromium, Firefox, Safari | tout vert | — |
| C12 | Préférence (facultatif) | joueurs ayant aussi joué 15 min à la 0.6 (ordre contrebalancé) | ≥ 2/3 pour la v2 | — |

**Règle** : **go** si tous les B passent (dans les deux groupes de joueurs) et au moins 4 des 8 autres ; **itérer** (P4′, ≤ 2 semaines,
retest à 5 joueurs) si un seul B manque de peu (≤ 10 points relatifs, ou 1 joueur sur 10) ; **no-go** si
C1 < 80 % au doigt, ou C8 médiane < 3, ou deux B échouent.

### 7.2 Protocole de mesure

- **Télémétrie locale, anonyme, opt-in** (CONSEIL Q7) : désactivée par défaut ; activée en séance par
  l’animateur avec le consentement écrit du joueur adulte. Événements : levée de doigt (durée, longueur,
  appareil), reconnaissance (classe, s₁, marge, statut), annulation / correction (délai), cycles
  « lire → modifier » avant lancer (PEDAGOGIE § 6.2), lancer (`SortLu`, signature, encre), énigme
  résolue (signature répertoriée ou non), carnet (page vérifiée, ratée, observations entre deux),
  niveau N0–N4. **Aucun tracé brut** (option séparée pour le corpus), aucun identifiant, **aucun réseau** :
  export manuel en fichier JSON.
- **Questionnaires** de fin de S1 et de S2 (≤ 6 questions chacun, échelles de 1 à 5) + questions hors jeu de
  PEDAGOGIE + les 2 questions de reprise en début de S2 (C13). La télémétrie horodate la fin de S1 pour
  mesurer C14 (dernière découverte avant l’arrêt).
- **Observation** : un animateur, pensée à voix haute, grille d’observation (blocages,
  aides demandées, découverte du geste deux doigts, compréhension de « non lu » et des cases limites).
- **Analyse** : `scripts/v2-analyse.mjs` agrège les exports en tableau des critères ; versionné.

## 8. Gestion de projet

### 8.1 Documentation

| Document | Action | Quand |
|---|---|---|
| `docs/v2/ARCHITECTURE.md` | Créer à partir de § 3, tenu à jour | P0 |
| `docs/v2/MAGIE.md`, `INTERACTION.md`, `PEDAGOGIE.md` | Restent les spécifications ; tout écart d’implémentation y est reporté (ou dans `CONSEIL.md` s’il touche un arbitrage) | continu |
| `docs/ARCHITECTURE.md` | Encart « la v2 vit dans `src/v2` » ; corriger « moteur pur » (il importe `i18n`) | P0 |
| `docs/QA.md` | Corriger : l’e2e **tourne** en CI ; section v2 | P0 / P3 |
| `README.md` | Mentionner `v2.html` (prototype) | P0 |
| `docs/ROADMAP.md` | Piste « v2 P0–P5 » ; geler la 0.7 | P0 |
| `docs/GAME_DESIGN.md`, `LORE.md`, `PEDAGOGY.md`, `COUNCIL.md` | **Obsolètes pour la v2** ; bandeau « 0.6 — archivé » ; déplacés dans `docs/v06/` **au go** | Go |
| `docs/i18n/catalogue.json` | Spécifique 0.6 ; catalogue v2 séparé | P4 |
| `docs/v2/TEST-P5.md`, `RETOUR.md` | Rapport de test / retour en cas de no-go | P5 |

### 8.2 i18n dès le départ ?

**Structure oui, traduction non.** Aucun texte dans `src/v2/core` (codes d’avertissement et d’explication),
toutes les chaînes d’interface via `t('…')`, langue résolue à la lecture. Les glyphes n’ont **pas de nom
affiché** (le joueur les nomme, INTERACTION § 3.5) : peu de chaînes. Le vocabulaire public (« tracé »,
« tracé-type », « mode timbre », A16) n’est fixé qu’après Q1 ; le code garde les termes du brief.
Traduction anglaise après le go.

### 8.3 Discipline

- Une PR par sous-étape ; CI verte (typecheck, unitaires 0.6 + v2, build, e2e 0.6 + v2).
- Chaque bug trouvé en test devient un test.
- Chaque énigme entre avec ses ≥ 2 solutions, sa solution naïve et passe le solveur avant revue.
- Bundle v2 **≤ 150 kB gzip** à P5 (gabarits et tuiles compris), alerte en CI au-delà.

## 9. Risques techniques

| # | Risque | Prob. | Impact | Parade |
|---|---|---|---|---|
| R1 | Reconnaissance au doigt < 85 % (petits glyphes, joueurs occasionnels peu précis au doigt, paires Feu/Eau, Sève/Élan) | Moyenne | Fort | Formes conçues sous C1–C11 ; matrice de confusion avant de figer ; loupe ; plancher physique ; gabarits personnels ; arrêt P1 |
| R2 | Grille 9×9 trop petite au téléphone même avec loupe | Moyenne | Fort | Mesure P0 selon A1 bis (< 5,5 mm sans loupe, ou loupe sur > 50 % des contours au doigt) ; repli **7×7** — les énigmes 9×9 à périphérie murée (MAGIE § 1.2) se replient sans refonte si leur zone utile tient en 7×7 : **à vérifier énigme par énigme dès P3** |
| R3 | Segmentation multi-contours (contours imbriqués, double contour vs deux zones, glyphe près d’un bord) | Moyenne | Fort | Phasage A7 ; classement affiché en couleur à chaque trait ; fixtures de cas limites ; repli MAGIE R10 (un contour + flèches) |
| R4 | Ampleur du moteur de monde (8 phases, entités, créatures, Tenue/Guet) | Moyenne | Moyen | Phase par phase, É1–É4 d’abord ; É9–É10 reportables (§ 6) |
| R5 | Dépendance de la lecture au contexte (plancher physique en mm, ε selon l’appareil, gabarits personnels) : un même dessin peut se lire différemment sur deux appareils | Certaine | Moyen | Contexte de capture enregistré avec le dessin ; le partage et le solveur travaillent sur `SortLu`, jamais sur le dessin |
| R6 | Fuite de la lecture masquée (A6, A24) par le DOM, l’accessibilité ou la télémétrie | Moyenne | Moyen | Masquage dans `read` (type `Visible<T>`) ; test e2e qui cherche les noms de matières dans le DOM |
| R7 | Non-déterminisme inter-navigateurs | Faible | Fort | Entiers, tables, fonctions transcendantes interdites, suite dorée sur 3 moteurs |
| R8 | Explosion combinatoire du solveur avec ≤ 4 zones | Moyenne | Moyen | Bibliothèque de zones, dominance, ≤ 3 lancers ; à défaut, preuve par solutions documentées + aller-retour |
| R9 | Échantillon de 10–16 joueurs trop petit, d’autant qu’il se scinde en deux groupes | Forte | Moyen | Seuils larges, lecture qualitative par groupe, retest court ; recrutement lancé tôt pour viser 16 |
| R12 | Abandon entre S1 et S2 (reprise à 3–7 jours) | Moyenne | Moyen | Rendez-vous de S2 fixé dès le recrutement ; recruter 20 % de plus ; un abandon est lui-même un signal pour C13 |
| R10 | Données personnelles des testeurs (tracés, télémétrie) | Faible | Moyen | Adultes volontaires, consentement écrit, opt-in, pas d’identité, pas de serveur, corpus brut hors dépôt (Q6) |
| R11 | Dérive de périmètre | Moyenne | Moyen | Liste « hors prototype » ; toute addition passe par le porteur |

## 10. Dépendances (restant ouvertes après le conseil)

**Envers Magie**
- Chemins SVG de référence des 14 glyphes (repère 0–100), deux gabarits de Tourbillon, politique de
  rotation par classe.
- Catalogue des ~40 règles en données (format § 3.10) et les 10 énigmes saisies avec solutions et
  solution naïve en notation `SortLu`.
- Vérifier quelles énigmes survivent au repli 7×7.

**Envers Pédagogie**
- (Réglé : première heure réalignée sur 9×9, encre de MAGIE, 14 glyphes, É1 → É5 ; items de
  prédiction fournis en § 6.5.)
- Seuils d’estompage (reconnaissance + réussite, A25) à calibrer en P5 ; nombre de testeurs (§ 13.2).

**Envers Univers**
- Tuiles de la feuille Val-Croisé, styles « minute » et « mise au net », textes alternatifs des patrons.
- Vocabulaire public (A16) après Q1.

**Envers Interaction**
- (Réglé par CONSEIL A18 : rotations tabulées au pas de 2,5° et table pour la composante « proportions »,
  au lieu de la section dorée et de `exp`/`ln`.)
- Valeurs initiales des seuils par mode (déjà données) : calibrées en P1 ; la catégorie « axe » dans le
  classement (A10).

## 11. Risques (synthèse)

Les trois risques qui peuvent tuer le prototype restent liés à la **taille physique d’un glyphe à
l’écran** — R1 (reconnaissance au doigt), R2 (grille au téléphone) — et, nouveau, à **l’ampleur du
système** (R3 multi-contours, R4 monde). Les deux premiers se mesurent en P0–P1, avant d’écrire le
moteur ; les deux autres sont phasés (un contour d’abord, É9–É10 en dernier).

## 12. Décisions à trancher par le porteur du projet

Les arbitrages de CONSEIL.md ont fermé D2 (rendu), D3 (reconnaisseur), D8 (encre) et D9 (grille) de la
première version. Restent :

| # | Décision | Options | Recommandation |
|---|---|---|---|
| D1 | Emplacement du prototype | `src/v2` + `v2.html` sur `main` ; branche ; dépôt séparé | **`src/v2` sur `main`** (accord du conseil, à entériner) |
| D2 | Moyens et calendrier (CONSEIL Q5, corrigé à ≈ 46 j) | 1 développeur ≈ 11–12 semaines ; 2 développeurs ≈ 7 semaines ; calendrier fixe à 10 semaines en reportant É9–É10 et les gabarits personnels | Selon disponibilité ; si 1 développeur et 10 semaines imposées : **reporter É9–É10** |
| D3 | Télémétrie (CONSEIL Q7) | aucune ; locale opt-in avec export ; serveur | **Locale opt-in, export manuel** |
| D4 | Sort de la 0.6 (Q8) | archive figée ; suppression ; maintenance | **Archive figée `legacy/0.6/`** |
| D5 | Appareils de référence | — | Android milieu de gamme 2022, iPad 9e gén., ordinateur + souris, **plus un téléphone d’entrée de gamme 2020** pour la borne basse ; à acquérir avant P0 |
| D6 | Stockage du corpus (Q6) | dans le dépôt ; hors dépôt | **Hors dépôt** ; seul un sous-ensemble anonymisé d’adultes consentants entre en CI |
| D7 | i18n | complète dès P0 ; structure seule ; rien | **Structure seule** jusqu’au go |

## 13. Relecture croisée

### 13.1 Ce que j’ai changé dans ce document

- **Hypothèses H1–H9 supprimées**, remplacées par les choix réels (§ 0).
- **Rastérisation** : centre de case → **≥ 50 % d’aire** par échantillonnage 16×16 entier (A2) ; ajout du
  balayage par lignes, équivalent et ~100× plus rapide, qui rend possible l’aperçu des cases pendant le
  trait demandé par INTERACTION.
- **Encre** : longueur réelle partout → modèle A3 / A3 bis (trait nettoyé pour contour et flèche ;
  glyphes à force L₁ × 0,5 / 1 / 1,5 selon le palier, opérateurs L₁ fixe ; −20 % « net » ; arrondi au
  supérieur) ; timbre q = 0,6, ×1,0 (A5). Ma variante « ratio du palier × côté du contour » a été écartée
  par A3 bis et retirée.
- **Segmentation** : un contour → **jusqu’à 4**, double contour, relais, **axe** comme 4e type d’élément
  (A7, A10), phasés P2 → P3 ; annulation **par trait** et effacement d’un élément entier par appui long (A21), au lieu
  de l’annulation par élément ; rature ; clavier ; critère de repli 7×7 de P0 aligné sur A1 bis ; aucun
  « tremblé » de timbre (timbre = q 0,6 fixe), le tremblé ne sert qu’aux tracés synthétiques des tests.
- **Reconnaissance** : $P/$Q « au choix » → **$Q + filtres + rotations** (INTERACTION) ; candidats
  restreints aux glyphes connus → **tous les glyphes**, alternatives limitées aux vus (A13) ; chiralité
  du Tourbillon comme paramètre avec point de contrôle P1 (A11) ; paliers de taille (A4) ; gabarits
  personnels.
- **Lecture** : effet toujours complet → **cases toujours, effet « ? » pour un glyphe non observé,
  conséquences pour les seules règles validées, épreuves voilées** (A6), masquage dans le moteur.
- **Simulation** : règles par case génériques → **8 phases de MAGIE § 5.3** avec entités, créatures,
  Tenue, Guet, propagation.
- **Types** : `Drawing` avec contexte de capture et éléments posés ; `Contour`/`Glyphe`/`Fleche`/`Axe` ;
  palier, orientation, chiralité, pivot ; `SortLu` de MAGIE ; `Lecture` avec `Visible<T>` ; `Enigme` avec
  solution naïve.
- **Tests** : fixtures dorées de MAGIE annexe A ; tests de propriété d’INTERACTION ; solveur sur
  signatures ; faisabilité en timbre et clavier ; corpus hors dépôt.
- **Jalons et estimation** : 35 → **46 jours** (11–12 semaines seul, ~7 à deux) ; P0 mesure la grille,
  P2 à un contour, P3 multi-contours et monde complet, P4 première heure de PEDAGOGIE.
- **Public adulte (Q2, A12, A30, § 2 bis)** : testeurs et corpus adultes seulement, moitié occasionnels,
  moitié réguliers, 10 minimum et 12–16 visés ; P5 en deux séances (courte, puis reprise à 3–7 jours) ;
  critères ajoutés C13 (reprise) et C14 (session courte close sur une découverte) ; plus aucune mention
  d’enfants ni de consentement parental.
- **Go/no-go** : seuils exprimés sur 10 joueurs (CONSEIL § 4) ; critères pédagogiques de PEDAGOGIE § 8.3 (Vent,
  contour économe) et test de prédiction § 6.5 (C5 bis) intégrés ; « non canonique » défini par la
  signature de MAGIE.
- **Savoir et lecture** (A24–A26) : `Designation` (pas de nom de matière avant validation de la page,
  couleur après observation), `SortLu` jamais transmis au DOM ; carnet validé par page avec nouvelle
  observation exigée ; étayage piloté par reconnaissance + réussite, jamais par la qualité ; timbre à
  q = 0,6 sans autre plafond ; rythme des glyphes A27 dans la saisie des énigmes.

### 13.2 Contradictions entre documents

Réglées par CONSEIL.md (ne demandent plus rien) :

1. ~~Encre des glyphes~~ — **réglé (A3 bis)** : formule de MAGIE § 4.1–4.2 (L₁ × palier pour les glyphes
   à force, L₁ fixe pour les opérateurs), appliquée en § 3.6 ; risque MAGIE R11 assumé.
2. ~~Estimation~~ — **réglé (Q5 corrigée)** : ≈ 46 jours, 11–12 semaines seul, ~7 à deux.
3. ~~Seuils de reconnaissance~~ — **réglé (A17)** : seuils du conseil = critère de sortie de P1 ;
   ≥ 95 % d’INTERACTION = cible sur corpus.
4. ~~Fonctions transcendantes~~ — **réglé (A18)** : tables précalculées pour toute grandeur qui change
   une lecture (§ 4).
5. ~~Longueur de flèche~~ — **réglé (A19)** : cases entières partout, timbre compris.
6. ~~Carroyage d’UNIVERS en A–H / 1–8~~ — **réglé côté Univers** (vérifié : UNIVERS.md utilise a–i / 1–9
   et le repli a–g / 1–7).
7. ~~Première heure de PEDAGOGIE~~ — **réglé** (vérifié : PEDAGOGIE § 8 est en 9×9, encre de MAGIE en
   jauge, sans réserve globale, avec les 14 glyphes réels, et suit É1 → É5) ; rythme des glyphes fixé par
   **A27**, appliqué à la saisie des énigmes (P3).
8. ~~Validation du carnet par hypothèse, plafond de qualité du timbre, nom de matière dans la lecture,
   estompage par la qualité~~ — **réglé (A26, A5, A24, A25)** et appliqué en § 3.7, § 3.10, § 3.11.
9. ~~Nombre de testeurs à P5~~ — **réglé (A30)** : 10 adultes minimum, 12–16 visés, moitié occasionnels,
   moitié réguliers.

Restent ouvertes :

10. **Plancher de taille et ε de Douglas–Peucker dépendent de l’appareil** (INTERACTION § 6.1, MAGIE
    § 4.1), alors que MAGIE promet qu’un sort ne coûte pas différemment au doigt et à la souris : l’écart
    est faible (ε 0,10 vs 0,15 c, contours seulement depuis A3 bis) mais réel ; il est enregistré dans le
    contexte de capture (R5).
11. **Données de `src/data`** : UNIVERS juge réutilisable la structure de `story.ts`, `characters.ts`,
    `endings.ts` ; ce document les laisse hors prototype (pas de contradiction de fond, un report).
