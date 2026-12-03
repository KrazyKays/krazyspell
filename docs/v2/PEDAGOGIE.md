# Pédagogie & progression — refonte v2

Siège **Pédagogie & progression** du conseil. **La « Révision du porteur » de `docs/v2/BRIEF.md` (R1–R7)
fait autorité sur tout le reste**, y compris sur le brief d’origine et sur les arbitrages de
`docs/v2/CONSEIL.md` qu’elle rend caducs (CONSEIL § 0). En résumé : aucun aperçu de l’effet (R1) ; le
contour se cale sur la grille, sans surbrillance (R2) ; le glyphe reconnu est nettoyé, sans nom ni effet
(R3) ; le carnet est un bloc-notes libre avec un seul outil factuel, le **décalque** d’un tracé (R4) ; un
sort lancé est irréversible, la scène est recommençable (R5) ; les cours enseignent ce que font les glyphes
enseignés, et une **table à sable** sert de terrain d’entraînement (R6) ; public adulte, téléphone,
*Les Arpenteurs* (R7).

Glyphes, grammaire et énigmes : `docs/v2/MAGIE.md`. Personnages et diégèse : `docs/v2/UNIVERS.md`.
Conventions : grille **9×9**, colonnes a–i, lignes 1–9 ; notation de MAGIE (`○n` contour de n cases,
`[Feu²]` glyphe de force 2, `→E 3` flèche, `∩` chevauchement) ; encre affichée en **jauge**. **Tracé-type**
= sort enseigné et nommé ; **mode timbre** = mode « tampon ». Désaccords **[Désaccord]**, demandes
**[→ Siège]**. La section 13 liste ce que la révision R1–R7 a changé.

---

## 0. Ce que la v1 nous apprend

| Constat v1 | Conséquence | Correction v2 |
|---|---|---|
| Leçons en 5 étapes fixes avec **quiz**, 18 leçons, 28 glyphes | Rythme scolaire ; vocabulaire trop large | Veillées de 1-3 min sans quiz ; 14 glyphes ; l’évaluation est dans le comportement en situation |
| Fiche de glyphe qui révèle ses propriétés | Tout le savoir est dans l’interface | Les 7 glyphes enseignés sont expliqués **une fois**, en veillée ; les 7 trouvés ne le sont jamais |
| Maîtrise = nombre de lancers réussis | Un lancer tâtonné compte comme un lancer prévu | Maîtrise = réussite **au premier lancer, sans calque, en contexte nouveau, espacée** (§ 7) |
| Lecture chiffrée avant lancement (`readSeal`) | On ajuste jusqu’au vert sans comprendre | R1 : plus d’oracle ; la prédiction est dans la tête du joueur, le lancer est un vrai test |

À récupérer : « l’erreur s’explique » (elle s’explique désormais *après* le lancer, par ce que l’on voit sur
la feuille), et la vérification automatique que chaque énigme est soluble avec les seuls glyphes garantis
(`lessons.test.ts`, prolongé par le solveur de PROTOTYPE).

---

## 1. Objectifs : le plaisir de comprendre

### 1.1 Position

Le jeu n’est pas un jeu éducatif ; il se range près d’*Euclidea*, *Outer Wilds*, *Chants of Sennaar*. Son
objectif est le **plaisir de comprendre**. Trois choses s’apprennent :

1. **La démarche expérimentale.** R1 et R5 la rendent *réelle* : on ne voit rien avant de lancer, et un
   lancer sur la feuille coûte pour de bon. Il devient naturel de **supposer, tester à la table à sable,
   puis agir** : c’est la paillasse et le terrain, le modèle réduit et l’ouvrage (§ 6).
2. **La géométrie intuitive**, ressentie dans ses choix plutôt qu’apprise : aire et périmètre, agrandissement,
   symétrie, quart de tour, translation, opérations sur des zones, connexité.
3. **Une langue artificielle** (14 glyphes, grammaire d’ensembles) : moitié enseignée comme à Poudlard,
   moitié déchiffrée comme dans *Chants of Sennaar*.

### 1.2 Les notions géométriques, après R2

R2 (le contour se cale sur les lignes de la grille) change la géométrie en mieux, **si l’encre du contour
est mesurée sur le contour calé** **[→ Magie, à confirmer]** :

| Notion | Ce que le jeu fait sentir | Porteurs |
|---|---|---|
| Aire / périmètre | Périmètre en côtés de case, aire en cases, **exacts** : une bande 1×6 a un tour de 14, un bloc 2×3 de 10, pour 6 cases chacun | É1, É4, É6 |
| Agrandissement | Côté ×2 → tour ×2, cases ×4, **exactement** (la loi approchée d’A28 devient exacte) | revisites, É6 |
| Le paradoxe de l’escalier | Un contour en escalier (losange calé, « cercle » calé) a le **même tour que sa boîte** : le rond n’économise plus rien, le carré gagne. Découverte d’adulte (c’est le paradoxe « π = 4 »), et réponse élégante au risque du « cercle à signes » (A14) | É6 (losange vs carré) |
| Rapport de tailles | Force = part du contour qu’occupe le glyphe (petit / moyen / grand) | É2 |
| Symétrie axiale | Pliure : copie de l’autre côté de l’axe ; le reflet inverse le sens d’une rotation | É8 (revisite) |
| Rotation | Quart de tour autour d’un pivot ; trois quarts horaires = un quart antihoraire | É8 |
| Translation | Élan + flèche, 8 directions ; la diagonale | É3, É10 |
| Opérations sur des zones | Réunion, intersection, différence | É5, É6, É7 |
| Bord, chemin, connexité | Fermer un passage en 4-voisinage ; couper une propagation | É6, É7, É10 |

Si Magie mesure l’encre sur le trait nettoyé non calé, les lois restent vraies en tendance ; mais le joueur
voit un contour calé et paie un autre contour, ce qui est **illisible sans aperçu** (R1) : voir § 12, point 1.

### 1.3 Carte des compétences

| Code | Compétence (vérifiable) | Preuve **comportementale** (R1, R4) | Porteurs |
|---|---|---|---|
| G1 | Distinguer aire et périmètre | Choisit, sans essai préalable sur la feuille, le contour qui couvre la zone pour le moins d’encre | É1, É4, É6 |
| G2 | Composer une zone exacte | Le contour calé englobe les cibles et rien de fragile, du premier coup | É1, É5, É6 |
| G3 | Effet d’un agrandissement | Ajuste la taille d’une zone sans dépasser le budget ni toucher de collatéral | É6, revisites |
| G4 | Rapport de tailles | Atteint la force voulue sans relancer | É2 |
| G5 | Symétrie axiale | Place la Pliure pour que la copie tombe juste | É8 (revisite) |
| G6 | Rotation | Choisit pivot et sens corrects au premier lancer | É8 |
| G7 | Translation | Atteint la case visée en un lancer, ou combine deux lancers dans le bon ordre | É3, É10 |
| G8 | Composer des zones | Résout par un chevauchement ou une différence | É5, É6, É7 |
| G9 | Connexité | Ferme ou coupe un chemin avec le minimum de murets | É6, É7, É10 |
| D1 | Tester avant d’agir | Passe par la table à sable avant d’employer un glyphe trouvé ou une construction nouvelle sur la feuille | toutes |
| D2 | Concevoir un test discriminant | À la table à sable, deux lancers successifs qui ne diffèrent que par un élément | Vent, Inversion, Sève… |
| D3 | Réviser après un échec | Après un lancer raté ou une scène recommencée, change **la cause** (et pas tout à la fois) | toutes |
| D4 | Modéliser | Reproduit à la table à sable ce qui compte dans la scène (bons accessoires, bonne distance) | É3, É7, É10 |
| D5 | Prévoir un état futur | Planifie sur plusieurs tours | É9, É10 |
| L1 | Tracer les glyphes de mémoire | Glyphe reconnu (nettoyage R3 accepté) sans calque | estompage § 3 |
| L2 | Décomposer un tracé-type | Modifie un constituant pour changer un aspect de l’effet | revisites |
| L3 | Composer un sort jamais montré | Solution absente des tracés-types | É5-É10 |
| L4 | Lire le tracé d’un autre | Anticipe l’effet d’un tracé ancien ou partagé | veillée 10, partage |

---

## 2. Le modèle « apprendre une langue », après R6

### 2.1 Deux moitiés du vocabulaire

| | 7 glyphes **enseignés** | 7 glyphes **trouvés** |
|---|---|---|
| Lesquels | Feu (*Foyer*), Eau, Pierre (*Roc*), Élan (*Halage*), Bord (*Bordure*), Tourbillon (*Pivot*), Tenue (*Épingle*) | Vent, Lumière, Sève, Inversion, Miroir (Pliure), Guet, Garde |
| Comment | Veillée : un personnage trace un tracé-type, **le nomme et dit ce que fait chaque glyphe** (R6) | Patron sans étiquette dans le monde (borne, poussière, geste de Ném), contexte pour indice |
| Modèle | *Harry Potter* : on vous apprend le sort | *Chants of Sennaar* : on déchiffre |
| Savoir | Dit une fois, puis consolidé par l’usage ; rejouable (§ 4.3) | Jamais dit ; uniquement dans la tête et le carnet du joueur |
| Noms | Nom de légende dit en veillée | Aucun nom affiché ; le joueur les nomme s’il veut |

**[Changement de position, assumé]** Ce siège défendait « les cours ne nomment jamais un glyphe isolé » ;
R6 tranche autrement et c’est défendable : pour des adultes occasionnels, apprendre la moitié du vocabulaire
par instruction directe libère l’attention pour la grammaire et pour le déchiffrement de l’autre moitié.
L’instruction explicite reste la plus efficace pour des novices (Kirschner, Sweller & Clark) ; la découverte
garde sa place là où elle est guidée par un contexte et un terrain d’essai (Alfieri et al.).

### 2.2 Exemples résolus et paires minimales

Les tracés-types sont des **exemples résolus** (Sweller & Cooper ; Atkinson, Derry, Renkl & Wortham). La
veillée en montre **deux qui ne diffèrent que par un élément** : la comparaison fait voir la structure mieux
qu’un exemple seul (Gentner, Loewenstein & Thompson ; Schwartz & Bransford). Pour les glyphes trouvés, la
paire minimale ne peut plus être montrée : c’est **au joueur de la construire** à la table à sable (D2).

Règle A29, assouplie par CONSEIL § 0 : **un nom de tracé-type ne contient jamais le nom d’un glyphe
trouvé** ; il peut contenir celui d’un glyphe enseigné. *Bourrade* (pour l’Élan) reste préféré à *Poussée*,
qui contient « Pousse » (Sève, trouvée).

| Glyphe | Tracé-type A | Tracé-type B (ne diffère que par lui) | Ce que la paire fait voir | Source |
|---|---|---|---|---|
| Feu | *Étincelle* `○1[Feu²]` sur une lanterne | *Goutte* `○1[Eau²]` sur une braise | Le glyphe dit quoi, le contour dit où | veillée 1 |
| Eau | *Goutte* | *Étincelle* | idem | veillée 1 |
| Pierre | *Muret* `○1[Pierre²] →E 4` | *Traînée ardente* `○1[Feu²] →E 4` | Même canal, autre matière | veillée 4 |
| Élan | *Bourrade* `○1[Élan²] →E 2` sur une caisse | *Ruisseau* `○1[Eau²] →E 2` sur la caisse | La flèche déplace au lieu de faire couler | veillée 3 |
| Bord | *Enclos* `◇13[Pierre, Bord]` | *Dalle* `◇13[Pierre]` | Le tour contre le tout | veillée 6 |
| Tourbillon | *Volte* `○1[Tourbillon]` sur une statue | *Étincelle* sur la statue | Elle tourne au lieu de chauffer | veillée 8 |
| Tenue | *Veilleuse* `○1[Feu², Tenue]` | *Étincelle* | L’effet dure 3 tours | veillée 9 |
| Paramètre force | *Brasier* `○1[Feu³]` | *Étincelle* | Plus le glyphe remplit le contour, plus c’est fort | veillée 2 |
| Paramètre flèche | *Traînée ardente* | *Étincelle* | La flèche fait couler en ligne | veillée 3 |
| Chevauchement | *Lentille de vapeur* `○2[Feu] ∩ ○2[Eau]` | `○2[Feu, Eau]` | Le mélange n’a lieu que dans le chevauchement | veillée 5 |
| Vent, Sève, Inversion, Lumière, Guet, Garde, Pliure | — | — | Paire à construire par le joueur à la table à sable, à partir du patron trouvé et d’un tracé-type connu (ex. Vent vs *Goutte* sur des bûches mouillées) | monde + table |

### 2.3 Créations

- **Aucun bonus** aux tracés-types (brief, piste 12). Les médailles de MAGIE § 9 récompensent sans prescrire.
- Le joueur **nomme ses créations** : il les décalque dans son carnet avec le nom qu’il veut (R4). Effet de
  génération (Slamecka & Graf).
- **Partage** (MAGIE § 9.2) : la forme adulte de « l’enseigner à quelqu’un » (effet « protégé », Chase et
  al.), et un plafond sans limite pour les réguliers.

---

## 3. La boucle en 5 étapes, adaptée

La boucle copier → compléter → rappeler → varier → créer est **gardée**, mais elle se joue désormais sur
**deux scènes** : la **table à sable** (sans conséquence) et la **feuille** (irréversible). Elle diffère
selon que le glyphe est enseigné ou trouvé. Fondements : étayage et désétayage (Wood, Bruner & Ross),
apprentissage cognitif (Collins, Brown & Newman), estompage des exemples résolus (Renkl & Atkinson),
renversement d’expertise chez les joueurs avancés (Kalyuga). Les calques suivent les paliers
d’INTERACTION § 4.3 (P0 complet, P1 partiel, P2 amorce, P3 absent).

### 3.1 Glyphe enseigné

| Étape | Où | Ce que voit le joueur | Ce qu’il fait | Réussite (comportement) | Estompage | Ré-étayage |
|---|---|---|---|---|---|---|
| **Copier** | table à sable, pendant la veillée | Le tracé-type en calque P0, à la place où le mentor l’a tracé | Repasse ; voit le contour calé (R2) et le glyphe nettoyé (R3) ; lance | Glyphe reconnu, effet obtenu | Après 1 réussite | Glyphe non reconnu 2 fois → calque P0 rejoué |
| **Compléter** | feuille, première énigme après la veillée | Glyphe en calque P1, flottant ; pas de contour | Choisit position et taille ; lance pour de bon | Objectif atteint sans recommencer la scène | Après 1 réussite | Scène recommencée → calque P1 proposé à nouveau |
| **Rappeler** | feuille | Rien ; amorce P2 sur demande | Trace de mémoire | Reconnu sans amorce, objectif atteint | Après 2 réussites dans 2 scènes | Amorce demandée 2 fois → retour à « Compléter » pour ce glyphe |
| **Varier** | feuille | Une scène où le tracé-type ne marche pas tel quel | Change un constituant (taille, forme, flèche, ajout) | Réussi sans recommencer, ou après un seul recommencement qui change la bonne chose | — | 2 recommencements → Jo suggère la table à sable (§ 5.3) |
| **Créer** | feuille | Scène ouverte | Combinaison jamais montrée ; la décalque et la nomme | Solution absente des tracés-types | — | 3 recommencements → aide graduée § 5.3 |

Pour un joueur qui a mené 3 glyphes enseignés jusqu’à « Varier », l’étape Copier se réduit à la
démonstration (il a appris à apprendre) : il commence à Compléter.

### 3.2 Glyphe trouvé

| Étape | Où | Ce qu’il fait | Réussite (comportement) | Ce qui l’aide |
|---|---|---|---|---|
| **Copier** (relever) | dans le monde | Recopie le patron dans son carnet au doigt, ou le trace à la table à sable et le décalque (R4) | Le patron est reproduit et reconnu (R3) | Le patron reste visible là où il a été trouvé ; texte alternatif de forme (UNIVERS § 5.7) |
| **Essayer** (remplace Compléter) | table à sable | Le lance sur des accessoires ; puis une paire minimale avec un tracé-type connu | Au moins un test discriminant (D2) avant usage sur la feuille | Accessoires choisis pour rendre chaque effet visible ; contexte du lieu de découverte |
| **Rappeler** | feuille | L’emploie de mémoire, là où il sert | Objectif atteint au premier lancer qui l’utilise | — |
| **Varier** | feuille | L’emploie dans un autre contexte ou une autre combinaison | Réussi dans un 2e contexte | — |
| **Créer** | feuille | Le combine librement | Solution non canonique | — |

Le jeu ne confirme **jamais** le sens d’un glyphe trouvé : la confirmation, c’est la feuille qui réagit comme
prévu. C’est plus dur qu’un carnet validé, et plus honnête (R4).

### 3.3 Règles transverses

- **L’estompage suit la reconnaissance et la réussite**, jamais la qualité du geste (A25 maintenu dans son
  principe ; la qualité joue sur la force et l’encre).
- **Le calque reste disponible sur demande**, sans coût ; une réussite sous calque ne prouve que la copie.
- **Ré-étayer est local et temporaire** ; aucune rétrogradation visible, aucun message d’échec.
- **Retour après une pause de plus de 14 jours** : le premier usage de chaque glyphe propose l’amorce P2.

---

## 4. Les veillées (cours) et la table à sable

### 4.1 Format d’une veillée

UNIVERS § 5.12 : le soir, à la Planchette, un membre de la compagnie trace un tracé-type, le nomme et dit ce
que fait chaque glyphe enseigné qu’il contient. Pour des adultes : **brève, directe, sautable**.

| Temps | Durée | Contenu |
|---|---|---|
| 1. Situation | 15-20 s | Un problème concret (« les trois mèches du séchoir ») |
| 2. Démonstration | 30-60 s | Aube trace la paire de tracés-types à la table à sable et dit en une phrase ce que fait le glyphe : « Le Foyer chauffe. La Goutte, c’est l’Eau : elle mouille. » Pia tente, rate ; on voit pourquoi |
| 3. Pratique | 1-2 lancers à la table à sable | Copier (§ 3.1), sans conséquence |
| 4. Envoi | 1 phrase | « Demain, sur la feuille, c’est à l’encre. » La pratique réelle est l’énigme qui suit |

**1 à 3 minutes, plafond 4.** Pas de quiz, pas de texte au-delà d’une réplique par temps. Chaque veillée se
saute par « montre-moi » : le joueur réussit d’emblée la pratique à la table à sable → la démonstration est
passée, le tracé-type entre au recueil.

### 4.2 Les 10 veillées

| # | Notion | Tracés-types | Glyphe enseigné | Énigme qui suit |
|---|---|---|---|---|
| 1 | Le contour dit *où*, le glyphe dit *quoi* | *Étincelle*, *Goutte* | Feu, Eau | É1 |
| 2 | La force : la part du contour | *Étincelle*, *Brasier* | — | É2 |
| 3 | La flèche : faire couler, faire bouger | *Traînée ardente*, *Ruisseau*, *Bourrade* | Élan | É3 |
| 4 | La forme coûte | *Muret*, bande, bloc | Pierre | É4 |
| 5 | Deux zones qui se chevauchent | *Lentille de vapeur* | — | É5 |
| 6 | Le tour et le dedans | *Enclos*, *Dalle* | Bord | É6 |
| 7 | Préparer une feuille à la table | Jo modélise une scène dans le sable avant d’encrer | — | É7 |
| 8 | Tourner sur place | *Volte* horaire / antihoraire | Tourbillon | É8 |
| 9 | Durer, maintenir, transformer | *Veilleuse*, Abri tenu | Tenue | É9 |
| 10 | Lire le tracé d’un autre | relevés anciens, tracés de Pia, sceaux partagés | — | É10 et suite |

La veillée 7 remplace l’ancien cours sur la Garde (devenue trouvée) : elle enseigne la **méthode**, modéliser
avant d’agir (D4), qui est le cœur de la démarche expérimentale sous R5.

### 4.3 Revoir une veillée

R4 vide le carnet de tout contenu automatique. Ce qui a été **dit** en veillée n’est pas une observation :
c’est un cours. Proposition : les veillées sont **rejouables** (la Planchette, le soir, « Aube, refais-moi
celui-là »), et le **recueil** liste les tracés-types enseignés, avec la phrase dite en veillée et le tracé du
mentor. Il ne contient **rien** sur les glyphes trouvés. **À trancher (DP2)** : c’est un savoir dans
l’interface, mais strictement limité à ce que le jeu a déjà dit, comme un manuel de Poudlard.

### 4.4 La table à sable (terrain d’entraînement, R6)

| Propriété | Proposition | Raison |
|---|---|---|
| Accès | Depuis toute scène (bouton « table »), et pendant les veillées | Tester ne doit pas coûter un détour |
| Encre | Illimitée ; tout s’essuie d’un geste | Sans conséquence (R6) |
| Grille | 9×9, au même pas que la feuille | Les distances et les tours se transposent tels quels |
| Accessoires | Un jeu **générique** : bougie, flaque, bûches mouillées, caisse (poids 2), rocher (poids 3), plants, statue orientée, figurine de mouton ; le joueur les **pose où il veut** | Chaque glyphe a un effet visible sur au moins un accessoire |
| Ce qui est interdit | **Aucune copie automatique de la scène en cours** | Une copie en un geste serait un aperçu (R1) déguisé ; modéliser soi-même la scène est au contraire une compétence (D4) |
| Effets | Tous les effets locaux ; pas de propagation au-delà de 9×9, pas de créatures qui se déplacent seules (à part la figurine, déplaçable à la main) | Certains effets (propagation dans un grand pré, comportement de la chèvre) ne se voient que sur la feuille : le monde reste nécessaire |

### 4.5 Que la pratique compte sans corvée

1. **Usage en situation** (décision 9) : la vraie pratique est la feuille, où l’encre compte.
2. **Répétition espacée** (Cepeda et al. ; Bjork) : l’unité est la **session** ; l’intervalle de retour d’un
   glyphe double à chaque réussite autonome (1 → 2 → 4 sessions). Un ordonnanceur place des situations
   facultatives ; les revisites de MAGIE (É2, É4 après É6 ; É8 après la Pliure) sont des retours tout trouvés.
3. **Entrelacement** (Rohrer & Taylor ; Kornell & Bjork) : après 1-2 usages, les scènes mélangent les
   familles sans dire quel glyphe employer.
4. **Fluidité visible** : tracé net = moins d’encre ; glyphe bien proportionné = force voulue.
5. **Récupération** (Roediger & Karpicke) : sans aperçu, chaque lancer est un rappel suivi d’un retour
   immédiat (le résultat). C’est la forme la plus efficace d’auto-test.

---

## 5. La démarche expérimentale sous R1 et R5

### 5.1 La boucle de la feuille

```
  observer la scène ──► supposer (dans sa tête, ou au carnet)
        ▲                       │
        │                       ▼
  recommencer la feuille   tester à la table à sable (gratuit)
  (si l’encre est gâchée)       │
        ▲                       ▼
        └──── constater ◄── encrer sur la feuille (irréversible)
```

L’asymétrie de coût est le moteur : **la table ne coûte rien, la feuille coûte**. Un joueur qui teste avant
d’encrer gagne ; un joueur qui encre au hasard paie, puis recommence. Rien n’oblige à tester : un joueur sûr
de lui encre directement, et la médaille « du premier coup » (§ 8.1) le récompense.

### 5.2 Irréversibilité : ce qu’il faut pour qu’elle instruise sans punir

| Risque | Parade |
|---|---|
| L’occasionnel gâche son encre et se décourage | Recommencer la feuille en un geste, sans écran de défaite, sans compteur affiché ; budgets des premières énigmes larges **[→ Magie : budgets à recalculer sous R5]** |
| L’erreur reste inexpliquée (plus de lecture) | Après le lancer, la feuille montre l’état : on voit ce qui a brûlé, bougé, gelé. Le contour calé (R2) et le glyphe nettoyé (R3) disent ce que le jeu a lu ; le reste est l’effet. Jo peut commenter **un fait** (« le sac était dans ta parcelle »), jamais un sens de glyphe trouvé |
| On recommence en boucle au hasard | Aide graduée § 5.3 |
| Erreur de reconnaissance prise pour une erreur de sens | R3 : le glyphe nettoyé montre ce qui a été lu **avant** le lancer ; annuler un trait est gratuit tant qu’on n’a pas encré |

### 5.3 Aide graduée (portée par les personnages, déclenchée par le comportement)

L’aide n’est plus dans le carnet (R4) : elle vient des personnages, déclenchée par des faits observables.

| Palier | Déclencheur | Ce qui se passe |
|---|---|---|
| 0 | Premier échec | Rien. On a le droit de se tromper. |
| 1 | 2e recommencement de la feuille | Jo : « Essaie-le d’abord sur la table. Une seule chose à la fois. » |
| 2 | 3e recommencement | Pour un glyphe enseigné : Aube propose de rejouer la veillée correspondante. Pour un glyphe trouvé : un personnage rappelle **le lieu** où le patron a été trouvé (« Tu te souviens de la borne près de la glace ? »), jamais son sens. |
| 3 | 4e recommencement, ou demande explicite | Jo montre **une moitié** de solution : la zone (contour calé) sans les glyphes, ou l’inverse. |
| 4 | Demande explicite répétée | Une solution complète montrée à la table à sable, à recopier. Aucune pénalité ; aucune médaille sur cette feuille. |

Réglage joueur : « aide des compagnons : discrète / normale / généreuse » (décale les seuils d’un cran).

---

## 6. Le carnet libre (R4)

### 6.1 Ce qu’il est, ce qu’il n’est plus

Un carnet de terrain quadrillé, au même pas que la feuille, où le joueur dessine et écrit ce qu’il veut. Le jeu
ne le lit pas, ne le juge pas, n’y écrit rien. Un seul outil factuel : le **décalque**, qui colle la copie
exacte d’un de ses tracés (UNIVERS § 5.7). **Supprimés** de ce document : observations automatiques, cartes de
sens, pages validées, garde contre la force brute, aide graduée du carnet.

### 6.2 Ce que la pédagogie peut encore faire pour le carnet

Le carnet devient la seule mémoire des glyphes trouvés : sa **qualité** compte, et la prise de notes s’apprend
par l’exemple (la prise de notes génératrice aide la mémoire quand on reformule plutôt que recopier).

- **Modéliser la prise de notes** : en veillée 1, Aube montre une page de *son* carnet (un croquis, une
  flèche, « → allumé ») ; Jo montre plus tard une page de tests en colonnes (« changé : la taille ; résultat :
  … »). Ce sont des exemples résolus de notes, pas des consignes.
- **Rendre le décalque immédiat** : juste après un lancer (table ou feuille), un bouton « décalquer » colle le
  tracé dans la page courante en un geste. C’est un raccourci factuel, jamais une interprétation.
- **Ouvrir le carnet au bon endroit** : à la dernière page modifiée par le joueur.
- **Ne jamais exiger le carnet** : aucune énigme ne suppose qu’on y a noté quelque chose ; un joueur qui ne
  prend aucune note doit pouvoir finir (en retestant à la table).
- **Sur téléphone** (R7) : carnet en demi-écran au-dessus de la scène, saisie au doigt, au clavier ou par la
  dictée du système ; les patrons trouvés peuvent être recopiés en calque P0 par-dessus le carnet.

### 6.3 Reprendre après une pause, avec ce seul carnet

Le joueur occasionnel revient après trois jours ou trois semaines : c’est le cas normal. Sans observations
automatiques, la reprise repose sur trois choses :

| Appui | Ce qu’il donne | Limite R4 respectée |
|---|---|---|
| **Le carnet du joueur**, ouvert à sa dernière page | Ses propres notes, croquis et décalques : ce qu’il savait, dans ses mots | Le jeu ne l’a ni écrit ni résumé |
| **La scène telle qu’il l’a laissée** (ou vierge, au choix) | L’état du terrain dit où il en était ; « recommencer la feuille » rend le budget | Aucun récapitulatif d’effets |
| **Une réplique de reprise** d’un compagnon, sur l’**objectif** de la scène (« Il faut que le troupeau passe le gué avant la nuit »), jamais sur le sens d’un glyphe | Le *pourquoi* de la scène | Ne nomme aucun glyphe trouvé |

Plus deux appuis facultatifs : les **veillées rejouables** pour les glyphes enseignés (§ 4.3, DP2), et un
**échauffement** à la table à sable proposé à la reprise après plus de 14 jours (« Jo a préparé la table »),
avec un accessoire pour chaque glyphe déjà employé sur une feuille. Le joueur y retrouve par l’essai ce qu’il a
oublié : c’est une récupération active, plus efficace qu’un résumé relu (effet de test).

**[Risque assumé]** Un joueur qui n’a rien noté et revient après un mois aura oublié les glyphes trouvés. C’est
le prix de R4. La table à sable et les lieux de découverte (les patrons restent visibles là où ils sont)
permettent de les redécouvrir plus vite que la première fois.

---

## 7. Évaluation : savoir que le joueur a compris, par le seul comportement

### 7.1 Principe

Évaluation furtive (Shute) et conception centrée sur les preuves (Mislevy) : pour chaque compétence, quelles
**actions** en sont la preuve. R1 et R4 retirent deux sources : la lecture (plus d’aperçu) et le carnet (ni lu
ni jugé). Restent les faits de jeu. Bonne nouvelle : **sans aperçu, une réussite au premier lancer est une
preuve forte**, puisqu’aucun oracle ne l’a guidée.

### 7.2 Compris ou chanceux ?

| Condition | Pourquoi | Mesure |
|---|---|---|
| **Premier lancer** sur la feuille | Sans aperçu, réussir d’emblée suppose une prédiction juste | Objectif atteint sans recommencer la scène |
| **Sans calque** | Une réussite sous calque prouve la copie | Palier P2/P3, pas d’aide § 5.3 au-delà du palier 1 |
| **Contexte nouveau** | Refaire une énigme prouve la mémoire de la solution | Scène jamais vue |
| **Test ciblé** (glyphes trouvés) | Distingue la compréhension du coup de chance | Le glyphe a été testé à la table à sable avant l’usage réussi, ou réussi dans 2 contextes |

**Transfert** : deux réussites au premier lancer, **espacées d’au moins une session**, dans deux contextes.

### 7.3 Signaux comportementaux

| Signal | Ce qu’il indique | Usage en jeu | Usage en test (P5) |
|---|---|---|---|
| Glyphe annulé après le nettoyage R3 | Erreur de **reconnaissance**, pas de sens | Calque proposé | C1, C2 |
| Recommencements de la feuille, et ce qui change d’une tentative à l’autre | Révision ciblée (un seul changement) ou tâtonnement (tout change) | Aide § 5.3 ; D3 | Profil de démarche |
| Passages à la table à sable avant un usage nouveau ; paires de lancers qui ne diffèrent que par un élément | D1, D2 | Ordonnanceur (glyphe « testé ») | Démarche expérimentale réelle ? |
| Accessoires posés à la table en reproduisant la scène | D4 | — | Modélisation spontanée |
| Réussite au premier lancer en scène nouvelle | Autonomie | Estompage, ordonnanceur | C6 |
| Encre finale / par | G1, économie | Médailles | Optimisation |
| Temps avant le premier encrage | Planification | — | Occasionnels vs réguliers |
| Solutions non canoniques | L3 | Médaille « inventif » | C4, C5 |
| Réussite à la reprise après pause | Mémoire, qualité du carnet (indirectement) | Échauffement | Test de reprise |

Le **contenu** du carnet n’est jamais lu par le jeu (R4). En test utilisateur, on regarde les carnets **avec
l’accord des testeurs**, à la main, comme un chercheur lit un cahier de laboratoire.

### 7.4 Test de prédiction pour P5 (PROTOTYPE C6)

Six items, deux versions équivalentes (début / fin), sur papier : « voici un tracé sur une feuille ; dessine ce
qui aura changé après l’encrage ». C’est exactement la compétence que R1 exige en jeu.

| # | Tracé (version A) | Ce qu’on vérifie |
|---|---|---|
| 1 | Bande calée c4-g4 avec Feu, mèches et parchemins | Cases incluses par un contour calé |
| 2 | *Brasier* vs *Étincelle* sur bûches mouillées | Force = part du contour |
| 3 | `○1[Eau²] →E 3` depuis b4, muret en e4 | Canal en ligne, arrêt au premier obstacle |
| 4 | `○1[Élan²] →E 2` sur une caisse, rocher sur le trajet | Translation, arrêt |
| 5 | `○1[Pierre²] →E 3` depuis une case de sol | La zone reçoit aussi la matière |
| 6 | `○2[Feu] ∩ ○2[Eau]` sur trois objets | Mélange dans le seul chevauchement |

Les items ne portent que sur des glyphes **enseignés** (sinon le test mesurerait la chance d’un déchiffrement
non fait). Critère C6 (≥ 70 % en fin, +20 points) : accepté.

---

## 8. Différenciation et accessibilité cognitive

### 8.1 Profils adultes

| Profil | Risque sous R1/R5 | Réponse |
|---|---|---|
| **Occasionnel** | Encre gâchée, découragement ; oubli entre deux sessions | Recommencer sans honte ; budgets larges au départ ; aide des compagnons « généreuse » proposée après un blocage ; reprise § 6.3 ; sessions qui se ferment sur une découverte (§ 9.4) |
| **Régulier** | Ennui, étayage pesant | Veillées sautables ; Copier sauté ; médailles : **du premier coup** (aucun recommencement), économe, juste, inventif ; défis à contrainte, énigmes inversées, partage (MAGIE § 9.2) |
| **Amateur d’énigmes** | Trouve les veillées trop bavardes | « Veillées en silence » : démonstration sans réplique (le sens des glyphes enseignés se déduit alors de la démonstration) |
| **Prudent** | Peur d’encrer | La table à sable est le lieu de la prudence ; aucune limite de temps |

### 8.2 Mode timbre

Paramètres de CONSEIL A5 : qualité 0,6 fixe, encre ×1,0. Palette des formes déjà vues, sans nom ni famille,
dans l’ordre de découverte. Le timbre retire le **geste** et le rappel de la **forme** (la palette montre les
formes : rappel → reconnaissance ; bénéfice moteur de l’écriture, Longcamp et al.), jamais le **savoir** :
choisir le bon timbre, la bonne zone, la bonne taille reste entier. Sous R4, la palette **ne porte que les
noms donnés par le joueur dans son carnet** s’il en a donné (ou rien), jamais un nom de légende de glyphe
trouvé. « Le timbre fait la main sûre, il ne fait pas la carte juste » (UNIVERS § 5.8).

### 8.3 Accessibilité cognitive (adultes, téléphone)

- **Lecture minimale** : une réplique par temps de veillée ; voix en option de confort ; veillées rejouables.
- **Dyslexie** : le carnet accepte dessin, décalque et dictée ; rien ne dépend de l’orthographe.
  **Écriture en miroir** : le sens du Tourbillon se lit sur la forme de la spirale (A11) ; sans aperçu (R1),
  le nettoyage R3 doit **montrer le sens de rotation lu** (une flèche sur la spirale nettoyée : c’est ce que le
  jeu a lu, pas un effet) **[→ Interaction]**.
- **Dyspraxie, tremblement, gêne liée à l’âge** : mode timbre ; tolérances d’INTERACTION ; ni le tremblement
  ni la qualité ne retardent l’estompage.
- **Mémoire de travail** : sans aperçu, il faut tenir la prédiction en tête ; d’où des scènes à au plus 2
  notions nouvelles, et la table à sable comme mémoire de travail externe.
- **Interruptions** (téléphone) : sauvegarde à chaque lancer ; reprise § 6.3.

---

## 9. Courbe de découverte et rythme

### 9.1 Les 14 glyphes

| Moment | Énigmes | Glyphes nouveaux | Mode | Cumul |
|---|---|---|---|---|
| Session 1 (0-15 min) | veillée 1, É1 | Feu, Eau | enseignés | 2 |
| Sessions 2-4 (15-60 min) | É2-É5 | Vent (trouvé, facultatif en É2), Élan (enseigné), Pierre (enseignée, avant É4), Inversion (trouvée, facultative en É4) | 2 + 2 | 6 |
| Sessions 5-7 | É6, É7 | Bord (enseigné), Garde (trouvée après É6), Sève (trouvée, É7) | 1 + 2 | 9 |
| Sessions 8-11 | É8-É10 | Tourbillon (enseigné), Pliure (trouvée après É8), Tenue (enseignée), Guet (trouvé, É10) | 2 + 2 | 13 |
| Lot suivant | — | Lumière (trouvée) | 1 | 14 |

### 9.2 Le rythme d’A27 reste-t-il pertinent sous R1-R7 ?

**Oui, et davantage.** Sans aperçu et avec l’encre irréversible, chaque glyphe nouveau coûte un passage à la
table à sable et quelques lancers réels ; deux glyphes nouveaux exigés dans la même énigme multiplient les
causes possibles d’un échec, et le joueur ne sait plus lequel incriminer. Règles :

- **Au plus un glyphe nouveau exigé par énigme et par session** ; un glyphe trouvé peut être une voie
  facultative (Vent en É2, Inversion en É4, Pliure en revisite d’É8).
- **Un glyphe trouvé n’est jamais exigé dans l’énigme où il est découvert** : on le découvre, on le teste, on
  l’exige plus tard. Sinon, sans aperçu ni validation, l’énigme devient un pari. **[→ Magie]** É7 (Sève) et É10
  (Guet) l’exigent-ils ? Si oui, déplacer la découverte d’une énigme plus tôt.
- **La session suivante commence par réutiliser** le dernier glyphe appris.

### 9.3 Courbe douce au départ, plafond haut

Départ : budgets larges, scènes à une seule cause d’échec, table à sable mise en avant par Jo. Plafond : médaille
« du premier coup » (preuve de compréhension que R1 rend significative), par serré, défis à contrainte,
énigmes inversées, création, partage.

### 9.4 Des sessions qui se ferment sur une découverte

Une session de 10-20 min = une unité : veillée ou relevé → test à la table → énigme → fermeture. Fermetures
possibles : un glyphe trouvé qui révèle son effet à la table ; une feuille réussie ; un patron relevé dont la
question reste ouverte ; une médaille inattendue. Le jeu propose un point d’arrêt (« La veillée s’achève »),
sans l’imposer.

---

## 10. Plan pédagogique du prototype

Base : É1-É10 de MAGIE § 7 (budgets à recalculer sous R5), Val-Croisé, feuille 12 (UNIVERS) ; Aube (démontre),
Jo (fait expérimenter, table à sable), Pia (rate), Ilse (Eau, timbre), Ném (patrons trouvés). Premier contour :
un carré. Téléphone.

### 10.1 Les 10 premières minutes

| Min | Situation | Ce que fait le joueur | Étape | Ce qu’on veut voir |
|---|---|---|---|---|
| 0:00-0:50 | Veillée 1, à la table à sable. Aube trace l’*Étincelle* autour d’une bougie : « Le contour, c’est où. Ce signe, le Foyer, chauffe. » La bougie s’allume. | Regarde. | Démonstration | — |
| 0:50-2:00 | Une deuxième bougie, calque P0. | Repasse : le contour se cale (R2), le glyphe se nettoie (R3) ; lance. | Copier | Comprendre calage et nettoyage sans texte |
| 2:00-3:00 | Ilse trace la *Goutte* sur une braise : « Et ça, c’est l’Eau. Ça mouille. » Calque P1 sur un seau. | Pose et trace ; le seau se remplit. | Paire minimale + Compléter | Même contour, autre glyphe |
| 3:00-3:40 | Aube ouvre son carnet : une page avec un croquis et « → allumé ». Bouton « décalquer » proposé. | Décalque son *Étincelle*, écrit ou non. | Modèle de prise de notes | Le carnet est à lui |
| 3:40-4:20 | Pia trace une *Étincelle* trop grande ; un sac de grain brûle **dans le sable**. « Heureusement, c’était la table. » | Regarde. | Exemple d’erreur | Pourquoi tester avant d’encrer |
| 4:20-9:15 | **É1 Les trois mèches**, sur la feuille, à l’encre. Calque P2 sur demande. | Beaucoup tracent trois petits contours ; certains un grand rectangle qui brûle des parchemins → « Recommencer la feuille ». Après réussite, Jo : « D’un seul trait ? » La bande c4-g4 (un seul glyphe) coûte moins. | Rappeler → Varier | G1, G2 ; usage spontané de la table ? |
| 9:15-10:00 | **Fermeture** : un dessin dans la poussière (boucle sur tige : Vent), « à relever avant le vent ». | Le recopie au carnet, ou le trace à la table et le décalque. | Relever | Curiosité ; question ouverte |

À 10 minutes : 2 glyphes enseignés employés sur la feuille, 1 patron trouvé relevé. Mesures : reconnaissance du
Feu ≥ 85 % ; part des testeurs qui réussissent É1 sans recommencer ; part de ceux qui passent par la table avant
d’encrer.

### 10.2 La première heure

| Tranche | Contenu | Nouveau | Compétences |
|---|---|---|---|
| 10-16 min | Veillée 2 (*Étincelle* vs *Brasier*). **É2 Le brasero trempé** : *Brasier*, ou (facultatif) le Vent relevé, **testé d’abord à la table** sur des bûches mouillées. | Force ; Vent en essai | G4, D1-D2 |
| 16-24 min | Veillée 3 (*Traînée ardente*, *Ruisseau*, *Bourrade* ; « le Halage fait bouger ce qui est dans la parcelle »). **É3 La dalle** : pousser le rocher, ou la caisse en diagonale. **Fermeture** : la dalle s’abaisse. | Élan | G7 |
| 24-36 min | Veillée 4 (*Muret*, bande, bloc : « la forme coûte »). Au gué, une borne gravée (huit couché) près d’une glace qui ne fond pas. **É4 Le gué** : gué de pierre depuis la mare, ou le tronc ; l’Inversion, si le joueur l’a testée à la table (Foyer + huit couché → givre), donne une 3e voie. Piège : le muret au départ. | Pierre ; Inversion facultative | G1, D2 |
| 36-40 min | **Fermeture** : si l’Inversion a été comprise, le gué de givre ; sinon la question reste ouverte au carnet. | — | — |
| 40-52 min | Échauffement à la table (*Étincelle*). Veillée 5 (*Lentille de vapeur*). **É5 Le four, la roue et la jardinière** : premier sceau à deux contours. | Chevauchement | G8 |
| 52-60 min | **Scène ouverte** : trois engrenages grippés alignés. Rien n’a été montré : *Conduite de vapeur* `○1[Feu, Eau] →E 3` ou autre. Le joueur la décalque et la nomme. | — | L3 |

Fin de la première heure : 6 glyphes (2 trouvés, facultatifs), 5 veillées, 5 énigmes, 1 création. Si plus de
la moitié des occasionnels recommencent É1 ou É2 plus de 3 fois, les budgets ou les pièges sont trop durs pour
un jeu sans aperçu.

### 10.3 Protocole de test

PROTOTYPE § 7, 40 min par testeur. Effectif (A30) : **10 adultes au minimum, cible 12-16, moitié occasionnels,
moitié réguliers**, résultats lus par groupe. En plus :
- les 6 items du § 7.4 en début et en fin ;
- « que fait ce signe ? » pour le Vent (trouvé), à l’oral ;
- critères propres : ≥ 70 % des testeurs **de chaque groupe** donnent le sens juste du Vent ; ≥ 50 % passent
  au moins une fois par la table avant d’encrer un glyphe nouveau ; recommencements médians ≤ 2 par énigme ;
  aucun occasionnel n’abandonne une énigme sur un sentiment d’injustice (« je ne pouvais pas savoir ») ;
- **test de reprise** (3 à 5 testeurs, 1 à 2 semaines plus tard, 10 min) : réussite à l’échauffement, temps pour
  retrouver ce que fait le Vent, **usage réel du carnet** (relu ? utile ?), avec l’accord des testeurs.

---

## 11. Dépendances

| Siège | Ce que ce document attend |
|---|---|
| **Magie** | (1) Encre du contour mesurée **sur le contour calé** (§ 1.2). (2) Budgets et pars recalculés sous R5 (sans rembobinage), larges au départ. (3) Aucun glyphe trouvé exigé dans l’énigme qui le fait découvrir (§ 9.2 : É7, É10 ?). (4) Liste des effets visibles à la table à sable par glyphe. (5) Vérification des 6 items du § 7.4. |
| **Univers** | (1) Répliques de veillée qui disent ce que font les 7 glyphes enseignés, et seulement eux. (2) Lieux de découverte des 7 trouvés, qui suggèrent sans trancher, et qui restent visibles (relecture après pause). (3) Pages de carnet d’Aube et de Jo comme modèles de prise de notes. (4) Répliques de reprise centrées sur l’objectif de la scène. (5) La table à sable : accessoires génériques, pas de copie automatique de la feuille. |
| **Interaction** | (1) Calques P0-P3 ; estompage par reconnaissance et réussite. (2) Décalque en un geste après un lancer. (3) Carnet en demi-écran sur téléphone, dictée. (4) Flèche de sens sur la spirale nettoyée (Tourbillon). (5) « Recommencer la feuille » en un geste, sans écran de défaite. (6) Mesures : annulations après nettoyage, recommencements, passages à la table. |
| **Prototype** | (1) Table à sable (scène libre, accessoires posables, encre illimitée). (2) Journalisation des signaux § 7.3, sans lire le carnet. (3) Test « chaque énigme soluble avec les glyphes garantis, en tracé **et** en timbre ». (4) Le scénario § 10 comme tranche verticale. |

## 12. Risques et décisions

### 12.1 Risques

| Risque | Gravité | Parade |
|---|---|---|
| **Sentiment d’injustice** : sans aperçu ni rembobinage, l’occasionnel perd de l’encre sans comprendre pourquoi | Haute | Table à sable ; état de la feuille lisible après lancer ; recommencer sans honte ; aide § 5.3 ; budgets larges |
| **Encre payée sur un autre contour que celui qu’on voit** | Haute | Encre sur le contour calé (§ 1.2) |
| **Glyphes trouvés oubliés** après une pause, faute de notes | Moyenne | Modèles de prise de notes, décalque immédiat, patrons restés visibles, échauffement à la table ; risque assumé (R4) |
| **La table à sable devient un aperçu** | Moyenne | Pas de copie automatique de la scène ; effets à grande échelle seulement sur la feuille |
| **Recommencer en boucle remplace la réflexion** | Moyenne | Aide graduée ; médaille « du premier coup » |
| **Veillées perçues comme scolaires** | Faible | 1-3 min, sautables, en silence au choix |
| **Le joueur ne crée jamais** | Moyenne | Scènes qui cassent les tracés-types ; médaille « inventif » ; partage |

### 12.2 Décisions à trancher par le porteur du projet

**Réglées** : public (R7) ; lien scolaire (aucun) ; lecture avant lancement (R1) ; carnet (R4) ; cours (R6) ;
irréversibilité (R5) ; rythme d’introduction (A27, confirmé § 9.2).

| # | Question | Options | Recommandation |
|---|---|---|---|
| DP1 | **Table à sable : jusqu’où peut-on modéliser la scène ?** | (a) accessoires fixes ; (b) accessoires génériques posables librement ; (c) copie de la feuille en un geste | **(b)** : modéliser est une compétence ; (c) serait un aperçu déguisé, contraire à R1 |
| DP2 | **Recueil des veillées** (tracés-types enseignés + phrase dite en cours) | (a) rien hors du carnet libre ; (b) veillées rejouables seulement ; (c) recueil consultable | **(b)**, et **(c)** si les tests de reprise montrent que les occasionnels oublient les glyphes *enseignés* : ce n’est qu’un manuel de ce qui a déjà été dit |
| DP3 | **Aide graduée des compagnons** | (a) aucune ; (b) paliers § 5.3 | **(b)**, réglable |
| DP4 | **Veillées sautables / en silence** | (a) obligatoires ; (b) sautables ; (c) + option silence | **(c)** |
| DP5 | **Un glyphe trouvé peut-il être exigé dans l’énigme qui le fait découvrir ?** | (a) oui ; (b) non | **(b)** : sans aperçu ni validation, ce serait un pari |

---

## 13. Révision R1–R7 : ce qui a changé dans ce document

| Révision | Ce qui a été retiré | Ce qui a été ajouté ou changé |
|---|---|---|
| **R1** (aucun aperçu) | Lecture L1-L3, effet « ? », épreuves de prédiction à lecture voilée, estompage qui pilotait la lecture, indicateur « cycles lecture-modification » | Évaluation par le comportement seul (§ 7) ; la réussite au premier lancer devient la preuve maîtresse ; médaille « du premier coup » ; items de test reformulés en « dessine ce qui aura changé » |
| **R2** (contour calé) | Règle des 50 % et cases limites comme compétence ; loi ×4 « approchée » (A28) | Géométrie exacte en côtés de case si l’encre suit le contour calé ; le paradoxe de l’escalier comme découverte d’adulte (§ 1.2) |
| **R3** (glyphe nettoyé) | — | Sépare l’erreur de reconnaissance (annulation après nettoyage) de l’erreur de sens ; demande d’une flèche de sens sur le Tourbillon nettoyé |
| **R4** (carnet libre) | Tout le système de validation : relevés automatiques, cartes de sens, pages, statuts crayon/encre, garde contre la force brute, aide graduée du carnet, règles à trous | Carnet libre + décalque ; modèles de prise de notes ; reprise après pause fondée sur le carnet du joueur, la scène, une réplique d’objectif et l’échauffement à la table (§ 6.3) ; contenu du carnet jamais lu par le jeu |
| **R5** (irréversible, recommençable) | Rembobinage gratuit comme fondement de la démarche expérimentale | Boucle supposer → tester à la table → encrer → constater → recommencer (§ 5) ; aide graduée portée par les personnages, déclenchée par les recommencements ; budgets à recalculer |
| **R6** (les cours enseignent, terrain d’entraînement) | Règle « les cours ne nomment jamais un glyphe » ; cours sur la Garde | Veillées qui disent ce que font les 7 glyphes enseignés ; boucle en 5 étapes dédoublée (enseigné / trouvé, § 3) ; table à sable (§ 4.4) ; veillée 7 « préparer une feuille à la table » ; recueil limité aux enseignés (DP2) ; A29 assoupli |
| **R7** (adultes, téléphone, *Arpenteurs*) | Références scolaires (déjà retirées) | Carnet en demi-écran, dictée, décalque en un geste ; sessions courtes fermées sur une découverte ; testeurs adultes moitié occasionnels, moitié réguliers |

Les sections de relecture croisée antérieures (contradictions A24-A28) sont retirées : les arbitrages qu’elles
discutaient sont caducs ou modifiés par CONSEIL § 0. Points encore ouverts avec les autres sièges : encre sur le
contour calé (Magie), budgets sous R5 (Magie), glyphes trouvés exigés à leur énigme de découverte (Magie),
copie de scène à la table à sable (Univers, UNIVERS § 5.12 : « Jo y prépare chaque feuille »), flèche de sens
du Tourbillon nettoyé (Interaction).
