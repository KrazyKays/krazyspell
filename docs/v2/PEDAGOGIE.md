# Pédagogie & progression — refonte v2

Siège **Pédagogie & progression** du conseil. Ce document construit sur `docs/v2/BRIEF.md` et suit les
arbitrages de `docs/v2/CONSEIL.md` (§ 2, § 2 bis, A1–A32), qui font autorité. **Public tranché par le porteur
(Q2, A12) : adultes, joueurs occasionnels à réguliers** ; le jeu reste accessible aux adolescents sans les
viser. Glyphes, grammaire, coûts et énigmes sont ceux de `docs/v2/MAGIE.md` ; personnages et vocabulaire
diégétique ceux de `docs/v2/UNIVERS.md` (valables si Q1 = *Les Arpenteurs* ; sinon, lire « la
démonstratrice », « l’expérimentateur », etc.).

Conventions : grille **9×9** (A1), colonnes a–i, lignes 1–9 ; notation de MAGIE.md (`○n` contour de n cases,
`[Feu²]` glyphe Feu de force 2, `→E 3` flèche vers l’est de 3, `∩` chevauchement). L’encre est donnée en
gouttes pour la conception ; à l’écran, elle est une **jauge** (A15). **Tracé-type** = sort connu et nommé ;
**mode timbre** = ex-« mode tampon » (A5, A16). Désaccords signalés **[Désaccord]**, demandes aux autres
sièges **[→ Siège]**. La section 12 récapitule la relecture croisée.

---

## 0. Ce que la v1 nous apprend

La v1 (`docs/PEDAGOGY.md`, `src/data/lessons.ts`, `src/data/mastery.ts`) avait une pédagogie solide sur le
papier : une notion par leçon, erreur explicable, réinvestissement, maîtrise par l’usage. À ne pas reconduire :

| Constat v1 | Conséquence | Correction v2 |
|---|---|---|
| Leçons en 5 étapes fixes (dialogue → observe → trace → **quiz** → défi), 18 leçons, 28 glyphes | Rythme scolaire ; quiz hors situation ; vocabulaire trop large | Cours de 2-4 min sans quiz ; 14 glyphes ; l’évaluation est dans les situations |
| La fiche du glyphe dit ce qu’il fait | Le savoir est dans l’interface | Patrons muets ; légende du carnet remplie par le joueur ; le jeu valide, il n’énonce pas |
| Maîtrise = nombre de lancers réussis | Un lancer tâtonné compte autant qu’un lancer prévu | Maîtrise = réussite **sans étayage, en contexte nouveau, espacée** (§ 6) |
| Matière transférable = calcul de stabilité | Compétence propre au jeu, peu satisfaisante à comprendre | Géométrie intuitive et démarche expérimentale : des choses qu’on a plaisir à *voir* (§ 1) |

À récupérer : « l’erreur est une lecture », la vérification automatique que chaque défi est soluble avec les
seuls glyphes garantis (`lessons.test.ts`, prolongé par le solveur de PROTOTYPE § 5.3), « une notion nouvelle
à la fois ».

---

## 1. Objectifs : le plaisir de comprendre

### 1.1 Position

Le jeu n’est pas un jeu éducatif : il se range près d’*Euclidea*, *Outer Wilds*, *Chants of Sennaar*. Son
objectif « éducatif » est le **plaisir de comprendre** : le moment où une règle cachée devient évidente, où
l’on voit pourquoi la bande coûte moins que trois foyers, où l’on devine qu’un reflet inverse le sens d’une
rotation. Pas de programme scolaire, pas de lexique-pont, pas de mode classe (§ 2 bis du conseil).

Trois choses s’apprennent, par ordre d’importance pour le plaisir :

1. **La démarche expérimentale** (observer → supposer → tester → conclure → réviser). C’est le cœur
   mécanique (patrons muets + carnet), sans risque grâce au rembobinage gratuit (MAGIE § 4.7). Pour un adulte,
   c’est le plaisir *Outer Wilds* : on avance par ce qu’on comprend, pas par ce qu’on débloque.
2. **La géométrie intuitive**, limitée à ce que la grille rend honnête. Pour un adulte, rien n’est nouveau
   en théorie (tout le monde « sait » ce qu’est un périmètre) ; ce qui est neuf, c’est de le **sentir** dans
   ses choix. Le plaisir *Euclidea* : la solution élégante qu’on voit soudain.
3. **Une langue artificielle** (14 glyphes, grammaire d’ensembles) : ce qu’on apprend le plus et qui se
   transfère le moins ; c’est le jeu lui-même, et son plaisir est celui de *Chants of Sennaar*.

### 1.2 Les notions géométriques retenues

| Notion | Verdict | Où le jeu la porte (MAGIE.md) |
|---|---|---|
| Aire / périmètre | **Cœur** | Encre du contour = longueur du trait nettoyé (A3), effet = cases couvertes. É1 (une bande coûte moins que trois foyers), *Muret*, É6 ; MAGIE § 4.3 : 9 cases en bloc = 9,2 gouttes, en bande 1×9 = 19 |
| Isopérimétrie | **Retenue** (A14) | « Le rond est le plus économe » : découverte assumée, contrebalancée par les bandes, L et losanges des énigmes |
| Agrandissement (×k longueurs, ≈ ×k² cases) | **Cœur**, sans glyphe dédié (A8) | Taille du contour : 3×3 → 6×6, encre ≈ ×2, cases ×4 ; la loi n’est qu’approchée (A28) et c’est assumé |
| Rapport de tailles | **Retenu** | Force = part du contour qu’occupe le glyphe (< 35 % petit, > 70 % grand ; É2, A4) |
| Symétrie axiale | **Retenue** | Miroir (A10, A22) ; « le reflet inverse le sens de rotation » (É8 en revisite) |
| Rotation | **Retenue, quarts de tour** | Tourbillon, pivot aimanté (A11) ; « trois quarts de tour horaires = un quart antihoraire » (É8-B, A32) |
| Translation, directions | **Retenue** | Élan + flèche, 8 directions ; É3 (la diagonale coûte ≈ 1,4 fois plus par case, mais économise un lancer) |
| Opérations sur des zones | **Retenue** | Réunion, intersection, différence dès É5 (A7) |
| Bord, chemin, connexité | **Retenue** | É6 (le losange suffit en 4-voisinage), É7, É10 |
| Degrés, calcul | **Écartés** | On compare, on ne calcule pas |
| Échelle carte ↔ terrain | **Hors prototype** | Si *Arpenteurs* : une minute qui commande une feuille ; lot suivant |

### 1.3 Carte des compétences

Codes : **G** géométrie, **D** démarche, **L** langue du jeu. É = énigme de MAGIE.md § 7. Pas de colonne
« programme » : la référence est ce que le joueur *fait*, pas ce qu’un référentiel dit.

| Code | Compétence (vérifiable) | Preuve observable en jeu | Porteurs |
|---|---|---|---|
| G1 | Distinguer aire et périmètre | Choisir, pour une même zone, le contour le moins cher ; savoir qu’une même encre couvre des aires différentes | É1, cours 4, É6 |
| G2 | Estimer quelles cases une forme couvre | Prévoir les cases limites avant la lecture (règle des 50 %, A2) | É1 (parchemins à 25 %), É6 |
| G3 | Effet d’un agrandissement | Prévoir qu’un contour deux fois plus grand coûte environ deux fois plus et couvre environ quatre fois plus | É6 (losange vs carré), revisites |
| G4 | Rapport de tailles | Régler la force par la part du contour occupée par le glyphe | É2 |
| G5 | Symétrie axiale | Placer l’axe pour que la copie tombe juste ; savoir que le reflet inverse la rotation | É8 (revisite) |
| G6 | Rotation d’un quart de tour | Prévoir où va une zone tournée ; choisir le pivot pour tourner sans déplacer | É8 |
| G7 | Translation, 8 directions | Orienter la flèche ; choisir diagonale ou deux orthogonales | É3, É10 |
| G8 | Composer des zones | Réunion, intersection, différence de deux contours | É5, É6 (C), É7 (B) |
| G9 | Bord, chemin, connexité | Fermer un passage avec le moins de murets ; couper un chemin de propagation | É6, É7, É10 |
| D1 | Observer et consigner | Le carnet relie un relevé à un glyphe | toutes |
| D2 | Formuler une hypothèse testable | Poser une carte de sens, compléter une règle à trous | carnet |
| D3 | Concevoir un test discriminant | Lancer une paire minimale | Vent (É2), Inversion (É4) |
| D4 | Réviser face à une contradiction | Changer une carte après un relevé qui la contredit | carnet |
| D5 | Contrôler une variable | Comparer Garde seule et Garde + Tenue toutes choses égales | É9 |
| D6 | Prévoir un état futur | Planifier sur plusieurs tours | É9, É10 |
| L1 | Reconnaître et tracer les glyphes de mémoire | Tracé sans calque, reconnu du premier coup | estompage (§ 2) |
| L2 | Décomposer un tracé-type | Modifier **un** constituant pour changer **un** aspect de l’effet | cours, revisites |
| L3 | Composer un sort jamais montré | Solution absente des tracés-types | fin de première heure, É5-É10 |
| L4 | Lire le tracé d’un autre | Prévoir l’effet d’un tracé de Pia, d’un relevé ancien, d’un sceau partagé | cours 10, partage (MAGIE § 9.2) |

---

## 2. Le modèle « apprendre une langue »

### 2.1 Principe

| Langue | Jeu | Exemple (MAGIE § 3.6-3.7) |
|---|---|---|
| Phrase toute faite | **Tracé-type** démontré par un personnage | *Étincelle* `○1[Feu²]` |
| Décomposition | **Paires minimales** de tracés-types | *Étincelle* vs *Goutte* `○1[Eau²]` : même contour, glyphe différent → le glyphe dit *quoi* |
| Variation | Changer **un** constituant | *Brasier* `○1[Feu³]` (taille du glyphe), *Traînée ardente* `○1[Feu²] →E 4` (flèche), *Gelure* `○1[Feu², Inversion]` |
| Expression libre | Combinaison jamais montrée | *Conduite de vapeur* `○1[Feu, Eau] →E 3`, *Couronne froide* `◇13[Feu, Inversion, Bord]` |

Les tracés-types sont des **exemples résolus** (Sweller & Cooper ; synthèse Atkinson, Derry, Renkl &
Wortham). L’effet vaut pour les adultes : ils sont experts de bien des choses, mais **novices dans cette
langue**. Il s’inverse dès qu’ils ne le sont plus (renversement d’expertise, Kalyuga) : d’où un estompage
rapide (§ 2.4). Un exemple seul ne suffit pas à induire une règle : il faut **comparer** (Gentner,
Loewenstein & Thompson ; Schwartz & Bransford, « contrasting cases »). Règle adoptée par le conseil (§ 1) :

> **Tout glyphe apparaît dans au moins une paire de tracés-types qui ne diffèrent que par lui** ; les
> paramètres (taille du glyphe, flèche, axe, chevauchement) ont aussi leur paire.

### 2.2 Paires minimales, glyphe par glyphe

« Source » : **cours** (démontré par un personnage) ou **monde** (deux relevés trouvés). Noms marqués * :
noms de travail de ce siège, à valider par Magie. **Règle A29** : aucun nom de tracé-type ne contient un nom
de légende d’UNIVERS § 5.11 (Foyer, Eau, Vent, Roc, Fanal, Pousse, Négatif, Halage, Pivot, Épingle, Guet,
Bordure, Réserve, Pliure), sinon le nom livre le sens du glyphe ; d’où *Veilleuse* (ex-*Foyer tenu*),
*Germoir* (ex-*Pousse*), *Bourrade* (ex-*Poussée* de MAGIE § 3.6), *Volte* (ex-*Pivot*), *Traînée ardente*
(ex-*Traînée de feu*). Contrôle à automatiser (test sur les données).

| Glyphe | Tracé-type A | Tracé-type B (ne diffère que par le glyphe) | Ce que la paire fait voir | Source |
|---|---|---|---|---|
| Feu | *Étincelle* `○1[Feu²]` sur une lanterne | *Goutte* `○1[Eau²]` sur une braise | Le glyphe dit quoi ; le contour dit où | cours 1 |
| Eau | *Goutte* | *Étincelle* | idem | cours 1 |
| Vent | *Souffle** `○1[Vent²]` sur des bûches mouillées (elles sèchent) | *Goutte* sur les mêmes bûches (rien ne change) | Le Vent sèche | monde (dessin dans la poussière + girouette peinte) |
| Pierre | *Muret* `○1[Pierre²] →E 4` | *Traînée ardente* `○1[Feu²] →E 4` | Même canal, autre matière | cours 4 |
| Lumière | *Lanterne* `○1[Lumière², Tenue]` | *Veilleuse* `○1[Feu², Tenue]` | Éclaire sans brûler | monde (lot suivant) |
| Sève | *Germoir** `○1[Sève²]` sur une jardinière | *Goutte* sur la même jardinière | Fait pousser, pas seulement abreuver | monde (trident gravé sur un mur de jardin) |
| Inversion | *Gelure* `○1[Feu², Inversion]` sur une flaque | *Étincelle* sur la même flaque | Le contraire de la matière | monde (borne gravée près d’une glace qui ne fond pas) |
| Élan | *Bourrade** `○1[Élan²] →E 2` sur une caisse | *Ruisseau** `○1[Eau²] →E 2` sur la même caisse | La flèche **déplace** au lieu de **faire couler** | cours 3 |
| Tourbillon | *Volte** `○1[Tourbillon]` sur une statue | *Étincelle* sur la même statue | La statue tourne au lieu de chauffer | cours 8 |
| Miroir | *Jumeaux* = *Étincelle* + axe | *Étincelle* seule | Une copie de l’autre côté de l’axe, sans encre | monde (façade symétrique, axe gravé), après É8 |
| Tenue | *Veilleuse* `○1[Feu², Tenue]` | *Étincelle* | L’effet est réappliqué 3 tours | cours 9 |
| Guet | *Flaque dormante** `○1[Eau², Guet]` sur un sentier | *Goutte* sur le sentier | L’effet attend qu’on entre | monde (œil gravé sur un vieux piège) |
| Bord | *Enclos* `◇13[Pierre, Bord]` | *Dalle** `◇13[Pierre]` | Le tour (8 cases) vs tout (13) | cours 6 |
| Garde | `□25[Pierre] ∩ ○9[Garde]` (anneau) | `□25[Pierre]` (bloc plein) | La Garde retire des cases : une différence | monde, après É6 (A27) |
| Paramètre force | *Brasier* `○1[Feu³]` | *Étincelle* `○1[Feu²]` | Plus le glyphe remplit le contour, plus c’est fort | cours 2 |
| Paramètre flèche | *Traînée ardente* | *Étincelle* | La flèche fait couler en ligne | cours 3 |
| Paramètre chevauchement | *Lentille de vapeur* `○2[Feu] ∩ ○2[Eau]` | `○2[Feu, Eau]` (mélange partout) | Le mélange n’a lieu que dans le chevauchement | cours 5 |

### 2.3 Ce qui est dit, ce qui est trouvé

- **Les cours enseignent des phrases** (tracés-types dont l’effet global est montré) et la **grammaire**.
  Ils ne nomment **jamais** un glyphe isolé ni sa signification (règle du conseil, § 1).
- **Le monde donne des mots** sans étiquette (bornes, minutes anciennes, gestes de Ném, dessins dans la
  poussière : UNIVERS § 5.7).
- **Le carnet** est l’endroit où le joueur écrit ce que chaque mot veut dire (la « légende »).

Même un glyphe vu en cours doit être décodé (« dans l’*Étincelle*, lequel des traits fait le feu ? »).
Répartition : **7 glyphes par les cours, 7 trouvés** (§ 5.3). Pour un public adulte, la part trouvée monte
par rapport à la version jeunesse (6/14) : c’est là qu’est le plaisir.

### 2.4 La boucle en 5 étapes, à estompage rapide

Deux niveaux : le **glyphe** (le mot) et la **construction** (la phrase). Chacun a son niveau N0–N4.
Fondements : étayage (Wood, Bruner & Ross), apprentissage cognitif (Collins, Brown & Newman), estompage des
exemples résolus (Renkl & Atkinson). Le calque suit les paliers d’INTERACTION § 4.3 (P0 complet, P1 partiel,
P2 amorce, P3 absent). **L’estompage est piloté par la reconnaissance et la réussite, jamais par la qualité
du tracé (A25).**

| Étape | Ce que voit le joueur | Ce qu’il fait | Critère de réussite | Estompage (adulte) | Ré-étayage |
|---|---|---|---|---|---|
| **N0 Copier** | Le tracé-type en calque **P0**, à la bonne place et à la bonne taille ; un personnage vient de le tracer | Repasse contour puis glyphe | Glyphe reconnu ; contour fermé ; lecture conforme | → N1 après **1** réussite. **Sauté** pour les glyphes suivants dès que le joueur a atteint N3 sur 3 glyphes (il a appris à apprendre) : il commence à N1 | Glyphe non lu 2 fois → calque P0 rejoué |
| **N1 Compléter** | Le glyphe en calque **P1**, flottant ; pas de contour | Choisit position et taille, trace | Lecture qui atteint la cible ; glyphe reconnu | → N2 après **1** réussite | Cible manquée 3 fois → calque P0 pour ce lancer |
| **N2 Rappeler** | Rien ; après **8 s** d’hésitation, l’amorce **P2** | Trace de mémoire | Reconnu du premier coup, sans amorce | → N3 après 2 réussites sans amorce, dans 2 situations différentes | Amorce sollicitée ou lecture ratée 2 fois → N1 pour ce glyphe, remonte au succès suivant |
| **N3 Varier** | Une situation où le tracé-type ne marche pas tel quel | Modifie **un** constituant | Résolu avec ≤ 3 cycles « lecture → modification » avant lancer | Aucun calque | > 5 cycles sans progrès → Jo montre une **variation analogue** sur un autre tracé-type |
| **N4 Créer** | Situation ouverte, sans référence | Combinaison jamais montrée ; peut la **nommer** | Solution absente des tracés-types ; L3 validé au 2e contexte | — | > 8 cycles ou abandon → le carnet rappelle **deux** relevés pertinents |

Règles transverses :

- **Le calque reste disponible sur demande**, sans coût (INTERACTION § 4.3) ; un tracé fait avec plus d’aide
  que le niveau courant ne compte pas comme preuve d’autonomie.
- **Ré-étayer est local et temporaire** : pas de rétrogradation visible, pas de message d’échec.
- **Retour après pause** : un glyphe inutilisé depuis plus de 14 jours redescend d’un niveau pour son seul
  premier usage (§ 4.5).
- **Le niveau pilote la lecture L3** (MAGIE § 6) : conséquences complètes en N0-N1, réduites en N2, absentes
  en N3-N4, et toujours limitées aux règles encrées au carnet (A6). Tant que la page d’un glyphe n’est pas
  encrée, la lecture montre sa *forme* ou l’étiquette donnée par le joueur, jamais son nom (A24).

### 2.5 Tracés-types et créations

- **Aucun bonus** aux tracés-types (brief, piste 12) : soutenu. Les médailles indépendantes de MAGIE § 9
  (économe, juste, sobre, inventif) récompensent sans prescrire.
- Le joueur **nomme ses créations** (effet de génération, Slamecka & Graf) ; elles entrent au recueil et se
  reposent en calque (MAGIE § 3.7).
- **Partage** (MAGIE § 9.2) : un sceau ou une énigme créée s’échange en code. Pour les réguliers, c’est la
  forme adulte de « l’enseigner à quelqu’un » (effet « protégé », Chase et al.) et un plafond sans limite.

---

## 3. Les cours

### 3.1 Format : la veillée, brève et elliptique

UNIVERS § 5.12 donne la forme diégétique (veillée = cours ; levé = travaux pratiques ; rendu de feuille =
examen). Un adulte infère vite et se lasse d’être tenu par la main : le cours **montre**, il n’explique pas.

| Temps | Durée | Contenu | Principe |
|---|---|---|---|
| 1. Situation | 15-30 s | Un problème concret sur la feuille | Le besoin précède la réponse |
| 2. Démonstration | 30-60 s | Aube trace la paire de tracés-types, une réplique au plus sur un *choix* (« juste la case, pas plus »). Pia rate parfois, sans commentaire : on voit la lecture | Exemple résolu + exemple d’erreur, sans glose |
| 3. Pratique | 1 lancer | N0 ou N1 selon § 2.4 | |
| 4. Essai libre | 1 lancer | Une variation N3 | Clore sur une réussite de *compréhension* |

**2 à 4 minutes, plafond dur 5.** Pas de quiz, pas de texte d’explication. Chaque cours est **dispensable** :
Aube propose « montre-moi » ; essai libre réussi d’emblée → cours sauté, tracés-types ajoutés au recueil.

### 3.2 Les 10 cours, alignés sur les énigmes de MAGIE § 7

| # | Notion | Tracés-types | Glyphe enseigné | Énigme qui suit | Compétences |
|---|---|---|---|---|---|
| 1 | Le contour dit *où*, le glyphe dit *quoi* | *Étincelle*, *Goutte* | Feu, Eau | É1 | L2, G2 |
| 2 | La force : la part du contour | *Étincelle*, *Brasier* | — | É2 | G4 |
| 3 | La flèche : faire couler, faire bouger | *Traînée ardente*, *Ruisseau**, *Bourrade** | Élan | É3 | G7, L2 |
| 4 | La forme coûte : ligne, bande, bloc | *Muret* (13), bande `○5[Pierre]` (14), bloc 3×3 vs bande 1×9 (9,2 vs 19) | Pierre | É4 | G1 |
| 5 | Deux zones qui se chevauchent | *Lentille de vapeur*, `○2[Feu, Eau]` | — | É5 | G8 |
| 6 | Le tour et le dedans | *Enclos*, *Dalle** | Bord | É6 | G1, G9 |
| 7 | Protéger, soustraire | anneau par différence, *Abri* `○4[Garde]` | — (Garde trouvée) | revisite É6 (C), É7 (B) | G8 |
| 8 | Tourner sur place | *Volte** horaire / antihoraire | Tourbillon | É8 | G6 |
| 9 | Durer, maintenir, transformer | *Veilleuse*, *Abri* vs *Abri tenu* | Tenue | É9 | D5 |
| 10 | Lire le tracé d’un autre | relevés anciens, tracés de Pia, sceaux partagés | — | É10 et suite | L4, D6 |

Le cours 7 n’enseigne pas la Garde : il la suppose trouvée (A27) et montre ce qu’on en *fait* (la
différence). Rythme : **un cours, puis l’énigme**, éventuellement une situation de réinvestissement. Les cours
occupent **moins de 10 %** du temps de jeu.

### 3.3 Que la pratique compte sans corvée

1. **Maîtrise par l’usage en situation** (décision 9) : jamais « trace ce glyphe 5 fois ». Situations
   **taguées** par glyphes et compétences.
2. **Répétition espacée** (Cepeda et al. ; « difficultés désirables », Bjork) : l’intervalle de retour d’un
   glyphe double à chaque réussite autonome (≈ 1 session → 2 → 4). Avec des sessions de 10-20 min, l’unité de
   l’espacement est **la session**, pas la minute. Un **ordonnanceur** place des situations facultatives qui
   exigent les glyphes « dus » ; les **revisites** prévues par MAGIE (É2-C et É4-C après É6, É8 après le
   Miroir, A32) sont des retours espacés tout trouvés.
3. **Entrelacement** (Rohrer & Taylor ; Kornell & Bjork) : après 1-2 usages groupés, les situations mélangent
   les familles sans dire quel glyphe employer.
4. **La fluidité se voit sans compteur** : tracé net = −20 % d’encre (A3), glyphe bien proportionné = force
   voulue.
5. **Récupération plutôt que relecture** (Roediger & Karpicke) : le carnet se consulte avant le tracé ; on
   trace ensuite de mémoire, ou l’on appelle le calque (aide comptée comme aide).

---

## 4. Le carnet de terrain

### 4.1 Principe

Inspiré de *Chants of Sennaar*, incarné par UNIVERS § 5.7 : le jeu consigne les **relevés**, le joueur
propose un sens dans la **légende** (au crayon), le jeu valide par page quand assez de relevés concordent
(« vérité terrain », A26) et l’hypothèse **s’encre**. Il ne dit jamais laquelle d’une page est fausse. Trois
parties : **légende** (glyphes), **règles** (réactions et géométrie), **recueil** (tracés-types et créations).
Pour des adultes qui jouent par à-coups, le carnet est aussi **l’outil principal de reprise** (§ 4.5). Ton :
celui d’un carnet de terrain, sobre, jamais scolaire (pas de coche verte, pas de « Bravo ! »).

### 4.2 Modèle de données conceptuel

| Entité | Champs | Remarques |
|---|---|---|
| **Relevé** (auto) | id ; moment ; feuille ; source (`lancer du joueur` / `vu chez un personnage` / `inscription` / `geste` / `atelier libre`) ; sort lu (glyphes par identité visuelle, contours, flèche, axe, pivot) ; règles déclenchées ; objets avant/après ; vignette | Créé à chaque lancer et démonstration vue (PROTOTYPE § 3.6). Seuls les relevés **informatifs** sont mis en avant. |
| **Glyphe** | identité visuelle ; croquis du joueur ; lieux de découverte ; carte de sens posée ; nom donné par le joueur ; statut ; relevés liés ; niveau N0-N4 | Le jeu ne lui donne **pas de nom** avant l’encrage (A24). |
| **Carte de sens** | picto + mot court (« chauffe », « mouille », « sèche », « déplace », « contraire », « tourne », « le tour », « protège », « dure », « attend », « reflète »…) | Apparaît quand l’effet correspondant a été observé une fois. Une page offre **toujours plus de cartes que de glyphes**. |
| **Page** | 3-4 glyphes groupés par feuille de découverte ; état `ouverte` / `prête` / `vérifiée` ; vérifications ratées ; relevés depuis la dernière vérification | Unité de validation (A26). La page 1 a 2 glyphes (Feu, Eau). |
| **Règle** | énoncé à trous ; options illustrées ; type `réaction` (« Feu sur herbe → brûle, et ça se propage ») ou `géométrie` (« pour la même zone, la forme la plus __ coûte le moins ») ; statut | Une règle de réaction encrée débloque sa conséquence dans la lecture L3 (A6). |
| **Statut** | `vide` → `supposée` (crayon) → `étayée` → `confirmée` (encre) | Irréversible une fois encrée. |

### 4.3 Règles exactes de validation

**Légende (par page, A26).**

1. « Glyphe G = sens S » est **étayée** quand il existe au moins **2 relevés** où G est présent, **dans 2
   contextes différents**, dont **au moins 1 lancer du joueur**. Une **paire minimale** compte pour deux
   relevés. Les relevés de l’atelier libre comptent, mais l’un des deux contextes doit être une feuille du
   monde.
2. Quand tous les glyphes d’une page sont étayés, la page est vérifiée **automatiquement**.
3. Tout juste → la page **s’encre** ; les tracés-types du recueil s’annotent. C’est la **conclusion**.
4. Au moins une erreur → « Pas encore », **rien d’autre**.
5. **Garde contre la force brute** : après un échec, la page ne se revérifie qu’après **au moins un nouveau
   relevé impliquant un glyphe de la page**. Avec 4 glyphes et 6 cartes (360 attributions), deviner coûte plus
   cher que raisonner ; le rembobinage étant gratuit, un lancer d’essai ne coûte que le temps de le concevoir.

**Règles de réaction (par page de matière).** Mêmes seuils, validation par lot.

**Règles géométriques (par épreuve, facultative, A6).**

6. **Épreuve de vérification** : le joueur **prédit** l’issue d’un sort donné parmi 3 vignettes, **avant**
   de lancer ; la lecture n’affiche que les cases. Deux prédictions justes dans deux configurations → règle
   encrée ; une fausse → le lancer a lieu et devient un relevé. À défaut d’épreuve, une règle géométrique
   s’encre après **3 relevés concordants** issus de lancers du joueur. Les options sont **comparatives**
   (« à peu près deux / quatre / huit fois »), la loi ×4 n’étant qu’approchée (A28). Pour les réguliers, les
   épreuves sont aussi un défi en soi (série sans faute).

### 4.4 Hypothèses fausses : sans les révéler brutalement

| Palier | Déclencheur | Ce que fait le carnet |
|---|---|---|
| 0 | Hypothèse posée | Rien. |
| 1 | Le joueur lance un sort dont l’issue contredit sa carte | Le relevé s’affiche **à côté** de la carte : « Noté : *mouille*. Relevé : les bûches ont séché. » Confrontation, pas verdict. |
| 2 | 2 vérifications ratées | **Un** relevé mis en relief, le plus discriminant, sans dire quelle carte il contredit. |
| 3 | 3 vérifications ratées ou 2 sessions sans progrès sur la page | Jo propose une **épreuve** : une paire minimale prête à lancer. |
| 4 | Demande explicite (« souffleur ») | **Une** carte précise est signalée comme ne collant pas. Jamais la bonne réponse. |

Réglage joueur : « aide du carnet : discrète / normale / généreuse » (décale les paliers 2-3). Une carte
fausse n’empêche **jamais** de progresser : ce qui garde les portes, c’est la capacité à résoudre la situation.

### 4.5 Reprendre après une pause

Le joueur occasionnel revient après trois jours ou trois semaines : c’est le cas normal, pas l’exception.

- **Page « Où j’en étais »** à l’ouverture : les 3 derniers relevés informatifs, les pages ouvertes et leurs
  preuves, **la question en suspens** (formulée comme une énigme, pas comme une tâche : « La glace près de la
  borne ne fondait pas. Pourquoi ? »), la dernière création.
- **Échauffement** : la première situation exige 2 tracés-types anciens et encrés (récupération espacée),
  avec le recul temporaire d’un niveau d’étayage si la pause dépasse 14 jours.
- Le recueil montre **le tracé du joueur lui-même** (son meilleur lancer) et son croquis de découverte.
- Aucun résumé narratif obligatoire : un « Précédemment » d’une ligne, ignorable.

---

## 5. Patrons sans étiquette

### 5.1 Comment le joueur apprend ce que fait un patron trouvé

Quatre sources, à combiner ; aucune ne suffit seule :

1. **Contexte du lieu** (indice faible) : UNIVERS § 5.7. **[→ Univers]** Le contexte doit *suggérer sans
   trancher*.
2. **Geste d’un personnage** (indice moyen) : Ném trace un signe ; l’effet est mêlé à d’autres glyphes.
3. **Essai du joueur** (preuve forte) : sans risque grâce au rembobinage.
4. **Lecture** : les **cases** même pour un glyphe inconnu, « ? » pour son effet jusqu’au premier lancer
   (A6), sa forme plutôt qu’un nom jusqu’à l’encrage (A24).

### 5.2 Atelier libre

MAGIE § 9.2 prévoit un **atelier libre** (grille d’essai, toutes les matières, encre illimitée) qui nourrit le
carnet. **Adopté, ouvert après la première heure** : avant, le joueur doit apprendre que le monde est le
laboratoire. Ses relevés comptent, avec la restriction de § 4.3 (un contexte du monde au moins). Sur
découverte pure contre guidée : la découverte **assistée** l’emporte (Alfieri et al. ; Mayer ; Kirschner,
Sweller & Clark), y compris chez l’adulte novice dans un domaine. L’assistance vient des paires minimales, du
carnet et des paliers d’aide.

### 5.3 Courbe de découverte et rythme (A27)

| Moment | Énigmes | Glyphes nouveaux | Mode | Cumul |
|---|---|---|---|---|
| Session 1 (0-15 min) | cours 1, É1 | Feu, Eau | cours | 2 |
| Sessions 2-4 (15-60 min) | É2-É5 | Vent (trouvé, facultatif en É2), Élan (cours 3), Pierre (cours 4, avant É4), Inversion (trouvée, facultative en É4) | 2 cours, 2 trouvés | 6 |
| Sessions 5-7 | É6, É7 + revisites | Bord (cours 6), Garde (trouvée après É6), Sève (trouvée, É7) | 1 cours, 2 trouvés | 9 |
| Sessions 8-11 | É8, É9, É10 + revisites | Tourbillon (cours 8), Miroir (trouvé après É8), Tenue (cours 9), Guet (trouvé, É10) | 2 cours, 2 trouvés | 13 |
| lot suivant | — | Lumière (trouvée) | trouvé | 14 |

**Le rythme d’A27 reste pertinent pour des adultes, mais pour une autre raison.** La charge cognitive d’un
glyphe nouveau est plus faible chez l’adulte, et il pourrait encaisser deux glyphes par énigme dans une
longue séance. Ce qui compte ici, c’est la **session courte** : deux glyphes exigés dans une même session
de 15 min, puis une pause de dix jours, c’est deux glyphes oubliés ensemble et une reprise ratée. Règles :

- **Au plus un glyphe nouveau *exigé* par session** ; un glyphe trouvé peut être une voie facultative (Vent
  en É2, Inversion en É4, Miroir en revisite d’É8) qui s’explore sans bloquer.
- **La session suivante commence par réutiliser** le dernier glyphe appris (échauffement § 4.5).
- **Courbe douce au départ** (occasionnels : sessions 1-4 très guidées, budgets larges, A32), **plafond
  haut** pour les réguliers (§ 7.1).

### 5.4 Des sessions qui se ferment sur une découverte

Une session de 10-20 min = **une unité de compréhension** : cours éclair ou relevé → énigme → **moment de
fermeture**. La fermeture est toujours une découverte, jamais une tâche à moitié faite :

| Fermeture possible | Exemple |
|---|---|
| Une page du carnet s’encre | Page « Veillée » (Feu, Eau) à la fin de la session 1 |
| Un patron muet est relevé | Le dessin dans la poussière (Vent) en fin de session 1 : la question reste ouverte |
| Une règle se révèle | « Le reflet inverse le sens » en revisite d’É8 |
| Une médaille inattendue | « Économe » sur É1 en bande |

Le jeu propose un point d’arrêt naturel à ces moments (« La veillée s’achève »), sans l’imposer. Il ne
s’arrête **jamais** au milieu d’une page à demi vérifiée sans avoir rappelé la question en suspens.

---

## 6. Évaluation : savoir que le joueur a compris

### 6.1 Principe

Pas de quiz. Conception centrée sur les preuves (Mislevy) et évaluation furtive (Shute). L’évaluation sert
**au jeu** (ordonnanceur, estompage, aides), pas à noter le joueur.

### 6.2 Réussi par hasard ou compris ?

| Condition | Pourquoi | Mesure |
|---|---|---|
| **Sans étayage** | Une réussite sous calque prouve la copie | Niveau N2+ ; pas d’amorce, pas de souffleur |
| **Peu de tâtonnement** | La lecture est recalculée à chaque levée de doigt (INTERACTION § 6.5) | ≤ 3 cycles « lecture → modification » ; ≤ 1 rembobinage |
| **Contexte nouveau** | Refaire la même énigme prouve la mémoire de la solution | Situation jamais vue |

**Transfert** : deux réussites autonomes **espacées d’au moins une session**, dans deux contextes.

### 6.3 États par compétence

`non vue` → `exposée` → `guidée` → `autonome` → `transférée`. Seul `transférée` est montré, de façon
diégétique (le glyphe s’encre plus franchement dans la légende).

### 6.4 Indicateurs

| Indicateur | Usage en jeu | Usage en test (P5) |
|---|---|---|
| Reconnaissance au premier tracé, par niveau | Estompage (A25) | C1 |
| Cycles lecture-modification, rembobinages | Compris / tâtonné | Usage de l’oracle |
| Réussite au premier lancer en contexte nouveau | État `autonome` | Qualité de l’induction |
| Encre finale / par | Preuve G1 | Optimisent-ils ? |
| Vérifications ratées par page ; relevés entre deux vérifications | Paliers d’aide | Force brute |
| Prédictions justes aux épreuves | G3, G5, G6 | Règles géométriques |
| Solutions non canoniques | Preuve L3 | C4, C5 |
| Réussite à l’échauffement après pause | Ordonnanceur | Courbe d’oubli réelle, reprise |
| Durée des sessions, point d’arrêt choisi | — | Les fermetures fonctionnent-elles ? |
| Usage du souffleur | — | Points de blocage |

### 6.5 Test de prédiction pour P5 (PROTOTYPE C6)

Six items, deux versions équivalentes (début / fin de session), réponse sur grille papier 9×9 : « quelles
cases changent, et comment ? ». Ils couvrent ce qu’une session de test de 40 minutes atteint (É1-É4, voire É5).

| # | Sort montré (version A) | Ce qu’on vérifie | Version B |
|---|---|---|---|
| 1 | `○5[Feu²]` en bande c4-g4, parchemins en c3, e5 couverts à 25 % | Cases limites (règle des 50 %) | Bande d6-d2 verticale |
| 2 | *Brasier* vs *Étincelle* sur bûches mouillées : lequel allume ? | Force = part du contour | Petit Feu dans un grand contour |
| 3 | `○1[Eau²] →E 3` depuis b4 | Canal en ligne, arrêt au premier obstacle | `○1[Eau²] →N 3` depuis e8, muret en e6 |
| 4 | `○1[Élan²] →E 2` sur une caisse (poids 2), rocher sur le trajet | Translation, arrêt, poids | Diagonale `→NE 2` |
| 5 | `○1[Pierre²] →E 3` depuis une case de sol | La zone reçoit aussi la matière (muret au départ, piège d’É4) | Depuis la mare |
| 6 | `○2[Feu] ∩ ○2[Eau]` sur trois objets | Mélange dans le seul chevauchement | Chevauchement vertical |

Critère C6 de Prototype (≥ 70 % en fin, +20 points) : accepté. Les items sont à vérifier contre le moteur.

---

## 7. Différenciation et accessibilité cognitive

### 7.1 Profils adultes

| Profil | Risque | Réponse |
|---|---|---|
| **Occasionnel** (joue 10-20 min, par à-coups, peu de culture du jeu d’énigme) | Se perdre à la reprise ; décrocher sur un blocage | Sessions fermées sur une découverte (§ 5.4) ; « Où j’en étais » ; budgets larges au départ ; aide du carnet « généreuse » proposée après un blocage ; aucune convention de jeu supposée (tout geste montré une fois) |
| **Régulier** (sessions longues, enchaîne) | Ennui, étayage contre-productif | Estompage dès la 1re réussite, N0 sauté (§ 2.4) ; cours dispensables ; **plafond haut** : médailles indépendantes, par serré, défis à contrainte générés, énigmes inversées, épreuves sans faute, création et partage (MAGIE § 9.2) |
| **Amateur d’énigmes** (*Outer Wilds*, *Tunic*) | Trouve les cours trop explicites | Option « veillées en silence » : démonstration sans réplique ; glyphes trouvés poussés au premier plan |
| **Prudent** | Peur de rater | Aucun chronomètre ; rembobinage gratuit ; Ilse et Pia ratent aussi |

Pas de menu « difficulté » : les seuils s’ajustent aux indicateurs ; le joueur règle l’aide du carnet.

### 7.2 Mode timbre : retire-t-il l’apprentissage ?

Paramètres arbitrés (A5) : qualité 0,6 fixe, encre ×1,0, jamais le rabais « net » ; palette des formes vues,
sans nom ni famille, dans l’ordre de découverte (INTERACTION § 9.1) ; contours aimantés aux cases.

| Compétence | En timbre | Verdict |
|---|---|---|
| G1-G9 | Forme, position, taille du contour ; taille relative du glyphe ; flèche ; axe ; l’encre reste la longueur | **Conservée** |
| D1-D6, L2-L4 | Identique | **Conservée** |
| L1, sens des glyphes | Timbres sans inscription : choisir le bon = rappeler le sens | **Conservée** |
| L1, forme des glyphes | La palette montre les formes : le rappel devient **reconnaissance** | **Perdue en partie** |

Le timbre retire le **rappel de la forme** et le bénéfice moteur du geste (Longcamp et al.) : c’est la part
« geste » qu’il doit retirer. Copier/Compléter deviennent « poser sur le calque » puis « sans calque » ;
Rappeler devient « choisir le bon timbre sans aide ». Passage libre tracé ↔ timbre. « Le timbre fait la main
sûre, il ne fait pas la carte juste » (UNIVERS § 5.8).

### 7.3 Accessibilité cognitive (adultes)

- **Lecture minimale** : un adulte occasionnel survole ; aucun texte obligatoire de plus de 12 mots ; cartes
  de sens picto d’abord ; règles à trous à options illustrées. Voix des personnages en option de confort,
  pas en béquille.
- **Dyslexie** : rien ne dépend de l’orthographe ; police et interlignage réglables (INTERACTION § 8.3) ;
  noms des créations libres (dessin accepté). **Écriture en miroir** : le sens du Tourbillon se lit sur la
  forme de la spirale (A11) ; la flèche de rotation de la lecture et le rembobinage suffisent, à condition de
  **ne jamais exiger** un sens de rotation sans le montrer à la lecture.
- **Dyspraxie, tremblement, arthrose, gêne liée à l’âge** : mode timbre ; tolérances d’INTERACTION § 6.1 ;
  aucun geste chronométré ; l’encre ne punit pas le tremblement (A3) et l’estompage n’en dépend pas (A25).
  Ilse en est la figure, sans misérabilisme.
- **Dyscalculie, aversion pour les chiffres** : jauge d’encre et cases surlignées (A15) ; aucune énigme
  n’exige un calcul qu’on ne peut pas faire en comparant deux jauges.
- **Fatigue, attention, interruptions** : sessions de 10-20 min fermées sur une découverte ; sauvegarde à
  chaque lancer ; reprise par le carnet (§ 4.5).
- **Mémoire de travail** : au plus 2 notions nouvelles en jeu ; le carnet est une mémoire externe *des
  preuves*, pas des réponses.

---

## 8. Plan pédagogique du prototype

Base : énigmes É1-É10 de MAGIE § 7, tranche verticale Val-Croisé (UNIVERS), personnages Aube (démontre),
Jo (fait expérimenter), Pia (rate), Ilse (Eau, timbre), Ném (patrons par geste). Premier contour enseigné :
**un carré**, pas un cercle (UNIVERS § 7.3, A14). La session de test dure 40 min et couvre jusqu’à É4 ;
découpée en 3 sessions de jeu « naturelles » (fermetures à 10, 22 et 40 min).

### 8.1 Les 10 premières minutes (session 1)

| Min | Situation | Ce que fait le joueur | Étape | Ce qu’on veut voir |
|---|---|---|---|---|
| 0:00-0:45 | Veillée. Une lanterne éteinte en e5. Aube trace l’*Étincelle* (carré d’environ 1,5 case, Feu au milieu). Une seule réplique : « Juste la lanterne. » | Regarde. | Démonstration | — |
| 0:45-2:00 | Un brasero en c7, calque **P0** de l’*Étincelle*. | Repasse, voit la lecture (c7, forme du glyphe, effet vu chez Aube), lance. La jauge baisse (≈ 9 gouttes). | N0 Copier | Reconnaissance ; lecture et jauge comprises sans texte |
| 2:00-3:15 | Ilse trace la *Goutte* (même carré, Eau) sur une braise en g3 : elle s’éteint. Un seau vide en g7, calque **P1** flottant (estompage adulte). | Pose et trace ; le seau se remplit. | Paire minimale + N1 | Même contour, glyphe différent |
| 3:15-4:00 | Le carnet s’ouvre : page « Veillée », 2 croquis, 4 relevés, 3 cartes (chauffe, mouille, éclaire). | Pose les cartes → la page **s’encre**. | Conclusion D1-D2 | Premier « j’ai compris » ; le leurre évite le pile ou face |
| 4:00-4:45 | Pia trace une *Étincelle* trop grande près d’un sac de grain ; la lecture teinte le sac ; elle s’arrête, rit. | Regarde (aucune question posée). | Exemple d’erreur | Lire avant de lancer ; prépare le piège d’É1 |
| 4:45-9:15 | **É1 Les trois mèches** (budget 29, par 15). Calque **P2** (amorce) du Feu au besoin ; pas de contour. | Beaucoup font trois petits contours (25-27 : réussi). Jo : « D’un seul trait ? » Rembobinage → une bande c4-g4 (15) : médaille économe. Le piège c3-g5 est visible à la lecture. | N2 → N3 Varier | G1 vécu ; G2 : parchemins à 25 % non pris |
| 9:15-10:00 | **Fermeture** : près de la porte, un dessin dans la poussière (boucle sur tige : Vent), « à relever avant le vent ». | Le croque dans le carnet. Point d’arrêt proposé : « La veillée s’achève. » | Découverte ouverte | Envie de revenir |

À 10 minutes : 2 glyphes encrés, 1 patron muet relevé, une question en suspens. Mesures : reconnaissance du
Feu ≥ 85 % ; page 1 encrée sans souffleur ; bande trouvée par la moitié des testeurs au moins (avec ou sans
la remarque de Jo).

### 8.2 La première heure

| Tranche | Contenu | Nouveau | Étapes | Compétences |
|---|---|---|---|---|
| 10-16 min | **Cours 2 « La force »** (2 min) : *Étincelle* vs *Brasier* sur bûches mouillées. **É2 Le brasero trempé** (budget 18, par 10) : A *Brasier* (10) ; B (facultatif) le **Vent** relevé à 9:15, pour sécher puis allumer (16). | Paramètre force ; Vent en essai | N1-N3 ; hypothèse testée | G4, D3 |
| 16-22 min | **Cours 3 « La flèche »** : *Traînée ardente* vs *Ruisseau**, puis *Bourrade** vs *Ruisseau*. **É3 La dalle** (budget 28, par 12) : rocher poussé (12) ou caisse en diagonale (24). **Fermeture** : page « Moulin » (Vent, Élan + leurres) vérifiée ; première vérification souvent ratée → la question en suspens est notée. | Élan | N0-N3 ; D4 | G7, L2 |
| 22-34 min | **Cours 4 « La forme coûte »** : *Muret* (13) vs bande `○5[Pierre]` (14) ; bloc 3×3 vs bande 1×9 (9,2 vs 19) → règle à trous. Au gué, une **borne gravée** (huit couché : Inversion) près d’une glace qui ne fond pas. **É4 Le gué** (budget 22, par 12) : A gué de pierre depuis la mare (12), B le tronc (14), C *Gué de givre* si l’Inversion est testée (16). Piège : muret au départ depuis c4. | Pierre ; Inversion facultative | N1 Pierre ; hypothèse Inversion | G1, D2-D3 |
| 34-40 min | **Fermeture** : la page « Moulin » se revérifie avec le nouveau relevé et s’encre ; Inversion reste au crayon (question ouverte pour la session suivante). | — | Conclusion | D4 |
| 40-52 min | Échauffement (*Étincelle* due). **Cours 5 « Deux zones »** : *Lentille de vapeur* vs `○2[Feu, Eau]`. **É5 Le four, la roue et la jardinière** (budget 27, par 18) : premier sceau à deux contours. | Chevauchement | N1-N3 | G8 |
| 52-60 min | **Épreuve ouverte** : trois engrenages grippés alignés, budget 30. Rien n’a été montré : *Conduite de vapeur* `○1[Feu, Eau] →E 3` (15) ou autre. Le joueur **nomme** sa solution. **Fermeture** : l’atelier libre s’ouvre. | — | **N4 Créer** | L3, G1 |

Fin de la première heure : **6 glyphes** (dont 2 trouvés et facultatifs), 5 cours, 5 énigmes, 1 création
nommée, 4 fermetures. Si plus de la moitié des occasionnels n’arrivent pas à l’épreuve finale sans souffleur,
on repousse l’Inversion après É6 (É4-C devient une revisite).

### 8.3 Protocole de test

Celui de PROTOTYPE § 7, 40 min par testeur. Effectif (A30) : **10 testeurs adultes au minimum** (seuil des
critères go/no-go), **cible 12-16** si le recrutement le permet, **moitié joueurs occasionnels, moitié
réguliers**. Résultats lus **par groupe** : un critère atteint en moyenne mais raté par les occasionnels est
un échec de la courbe de départ. En plus :
- les 6 items du § 6.5 en début et en fin ;
- 3 questions hors jeu : « que fait ce signe ? » pour Vent, Élan, Pierre (sens jamais écrit nulle part) ;
- critères propres : ≥ 70 % des testeurs **de chaque groupe** donnent le sens juste du Vent sans l’avoir lu ;
  ≥ 60 % choisissent une forme économe dans la dernière énigme jouée ; ≥ 70 % des occasionnels s’arrêtent à
  une fermeture (§ 5.4) quand on leur propose de faire une pause ;
- **test de reprise** (si possible) : 3 à 5 testeurs rejouent 10 min une à deux semaines plus tard ; mesure :
  réussite à l’échauffement, temps pour retrouver la question en suspens.

---

## 9. Dépendances

| Siège | Ce que ce document attend |
|---|---|
| **Magie** | (1) Paires minimales réalisables pour les 14 glyphes (§ 2.2) ; noms de tracés-types marqués * et *Bourrade* (A29). (2) Format des règles de réaction et liste des règles qui débloquent L3. (3) 2-3 situations de réinvestissement entre É5 et É10, taguées. (4) Vérification des 6 items de prédiction contre le moteur. (5) Défis à contrainte et énigmes inversées dès la fin de la première heure, pour les réguliers. |
| **Univers** | (1) Lieux de découverte des 7 glyphes trouvés, qui suggèrent sans trancher. (2) Répliques de veillée elliptiques, où personne ne nomme le sens d’un glyphe. (3) Vocabulaire des cartes de sens. (4) Personnages revus pour un public adulte (Pia et Sacha gardent-ils leur fonction ?). (5) Formules de fermeture de session. |
| **Interaction** | (1) Lecture conforme à A6 et A24. (2) Paliers P0-P3, amorce P2 après 8 s en N2, saut de N0 (§ 2.4). (3) Mesure des cycles lecture-modification et de l’hésitation. (4) Carnet au toucher. (5) Option « veillées en silence ». |
| **Prototype** | (1) Validation **par page** dans `notebook.ts` (A26). (2) Contenu tagué ; ordonnanceur à l’unité « session ». (3) Indicateurs § 6.4, dont durée des sessions et point d’arrêt. (4) Test « chaque énigme soluble avec les glyphes garantis, en tracé **et** en timbre ». (5) Le scénario § 8 comme tranche verticale ; protocole § 8.3. |

## 10. Risques

| Risque | Gravité | Parade |
|---|---|---|
| **La lecture sert d’oracle** | Haute | A6, A24 ; indicateurs § 6.2 ; épreuves voilées facultatives |
| **L’occasionnel décroche à la reprise** | Haute | « Où j’en étais », question en suspens, échauffement, fermetures |
| **Le régulier s’ennuie** | Moyenne | Estompage rapide, N0 sauté, cours dispensables, plafond haut (§ 7.1) |
| **Le jeu se lit comme un exercice** | Moyenne | Pas de quiz, pas de référence scolaire, cours elliptiques, carnet au ton de terrain |
| **Découverte trop pure pour des occasionnels** | Moyenne | Paires minimales ; paliers d’aide ; aide du carnet réglable |
| **Rythme trop dense** | Moyenne | A27 : un glyphe exigé par session |
| **Géométrie décorative** (on la fait sans la voir) | Moyenne | Règles à trous, épreuves, médaille « économe » ; jamais un calcul exigé |
| **Force brute du carnet** | Moyenne | Pages + nouveau relevé exigé + leurres (A26) |
| **Le joueur ne crée jamais** | Moyenne | Situations N3 qui cassent les tracés-types ; pas de bonus ; médaille « inventif » ; partage |

## 11. Décisions à trancher par le porteur du projet

**Réglées** : public (ex-D1 → Q2 : adultes, occasionnels à réguliers) ; lien scolaire (ex-D6 → Q2 : aucun,
ni lexique-pont ni mode classe) ; lecture avant lancement (A6/Q3, A24) ; glyphes de transformation (A8) ;
nombres à l’écran (A15) ; validation par pages (A26) ; rythme (A27) ; atelier libre (MAGIE § 9.2, ouvert
après la première heure).

| # | Question | Options | Recommandation |
|---|---|---|---|
| DP1 | **Dispense de cours** | (a) obligatoires ; (b) dispensables par démonstration ; (c) option « veillées en silence » en plus | **(c)** : un adulte qui comprend vite ne doit rien subir |
| DP2 | **Nombre de cours** | (a) un par glyphe ; (b) un par notion (10) ; (c) 4-5 | **(b)** : un par glyphe ferait étiqueter les glyphes |
| DP3 | **Part de glyphes trouvés** | (a) 6/14 ; (b) 7/14 ; (c) 9/14 | **(b)** pour un public adulte ; (c) si l’univers vise les amateurs d’énigmes avant tout |
| DP4 | **Points d’arrêt proposés** | (a) aucun ; (b) proposés aux fermetures, jamais imposés | **(b)** |

---

## 12. Relecture croisée

### 12.1 Contradictions

| # | Avec | Contradiction | Proposition | Statut |
|---|---|---|---|---|
| 1 | MAGIE § 6 (L1) ; INTERACTION § 10.2 | La lecture nommait et colorait la matière dès le premier relevé | Forme du glyphe ou étiquette du joueur avant encrage | **Réglé (A24)** |
| 2 | INTERACTION § 4.4 | Paliers du calque pilotés par la qualité | Reconnaissance et réussite | **Réglé (A25)** |
| 3 | PROTOTYPE § 3.8 | Validation hypothèse par hypothèse, retour `contredite` | Par page, retour binaire, nouveau relevé exigé | **Réglé (A26)** |
| 4 | PROTOTYPE § 3.8 (timbre) | Qualité plafonnée à la médiane manuelle | Qualité 0,6 fixe | Réglé par A5 (hors de mon ressort) |
| 5 | MAGIE § 7.3 | É4, É6, É8 introduisaient 2 glyphes | Pierre avant É4, Garde après É6, Miroir après É8 | **Réglé (A27)** ; rythme revérifié pour adultes (§ 5.3) |
| 6 | UNIVERS § 5.5 | Familles par enseignant qui ne sont plus celles de MAGIE ; Pia (14 ans) et Sacha (10 ans) pensés pour un public jeune | Aube : cours 1-5, 8 ; Jo : cours 6, 7, 9 et épreuves ; Ilse : *Goutte* et timbre ; Ném : glyphes trouvés ; Pia : erreurs. Univers juge si Sacha garde sa place | Ouvert (Univers) |
| 7 | MAGIE § 4.3-4.4 | Loi ×4 seulement approchée | Épreuves comparatives | **Réglé (A28)** |
| 8 | MAGIE § 3.6 | *Poussée* (tracé-type) contient « Pousse » (légende de Sève) | *Bourrade* | Proposé (A29) |
| 9 | MAGIE § 9.2 | Atelier libre disponible sans condition | Ouvert après la première heure ; un relevé du monde exigé par hypothèse | Proposé |

### 12.2 Ce qui a changé

- **Premier passage** : grille 9×9 (A1), encre de MAGIE (A3, jauge A15), 14 glyphes réels, plus de
  « Double » (A8), carte des compétences sur É1-É10, paires minimales, cours réalignés, carnet au vocabulaire
  d’Univers, mode timbre (A5), plan sur les énigmes réelles, items du test de prédiction.
- **Second passage (A24–A32)** : noms des tracés-types conformes à A29 ; points 1-5 et 7 réglés ; effectif
  du test aligné sur A30 ; chiffres d’encre et budgets mis à jour sur MAGIE (É1 29/15, É2 18/10, É4 réécrite
  avec la mare, É5 27/18, É8 34 au premier passage, A32) ; Garde et Miroir désormais **trouvés**, d’où
  7 glyphes sur 14 trouvés.
- **Troisième passage (Q2 : public adulte)** : objectifs reformulés en « plaisir de comprendre » ; cycles
  scolaires, lexique-pont et mode classe retirés ; sessions de 10-20 min fermées sur une découverte (§ 5.4) ;
  reprise après pause par le carnet (§ 4.5) ; cours de 2-4 min, elliptiques, avec option « veillées en
  silence » ; estompage plus rapide (N1 → N2 en une réussite, N0 sauté après 3 glyphes maîtrisés) ; courbe
  douce au départ et plafond haut ; accessibilité revue pour adultes (voix en confort, gênes motrices liées
  à l’âge, aversion pour les chiffres, interruptions) ; testeurs adultes moitié occasionnels, moitié
  réguliers, résultats lus par groupe, test de reprise ; rythme A27 confirmé, justifié par la session courte
  plutôt que par la charge cognitive ; anciennes D1 (âge) et D6 (lien scolaire) marquées réglées.
