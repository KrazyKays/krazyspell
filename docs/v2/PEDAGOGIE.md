# Pédagogie & progression — refonte v2

Siège **Pédagogie & progression** du conseil. Ce document construit sur `docs/v2/BRIEF.md` et suit les
arbitrages de `docs/v2/CONSEIL.md` (§ 2, A1–A16), qui font autorité. Glyphes, grammaire, coûts et énigmes
sont ceux de `docs/v2/MAGIE.md` ; personnages et vocabulaire diégétique ceux de `docs/v2/UNIVERS.md`
(valables si Q1 = *Les Arpenteurs* ; sinon, lire « la démonstratrice », « l’expérimentateur », etc.).

Conventions : grille **9×9** (A1), colonnes a–i, lignes 1–9 ; notation de MAGIE.md (`○n` contour de n cases,
`[Feu²]` glyphe Feu de force 2, `→E 3` flèche vers l’est de 3, `∩` chevauchement). L’encre est donnée en
gouttes pour la conception ; à l’écran, elle est une **jauge**, pas un chiffre (A15). **Tracé-type** = sort
connu et nommé ; **mode timbre** = ex-« mode tampon » (A5, A16). Les désaccords sont signalés **[Désaccord]**,
les demandes aux autres sièges **[→ Siège]**. La section 12 récapitule la relecture croisée.

---

## 0. Ce que la v1 nous apprend

La v1 (`docs/PEDAGOGY.md`, `src/data/lessons.ts`) avait une pédagogie solide sur le papier : une notion par
leçon, erreur explicable, réinvestissement, maîtrise par l’usage (`src/data/mastery.ts` : niveaux 1→3 après
3 puis 8 lancers réussis). À ne pas reconduire :

| Constat v1 | Conséquence | Correction v2 |
|---|---|---|
| Leçons en 5 étapes fixes (dialogue → observe → trace → **quiz** → défi), 18 leçons, 28 glyphes | Rythme scolaire ; quiz hors situation ; 28 glyphes saturent la mémoire de travail | Cours courts sans quiz ; 14 glyphes ; l’évaluation est dans les situations |
| La fiche du glyphe dit ce qu’il fait (propriétés révélées par niveau) | Le savoir est dans l’interface ; on lit au lieu d’induire | Patrons muets ; légende du carnet remplie par le joueur ; le jeu valide, il n’énonce pas |
| Maîtrise = nombre de lancers réussis | Un lancer réussi par tâtonnement compte autant qu’un lancer prévu | Maîtrise = réussite **sans étayage, dans un contexte nouveau, espacée** (§ 6) |
| Matière transférable = calcul de stabilité | Compétence propre au jeu | Géométrie sur grille et démarche expérimentale, explicitement visées (§ 1) |

À récupérer : « l’erreur est une lecture », la vérification automatique que chaque défi est soluble avec les
seuls glyphes garantis (`lessons.test.ts`, que le solveur de PROTOTYPE.md § 5.3 prolonge), « une notion
nouvelle à la fois ».

---

## 1. Objectifs d’apprentissage

### 1.1 Position sur la piste « géométrie intuitive + démarche expérimentale »

**Retenue, hiérarchisée et resserrée.**

1. **Objectif premier : la démarche expérimentale** (observer → supposer → tester → conclure → réviser).
   C’est le cœur mécanique du jeu (patrons muets + carnet) ; le rembobinage gratuit (MAGIE § 4.7) la rend
   sans risque. C’est aussi ce qui a le plus de chances de se transférer, à condition d’être rendu conscient
   (le carnet le fait).
2. **Objectif second : la géométrie sur quadrillage**, limitée à ce que la grille rend honnête.
3. **Objectif implicite, à nommer** : apprendre une **langue artificielle** (14 glyphes, grammaire
   d’ensembles). C’est ce que le joueur apprend *le plus* et ce qui se transfère *le moins*. Le jeu reste
   d’abord un jeu ; géométrie et démarche sont les retombées visées.

**[Désaccord partiel avec la piste 12 du brief, maintenu après lecture de MAGIE.md]** :

| Notion | Verdict | Où le jeu la porte (MAGIE.md) |
|---|---|---|
| Aire / périmètre | **Cœur** | Encre du contour = longueur du trait nettoyé (A3), effet = cases couvertes. É1 (une bande coûte moins que trois foyers), Muret, É6 (bord vs intérieur) ; MAGIE § 4.3 : 9 cases en bloc = 9,2, en bande 1×9 = 19 |
| Agrandissement (×k longueurs, ≈ ×k² cases) | **Cœur**, sans glyphe dédié (A8) | Taille du contour : 3×3 → 6×6, encre 9,7 → 21,7, cases 9 → 36 ; force 3 sur 1 case = 9 gouttes, sur 25 cases = 29 (MAGIE § 4.4). Contre l’illusion de linéarité (De Bock, Van Dooren, Verschaffel) |
| Proportion | **Réintroduite, sous forme de rapport de tailles** | La force = part du contour qu’occupe le glyphe (< 35 % petit, > 70 % grand ; É2). C’est un rapport, intuitif, visible pendant le tracé (A4) |
| Symétrie axiale | **Retenue** | Miroir (axe tracé, peut être hors contour, A10) ; É8 : « le reflet inverse le sens de rotation » |
| Rotation | **Retenue, quarts de tour** | Tourbillon, pivot aimanté au centre ou au coin de case (A11) ; É8 |
| Translation, directions | **Retenue** | Élan + flèche, 8 directions ; É3 (la diagonale coûte ≈ 1,4 fois plus par case, mais économise un lancer) |
| Opérations sur des zones (réunion, intersection, différence) | **Ajoutée** | Multi-contours dès É5 (A7) : la « meilleure géométrie du jeu » selon le conseil |
| Bord, chemin, connexité (4-voisinage) | **Ajoutée** | É6 (losange suffisant), É7 (on coupe un chemin), É10 |
| Angles mesurés en degrés | **Écartés** | On ne mesure pas des degrés sur 9×9 ; on dit « quart de tour », « demi-tour », « en diagonale » |
| Échelle carte ↔ terrain | **Hors prototype** | Si *Arpenteurs* : une minute 5×5 qui commande une feuille 9×9 ; à concevoir avec Magie au lot suivant |

### 1.2 Tranche d’âge

**Noyau 10-13 ans (CM2 → 5e), jouable dès 9 ans avec voix, adultes servis par l’estompage rapide** (A12,
soumis au porteur en Q2).

- En dessous de 9 ans : le carnet devient l’obstacle ; aire et périmètre ne sont pas encore distingués.
- 10-13 ans : aire/périmètre, symétrie axiale, repérage sont en cours d’apprentissage ; le jeu tombe pile.
- Contenus de cycle 4 (rotation, effet ×k² sur l’aire, diagonale ≈ √2) : défis pour les plus âgés ; aucune
  énigme ne les exige **calculés**, on peut toujours compter les cases ou regarder la jauge.
- Adultes : ils supportent mal l’étayage (renversement d’expertise, Kalyuga) → estompage rapide, dispenses.

### 1.3 Carte des compétences

Codes : **G** géométrie, **D** démarche, **L** langue du jeu. É = énigme de MAGIE.md § 7.

| Code | Compétence (vérifiable) | Preuve observable en jeu | Porteurs | Lien programme (FR, indicatif) |
|---|---|---|---|---|
| G1 | Distinguer aire et périmètre | Choisir, pour une même zone, le contour le moins cher ; savoir qu’une même encre couvre des aires différentes | É1, cours 4 (Muret), É6 | Cycle 3, grandeurs et mesures |
| G2 | Estimer quelles cases une forme couvre | Prévoir avant la lecture les cases limites (règle des 50 %, A2) | É1 (parchemins à 25 %), É6 | Cycle 3 |
| G3 | Effet d’un agrandissement | Prévoir qu’un contour deux fois plus grand coûte environ deux fois plus et couvre environ quatre fois plus | É6 (losange vs carré), revisites | Fin cycle 3 (agrandir), cycle 4 (×k²) |
| G4 | Rapport de tailles | Régler la force en jouant sur la part du contour occupée par le glyphe | É2 | Cycle 3 (proportionnalité, intuitive) |
| G5 | Symétrie axiale sur quadrillage | Placer l’axe pour que la copie tombe sur la cible ; savoir que le reflet inverse le sens de rotation | É8 (B) | Cycle 3 |
| G6 | Rotation d’un quart de tour | Prévoir où va une zone tournée, choisir le pivot pour tourner sans déplacer | É8 | Cycle 4 ; repérage cycle 3 |
| G7 | Translation, 8 directions | Orienter la flèche pour amener un objet sur une case ; choisir diagonale ou deux orthogonales | É3, É10 (C) | Cycle 3 (repérage, déplacements, programmation) |
| G8 | Composer des zones | Obtenir une zone par réunion, intersection ou différence de deux contours | É5, É6 (C), É7 (B) | Pas de lien direct (raisonnement logique) |
| G9 | Bord, chemin, connexité | Fermer un passage en 4-voisinage avec le moins de murets ; couper un chemin de propagation | É6, É7, É10 | Repérage, algorithmique (cycles 3-4) |
| D1 | Observer et consigner | Le carnet relie un relevé à un glyphe | toutes | Cycle 3 sciences : « pratiquer des démarches scientifiques » |
| D2 | Formuler une hypothèse testable | Poser une carte de sens, compléter une règle à trous | carnet | idem, cycle 4 |
| D3 | Concevoir un test discriminant | Lancer une paire minimale (deux sorts ne différant que par un élément) | Vent (É2), Inversion (É4) | idem |
| D4 | Réviser face à une contradiction | Changer une carte après un relevé qui la contredit | carnet | idem |
| D5 | Contrôler une variable | Comparer Garde seule et Garde + Tenue toutes choses égales | É9 | idem |
| D6 | Prévoir un état futur | Planifier sur plusieurs tours (pas suivant de la chèvre, phases de résolution) | É9, É10 | idem |
| L1 | Reconnaître et tracer les glyphes de mémoire | Tracé sans calque, reconnu du premier coup | estompage (§ 2) | — |
| L2 | Décomposer un tracé-type (où / quoi / vers où / combien / combien de temps) | Modifier **un** constituant pour changer **un** aspect de l’effet | cours, revisites | — |
| L3 | Composer un sort jamais montré | Résoudre par une combinaison absente des tracés-types | épreuve de fin d’heure, É5-É10 | — |
| L4 | Lire le tracé d’un autre | Prévoir l’effet d’un tracé de Pia ou d’un relevé ancien | cours 10 | — |

**Programmes** : correspondances indicatives, à revérifier sur les textes en vigueur (révisions récentes)
avant toute communication « alignée sur les programmes ». **Pas de manuel** : aucun vocabulaire scolaire
imposé en jeu, mais un **lexique-pont optionnel** dans le carnet, débloqué *après* confirmation d’une règle
(« Les arpenteurs disent *le tour* ; à l’école, on dit *périmètre* »). Le transfert n’est pas automatique
(Perkins & Salomon, « low road / high road ») : ce pont explicite le favorise à peu de frais.

---

## 2. Le modèle « apprendre une langue »

### 2.1 Principe

| Langue | Jeu | Exemple (MAGIE § 3.6-3.7) |
|---|---|---|
| Phrase toute faite | **Tracé-type** démontré par un personnage | *Étincelle* `○1[Feu²]` |
| Décomposition | **Paires minimales** de tracés-types | *Étincelle* vs *Goutte* `○1[Eau²]` : même contour, glyphe différent → le glyphe dit *quoi* |
| Variation | Changer **un** constituant | *Étincelle* → *Brasier* `○1[Feu³]` (taille du glyphe), *Traînée ardente* `○1[Feu²] →E 4` (flèche), *Gelure* `○1[Feu², Inversion]` |
| Expression libre | Combinaison jamais montrée | *Conduite de vapeur* `○1[Feu, Eau] →E 3`, *Couronne froide* `◇13[Feu, Inversion, Bord]` |

Les tracés-types sont des **exemples résolus** (Sweller & Cooper ; synthèse Atkinson, Derry, Renkl & Wortham).
Un exemple seul ne suffit pas à induire une règle : il faut **comparer** (Gentner, Loewenstein & Thompson ;
Schwartz & Bransford, « contrasting cases »). Règle de conception (adoptée par le conseil, § 1) :

> **Tout glyphe apparaît dans au moins une paire de tracés-types qui ne diffèrent que par lui** (présence /
> absence, ou substitution par un glyphe déjà connu). Les paramètres (taille du glyphe, flèche, axe, pivot)
> ont aussi leur paire.

### 2.2 Paires minimales, glyphe par glyphe

« Source » : **cours** (démontré par un personnage) ou **monde** (deux relevés trouvés : inscription, geste,
dessin dans la poussière). Les noms marqués * sont des noms de travail de ce siège, à valider par Magie. Règle A29 : **aucun nom de tracé-type ne contient un nom de légende** d’UNIVERS § 5.11 (Foyer, Eau, Vent, Roc, Fanal, Pousse, Négatif, Halage, Pivot, Épingle, Guet, Bordure, Réserve, Pliure), sinon le nom donne le sens du glyphe ; d’où *Veilleuse* (ex-*Foyer tenu*), *Germoir* (ex-*Pousse*), *Bourrade* (ex-*Poussée* de MAGIE § 3.6), *Volte* (ex-*Pivot*), *Traînée ardente* (ex-*Traînée de feu*). Contrôle à automatiser (test sur les données).

| Glyphe | Tracé-type A | Tracé-type B (ne diffère que par le glyphe) | Ce que la paire fait voir | Source |
|---|---|---|---|---|
| Feu | *Étincelle* `○1[Feu²]` sur une lanterne | *Goutte* `○1[Eau²]` sur une braise | Le glyphe dit quoi ; le contour dit où | cours 1 |
| Eau | *Goutte* | *Étincelle* | idem | cours 1 |
| Vent | *Souffle** `○1[Vent²]` sur des bûches mouillées (elles sèchent) | *Goutte* sur les mêmes bûches (rien ne change, elles restent mouillées) | Vent sèche, Eau mouille | monde (dessin dans la poussière + girouette peinte) |
| Pierre | *Muret* `○1[Pierre²] →E 4` | *Traînée ardente* `○1[Feu²] →E 4` | Même canal, autre matière : une ligne de murets | cours 4 |
| Lumière | *Lanterne* `○1[Lumière², Tenue]` | *Veilleuse* `○1[Feu², Tenue]` | Éclaire sans brûler | monde (lot suivant) |
| Sève | *Germoir** `○1[Sève²]` sur une jardinière | *Goutte* sur la même jardinière | Sève fait pousser, Eau seulement abreuve | monde (trident gravé sur un mur de jardin) |
| Inversion | *Gelure* `○1[Feu², Inversion]` sur une flaque | *Étincelle* sur la même flaque | Le contraire de la matière | monde (borne gravée près d’une glace qui ne fond pas) |
| Élan | *Bourrade** `○1[Élan²] →E 2` sur une caisse | *Ruisseau** `○1[Eau²] →E 2` sur la même caisse | La flèche **déplace** au lieu de **faire couler** | cours 3 |
| Tourbillon | *Volte* `○1[Tourbillon]` sur une statue | *Étincelle* sur la même statue | La statue tourne au lieu de chauffer | cours 8 |
| Miroir | *Jumeaux* = *Étincelle* + axe | *Étincelle* seule | Une copie de l’autre côté de l’axe, sans encre | monde (façade symétrique, axe gravé) |
| Tenue | *Veilleuse* `○1[Feu², Tenue]` | *Étincelle* | L’effet est réappliqué 3 tours | cours 9 |
| Guet | *Flaque dormante** `○1[Eau², Guet]` sur un sentier | *Goutte* sur le sentier | L’effet attend qu’on entre | monde (œil gravé sur un vieux piège) |
| Bord | *Enclos* `◇13[Pierre, Bord]` | *Dalle** `◇13[Pierre]` | Le tour (8 cases) vs tout (13) | cours 6 |
| Garde | `□25[Pierre] ∩ ○9[Garde]` (anneau) | `□25[Pierre]` (bloc plein) | La Garde retire des cases : une différence | cours 7 |
| Paramètre force | *Brasier* `○1[Feu³]` | *Étincelle* `○1[Feu²]` | Plus le glyphe remplit le contour, plus c’est fort | cours 2 |
| Paramètre flèche | *Traînée ardente* `○1[Feu²] →E 4` | *Étincelle* | La flèche fait couler en ligne | cours 3 |
| Paramètre chevauchement | *Lentille de vapeur* `○2[Feu] ∩ ○2[Eau]` | `○2[Feu, Eau]` (mélange partout) | Le mélange n’a lieu que dans le chevauchement | cours 5 |

### 2.3 Ce qui est dit, ce qui est trouvé

Pour concilier l’inspiration *Harry Potter* (on apprend des sorts nommés) et les patrons muets (décision 7) :

- **Les cours enseignent des phrases** (tracés-types dont l’effet *global* est montré) et la **grammaire**.
  Ils ne nomment **jamais** un glyphe isolé ni sa signification (règle adoptée par le conseil, § 1).
- **Le monde donne des mots** sans étiquette (bornes, minutes anciennes, gestes de Ném, dessins dans la
  poussière : UNIVERS § 5.7).
- **Le carnet** est l’endroit où le joueur écrit ce que chaque mot veut dire (la « légende »).

Même un glyphe vu en cours doit être décodé (« dans l’*Étincelle*, lequel des traits fait le feu ? »).
Répartition prévue : 8 glyphes par les cours, 6 trouvés (§ 5.3).

### 2.4 La boucle en 5 étapes

Deux niveaux : le **glyphe** (le mot) et la **construction** (contour + glyphes + flèche/axe : la phrase).
Chacun a son niveau N0–N4. Fondements : étayage (Wood, Bruner & Ross), apprentissage cognitif (Collins,
Brown & Newman : modéliser → accompagner → étayer → estomper), estompage des exemples résolus (Renkl &
Atkinson). L’affichage du calque suit les paliers d’INTERACTION § 4.3 (P0 complet, P1 partiel, P2 amorce,
P3 absent).

| Étape | Ce que voit le joueur | Ce qu’il fait | Critère de réussite | Estompage | Ré-étayage |
|---|---|---|---|---|---|
| **N0 Copier** | Le tracé-type en calque **P0**, à la bonne place et à la bonne taille, chevrons de sens suggéré ; un personnage vient de le tracer | Repasse contour puis glyphe | Glyphe reconnu ; contour fermé ; lecture conforme | → N1 après **1** réussite | Glyphe non lu 2 fois de suite → chevrons animés rejoués |
| **N1 Compléter** | Le glyphe en calque **P1** (sommets, extrémités), **flottant** : le joueur le pose ; pas de contour (ou l’inverse pour une construction) | Choisit **position et taille** (décision 7), trace le glyphe | Lecture qui atteint la cible ; glyphe reconnu | → N2 après 2 réussites dans 2 situations différentes | Lecture manquant la cible 3 fois → calque P0 pour ce lancer seulement |
| **N2 Rappeler** | Rien ; après **6 s** d’hésitation, l’amorce **P2** (point de départ + direction initiale) | Trace de mémoire | Glyphe reconnu du premier coup, sans amorce | → N3 après 2 réussites sans amorce, séparées par au moins une autre situation | Amorce sollicitée ou lecture ratée 2 fois → retour N1 pour ce glyphe, remonte au succès suivant |
| **N3 Varier** | Une situation où le tracé-type **ne marche pas tel quel** (cible plus loin, en L, de l’autre côté de l’eau courante) | Modifie **un** constituant | Résolu avec ≤ 3 cycles « lecture → modification » avant lancer | Aucun calque ; un personnage peut rappeler le tracé-type d’origine | > 5 cycles sans progrès → le personnage montre une **variation analogue** sur un autre tracé-type, pas la solution |
| **N4 Créer** | Situation **ouverte**, sans référence | Compose une combinaison jamais montrée ; peut la **nommer** (recueil) | Résolu par une combinaison absente des tracés-types ; L3 validé si cela se reproduit dans un 2e contexte | — | Abandon ou > 8 cycles → le carnet rappelle **deux** relevés pertinents |

Règles transverses :

- **L’estompage suit la réussite de reconnaissance et de lecture, pas la qualité du geste.** Un glyphe
  reconnu mais tremblé est « su » ; la qualité (MAGIE § 4.5) ne joue que sur la force et l’encre.
  **[Désaccord avec INTERACTION § 4.4]**, qui fait descendre les paliers selon la qualité moyenne : voir § 12.
- **Le calque reste disponible sur demande** (INTERACTION § 4.3), sans coût ; un tracé fait avec une aide
  supérieure au niveau courant ne compte pas comme preuve d’autonomie (même règle qu’Interaction).
- **Ré-étayer est local et temporaire** : pas de rétrogradation visible, pas de message d’échec.
- **Retour après absence** : un glyphe inutilisé depuis plus de 14 jours redescend d’un niveau pour son
  *premier* usage seulement.
- **Le niveau pilote aussi la lecture L3** (MAGIE § 6) : conséquences complètes en N0-N1, réduites en N2,
  absentes en N3-N4, et toujours limitées aux règles validées au carnet (A6).

### 2.5 Tracés-types et créations

- **Aucun bonus** aux tracés-types (brief, piste 12) : soutenu. Un bonus ferait du tracé-type un plafond
  confortable et tuerait l’étape Créer. Les médailles indépendantes de MAGIE § 9 (économe, juste, sobre,
  inventif) récompensent sans prescrire.
- Le joueur **nomme ses créations** (effet de génération, Slamecka & Graf) ; elles entrent au recueil et
  peuvent se reposer en calque (MAGIE § 3.7).
- Fin d’arc : le joueur anime une veillée pour Sacha (UNIVERS § 5.12) : enseigner (effet « protégé »,
  Chase et al.) est la forme la plus exigeante de L3/L4.

---

## 3. Les cours

### 3.1 Format : la veillée et le levé

UNIVERS § 5.12 donne la forme diégétique (veillée = cours ; levé = travaux pratiques ; rendu de feuille =
examen ; tutorat de Sacha). Un cours = **une notion de grammaire, deux à trois tracés-types**, quatre temps :

| Temps | Durée | Contenu | Principe |
|---|---|---|---|
| 1. Situation | 30-60 s | Un problème concret sur la feuille 9×9 | Le besoin précède la réponse |
| 2. Démonstration | 60-90 s | Aube trace un tracé-type **en pensant tout haut** sur ses *choix* (« je prends juste la case, pas plus »), puis le second de la paire ; Pia tente et rate une fois, on regarde pourquoi | Exemple résolu + exemple d’erreur |
| 3. Pratique guidée | 2-3 min | N0 puis N1 dans une variante | 2-3 lancers, pas plus |
| 4. Essai libre | 1-2 min | Une petite variation N3 | Clore sur une réussite de *compréhension* |

**5 à 7 minutes, plafond dur 8.** Pas de quiz, pas de note, pas plus de deux lignes d’explication.
Le reste de la pratique se fait dans l’énigme qui suit (le levé).

### 3.2 Les 10 cours, alignés sur les énigmes de MAGIE § 7

| # | Notion | Tracés-types | Glyphe(s) enseigné(s) | Énigme qui suit | Compétences |
|---|---|---|---|---|---|
| 1 | Le contour dit *où*, le glyphe dit *quoi* | *Étincelle*, *Goutte* | Feu, Eau | É1 | L2, G2 |
| 2 | La force : la part du contour | *Étincelle*, *Brasier* | — | É2 | G4 |
| 3 | La flèche : faire couler, faire bouger | *Traînée ardente*, *Ruisseau**, *Bourrade** | Élan | É3 | G7, L2 |
| 4 | La forme coûte : ligne, bande, bloc | *Muret*, bande `○5[Pierre]`, bloc 3×3 | Pierre | É4 | G1 |
| 5 | Deux zones qui se chevauchent | *Lentille de vapeur*, `○2[Feu, Eau]` | — | É5 | G8 |
| 6 | Le tour et le dedans | *Enclos*, *Dalle** | Bord | É6 | G1, G9 |
| 7 | Protéger, soustraire | anneau par différence, *Abri* `○4[Garde]` | Garde | revisite É6 (C), É7 (B) | G8 |
| 8 | Tourner sur place | *Volte* horaire / antihoraire | Tourbillon | É8 | G6 |
| 9 | Durer, maintenir, transformer | *Veilleuse*, *Abri* vs *Abri tenu* | Tenue | É9 | D5 |
| 10 | Lire le tracé d’un autre | relevés anciens, tracés de Pia | — | É10 et suite | L4, D6 |

Hors prototype : un cours « Changer d’échelle » (minute ↔ feuille) si *Arpenteurs* est retenu.

Rythme : **un cours, puis l’énigme et 0 à 2 situations de réinvestissement**. Les cours occupent **moins de
15 %** du temps de jeu.

### 3.3 Que la pratique compte sans corvée

1. **Maîtrise par l’usage en situation** (décision 9) : jamais « trace ce glyphe 5 fois ». Les situations sont
   **taguées** par glyphes et compétences requis.
2. **Répétition espacée** (méta-analyse Cepeda et al. ; « difficultés désirables », Bjork) : chaque glyphe a
   un intervalle de retour qui double à chaque réussite autonome (≈ 10 min → 30 min → 1 h 30 → session
   suivante → deux sessions plus tard). Un **ordonnanceur** place des situations facultatives (rencontres,
   demandes d’habitants) qui exigent les glyphes « dus ». Les **revisites** prévues par MAGIE (É2-C après
   É6, É4-C après É6, É8-B après le Miroir) sont des retours espacés tout trouvés.
3. **Entrelacement** (Rohrer & Taylor ; Kornell & Bjork) : après 2-3 usages groupés, les situations mélangent
   les familles sans dire quel glyphe employer. Choisir *quoi* utiliser est la moitié de la compétence.
4. **La fluidité se voit sans compteur** : un tracé net paie 20 % d’encre en moins (A3), un glyphe bien
   proportionné atteint la force voulue.
5. **Récupération plutôt que relecture** (effet de test, Roediger & Karpicke) : le carnet se consulte avant
   le tracé ; on trace ensuite de mémoire, ou l’on appelle le calque (aide comptée comme aide).

---

## 4. Le carnet de terrain (carnet d’hypothèses)

### 4.1 Principe

Inspiré de *Chants of Sennaar*, incarné par UNIVERS § 5.7 : le jeu consigne les **relevés**, le joueur
propose un sens dans la **légende** (au crayon), le jeu valide par lots quand assez de relevés concordent
(« vérité terrain ») et l’hypothèse **s’encre**. Il ne dit jamais laquelle d’un lot est fausse. Trois parties :
la **légende** (glyphes), les **règles** (réactions et géométrie), le **recueil** (tracés-types et créations).

### 4.2 Modèle de données conceptuel

| Entité | Champs | Remarques |
|---|---|---|
| **Relevé** (auto) | id ; moment ; feuille ; source (`lancer du joueur` / `vu chez un personnage` / `inscription` / `geste`) ; sort lu (glyphes par identité visuelle, contours : cases, encre ; flèche, axe, pivot) ; règles déclenchées (`feu-brule`, `propage`…) ; objets touchés avant/après ; vignette | Créé à chaque lancer et démonstration vue (PROTOTYPE § 3.6 : chaque application de règle produit une observation). Seuls les relevés **informatifs** sont mis en avant. |
| **Glyphe** | identité visuelle ; croquis du joueur ; lieux de découverte ; carte de sens posée ; nom donné par le joueur ; statut ; relevés liés ; niveau N0-N4 | Le jeu ne lui donne **pas de nom** (UNIVERS § 5.11 : les noms n’existent que dans la bouche des personnages et la légende du joueur). |
| **Carte de sens** | picto + mot court (« chauffe », « mouille », « sèche », « pousse », « contraire », « tourne », « le tour », « protège », « dure », « attend », « reflète »…) ; débloquée par | Une carte apparaît quand l’effet correspondant a été observé une fois. Une page offre **toujours plus de cartes que de glyphes** (leurres plausibles). |
| **Page** | 3-4 glyphes groupés (par feuille de découverte) ; état `ouverte` / `prête` / `vérifiée` ; vérifications ratées ; relevés depuis la dernière vérification | Unité de validation (adoptée par le conseil, § 1). Exception : la page 1 a 2 glyphes (Feu, Eau). |
| **Règle** | énoncé à trous ; options illustrées ; type `réaction` (format MAGIE : « Feu sur herbe → brûle, et ça se propage ») ou `géométrie` (« Pour la même zone, la forme la plus __ coûte le moins ») ; statut | Une règle de réaction validée **débloque sa conséquence dans la lecture L3** (A6). |
| **Statut** | `vide` → `supposée` (crayon) → `étayée` → `confirmée` (encre) | Irréversible une fois encrée. |

**[→ Prototype]** Le `validate(hyp)` hypothèse par hypothèse de PROTOTYPE § 3.8 (avec un retour
`contredite`) doit devenir une validation **par page**, sans retour individuel : voir § 12.

### 4.3 Règles exactes de validation

**Légende (par page).**

1. « Glyphe G = sens S » est **étayée** quand il existe au moins **2 relevés** où G est présent, **dans 2
   contextes différents** (objets ou feuilles), dont **au moins 1 lancer du joueur**. Une **paire minimale**
   compte pour deux relevés.
2. Quand tous les glyphes d’une page sont étayés, la page est vérifiée **automatiquement** (pas de bouton).
3. Tout juste → la page **s’encre** ; les tracés-types du recueil qui contiennent ces glyphes s’annotent
   (« *Étincelle* = contour + chauffe »). C’est la **conclusion**, explicite.
4. Au moins une erreur → « Pas encore », **rien d’autre**.
5. **Garde contre la force brute** : après un échec, la page ne se revérifie qu’après **au moins un nouveau
   relevé impliquant un glyphe de la page**. Avec 4 glyphes et 6 cartes (360 attributions), deviner coûte
   plus cher que raisonner. Le rembobinage étant gratuit (MAGIE § 4.7), un lancer d’essai ne coûte que le
   temps de le concevoir : c’est voulu.

**Règles de réaction (par page de matière).** Mêmes seuils (2 relevés concordants dont 1 lancer du joueur),
regroupées par matière (« Feu » : brûle, se propage, sèche…), validées par lot. Raccourci facultatif :
l’épreuve (règle 6).

**Règles géométriques (par épreuve, facultative, A6).**

6. L’**épreuve de vérification** : une petite situation où le joueur **prédit** l’issue d’un sort donné en
   choisissant parmi 3 vignettes, **avant** de lancer ; la lecture n’affiche que les cases (effet voilé).
   Deux prédictions justes dans deux configurations différentes → règle encrée. Une prédiction fausse →
   le lancer a lieu, le résultat devient un relevé. Hypothèse → test → conclusion, littéralement.
   À défaut d’épreuve, une règle géométrique s’encre après **3 relevés concordants** issus de lancers du
   joueur (par exemple trois contours de formes différentes pour des zones comparables).
   **Attention G3** : avec la règle des 50 %, l’agrandissement n’est qu’*approximativement* ×2 / ×4
   (9,7 → 21,7 gouttes ; 9 → 36 cases). Les options de l’épreuve sont donc **comparatives** (« à peu près
   deux fois / quatre fois / huit fois »), jamais un calcul exact.

### 4.4 Hypothèses fausses : sans les révéler brutalement

| Palier | Déclencheur | Ce que fait le carnet |
|---|---|---|
| 0 | Hypothèse posée | Rien. On a le droit de se tromper. |
| 1 | Le joueur lance un sort dont l’issue contredit sa carte | Le relevé s’affiche **à côté** de la carte : « Tu as noté *mouille*. Ici, les bûches ont séché. » Confrontation, pas verdict (conflit cognitif). |
| 2 | 2 vérifications ratées sur la page | Le carnet met en relief **un** relevé, le plus discriminant, sans dire quelle carte il contredit. |
| 3 | 3 vérifications ratées ou 15 min sans progrès | Jo propose une **épreuve** : une paire minimale prête à lancer (« change une seule chose à la fois »). |
| 4 | Demande explicite (« souffleur ») | Le carnet indique qu’**une** carte précise ne colle pas. Jamais la bonne réponse. Usage consigné (§ 6). |

Une carte fausse n’empêche **jamais** de progresser : la légende sert le joueur, elle ne garde aucune porte.
Ce qui garde les portes, c’est la capacité à résoudre la situation.

### 4.5 Le joueur qui revient après deux semaines

- **Page « Où j’en étais »** à la reprise : les 3 derniers relevés informatifs, les pages ouvertes et leurs
  preuves, la question en suspens, la dernière création.
- **Échauffement** : la première situation exige 2 tracés-types anciens et encrés (récupération espacée),
  avec le recul temporaire d’un niveau d’étayage (§ 2.4).
- Le recueil montre **le tracé du joueur lui-même** (son meilleur lancer) : un exemple résolu personnel.
- Le croquis fait à la découverte est conservé : il retrouve sa propre main.

---

## 5. Patrons sans étiquette

### 5.1 Comment le joueur apprend ce que fait un patron trouvé

Quatre sources de preuve, à combiner ; aucune ne suffit seule :

1. **Contexte du lieu** (indice faible) : UNIVERS § 5.7 (borne de sommet, margelle de puits, grange incendiée).
   **[→ Univers]** Le contexte doit *suggérer sans trancher* (le trident sur un mur de jardin : Sève… ou Garde ?).
2. **Geste d’un personnage** (indice moyen) : Ném trace un signe ; on voit l’effet, mêlé à d’autres glyphes.
3. **Essai du joueur en situation** (preuve forte) : sans risque grâce au rembobinage gratuit.
4. **Lecture avant lancement** : elle montre les **cases** même pour un glyphe inconnu, et « ? » pour son
   effet jusqu’au premier lancer (A6). La géométrie reste explicable ; le sens reste à découvrir.

### 5.2 Faut-il un bac à sable ?

Le rembobinage gratuit fait déjà de chaque feuille un terrain d’essai. **Pas de bac à sable au prototype.**
Plus tard, un « terrain d’essai » 5×5 à accessoires fixes (lanterne, flaque, caisse, jardinière, statue)
pourra servir aux joueurs qui veulent isoler un effet ; jamais exigé, jamais suffisant pour tout voir.
Sur découverte pure contre guidée : la découverte **assistée** l’emporte nettement, surtout chez les novices
et les enfants (Alfieri et al. ; Mayer, « three-strikes rule » ; Kirschner, Sweller & Clark). L’assistance
vient ici des paires minimales, du carnet et des paliers d’aide, pas d’un mode à part.

### 5.3 Courbe de découverte (14 glyphes de MAGIE § 2.2)

| Moment | Énigmes | Glyphes nouveaux | Mode | Cumul |
|---|---|---|---|---|
| 0-10 min | cours 1, É1 | Feu, Eau | cours | 2 |
| 10-60 min | É2-É5 | Vent (trouvé, facultatif en É2), Élan (cours 3), Pierre (cours 4), Inversion (trouvée, facultative en É4) | 2 cours, 2 trouvés | 6 |
| 1 h-2 h | É6, É7 + réinvestissement | Bord (cours 6), Garde (cours 7), Sève (trouvée, É7) | 2 cours, 1 trouvé | 9 |
| 2 h-3 h 30 | É8, É9, É10 + réinvestissement | Tourbillon (cours 8), Miroir (trouvé), Tenue (cours 9), Guet (trouvé, É10) | 2 cours, 2 trouvés | 13 |
| lot suivant | — | Lumière (trouvée) | trouvé | 14 |

Contraintes de rythme :
- **Au plus un glyphe nouveau *exigé* par énigme.** Un glyphe trouvé peut apparaître comme voie facultative
  (Vent en É2, Inversion en É4, Miroir en revisite d’É8) : il s’explore sans bloquer.
- **Après la première heure, au moins 20 minutes entre deux glyphes exigés**, d’où les situations de
  réinvestissement entre É5 et É10 dans le jeu complet.
- **Un glyphe nouveau n’arrive que lorsque les précédents sont à N2** pour la majorité des testeurs (à mesurer).
- Vocabulaire complet vers 3 h 30 - 4 h ; la suite du jeu est grammaire, création, lecture d’autrui — comme
  dans une langue, l’expression vient après le vocabulaire.

**Remarques sur l’ordre de MAGIE § 7** (proposées, non imposées ; voir § 12) : É4 introduit deux glyphes,
É6 deux, É8 deux. Ce siège propose de **découpler** : Pierre enseignée au cours 4 *avant* É4 et Inversion
facultative ; Garde au cours 7 *après* É6 (É6-A n’en a pas besoin) ; Miroir trouvé *après* É8 (É8-A se fait
avec le seul Tourbillon), puis revisite pour la solution à 9 gouttes.

---

## 6. Évaluation : savoir que le joueur a compris

### 6.1 Principe

Pas de quiz. Conception centrée sur les preuves (Mislevy) et évaluation furtive (Shute) : pour chaque
compétence de § 1.3, quelles actions en sont la preuve. L’évaluation sert **au jeu** (ordonnanceur,
estompage, aides), pas à noter le joueur.

### 6.2 Réussi par hasard ou compris ?

Une réussite ne prouve l’**autonomie** que si :

| Condition | Pourquoi | Mesure |
|---|---|---|
| **Sans étayage** | Une réussite sous calque prouve la copie | Niveau N2+ ; pas d’amorce, pas de souffleur |
| **Peu de tâtonnement** | La lecture est recalculée à chaque levée de doigt (INTERACTION § 6.5) : on peut ajuster à l’aveugle jusqu’au vert | ≤ 3 cycles « lecture → modification » avant le lancer ; ≤ 1 rembobinage |
| **Contexte nouveau** | Refaire la même énigme prouve la mémoire de la solution | Situation jamais vue |

**Transfert** : deux réussites autonomes, **espacées d’au moins une session**, dans deux contextes.

Le risque de l’oracle est traité par A6 (effet « ? » pour un glyphe jamais observé, conséquences seulement
pour les règles encrées) ; reste à le **mesurer** (cycles lecture-modification, rembobinages).

### 6.3 États par compétence

`non vue` → `exposée` → `guidée` → `autonome` → `transférée`. Seul `transférée` est montré au joueur, de façon
diégétique (le glyphe s’encre plus franchement dans la légende).

### 6.4 Indicateurs

| Indicateur | Usage en jeu | Usage en test (P5) |
|---|---|---|
| Reconnaissance au premier tracé, par niveau d’étayage | Estompage / ré-étayage | C1, difficulté des formes |
| Cycles « lecture → modification » et rembobinages avant réussite | Compris / tâtonné | Usage de l’oracle |
| Réussite au premier lancer en contexte nouveau | État `autonome` | Qualité de l’induction |
| Encre finale / par de l’énigme | Preuve G1 | Optimisent-ils ? |
| Vérifications ratées par page ; relevés entre deux vérifications | Paliers d’aide § 4.4 | Force brute, pages trop dures |
| Prédictions justes aux épreuves | G3, G5, G6 | Les règles géométriques passent-elles ? |
| Solutions non canoniques | Preuve L3 | C4, C5 |
| Délai depuis le dernier usage / réussite au retour | Ordonnanceur | Courbe d’oubli réelle |
| Usage du souffleur | — | Points de blocage |

### 6.5 Test de prédiction pour P5 (PROTOTYPE C6)

Six items, deux versions équivalentes (début / fin de session), réponse sur grille papier 9×9 : « quelles
cases changent, et comment ? ». Ils couvrent ce qu’une session de 40 minutes atteint (É1-É4, voire É5).

| # | Sort montré (version A) | Ce qu’on vérifie | Version B (équivalente) |
|---|---|---|---|
| 1 | `○5[Feu²]` en bande c4-g4, parchemins en c3, e5 couverts à 25 % | Cases limites (règle des 50 %) | Bande d6-d2 verticale |
| 2 | *Brasier* vs *Étincelle* sur bûches mouillées : lequel allume ? | Force = part du contour | Petit Feu dans un grand contour |
| 3 | `○1[Eau²] →E 3` depuis b4 | Canal en ligne, s’arrête au premier obstacle | `○1[Eau²] →N 3` depuis e8, muret en e6 (le canal s’arrête sur le muret, en e6 ; vérifié par Magie, MAGIE.md § 13.2) |
| 4 | `○1[Élan²] →E 2` sur une caisse (poids 2) avec un rocher sur le trajet | Translation, arrêt, poids | Diagonale `→NE 2` (un pas en diagonale est refusé si les deux cases orthogonales voisines sont bloquantes) |
| 5 | `○1[Feu², Inversion]` sur une flaque | Contraire de la matière | `○1[Eau², Inversion]` sur de la boue |
| 6 | `○2[Feu] ∩ ○2[Eau]` sur trois objets | Mélange dans le seul chevauchement | Chevauchement vertical |

Critère C6 proposé par Prototype (≥ 70 % en
fin, +20 points) : **accepté**.

---

## 7. Différenciation et accessibilité cognitive

### 7.1 Profils

| Profil | Risque | Réponse |
|---|---|---|
| **Rapide / adulte** | Ennui ; étayage contre-productif | Estompage dès la 1re réussite ; **dispense** de cours (« montre-moi » : essai libre d’abord, réussi → cours sauté, tracés-types ajoutés au recueil) ; médailles ; glyphes facultatifs |
| **Lent / prudent** | Surcharge, peur de l’échec | Aucun chronomètre ; étayage gardé tant qu’il faut ; rembobinage gratuit ; Ilse et Pia ratent aussi |
| **Enfant 9-10 ans** | Lecture, formulation | Cartes en picto + mot, voix ; pages de 3 glyphes ; paliers d’aide § 4.4 plus tôt (seuils × 0,7) |
| **Explorateur** | Saute les cours | Cours dispensables ; tracés-types aussi trouvables dans le monde |

Pas de menu « difficulté » : les seuils s’ajustent aux indicateurs. Un réglage « aide du carnet : discrète /
normale / généreuse » existe pour parents et enseignants.

### 7.2 Mode timbre : retire-t-il l’apprentissage ?

Paramètres arbitrés (A5) : qualité 0,6 fixe, encre ×1,0, jamais le rabais « net » ; palette des formes vues,
sans nom ni famille, dans l’ordre de découverte (INTERACTION § 9.1) ; contours rectangle / ellipse / polygone
aimantés aux cases.

| Compétence | En timbre | Verdict |
|---|---|---|
| G1-G9 | Le joueur fixe forme, position et taille du contour, la taille relative du glyphe (3 paliers), la flèche, l’axe ; l’encre reste la longueur | **Conservée** |
| D1-D6 | Identique | **Conservée** |
| L2-L4 | Identique | **Conservée** |
| L1, sens des glyphes | Timbres sans inscription : choisir le bon = rappeler le sens | **Conservée** |
| L1, forme des glyphes | La palette **montre** les formes : le rappel devient **reconnaissance** | **Perdue en partie** |

Le timbre retire le **rappel de la forme** (et le bénéfice moteur de l’écriture manuscrite sur la
reconnaissance, documenté chez l’enfant par Longcamp et al.) : c’est exactement la part « geste » qu’il doit
retirer. En timbre, Copier/Compléter deviennent « poser sur le calque » puis « poser sans calque » ; Rappeler
devient « choisir le bon timbre sans aide » ; Varier/Créer sont inchangés. Passage libre tracé ↔ timbre.
UNIVERS § 5.8 le dit mieux que nous : « Le timbre fait la main sûre, il ne fait pas la carte juste. »

### 7.3 Accessibilité cognitive

- **Lecture minimale** : aucun texte obligatoire de plus de 12 mots ; répliques des cours en voix ; cartes
  de sens picto d’abord ; règles à trous à options illustrées.
- **Dyslexie** : rien ne dépend de l’orthographe ; les noms des créations peuvent être dictés ou dessinés.
  **Écriture en miroir** : le sens du Tourbillon se lit sur la forme de la spirale (A11) ; un enfant qui écrit
  en miroir obtient l’autre sens. La grosse flèche de rotation de la lecture et le rembobinage gratuit
  suffisent, à condition de **ne jamais exiger** au prototype un sens de rotation sans le montrer à la
  lecture (É8 le montre).
- **Dyspraxie** : mode timbre ; tolérances d’INTERACTION § 6.1 ; aucun geste chronométré.
- **Dyscalculie** : jauge d’encre, cases surlignées (A15) ; aucune énigme n’exige un calcul qu’on ne peut
  pas faire en comptant ou en comparant deux jauges.
- **Attention** : sessions naturelles de 15-25 min (un cours + une énigme) ; page « Où j’en étais ».
- **Mémoire de travail** : au plus 2 notions nouvelles en jeu ; le carnet est une mémoire externe *des
  preuves*, pas des réponses.

---

## 8. Plan pédagogique du prototype

Base : énigmes É1-É10 de MAGIE § 7, tranche verticale Val-Croisé (UNIVERS), personnages Aube (démontre),
Jo (fait expérimenter), Pia (rate), Sacha (questionne), Ilse (Eau, timbre). Premier contour enseigné :
**un carré**, pas un cercle (UNIVERS § 7.3, A14). La session P5 dure 40 min : elle couvre en pratique
jusqu’à É4.

### 8.1 Les 10 premières minutes

| Min | Situation | Ce que fait le joueur | Étape | Ce qu’on veut voir |
|---|---|---|---|---|
| 0:00-1:00 | Veillée. Une lanterne éteinte en e5. Aube trace l’*Étincelle* : carré d’environ 1,5 case autour de e5, Feu au milieu. La lanterne s’allume. | Regarde. | Démonstration | — |
| 1:00-2:30 | Un brasero en c7. Calque **P0** complet de l’*Étincelle* sur c7. | Repasse contour puis glyphe ; voit la lecture (c7 teintée ; effet connu car vu chez Aube) ; lance. La jauge baisse d’environ 9 gouttes. | N0 Copier | Reconnaissance ; découverte de la lecture et de la jauge |
| 2:30-4:00 | Ilse trace la *Goutte* (même carré, Eau) sur une braise fumante en g3 : elle s’éteint. Puis un seau vide en g7, calque P0. | Repasse et lance : le seau se remplit. | Paire minimale + N0 | Même contour, glyphe différent |
| 4:00-5:00 | Le carnet s’ouvre : page « Veillée », 2 croquis, 4 relevés, 3 cartes (chauffe, mouille, éclaire). | Pose « chauffe » et « mouille ». Les deux glyphes sont étayés (2 relevés, 2 contextes, 1 lancer chacun) → la page **s’encre**. | Conclusion D1-D2 | Premier « j’ai compris » ; le leurre évite le pile ou face |
| 5:00-6:00 | Pia trace une *Étincelle* trop grande autour d’une lanterne voisine d’un sac de grain : la lecture teinte le sac. Sacha : « Pourquoi elle ne lance pas ? » | Montre la case du sac (toucher). | Exemple d’erreur | Lire avant de lancer ; prépare le piège d’É1 |
| 6:00-9:30 | **É1 Les trois mèches** (budget 26, par 14). Calque **P1** du Feu, flottant ; pas de contour. | La plupart font trois petits contours (≈ 23-24 : réussi). Jo : « Et d’un seul trait ? » Rembobinage gratuit → une bande c4-g4 (14). Le piège c3-g5 est montré par la lecture (6 parchemins). | N1 Compléter → N3 Varier | G1 vécu : trois tours coûtent plus qu’un long ; G2 : parchemins à 25 % non pris |
| 9:30-10:00 | Près de la porte, un **dessin dans la poussière** (boucle sur tige : Vent), « à relever avant le vent ». | Le croque dans le carnet. | Amorce de découverte | Curiosité ; question ouverte |

À 10 minutes : 2 glyphes encrés, 1 patron muet relevé. Mesures : reconnaissance du Feu à N1 ≥ 80 % ;
page 1 encrée sans souffleur ; bande choisie spontanément par au moins un tiers des testeurs (sinon après
la remarque de Jo).

### 8.2 La première heure

| Tranche | Contenu | Nouveau | Étapes | Compétences |
|---|---|---|---|---|
| 10-20 min | **Cours 2 « La force »** : *Étincelle* vs *Brasier* sur des bûches mouillées (le moyen « siffle », le grand allume). **É2 Le brasero trempé** (budget 18, par 9) : A *Brasier* ; B (facultatif) le **Vent** relevé à 9:30, essayé pour sécher puis allumer. | Paramètre force ; Vent en essai libre | N1-N3 ; hypothèse testée | G4, D3 |
| 20-30 min | **Cours 3 « La flèche »** : *Traînée ardente* vs *Ruisseau** (canal), puis *Bourrade** vs *Ruisseau* (l’Élan fait bouger au lieu de couler). **É3 La dalle** (budget 28, par 12) : pousser le rocher, ou contourner la caisse en diagonale. | Élan ; flèche | N0-N3 | G7, L2 |
| 30-34 min | Carnet, page « Moulin » (Vent, Élan + leurres « sèche », « mouille », « pousse », « tourne »). Première **vérification ratée** probable ; il faut un nouveau relevé. | — | D4 | Réviser |
| 34-46 min | **Cours 4 « La forme coûte »** : *Muret* (flèche, 12) vs bande `○5[Pierre]` (13) ; bloc 3×3 (9,2) vs bande 1×9 (19) → règle à trous « pour la même zone, la forme la plus __ coûte le moins ». Au gué, une **borne gravée** (lemniscate : Inversion) près d’une plaque de glace qui ne fond pas. **É4 Le gué** (budget 22, par 14) : B le tronc (Élan connu) ou A *Gué de givre* (Inversion, à tester). Piège du muret en c5 montré par la lecture. | Pierre ; Inversion (facultative) | N0-N1 Pierre ; hypothèse Inversion | G1, D2-D3 |
| 46-56 min | **Cours 5 « Deux zones »** : *Lentille de vapeur* vs `○2[Feu, Eau]`. **É5 Le four, la roue et la jardinière** (budget 27, par 17) : premier sceau à deux contours. | Chevauchement | N1-N3 | G8 |
| 56-60 min | Rencontre espacée (*Étincelle* « due ») puis **épreuve ouverte** : trois engrenages grippés alignés, budget 30. Rien n’a été montré pour ça : *Conduite de vapeur* `○1[Feu, Eau] →E 3` (14) ou autre. Le joueur **nomme** sa solution. | — | **N4 Créer** | L3, G1 |

Fin de la première heure : **6 glyphes** (dont 2 trouvés et facultatifs), 5 cours, 5 énigmes, 1 création
nommée. Si plus de la moitié des testeurs n’arrivent pas à l’épreuve finale sans souffleur, on retire
l’Inversion de la première heure (É4-A reste une revisite après É6, comme É4-C).

### 8.3 Protocole de test

Celui de PROTOTYPE § 7, 40 min par testeur. Effectif (A30) : **10 testeurs au minimum** (seuil des critères
go/no-go), **cible 12-16** si le recrutement le permet, dont au moins 8 de 10-13 ans. En plus :
- les 6 items du § 6.5 en début et en fin ;
- 3 questions hors jeu : « que fait ce signe ? » pour Vent, Élan, Pierre (sens jamais écrit nulle part) ;
- critère pédagogique propre : ≥ 70 % des testeurs (7 sur 10 au minimum) donnent le sens juste du Vent **sans
  l’avoir lu**, et ≥ 60 % choisissent une forme économe dans la dernière énigme jouée.

---

## 9. Dépendances

| Siège | Ce que ce document attend |
|---|---|
| **Magie** | (1) Paires minimales réalisables pour les 14 glyphes (§ 2.2) et noms des tracés-types marqués *. (2) Découplage proposé de l’ordre d’introduction (§ 5.3) ou sa réfutation argumentée. (3) Format des règles de réaction pour le carnet (`feu-brule`, `propage`…) et liste des règles qui débloquent L3. (4) Situations de réinvestissement entre É5 et É10 (2 à 3), taguées. (5) Vérification des 6 items du test de prédiction (§ 6.5) contre le moteur. |
| **Univers** | (1) Lieux de découverte pour les 6 glyphes trouvés, qui suggèrent sans trancher (§ 2.2, colonne « source »). (2) Répliques de veillée où personne ne nomme le sens d’un glyphe. (3) Vocabulaire des cartes de sens (mots de métier). (4) Si Q1 = *Arpenteurs* : minute ↔ feuille pour l’échelle (lot suivant). |
| **Interaction** | (1) Lecture conforme à A6 et aux § 12 (noms en L1). (2) Paliers de calque P0-P3, avec l’amorce P2 après 6 s d’hésitation en N2. (3) Mesure des cycles lecture-modification et de l’hésitation. (4) Carnet au toucher (glisser des cartes). (5) Accessibilité : voix, police, tolérances. |
| **Prototype** | (1) Validation **par page** dans `notebook.ts`, sans retour individuel. (2) Contenu tagué ; ordonnanceur minimal. (3) Journalisation des indicateurs § 6.4. (4) Test « chaque énigme soluble avec les glyphes garantis, en tracé **et** en timbre ». (5) Le scénario § 8 comme tranche verticale. |

## 10. Risques

| Risque | Gravité | Parade |
|---|---|---|
| **La lecture sert d’oracle** | Haute | A6 ; indicateurs § 6.2 ; épreuves voilées facultatives |
| **La lecture nomme les matières** et vide la légende de son intérêt | Haute | Proposition § 12, point 1 |
| **Découverte trop pure pour des enfants** | Haute | 8 glyphes sur 14 par les cours ; paliers d’aide ; paires minimales |
| **Rythme trop dense** (13 glyphes en 10 énigmes) | Moyenne | Découplage § 5.3 ; réinvestissement entre É5 et É10 |
| **Géométrie décorative** | Moyenne | Règles à trous, épreuves, lexique-pont |
| **G3 approximatif** (rastérisation) | Faible-moyenne | Options comparatives, jamais de calcul exact |
| **Force brute du carnet** | Moyenne | Pages + nouveau relevé exigé + leurres |
| **Le joueur ne crée jamais** | Moyenne | Situations N3 qui cassent les tracés-types ; pas de bonus ; médaille « inventif » ; C4 |
| **Revendication scolaire non tenue** | Faible-moyenne | Rien annoncer avant un test en classe |
| **Dérive vers le manuel** | Moyenne | Cours ≤ 8 min, dispensables |

## 11. Décisions à trancher par le porteur du projet

Déjà tranchées par le conseil ou soumises par lui (non reprises ici) : âge (A12/Q2), lecture avant lancement
(A6/Q3), glyphes de transformation (A8), nombres à l’écran (A15), validation par pages (§ 1 du conseil).

| # | Question | Options | Recommandation |
|---|---|---|---|
| DP1 | **Lien scolaire** | (a) aucun ; (b) lexique-pont optionnel dans le carnet ; (c) mode classe + guide enseignant | **(b)** maintenant, **(c)** après un test en classe concluant |
| DP2 | **Dispense de cours** par démonstration | (a) cours obligatoires ; (b) dispensables | **(b)** : renversement d’expertise ; les tracés-types restent au recueil |
| DP3 | **Nombre de cours** | (a) un par glyphe ; (b) un par notion (10) ; (c) 4-5 | **(b)** : un cours par glyphe ferait étiqueter les glyphes (retour à la v1) |
| DP4 | **Terrain d’essai** | (a) jamais ; (b) au prototype ; (c) plus tard, facultatif | **(c)** : le rembobinage gratuit suffit au prototype |
| DP5 | **Part de glyphes trouvés** | (a) 1/3 ; (b) ≈ 45 % (6/14) ; (c) 2/3 | **(b)** : moins, on perd le jeu ; plus, on perd les enfants |

---

## 12. Relecture croisée

### 12.1 Contradictions restantes

| # | Avec | Contradiction | Proposition | Statut |
|---|---|---|---|---|
| 1 | MAGIE § 6 (L1) ; INTERACTION § 10.2 | La lecture L1 **teinte par matière et nomme** (« Feu 3 sur 1 case »). Dès le premier relevé, le jeu dit lui-même ce qu’est le glyphe : la légende du carnet devient une formalité, contre la décision 7 et l’esprit d’A6. | Tant que la page du glyphe n’est pas encrée, L1 affiche les cases avec un **motif tiré du glyphe** (sa forme en trame), et pour l’effet la **vignette du relevé observé** ou la **carte posée par le joueur, au crayon** (« selon ton carnet : mouille ? »). Nom et couleur conventionnelle après l’encrage. À arbitrer (complète A6). | **Réglé (A24)** |
| 2 | INTERACTION § 4.4 | Les paliers du calque descendent selon la **qualité moyenne** (8 derniers usages) ; ici, selon **reconnaissance + réussite en contexte nouveau** (§ 2.4). Faire dépendre le savoir de la qualité contredit la décision 4 et pénalise les mains tremblantes. | Paliers pilotés par la reconnaissance et la réussite ; la qualité reste sur force et encre. Seuils à mesurer en P5. | **Réglé (A25)** |
| 3 | PROTOTYPE § 3.8 | `validate(hyp)` hypothèse par hypothèse, avec retour `contredite` et `k` concordantes : contredit la validation par pages (§ 1 du conseil) et permet la force brute. | Page entière, retour binaire, nouveau relevé exigé après échec ; seuils § 4.3 (k = 2, 2 contextes, 1 lancer du joueur). | **Réglé (A26)** |
| 4 | PROTOTYPE § 3.8 (timbre) | `quality = min(0,6, médiane manuelle)` ; A5 fixe 0,6. | Suivre A5 (pas de mon ressort, signalé). | Réglé par A5 (hors de mon ressort) |
| 5 | MAGIE § 7.3 (ordre) | É4, É6 et É8 introduisent chacune 2 glyphes ; 13 glyphes en 10 énigmes, soit environ 1 toutes les 12 min. | Découplage § 5.3 (Pierre au cours 4, Inversion facultative ; Garde après É6 ; Miroir après É8) et réinvestissement entre É5 et É10 dans le jeu complet. Le prototype peut garder l’ordre, il mesure le rythme. | **Réglé (A27)** |
| 6 | UNIVERS § 5.5 | Familles proposées par enseignant (Aube : zones, Jo : modificateurs, Ilse : éléments, Ném : directions) : les familles d’Univers ne sont plus celles de MAGIE (matières / opérateurs). | Réaffectation : Aube démontre les cours de grammaire (1-5, 8) ; Jo mène les épreuves et les cours 6, 7, 9 ; Ilse la *Goutte* et le timbre ; Ném transmet les glyphes **trouvés** par geste ; Pia, les erreurs ; Sacha, le cours 10 inversé. | Ouvert (Univers) |
| 7 | MAGIE § 4.3-4.4 | La loi « ×2 côté → ×4 cases, ×2 encre » n’est qu’approchée avec la règle des 50 % et la boîte minimale (×2,2 en encre sur 3×3 → 6×6). | Accepté : épreuves comparatives (§ 4.3, règle 6) ; Magie peut choisir pour les épreuves des tailles où l’approximation est bonne (≥ 4×4). | **Réglé (A28)** |

### 12.2 Ce qui a changé dans ce document

- **Grille 9×9** (A1), coordonnées a–i / 1–9 ; tous les exemples réécrits sur les énigmes de MAGIE.
- **Encre** : contour = trait nettoyé, glyphe = longueur canonique × taille (A3) ; chiffres de MAGIE § 4.2 ;
  jauge à l’écran (A15). Exemples d’aire/périmètre remplacés (bande vs bloc, *Muret* vs bande).
- **Glyphes** : les 14 de MAGIE § 2.2 remplacent mes noms supposés ; plus de « Double » (A8) : l’agrandissement
  passe par la taille du contour ; la **proportion** revient sous forme de rapport glyphe/contour (force, A4).
- **Carte des compétences** refaite (G1-G9, D1-D6), avec énigme porteuse ; ajouts : opérations sur les zones,
  connexité, contrôle de variable, prévision d’état futur.
- **Paires minimales** pour les 14 glyphes et les paramètres (§ 2.2).
- **Cours** réalignés sur É1-É10 et sur la veillée d’UNIVERS ; courbe de découverte sur les 14 glyphes réels.
- **Lecture** : alignée sur A6 et les niveaux L1-L3 de MAGIE (le niveau d’étayage pilote L3).
- **Carnet** : vocabulaire diégétique (relevés, légende, recueil, crayon → encre) ; règles de réaction au
  format de MAGIE, qui débloquent L3 ; épreuves facultatives (A6) ; avertissement sur G3 approximatif.
- **Bac à sable** retiré du prototype (rembobinage gratuit, MAGIE § 4.7).
- **Mode timbre** : paramètres d’A5, palette d’INTERACTION § 9.1 ; accessibilité : chiralité du Tourbillon (A11).
- **Plan du prototype** : 10 premières minutes sur l’*Étincelle*, la *Goutte* et É1 ; première heure sur É2-É5
  et une épreuve de création ; **6 items de test de prédiction** pour C6.
- **Second passage (A24–A30)** : noms de tracés-types conformes à A29 ; points 1, 2, 3, 5, 7 marqués réglés (4 réglé par A5) ; effectif du test aligné sur A30 (§ 8.3).
- **Décisions** : retrait de celles tranchées par le conseil ; restent DP1-DP5 (renommées pour ne pas se confondre avec les jalons P0-P5).
