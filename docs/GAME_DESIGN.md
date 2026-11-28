# Game design — L’Atelier des Sceaux

Document du siège **Game design** du conseil. Il décrit la boucle de jeu, le système de magie
tel que le moteur le calcule réellement (`src/core/spell.ts`, `src/core/world.ts`), l’économie,
la progression, la rejouabilité, puis la feuille de route des actes 2 et 3.

Contenu livré : `src/data/puzzles.ts` (20 énigmes), `src/data/quests.ts` (9 quêtes principales,
13 secondaires), `src/data/commissions.ts` (27 modèles de commandes). Tout est vérifié par
`tests/unit/content.test.ts`.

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

## 8. Feuille de route (actes 2 et 3)

### Acte 2 — La Cime des Vents (rang 4)

- **Cercle étoilé** (7 emplacements, ×2 encre) : énigmes à deux fusions séquentielles, sceaux à double
  vecteur (Ascension + Élan : trajectoires).
- **Énigmes en plusieurs tableaux** : une scène persistante sur plusieurs jours (une plante qui pousse, une
  glace qui fond au soleil) ; les durées *bref / durable / permanent* prennent tout leur sens.
- **Météo de la Cime** : vent `venteux` permanent qui dévie les Rayons ; le Calme (Vent inversé) devient une clef.
- **Le sommeil sous la Cime** : un gardien ancien qui ne se lit qu’en « déchiffrant » des sceaux inconnus —
  mini-jeu de lecture inverse (on voit l’effet, on reconstruit le sceau).
- **Seuil** : règles déclenchées (`triggered`) pour pièges et serrures, une fois le moteur étendu.

### Acte 3 — L’Ordre et les Ratureurs

- **Choix moral sur les Interdits** : la Plume Grise propose des sceaux « libérés » ; accepter ouvre des
  solutions puissantes mais marque le carnet (fin alternative), refuser demande plus d’ingéniosité.
- **Duels de sceaux** contre des Ratureurs : tour par tour déterministe, chaque sceau répond à l’autre
  (Inversion contre élément, Rempart contre Rayon) ; aucune part de hasard, tout est prédictible.
- **Atelier du joueur** : enseigner à son tour à un apprenti (Tibo) — le joueur écrit des « leçons » en
  composant des sceaux d’exemple ; évaluation de la clarté (stabilité, coût).
- **Commissions à chaîne** : une commande en appelle une autre (le forgeron, puis le meunier qui dépend de
  ses outils), économie de village visible sur la carte.
- **Mode défi** : chaque énigme rejouable avec contraintes (« sans Rayon », « cercle simple seulement »,
  « encre ≤ par − 2 »), classement personnel des signatures découvertes.

### Systèmes transverses

- Compréhension niveau 2 → 3 rendue visible (le grimoire montre l’économie de la maîtrise).
- Encres spéciales comme vrais choix d’énigme (l’ambrée rend stable une Vapeur sans Équilibre ; la nocturne
  donne la puissance d’un incendie à un cercle simple).
- Carnet d’expériences illustré : chaque découverte a sa vignette et un « pourquoi » écrit par Tibo.
