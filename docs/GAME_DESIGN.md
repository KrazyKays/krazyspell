# Game design — L’Atelier des Sceaux

Document du siège **Game design** du conseil. Il décrit la boucle de jeu, le système de magie
tel que le moteur le calcule réellement (`src/core/spell.ts`, `src/core/world.ts`), l’économie,
la progression, la rejouabilité, les actes 2 et 3, puis la feuille de route.

Contenu livré : `src/data/puzzles.ts` (20 énigmes d’acte 1 + 12 d’acte 2 + 9 d’acte 3), `src/data/quests.ts` (26 quêtes
principales, 24 secondaires), `src/data/commissions.ts` (45 modèles de commandes), `src/data/duels.ts` (7 duels, § 8 et § 9). Tout est vérifié par
`tests/unit/content.test.ts`, `tests/unit/duels.test.ts` et la partie simulée `tests/unit/playthrough.test.ts` (des trois actes).

---

## 1. Boucle de jeu

```
        ┌──────────── Atelier (repos) ◄──────────────┐
        │   +8 encre de la Source, nouveau jour       │
        ▼                                             │
     Leçons ──► Table à dessin ──► Lieux / énigmes ───┤
   (glyphes)    (esquisse gratuite,   (scènes à tags,  │
                 lancer = encre)       étoiles)        │
                     │                                 │
                     └──► Commissions du jour ─────────┤
                                (savoir, encre,        │
                                 matériaux)            │
     Récolte des lieux ──► Fabrication d’encre ────────┘
```

1. **Atelier** : Ysaline, Oriane et Tibo. On y suit les leçons, on y fabrique l’encre, on s’y repose.
2. **Leçons** : chaque glyphe est introduit par une leçon (observer → tracer → comprendre → appliquer).
   Les leçons sont gardées par le rang.
3. **Table à dessin** : le joueur compose un sceau (cercle, cœur, anneau, encre). L’**esquisse** est
   gratuite et lit le sceau en direct : stabilité point par point, puissance, durée, coût. Un **lancer**
   consomme l’encre.
4. **Lieux & énigmes** : chaque lieu propose des scènes systémiques (§ 3). On les résout avec n’importe
   quelle combinaison de sorts qui produit les bons états.
5. **Commissions** : trois commandes de villageois par jour, qui demandent un effet précis.
6. **Encre** : la réserve d’encre commune se recharge au repos et par la fabrication (matériaux récoltés
   une fois par jour et par lieu).
7. **Repos** : nouveau jour — +8 encre de la Source, récolte renouvelée, nouvelles commissions.

La boucle courte (une journée) dure 10 à 20 minutes : une leçon ou une énigme, deux ou trois commandes,
une récolte. La boucle longue est le fil des quêtes (§ 5).

---

## 2. Le système de magie

### 2.1 Anatomie d’un sceau

| Élément | Rôle |
|---|---|
| **Cercle** | capacité de l’anneau, stabilité de départ, bonus de puissance, multiplicateur d’encre |
| **Cœur** (centre) | élément porté (Feu, Eau, Vent, Pierre, Lumière, Sève, Givre) |
| **Anneau** (ordonné, cyclique) | formes, vecteurs, modulateurs, éventuel second cœur (avec Liaison) |
| **Encre** | bonus/malus de puissance et de stabilité |

| Cercle | Emplacements | Stabilité de base | Puissance | Encre | Rang |
|---|---|---|---|---|---|
| Simple | 3 | 90 | +0 | ×1 | 0 |
| Double | 5 | 90 | +1 | ×1,5 (arrondi au supérieur) | 2 |
| Étoilé | 7 | 85 | +2 | ×2 | 4 |

| Encre | Puissance | Stabilité |
|---|---|---|
| Commune | 0 | 0 |
| Argentée | +1 | −5 |
| Ambrée | 0 | +15 |
| Nocturne | +2 | −15 |

### 2.2 Lecture d’un sceau (`readSeal`, ordre exact)

1. **Structure.** Pas de cœur au centre → *incomplet*. Un glyphe non-cœur au centre → *échec*.
   Plus d’une forme → échec fatal (« formes rivales »). Un second cœur dans l’anneau sans Liaison → échec
   fatal ; deux cœurs dans l’anneau → échec fatal. Liaison sans second cœur → −5.
2. **Stabilité de départ** = cercle + encre + cœur + somme des stabilités intrinsèques des glyphes de l’anneau.
3. **Adjacences** (anneau cyclique ; un emplacement vide rompt l’adjacence) : harmonie **+8**, conflit **−15**.
4. **Le cœur voit tout l’anneau** (sans adjacence) : harmonie **+5**, tension **−10**.
   *L’Équilibre divise toutes les pénalités de conflit/tension par deux (arrondi supérieur).*
5. **Contradictions** : Amplifications empilées −10 par exemplaire en trop ; Amplification + Atténuation −10
   (et leurs apports de puissance s’annulent) ; Persistance + Éphémère −10 (durée brève) ; vecteur en double −5 ;
   Élan + Attraction −10 (les deux disparaissent) ; autre modulateur en double −5.
6. **Inversion** du cœur (Feu↔Givre, Lumière↔Ombre, Eau↔Sécheresse, Sève↔Flétrissure, Vent↔Calme,
   Pierre↔Effritement), **puis fusion** avec le second cœur : −10 si la fusion existe, −35 (dissonance) sinon.
   Eau + Vent donne Brume, ou **Tempête** sous Spirale.
7. **Puissance** = cercle + encre + cœur + modulateurs/formes/vecteurs (le second cœur ne s’additionne pas).
   **Durée** : bref par défaut ; Éphémère → instantané ; Persistance *ou* Ancrage → durable ;
   Persistance *et* Ancrage → permanent ; le Courant est au moins durable.
   **Encre** = somme des coûts × multiplicateur du cercle ; un glyphe maîtrisé (niveau 3) coûte 1 de moins (min. 1).
8. **Statut** : stabilité bornée à [0, 100]. **Stable ≥ 70**, **instable 40–69** (−1 puissance, mais le sort agit),
   **échec < 40** (l’encre est dépensée, rien ne se passe). Puissance minimale 1.

La **signature** (élément | forme | vecteurs | durée | ancré | seuil | miroir) identifie la *nature* d’un sort,
indépendamment de sa puissance : chaque signature nouvelle rapporte du savoir.

Quelques sceaux de référence (encre commune, cercle simple) — tous recalculés par les tests :

| Sceau | Stabilité | Puissance | Encre | Remarque |
|---|---|---|---|---|
| Flamme | 85 | 3 | 2 | le premier trait |
| Flamme · Rayon · Amplification | 83 | 5 | 5 | trois harmonies : l’anneau « parfait » du rang 0 |
| Onde · Rayon · Amplification | 83 | 4 | 5 | assez pour noyer un incendie (≥ 3) |
| Souffle · Ascension · Amplification | 75 | 4 | 5 | soulève un poids 4 |
| Souffle · Sphère · Ascension | 90 | 1 | 5 | sphère douce : n’ébranle pas le verre |
| Onde · Flamme · Liaison · Équilibre | 88 | 3 | 8 | Vapeur stable (sans Équilibre : 60, instable) |
| Flamme · Lueur · Liaison | 70 | 4 | 6 | Éclat, juste stable |
| Lueur · Persistance · Ancrage | 93 | 2 | 7 | lumière permanente |
| Souffle · Spirale · Rayon | 65 | 2 | 5 | voisins en conflit → trop faible pour arracher (≥ 3) |
| Souffle · Spirale · _ · Rayon (double) | 80 | 4 | 8 | le vide sépare les rivaux |

### 2.3 Le monde réagit : tags et règles

Une scène est un ensemble d’**entités** (zone *proche*/*loin*, poids, tags). Un sort lancé produit un effet ;
chaque cible passe par la liste des règles (règles propres à l’énigme d’abord, puis règles globales de
`src/data/reactions.ts`). **La première règle qui correspond s’applique** ; les règles de vecteur portent
`continue` pour que l’effet élémentaire s’applique aussi.

- **Portée** : *Contact* → entités proches ; *Sphère* → **toutes** les entités proches à la fois (jamais le
  joueur) ; *Rayon / Rempart / Courant* → n’importe quelle entité visible ; *Miroir* → le joueur.
- **Vecteurs** : Ascension (vent seulement) soulève un `lourd` si puissance ≥ poids ; Élan repousse un
  `mobile` au loin ; Attraction le rapproche ; Spirale (vent, ≥ 3) arrache un `fixe` + `arrachable`.
- **Seuils de puissance** : incendie ≥ 3, liane ≥ 3, sécher du bois mouillé par le feu ≥ 4, pont ≥ 3 (4 pour
  les racines), objet `fragile` brisé à ≥ 5 (n’importe quel sort).
- **Durées** : conserver par le froid demande *durable* ; la lanterne éternelle demande *permanent* ;
  le cristal ne prend sur un socle que s’il dure.
- **L’Interdit** : un effet *ancré* sur une entité `vivant` ne s’applique pas, le moteur marque une
  **transgression** (2ᵉ étoile perdue, découverte « Le Premier Interdit »).
- **Découvertes** : chaque règle nommée (`discovery`) déclenchée pour la première fois s’inscrit au carnet.

Mécanismes locaux introduits par les énigmes (préfixés par l’id de l’énigme) :

| Mécanisme | Énigmes | Règle |
|---|---|---|
| **Sceau gris des Ratureurs** | bief, meule, ronces, mur d’eau | boit tout sort ; seule la lumière (≥ 2) le dissout |
| Braises noyées | feu de fenil | l’eau éteint des `braise` |
| Ronces gorgées de sève | ronces grises | le feu les fait fumer ; ≥ 4 les sèche ; il faut sécher avant de brûler |
| Sphère et verre | volière | une Sphère de puissance ≥ 2 brise le `fragile` |
| Roue grippée | roue à aubes | le Courant ne la fait pas tourner tant qu’elle est `grippe` |
| Relancer une roue | bief | l’Élan (puissance ≥ poids 3) relance une `roue-eau` |
| Vase gelée / croûtée | mur d’eau | le givre ou un vent ≥ 3 rendent la `boue` praticable |
| Manteau de brume | guetteur gris | la Brume renvoyée sur soi dissimule |

### 2.4 Étoiles

1 étoile : résolu. 2 : sans lancer en échec ni transgression. 3 : encre dépensée ≤ `parInk`.
Le `parInk` est souvent **plus bas que la solution de référence** : il signale qu’il existe une voie plus
élégante (Vapeur instable, geler plutôt qu’assécher, Flamme qui porte l’Élan…).

---

### 2.5 Artisanat (jalon 0.2)

| Règle | Effet chiffré | Où |
|---|---|---|
| Tête du sceau | pénalité de stabilité du glyphe nord ÷ 2 (arrondi inférieur) ; vecteur en tête l’emporte sur son contraire | `spell.ts` |
| Ligature `a+b` | 2 glyphes non-cœurs dans un emplacement, adjacents entre eux ; +1 encre, −5 stabilité ; forgée au rang 2 avec deux glyphes « étudiés » pour 4 encres | `spell.ts`, `game.ts` |
| Faveur du jour | cœur (central ou lié) favorisé par la météo : +10 stabilité, −1 encre ; ignorée en leçon | `data/weather.ts` |
| Outils | calame : formes −1 encre ; compas : +5 sur cercle ≥ 5 ; diapason : +5 sans conflit ; bocal : +4 encre par recette commune ; pierre à encre : +3 au repos ; loupe : indices du carnet | `data/tools.ts` |
| Virtuosité | défi par glyphe au niveau 3 ; réussi → niveau 4 : +3 stabilité par glyphe virtuose dans le sceau | `data/mastery.ts` |

Toutes ces règles sont **monotones** (elles ne retirent jamais de puissance ni n’ajoutent de coût imprévu au joueur, la ligature étant un choix explicite) : les solutions de référence des énigmes, des défis et des commandes restent valides.

## 3. Énigmes

Principes : 2 à 4 entités, 1 à 3 objectifs, plusieurs solutions, au moins une fausse piste instructive.
Les énigmes d’une quête ne se jouent jamais dans le lieu que cette quête débloque.

| # | id | Lieu | Rang | Glyphes (réf.) | Idée | Autres voies / pièges |
|---|---|---|---|---|---|---|
| 1 | `p-premieres-lueurs` | atelier | 0 | flamme, rayon | Contact vs Rayon | ne pas brûler les parchemins |
| 2 | `p-fagots-trempes` | brumeval | 0 | souffle, flamme, rayon | sécher avant d’allumer | Flamme amplifiée (≥ 4) sèche aussi |
| 3 | `p-feu-de-fenil` | brumeval | 0 | onde, rayon, amplification | seuil de puissance 3 | le Souffle attise les braises |
| 4 | `p-margelle` | atelier | 0 | onde, souffle, rayon | laver, abreuver, attiser | brasero : Souffle ou Flamme |
| 5 | `p-saule-grimpant` | lisière | 1 | onde, sève, ascension, ampli., rayon | eau → germe → liane | graine sèche ; liane faible (2 < 3) |
| 6 | `p-filet-du-heron` | étang | 1 | souffle, ascension, ampli., lueur, rayon | puissance vs poids | Ascension seule : « frémit » |
| 7 | `p-bief-detourne` | brumeval | 1 | souffle, élan, roche, lueur, rayon, ampli. | sceau gris, ordre des opérations | Flamme porte l’Élan (par) |
| 8 | `p-meule-chantante` | moulin | 1 | lueur, roche, sphère, rayon | Sphère économe après dissolution | Sphère avant la lumière : bue |
| 9 | `p-oiseaux-de-papier` | atelier | 1 | souffle, sphère, ascension | Sphère douce | Sphère amplifiée brise la fiole |
| 10 | `p-ronces-grises` | lisière | 1 | souffle, flamme, lueur, rayon | sécher puis brûler, viser juste | Sphère de feu brûle la haie (sauf mouillée) |
| 11 | `p-glaciere` | moulin | 2 | givre, sphère, persistance, flamme | froid durable | la Sphère éteint le four : rallumer coûte moins |
| 12 | `p-roue-a-aubes` | moulin | 2 | onde, flamme, liaison, équilibre, courant, souffle | dégripper puis entraîner | Vapeur instable plus économe |
| 13 | `p-eboulis-de-tharn` | carrière | 2 | souffle, élan, ampli., roche, rempart, lueur, rayon | pousser, ponter, éclairer | pont de glace, pont de racines |
| 14 | `p-gue-du-confluent` | étang | 2 | givre, onde, rayon, attraction | **trois traversées** | pont de pierre, liane ; l’Élan éloigne |
| 15 | `p-mecanisme-du-phare` | phare | 2 | lueur, miroir, onde, flamme, liaison, équilibre, rayon | Miroir, Vapeur | lanterne à huile : Flamme |
| 16 | `p-mur-d-eau` | étang | 2 | roche, rempart, givre, lueur, rayon | barrer un passage | Rempart de Glace ; vent ≥ 3 sur la vase |
| 17 | `p-pieux-gris` | carrière | 3 | souffle, spirale, rayon, roche | séparer les rivaux dans le double cercle | Spirale+Rayon voisins : instable |
| 18 | `p-feu-eternel` | phare | 3 | lueur, persistance, ancrage, rayon, roche, liaison | permanent + cristal | — |
| 19 | `p-guetteur-gris` | archives | 3 | lueur, inversion, miroir, onde, rayon | Ombre sur soi | manteau de brume ; la Lumière sur soi trahit |
| 20 | `p-salle-des-sceaux` | archives | 3 | onde, inversion, flamme, lueur, liaison, persistance, ancrage | purifier sans ancrer | geler le bassin (par) ; ancrer sur le héron = Interdit |

Récompenses : 15 à 35 de savoir selon la difficulté, plus encre ou matériaux du lieu.

---

## 4. Économie

### 4.1 Encre

- **Esquisse gratuite**, **lancer payant** : chaque lancer (table à dessin, énigme, commission) consomme
  `inkCost` dans la réserve d’encre commune ; les encres spéciales consomment un flacon.
- **Repos** : +8 encre de la Source, nouveau jour (récolte et commissions renouvelées).
- **Fabrication** : `r-commune` (2 noix de galle + 1 suie → 12), `r-commune-fine` (rang 1, + plume de héron → 24),
  `r-ambree` (rang 1, flacons +15 stabilité), `r-argentee` (rang 2), `r-nocturne` (rang 3).
- **Récolte** quotidienne par lieu : la journée type (atelier + Brumeval) rapporte 2 suie + 3 noix, soit
  ≈ 12 à 18 encre de plus par jour avec la fabrication.
- Les énigmes ont leur propre **budget** (`inkBudget`) : c’est la contrainte qui fait réfléchir, pas la
  réserve. Les budgets valent 1,5 à 2× la solution de référence : on a droit à deux ou trois erreurs.
- La **maîtrise** (glyphe niveau 3) baisse le coût de chaque glyphe de 1 : l’usage répété est récompensé.

### 4.2 Savoir

| Source | Valeur |
|---|---|
| Leçons | 10–14 (rang 0), 16–18 (rang 1), 20–22 (rang 2), ≈ 24–26 (rang 3) |
| Énigmes | 15–35 (somme : 481) |
| Quêtes principales | 20–50 (somme : 335) |
| Quêtes secondaires | 20–32 (somme : 342) |
| Découverte de réaction | 5 |
| Nouvelle signature de sort | 3 |
| Commission | 6–12 |

Seuils de rang : 40 / 120 / 240 / 420. Le test « progression » vérifie que **le contenu de chaque palier suffit
seul** (leçons + énigmes + quêtes, sans compter découvertes, signatures ni commissions) à atteindre le rang
suivant. Exemple au palier 0 : 48 (leçons) + 68 (énigmes) + 125 (quêtes) ≫ 40.

**Constat** : le savoir est abondant ; ce sont les **leçons** (prérequis + garde de rang) et les **quêtes**
qui rythment réellement la progression. C’est volontaire (aucun blocage possible), mais le rang 4 (420) sera
probablement atteint avant la fin de l’acte 1 par un joueur complétiste. Si l’on veut réserver le Cercle
étoilé à l’acte 2, deux leviers : relever le seuil du rang 4, ou garder la Cime derrière un drapeau de fin
d’acte (`fin-acte-1`) en plus du rang.

---

## 5. Progression

### 5.1 Fil principal

| Quête | Ch. | Débloque | Exige (extraits) |
|---|---|---|---|
| `q1-bienvenue` | 1 | — | `intro-vue` ; leçon du premier trait ; une Flamme ; sauvegarder un sort |
| `q1-premieres-commandes` | 1 | lisière, étang | Rayon, Onde/Souffle ; énigmes 1–2 ; 2 commandes |
| `q1-la-source` | 1 | — | Amplification ; énigmes 3–4 ; Onde ≥ 4 ; **rang 1** |
| `q2-la-roue-arretee` | 2 | moulin | `chapitre-2` ; Roche/Lueur, Élan ; énigme 7 |
| `q2-pierre-qui-chante` | 2 | carrière | Sève, Sphère ; énigme 8 |
| `q2-ronces` | 2 | — | énigme 10 ; Sève atténuée (puissance ≤ 1) ; **rang 2** |
| `q3-le-phare-eteint` | 3 | phare | `chapitre-3` ; Givre, Cercle double, Attraction ; énigme 14 ; Lueur durable |
| `q3-sous-les-eaux` | 3 | archives | Liaison, Rempart ; énigmes 15–16 |
| `q3-la-plume-grise` | 3 | — | **rang 3** ; Inversion, Ancrage ; énigmes 19–20 |

Les drapeaux de chapitre sont posés par les scènes de fin de quête (`src/data/story.ts`).

### 5.2 Quêtes secondaires

`qs-encre-de-galle` (fabrication), `qs-carnet-de-tibo` (5 découvertes), `qs-commandes-du-val` (6 commandes),
`qs-saule-de-jessamine`, `qs-filet-du-passeur`, `qs-encre-fine` (encre fine + ambrée), `qs-belle-ouvrage`
(3 sceaux de stabilité ≥ 95, grimoire), `qs-voliere-de-tibo`, `qs-glaciere`, `qs-grain-de-la-vallee`,
`qs-veine-d-argent` (encre argentée), `qs-pieux-gris`, `qs-feu-eternel`.

### 5.3 Garde-fous vérifiés par les tests

- une énigme de quête n’est jamais dans un lieu encore verrouillé à ce moment-là ;
- ses glyphes sont enseignés par des leçons exigées par la quête ou ses prérequis ;
- une quête principale n’exige une leçon de rang r qu’après un objectif « rang ≥ r » ;
- les 4 premières énigmes n’utilisent que flamme, rayon, onde, souffle, amplification ;
- le cercle double n’apparaît qu’à partir du rang 2 ;
- chaque énigme est référencée par une quête.

---

## 6. Rejouabilité

- **Commissions quotidiennes** : 27 modèles, 3 tirés par jour parmi ceux dont les glyphes sont connus ;
  puissance variable (`powerRange`). Les exigences récompensent la maîtrise plutôt que la force brute :
  encre plafonnée (défi d’Oriane), stabilité minimale (vitraux à 100, Vapeur à 80), puissance *maximale*
  (farine, veilleuse), durées (instantané, durable, permanent), Miroir, Seuil, Ancrage.
- **Étoiles** : la 3ᵉ étoile demande souvent une autre solution que l’évidente.
- **Solutions multiples** : chaque énigme en documente au moins une alternative en commentaire.
- **Signatures & carnet** : une cinquantaine de réactions (48 globales, 6 locales, plus le Premier Interdit) à découvrir, et des dizaines de signatures de
  sorts ; c’est le moteur de l’expérimentation libre à la table à dessin.

---

## 7. Points moteur signalés (non modifiés)

1. **`cache` est inatteignable** : `reachable()` exclut les entités `cache` non `revele`, y compris pour la Sphère.
   Les règles `lumiere-revele`, `vent-dissipe` (qui retire `cache`) et `vent-poussiere` ne peuvent donc jamais
   s’appliquer à une entité cachée. Suggestion : laisser les formes de zone (Sphère) et la Lumière atteindre les
   entités cachées, ou n’exclure `cache` que de l’affichage des cibles. Aucune énigme n’utilise `cache`.
2. **Le Seuil n’a pas de prise dans les règles** : `ReactionRule` n’a pas de critère `triggered`. Le Seuil n’est
   utilisable qu’en commission (`triggered: true`). Suggestion : ajouter `triggered?: boolean` à `ReactionRule`
   (pièges, portes de Seuil des Archives).
3. **Pas de `maxPower` dans `ReactionRule`** : impossible d’exprimer « une Sève atténuée calme la pousse » dans une
   scène ; l’objectif est porté par la quête (`cast` avec `maxPower`).
4. Les conflits ne jouent qu’entre glyphes **adjacents** (le commentaire de `GlyphDef.conflicts` dit « adjacents ou
   co-présents ») ; c’est un levier pédagogique intéressant (énigme des pieux gris), à documenter côté grimoire.
5. Lieux et commissions : rien n’indique que les commandes soient filtrées par lieu débloqué ; le contenu
   respecte la convention « rang 0 = atelier/Brumeval », mais un filtre moteur serait plus sûr.
6. `fragile-brise` (puissance ≥ 5, tout élément) s’applique avant toute autre règle et l’arrête : un objet fragile
   ne peut plus recevoir d’autre effet au même lancer. C’est voulu, mais c’est rarement atteignable (5 de puissance) ;
   les énigmes utilisent une règle locale pour le piège de la Sphère.

---

## 8. Acte 2 — « La Cime des Vents » (jalon 0.3)

Contenu livré : **12 énigmes** (4 par lieu), **5 duels** (`src/data/duels.ts`), **9 quêtes principales** et
**6 secondaires**, **10 modèles de commandes**. Vérifié par `tests/unit/content.test.ts` et
`tests/unit/duels.test.ts`.

### 8.1 Systèmes exploités

| Système | Ce que les énigmes en font |
|---|---|
| **Écho** (son) | distraire un guetteur à distance ; sonder un creux en **Sphère** (la Sphère baigne aussi le caché) ; briser un sceau de silence (`scelle-son`, puissance ≥ 3). Piège récurrent : un son fort réveille, fait fuir, ou déclenche une alarme. |
| **Résonance / Chant** (fusions) | la Résonance fait tomber ce qui est fissuré — à viser, sinon le surplomb tombe avec ; le Chant apaise une bête (et le Dormeur). |
| **Silence** (Écho inversé) | faire taire une cloche d’alarme *avant* qu’elle sonne ; sur soi (Miroir) en commande. |
| **Voile** | effrayer sans blesser (faux incendie, fausse avalanche par règle locale `illusory`), leurrer une bête hors de portée d’une Sphère, tromper un `credule`, se déguiser (Voile + Miroir). Une vraie Flamme, elle, **blesse** (règles locales `…-blesse`). |
| **Mémoire** (`recall`) | même effet nécessaire deux fois, budget plus serré que deux lancers (le test le prouve en retirant la Mémoire). |
| **Temps** (`pending`, `wait`) | l’effet différé arrive **après** le lancer suivant : on prépare l’amont, on ouvre l’aval, l’eau arrive « ensemble » ; ou l’on trace le dégel et l’on **laisse passer le temps**. |
| **L’Interdit** | le flanc du Dormeur : un sceau de pierre ancré fermerait la plaie pour toujours — c’est la transgression. Il faut soigner (Sève + Persistance) et bercer (Chant). |

### 8.2 Énigmes

| id | lieu | mécanique principale | autres voies |
|---|---|---|---|
| `p-guetteurs-du-col` | col | Écho à distance, Voile (faux feu), Silence sur l’alarme | 2 Échos (par), Brume, fausse avalanche |
| `p-eboulis-du-col` | col | Résonance visée (pas en Sphère : le surplomb), pont de pierre | Effritement, pont de glace |
| `p-paroi-creuse` | col | Sphère d’Écho douce (sonde le creux), Écho fort pour le sceau de silence | Chant d’abord, puis Sphère forte |
| `p-bouquetin-du-col` | col | Voile qui leurre une bête, Givre sur le torrent | Chant |
| `p-armoires-scellees` | monastère | **Mémoire** : un Écho fort rappelé sur la 2e armoire ; ne pas réveiller Gaspard | encre argentée |
| `p-scriptorium-de-nuit` | monastère | Voile + Miroir (déguisement), Silence, Lueur | — |
| `p-clepsydre` | monastère | **Temps + attendre** : dégel différé, puis Courant | Flamme sans Temps |
| `p-registre-de-fondation` | monastère | **Mémoire** (lumière forte deux fois), sceau gris renforcé, Voile sur un crédule | encre argentée |
| `p-vannes-de-la-cime` | cime | **Temps** « ensemble » : Courant différé, puis Élan | Élan puis Courant |
| `p-harpe-des-vents` | cime | Chant puis Sphère d’Écho (cristaux), l’aigle ne doit pas fuir | leurre (par), Résonances visées |
| `p-chiens-gris` | cime | **Mémoire** : Chant en Rayon (cercle double) rappelé | — |
| `p-coeur-du-dormeur` | cime | **Interdit** : soigner sans ancrer ; Chant ; vasque | — |

Récompenses : 30–45 savoir (le Dormeur, 45). Le col n’exige ni Mémoire ni Temps (chapitre 4).

### 8.3 Duels

Le moteur (`src/core/duel.ts`) est déterministe : contre (COUNTERS, puissance ≥), contre parfait (stabilité ≥ 90),
renvoi (Miroir), parade (Rempart, sauf Spirale), leurre (Voile, une fois), garde (Temps), mémoire.

| id | lieu | Résolution / Concentration | identité |
|---|---|---|---|
| `d-oriane` | atelier | 3 / 10 | amical, lectures visibles, Feu/Eau/Vent/Pierre |
| `d-sentinelle` | col | 4 / 12 | Écho, Silence, Résonance, Chant, vent du col |
| `d-copiste-gris` | monastère | 4 / 12 | 4 lectures voilées sur 5 : il faut lire le dessin (Inversions) |
| `d-gardien-cime` | cime | 4 / 13 | 2 sceaux différés qui tombent avec le suivant ; Spirale (aucun Rempart) → il faut une **garde** |
| `d-plume-grise` | cime | 5 / 14 | final : 6 sceaux, 6 éléments, voilés et différé |

Preuve par test, pour chaque duel : un joueur qui ne connaît que l’acte 1 + `requiresGlyphs` et répond par un
contre-sceau trouvé par le solveur **gagne** (sans perdre de Concentration), un joueur qui laisse tout passer
**perd** par épuisement. Les textes désarment, ne blessent jamais.

### 8.4 Quêtes

Fil principal : `q4-depart` (`chapitre-4`, leçon `l-echo-voile`, débloque `col`) → `q4-guetteurs` (2 énigmes du col)
→ `q4-le-col` (`l-duel`, duel `d-sentinelle`, débloque `monastere`) → `q5-copistes` (`chapitre-5`,
`l-memoire-temps`, lancers `memorized` et `delayed`) → `q5-registre` (2 énigmes à Mémoire) → `q5-pages-raturees`
(duel `d-copiste-gris`, débloque `cime`) → `q6-ascension` (`chapitre-6`, 2 énigmes + duel `d-gardien-cime`) →
`q6-le-dormeur` (l’Interdit + **rang 4**) → `q6-plume-grise` (duel final). Savoir 45–70 par quête.

Secondaires : `qs-revanche-d-oriane` (duel amical, rejouable), `qs-harde-du-col` (Écho et Voile au col),
`qs-encres-qui-vieillissent` (fabriquer une nocturne, la laisser s’apaiser, lancer puissant **et** sûr),
`qs-cloches-du-monastere` (scriptorium, clepsydre), `qs-chant-du-col` (virtuosité : Chant de stabilité ≥ 85,
Résonance ≥ 4 — les ligatures et la virtuosité y aident), `qs-chiens-gris`.

### 8.5 Économie

- Acte 1 seul (leçons + énigmes + quêtes, sans commandes) : **1404** savoir — le rang 4 (1600) reste hors de portée.
- Disponible avant l’objectif « rang 4 » de `q6-le-dormeur` : **≈ 2725** (sans commandes ni découvertes) : le rang 4
  tombe naturellement au chapitre 5. Les deux bornes sont vérifiées par test.
- Commandes d’acte 2 : 10–12 savoir, matériaux rares (argent, pierre de lune) pour l’argentée et la nocturne.

### 8.6 Points moteur signalés — résolus

1. **Le Temps est désormais nécessaire là où il le faut.** Le moteur gère des **signaux d’instant** (`ReactionRule.pulse` / `requiresPulse`) : posés pour toute la scène, ils ne durent que le temps d’un lancer, effets différés compris. Une règle peut donc exiger que deux effets arrivent **ensemble**, ce que seul le Temps permet. `p-vannes-de-la-cime` l’exige ; le test prouve que la même suite sans Temps échoue dans les deux ordres. `p-clepsydre` garde un Temps facultatif et exerce l’étape `wait`.
2. La partie simulée (`tests/unit/playthrough.test.ts`) couvre maintenant les actes 1 **et** 2 : leçons, énigmes, duels (un contre-sceau est cherché à chaque passe), quêtes, jusqu’au drapeau `fin-acte-2`.

---

## 9. Acte 3 — « Le Nouveau Pacte » (jalon 0.5)

Contenu livré : **9 énigmes** (3 par lieu), **2 duels**, **8 quêtes principales** et **5 secondaires**, **8 modèles
de commandes**. Le Cercle étoilé (rang 4 : 7 emplacements, +2 puissance, encre ×2) entre dans les solutions.

### 9.1 Trois lieux, trois identités

| Lieu | Identité | Règle locale récurrente |
|---|---|---|
| **Hameaux gris** | l’encre grise, sans Source, qui **pâlit** ; ce qu’elle tient tombe si on l’efface | *prendre le relais avant d’effacer* (`tenu-gris`), ou préparer la relève sans rien effacer (Seuil) |
| **Concile** | convaincre, désamorcer, révéler | un Chant qui **ne force pas** (puissance ≥ 5 = un ordre : `braque`) ; un Voile sur un maître le rend sourd (`trompe`) ; un piège se **lit** (le contraire de son cœur) ; les illusions se défont à la lumière ou à l’oreille |
| **Source** | la sève **respire** ; le premier sceau renvoie tout ce qu’on lui impose | deux effets **ensemble** (`pulse` / `requiresPulse` : Temps, ou une Sphère qui traverse la sève), une porte qu’on ouvre (Seuil), une réponse (Miroir), un sceau qui ne tremble pas (Équilibre) |

### 9.2 Énigmes

| id | lieu | mécanique | piège / tentation |
|---|---|---|---|
| `p-mur-de-la-bergerie` | hameaux | relais (Pierre durable) **puis** Lumière ; Chant | effacer d’abord : le mur s’effondre |
| `p-if-des-hameaux` | hameaux | ancrer dans la **borne** et défaire le gris **au même instant** (Lumière différée) ; Sève | **ancrer dans l’if vivant** (Premier Interdit) ; sans Temps la passerelle tombe |
| `p-veilleuses-grises` | hameaux | Lueur à **Seuil** + Persistance, **Mémoire** (cercle double) rappelée | une Lumière sans Seuil efface leur encre |
| `p-crue-peinte` | concile | révéler l’illusion ; Chant en Rayon, puissance ≤ 4 | Chant amplifié (braque) ; Voile (trompe) |
| `p-coffres-pieges` | concile | lire les Seuils gris (Eau contre Flamme, Feu contre Givre) ; démasquer le faux coffre (Écho) | une Sphère désamorce l’un et déclenche l’autre |
| `p-voix-des-fondateurs` | concile | Chant à Seuil **durable** porté au loin : le **Courant** fait les deux ; **Mémoire** | sans Seuil ou bref : rien ; sans Mémoire : hors budget |
| `p-nappe-qui-respire` | source | Eau à Seuil **différée** qui arrive quand l’Écho fait monter la sève | **ancrer dans la nappe** ; Écho différé (mauvais ordre) ; Givre (fige) |
| `p-premier-sceau` | source | une **Sphère** de Lumière persistante traverse la sève puis le sceau (« ensemble » sans Temps) | Rayon : renvoyé ; Éclat : blesse la sève |
| `p-accord-de-la-source` | source | **Cercle étoilé indispensable** : Chant + Miroir + Seuil + Temps + Persistance + **Équilibre** (7), puis l’offrande | sans Équilibre : instable, puissance 4 < 5 ; sans Temps : jamais ensemble |

Savoir 42–58. Deux énigmes font de l’**ancrage dans un vivant** la tentation (l’if, la nappe) ; les tests prouvent la
transgression, et que la bonne voie est d’ancrer dans la pierre — ou de ne rien ancrer du tout.

### 9.3 Duels

| id | lieu | Résolution / Concentration | identité |
|---|---|---|---|
| `d-hameau` | hameaux | 5 / 12 | « Le berger gris » : cinq **Inversions** (Flétrissure, Effritement, Sécheresse, Calme différé, Silence en Sphère voilé) |
| `d-grand-archiviste` | concile | 6 / 14 | Mathurin Lescure : le **second ancrage** (Roche ancrée permanente), Givre différé, Ombre et Glace voilées, **Résonance voilée et différée**, Embrasement 5 |

Même preuve que pour l’acte 2 : un joueur qui lit et contre gagne, un joueur qui laisse passer perd.

### 9.4 Quêtes

Fil principal (savoir 55–80) : `q7-retour` (`chapitre-7`, Écho à Seuil, débloque `hameaux`) → `q7-hameaux-gris` (2 énigmes +
`d-hameau`) → `q7-la-voix-de-jessamine` (veilleuses, Chant en Courant, débloque `concile`) → `q8-concile` (`chapitre-8`,
2 énigmes) → `q8-le-grand-archiviste` (énigme + duel) → `q8-sept-mains` (objectif `flag: sept-mains`, débloque `source`) →
`q9-la-source` (`chapitre-9`, 3 énigmes) → `q9-le-pacte` (leçon `l-pacte`, objectif `flag: sceau-final-trace`).

Secondaires : `qs-encre-grise` (Galoche : ambrée + veilleuse à Seuil), `qs-sonneur-des-hameaux` (Aubin : Silence différé,
Chant en Sphère sûr), `qs-ecole-d-oriane` (Chant ≥ 90, déguisement), `qs-registres-de-basile` (Lumière mémorisée, Écho
à Seuil), `qs-dernier-carnet-de-tibo` (Écho sur soi, à Seuil).

Commandes : relève des lampes grises, murets (Roche durable), agnelage (Chant en Sphère), plaidoirie (Chant doux),
Voiles du Concile, greffier (Écho mémorisé), offrande (Onde à Seuil différée), écoute (Écho sur soi, stabilité ≥ 90).

### 9.5 Partie simulée

`tests/unit/playthrough.test.ts` joue les trois actes : à chaque scène à choix il prend une option (en alternant),
choisit sept mains, trace le pacte consenti de référence au Cercle étoilé, puis vérifie `fin-acte-3`, `pacte-consenti`,
zéro transgression, l’épilogue composé, et que toutes les énigmes, duels et leçons sont faits. Des « ponts » posent un
drapeau de chapitre seulement si aucune scène de `story.ts` ne le pose (inactifs avec le contenu actuel).

### 9.6 Points signalés (non modifiés)

1. `src/data/story.ts` : l’id `s-fin-la-source` est **en double** (acte 1, fin de `q1-la-source`, et acte 3, fin de
   `q9-la-source`). `sceneById` garde la seconde : `chapitre-2` n’est jamais posé et la partie bloque à
   `q2-la-roue-arretee`. Il faut renommer la scène de l’acte 3 (test « ids de scènes uniques »).
2. Les règles d’énigme ne peuvent pas lire la **stabilité** d’un effet : pour exiger l’Équilibre, `p-accord-de-la-source`
   s’appuie sur la puissance (un sceau instable perd 1). Une condition `minStability` dans `ReactionRule` serait plus directe.

---

## 10. Feuille de route

### Systèmes à explorer après l’acte 3

- **Énigmes en plusieurs tableaux** (une glace qui fond au fil des jours) ; durées *bref / durable / permanent* sur plusieurs jours.
- **Météo de la Cime** : vent `venteux` permanent qui dévie les Rayons ; le Calme (Vent inversé) devient une clef.
- **Conséquences des choix** dans les énigmes : `plume-rendue`, `verite-repandue` ou les mains choisies pourraient ouvrir
  des variantes (Isaure aide aux Hameaux, Tibo à la Source).
- **Duels avancés** : adversaires qui lisent tes contres (adaptatifs mais déterministes), duels en équipe avec Oriane.
- **Atelier du joueur** : enseigner à son tour à Tibo — écrire des leçons en composant des sceaux d’exemple.
- **Commissions à chaîne** et économie de village visible sur la carte ; **mode défi** (« sans Rayon », « encre ≤ par − 2 »).

### Systèmes transverses

- Compréhension niveau 2 → 3 rendue visible (le grimoire montre l’économie de la maîtrise).
- Encres spéciales comme vrais choix d’énigme (l’argentée ouvre déjà des voies alternatives à la Mémoire).
- Carnet d’expériences illustré : chaque découverte a sa vignette et un « pourquoi » écrit par Tibo.
