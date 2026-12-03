# Magie & systèmes (game design) — refonte v2

Siège **Magie & systèmes**. Ce document spécifie le système de magie spatial — « le sceau, c’est la
carte » — assez précisément pour être codé et testé : anatomie du sceau, rastérisation, vocabulaire,
grammaire, économie d’encre, monde sur grille, ce que le joueur voit de son dessin avant le lancer,
10 énigmes de prototype, terrain d’entraînement, sort des systèmes actuels. **Révision du porteur
(R1–R7, BRIEF.md) appliquée : voir § 14.** Il construit sur `docs/v2/BRIEF.md` et tient compte des documents déjà déposés
par Interaction, Pédagogie, Univers et Prototype (frictions listées au § 10).

Conventions : la **case** (c) est l’unité de longueur ; l’encre se compte en **gouttes** (1 goutte =
1 côté de case de trait). Coordonnées : colonnes **a–i** de gauche à droite, lignes **1–9** de haut en
bas (nord en haut). Noms de glyphes = noms de travail descriptifs, jamais affichés au joueur.
Les désaccords avec le brief ou un autre siège sont marqués **[Désaccord]**.

---

## 0. Les choix en une page

| Question | Choix | Section |
|---|---|---|
| Taille de grille | **9×9** (case centrale, axes et pivots sur des cases) ; repli 7×7 si la mesure P0 l’impose (A1) | § 1.2 |
| Case « dans » le contour | **≥ 50 % de son aire** dans le trait (enroulement non nul, calcul entier) ; à la levée du doigt le contour **se cale** sur la frontière de ces cases, le long des lignes de la grille (R2) | § 1.3 |
| Éléments d’un sceau | **contour** (où), **glyphe** (quoi / comment), **flèche** (vers où), **axe** (symétrie) | § 1.1 |
| Vocabulaire | **14 glyphes** : 6 matières + 8 opérateurs ; formes prises dans la grille d’Interaction (§ 11.2) | § 2 |
| Composition | dans un contour : tout s’applique à toute la zone ; entre contours : **ensembles** (union, intersection = fusion, différence = Garde) | § 3 |
| Encre | contour : **périmètre du contour calé, en côtés de case** (A34) ; flèche : longueur redressée ; glyphe : **longueur canonique × palier de taille** (A3) ; arrondie au supérieur par lancer, dépensée pour de bon au lancer (R5) | § 4.1 |
| Force | **taille du glyphe relative au contour** (petit / moyen / grand = 1 / 2 / 3) + double contour (+1) − tracé tremblé (−1), bornée 1–4 | § 4.4 |
| Qualité de tracé | ne change **jamais** quelles cases ni quel glyphe ; tremblé (< 0,35) = force −1 ; net (≥ 0,85) = encre **du glyphe** −20 % ; timbre = 0,6, encre ×1,0 (A5) | § 4.5 |
| Monde | cases à étiquettes (terrain) + entités multi-cases ; **le vivant n’est jamais une cible**, il réagit au terrain (A9) ; voisinage **4** pour propagation, murs, Bord ; **8 directions** pour les flèches | § 5 |
| Temps | un lancer = un **tour** ; résolution instantanée (propagation jusqu’à stabilité), puis « tour du monde » (créatures, Tenue, Guet) | § 5.3 |
| Avant le lancer | **ce que le jeu a lu, jamais ce que ça fera** (R1–R3) : contour calé, glyphe nettoyé (forme seule), flèche redressée, axe calé, jauge d’encre ; ni effet, ni nom, ni couleur, ni case surlignée | § 6 |
| Lancer | **irréversible** (R5) ; **recommencer la scène** est gratuit (A35) ; une impasse est **signalée**, jamais cachée | § 4.7, 7.1 |
| Énigmes | 10 énigmes 9×9, une notion chacune, ≥ 2 solutions chiffrées avec les glyphes disponibles ; un glyphe trouvé n’est jamais exigé là où il se découvre (A36) ; budget ≥ 1,5 × par, ≥ toute solution documentée + 2, ≥ piège principal + réparation | § 7 |
| Entraînement | **terrain d’entraînement** : mêmes règles, encre comptée mais illimitée, remise à neuf instantanée, rien n’est jugé ni enregistré (R6) | § 9.2 |
| Récompense | médailles sur **axes indépendants** (économe, juste, sobre, inventif) ; aucune ne bloque | § 9 |

**Désaccords et extensions assumés** (détaillés plus bas) :
1. **[Écart au brief, pt 2 — entériné par le conseil, A3 et A34]** l’encre n’est pas la longueur
   *brute* du geste : un contour coûte le **périmètre de son tracé calé** (en côtés de case), une flèche
   sa longueur redressée, un glyphe sa longueur **canonique × palier de taille**. On paie ce qu’on
   voit ; un tremblement ne coûte rien, ce qui ne punit pas deux fois le *comment* et n’exclut pas les
   joueurs à troubles moteurs.
2. **[Extension du brief, pt 2]** un sceau peut compter **jusqu’à 4 contours** : l’intersection de deux
   zones (fusion) et la différence (Garde) sont le meilleur levier géométrique du système. Le Prototype
   (H3) supposait un seul contour : phasage retenu par le conseil (A7 : P2 un contour, multi-contours dès É5).
3. **[Extension]** la flèche ne dit pas seulement *vers où* : selon le contenu du contour, elle est un
   **canal** (l’effet coule le long d’une ligne), un **vecteur** (avec Élan) ou un **relais** (vers un
   autre contour).

---

## 1. Anatomie d’un sceau

### 1.1 Les quatre éléments

Un **sceau** = tout ce que le joueur a tracé depuis le dernier lancer.

| Élément | Reconnu comme | Dit | Paramètres rendus au moteur |
|---|---|---|---|
| **Contour** | trait fermé, boîte englobante ≥ 1,5 c de côté (Interaction § 3.2) | **où** : la zone | polygone (1/64 c) → cases à ≥ 50 % → **contour calé** (§ 1.3) |
| **Glyphe** | classe parmi 14 ($Q, Interaction) | **quoi** (matière) ou **comment** (opérateur) | classe, centroïde, palier de taille (petit / moyen / grand, relatif au contour), orientation ou chiralité si significative, qualité 0–1 |
| **Flèche** | trait ouvert quasi droit + pointe | **vers où** | case de queue, direction (8), longueur L en cases entières (1–8) ; **redressée** de centre de case à centre de case (§ 1.5) |
| **Axe** | double barre *Miroir* posée **hors de tout contour** — élément de **premier rang** comme le contour (A10) | symétrie du sceau entier | droite (H, V ou diagonale), **calée** sur une ligne de centres ou de bords de cases |

### 1.2 Pourquoi 9×9

| Critère | 8×8 | **9×9** | 10×10 |
|---|---|---|---|
| Case centrale (pivot de rotation, axe de symétrie sur une file de cases) | non | **oui (e5)** | non |
| Case au téléphone portrait (390 px, marges 2×12 px) | 46 px | **40 px** | 36 px |
| Glyphe « grand » dans une zone d’une case, sans zoom | 37 px | 32 px | 29 px |
| Cases | 64 | **81** | 100 |
| Coordonnées d’un caractère | a–h / 1–8 | **a–i / 1–9** | a–j / 1–10 (deux chiffres) |

La grille impaire est un argument **de jeu**, pas seulement d’écran : symétries (énigme 8), losanges
centrés (énigmes 6 et 10), rotation d’un quart de tour autour d’une case. Les glyphes sont de toute façon
tracés sous la **loupe d’écriture** d’Interaction (§ 6.3, ×1,5–2) : la case de 40 px suffit pour les
contours ; elle ne suffirait pas seule pour les glyphes, quelle que soit la grille retenue.
Une énigme peut murer sa périphérie (zone utile 7×7) : la taille logique reste 9×9. **Conseil (A1)** : 9×9
logique, loupe d’écriture au téléphone ; repli **7×7** (impair, garde un centre — pas 8×8) si la mesure P0
donne moins de 6 mm par case avec loupe. Les énigmes du § 7 tiennent en 7×7 utiles sauf É4, É6 et É10
(colonnes a/i ou ligne 1 utilisées : à redessiner si le repli est pris).

### 1.3 Calage : comment un tracé libre devient un contour de grille (R2)

Le joueur trace librement ; à la **levée du doigt**, le contour **se cale sur les lignes de la grille**.
Ce contour calé montre exactement les cases incluses : il n’y a plus ni surbrillance, ni case
« limite », ni pourcentage. Règle alignée sur INTERACTION.md § 3.2 (une seule règle, deux documents).

**Règle, en deux temps** :
1. **Cases prises** : une case est prise si **au moins 50 % de son aire** est à l’intérieur du trait.
   « Intérieur » = enroulement **non nul** (tout ce qui est entouré au moins une fois, même par un trait
   qui se recroise). Les cases **non inscriptibles** (eau courante, mur, verre…) ne sont **jamais**
   prises ; la partie du trait posée sur elles reste brute et pâle (« l’encre ne prend pas »).
2. **Contour calé** = **frontière de l’ensemble des cases prises**, tracée sur les lignes de la grille :
   polygone orthogonal, angles vifs, aucun remplissage. Il remplace le trait brut (animation de 220 ms,
   Interaction). C’est **lui** qui compte pour tout le reste : encre (§ 4.1), appartenance des glyphes
   (§ 1.4), palier de taille (§ 4.4), double contour, chevauchements (§ 3.3).

Pourquoi garder les 50 % sous le calage : la règle est prévisible à l’œil (« plus de la moitié de la
case »), elle donne un plancher de taille naturel (entourer une demi-case d’aire), et surtout l’ambiguïté
d’un bord **se voit** avant le lancer : si le calage prend une case de trop, le joueur annule le trait
(gratuit avant le lancer) et le redessine. Le calage ne décide rien, il **rend visible** ce qui est décidé.

**Calcul déterministe (spécification)** :
1. Coordonnées du trait nettoyé quantifiées en entiers de **1/64 c**.
2. Chaque case est échantillonnée par **16 × 16 points** fixes, en ((i + ½)/16, (j + ½)/16), soit des
   coordonnées entières en 1/64 c (2 + 4k). Un échantillon sur le trait est tranché par la règle de
   demi-droite semi-ouverte (« bord gauche/haut inclus »), exacte en entiers.
3. Enroulement par demi-droite horizontale en arithmétique entière. **Prise si ≥ 128/256 points
   intérieurs** et case inscriptible.
4. Frontière : chaque côté de case qui sépare une case prise d’une case non prise (ou du bord de la
   grille) est un **côté du contour calé**. Les côtés sont chaînés en polygones (sens horaire pour
   l’extérieur, antihoraire pour un trou).
5. Coût : 81 cases × 256 points × ~60 segments ≈ 1,2 M opérations entières, < 5 ms.

**Cas particuliers** (tous rendus par la forme, sans texte — R1) :

| Cas | Règle | Ce que voit le joueur |
|---|---|---|
| Trait qui déborde de la grille | découpé au bord ; le bord de grille sert de frontière | le contour calé longe le bord |
| Trait ouvert (écart > tolérance d’Interaction) | pas de zone | trait brut en tirets |
| Trait fermé qui ne prend aucune case | pas de zone, aucune encre | trait brut en tirets |
| Cases prises en **plusieurs groupes** (taille de guêpe, contact par un coin) | **une seule zone** en plusieurs morceaux : mêmes glyphes, mêmes flèches ; encre = somme des périmètres | plusieurs polygones calés |
| **Trou** (une case non prise entourée de cases prises) | le trou reste hors zone ; son bord intérieur est un côté du contour et se paie | polygone calé avec un bord intérieur |
| Cases non inscriptibles dans le trait | exclues de la zone (elles font un trou ou une encoche) | encoche ou trou dans le contour calé |

**Cas de test dorés (extraits)** — recalculables par le script de l’annexe A :

| Trait | Cases prises | Contour calé (côtés) |
|---|---|---|
| Cercle Ø 1,5 centré en e5 | {e5} (voisines à 15 %) | 4 |
| Cercle Ø 2,1 centré en e5 | croix de 5 {e5, d5, f5, e4, e6} | 12 |
| Cercle Ø 2,9 centré en e5 | carré 3×3 d4–f6 (coins à 52 %) | 12 |
| Cercle Ø 1,6 centré sur le coin commun de d4–e5 | bloc 2×2 | 8 |
| Losange de demi-diagonale 2,25 centré en e5 | 13 cases \|dx\|+\|dy\| ≤ 2 ((±2,0) à 50 % pile : **dedans**) | 20 (en escalier) |
| Bande de hauteur 1,5 centrée sur la ligne 4, bouts aux centres de c4 et g4 | {c4…g4} (c4 et g4 à 50 % pile : dedans) ; c3–g3 et c5–g5 à 25 % | 12 |
| Carré de côté 1,42 centré en e5 | refusé avant calage (boîte < 1,5 c : c’est un glyphe, Interaction § 3.2) | — |

### 1.4 À quel contour appartient un glyphe

- Un glyphe appartient au **plus petit contour calé qui contient son centroïde** (ce qu’on voit, pas le
  trait brut ; Interaction § 3.3).
- Taille plafond : le glyphe ne dépasse pas la boîte de son contour calé (Interaction § 5.3).
- Glyphe hors de tout contour : **flottant**, non lu. Le *Miroir* n’est jamais rattaché à un contour, ni flottant : c’est un **axe**, où qu’il soit posé (§ 1.6, A10, A23).
- **Contours imbriqués** : chacun est une zone ; les cases du petit sont aussi dans le grand
  (chevauchement, § 3.3). Exception : le **double contour**.
- **Double contour (renfort), défini en cases** : deux contours calés de zones Z (intérieure) et Z′
  tels que **Z ⊆ Z′**, que **toute case de Z′ \ Z touche Z** (en 8-voisinage : une bande d’**au plus une
  case**), et qu’aucun centroïde de glyphe ne tombe dans Z′ \ Z. Cas le plus courant : deux traits qui
  se calent sur **les mêmes cases** (Z′ = Z, bande vide) — le joueur repasse autour de sa zone. La zone
  est Z ; Z′ ne fait que renforcer (+1 force, § 4.4) et **coûte son périmètre calé** (⊚ d’une case :
  4 + 4 ; anneau d’une case autour d’une case : 4 + 12). Un troisième contour n’ajoute rien.

### 1.5 La flèche : canal, vecteur ou relais

Contraintes de reconnaissance (Interaction § 3.4) : la direction vient de la **pointe** ; la queue est
dans un contour ou sur son bord. Le moteur reçoit : contour source A, direction d ∈ 8, longueur L.

**L** = nombre de cases traversées par la flèche **hors** du contour source, arrondi à l’entier
(1 ≤ L ≤ 8). Une diagonale de L cases mesure L√2 c (elle coûte plus d’encre, § 4.2).

**Redressement (R2)**, à la levée du doigt : la flèche devient un segment droit dans l’une des
8 directions (hystérésis 10°), du **centre de la case de queue** au **centre de la L-ième case** hors du
contour source, pointe redessinée. Les cases parcourues se lisent sur la grille (le trait passe par leurs
centres) ; rien n’est surligné, et l’arrêt éventuel d’un canal sur un obstacle n’est **pas** montré (R1).

| Si… | La flèche est un… | Effet |
|---|---|---|
| la pointe tombe dans un autre contour B | **relais** | B est **dormant** ; il se déclenche chaque fois que A se déclenche (utile avec Guet, § 5.7) |
| A contient **Élan** | **vecteur** | les objets (jamais un être, A9) entièrement dans A glissent de L cases selon d (§ 5.5) |
| sinon | **canal** | la matière de A s’applique aussi aux L cases de la demi-droite partant de la case voisine de A, dans la direction d ; le canal s’arrête **sur** la première case bloquante (elle reçoit l’effet) ou au bord ; la Lumière se réfléchit sur les entités *miroir* |

- La case de départ du canal = première case hors de A sur la droite issue du centre de la case de queue.
- Les cases du canal ne comptent pas comme zone pour Bord, ni pour la Garde (une Garde se dessine).
- **Pas de flèche entrante** : comme il n’y a pas de position du lanceur, « attirer » = entourer l’objet
  et pointer vers soi. [Désaccord avec Univers § 5.11 « Retour » : inutile sur une carte sans lanceur.]
- Au plus **2 flèches par contour** (lisibilité, et l’encre suffit à limiter le reste).

### 1.6 L’axe (glyphe Miroir)

Le glyphe *Miroir* (double barre « = ») définit une droite, **où qu’il soit posé** — hors de tout contour
ou à l’intérieur de l’un d’eux (A23) : il vaut **toujours pour tout le sceau**, jamais pour le seul contour
qui le contient ; sa position ne fixe que la **ligne de symétrie**. Cette droite est la ligne
médiane entre ses deux barres, quantifiée en orientation (H, V, diagonale ↗, diagonale ↘) et en position
(ligne de centres de cases ou ligne de bords de cases, la plus proche du centre du glyphe ; pour une
diagonale, passant par le point de réseau le plus proche). Tout le sceau (contours, glyphes, flèches) est
**reflété** ; la copie est calée par la même règle — un reflet exact sur un axe du réseau donne
exactement les cases reflétées (testé). **Affichage (R1–R2)** : le « = » se nettoie et la droite calée se
prolonge en tireté sur la grille ; la copie reflétée n’est **jamais** montrée avant le lancer. La copie ne coûte pas d’encre (l’élégance est la récompense),
ses cases non inscriptibles sont exclues comme pour un tracé. Un seul axe par sceau.
Conséquence géométrique exploitée (énigme 8) : **un reflet inverse le sens d’une rotation**.

**Réglé par le conseil (A10)** : l’axe est un élément de premier rang du sceau, comme le contour ;
Interaction ajoute la catégorie « axe » à sa segmentation. Un axe peut donc passer entre deux contours,
ou traverser un contour : dans tous les cas il reflète le sceau entier (A23).

### 1.7 Limites par sceau

| Limite | Valeur | Raison |
|---|---|---|
| Contours (hors renfort et reflet) | 4 | lisibilité du dessin ; segmentation (Prototype R3) |
| Glyphes par contour | 4 | au-delà, la zone devient un rébus |
| Flèches par contour | 2 | idem |
| Axes | 1 | deux axes perpendiculaires = 4 copies : à garder pour plus tard (décision D9) |

### 1.8 Le *sort lu* : contrat entre Interaction et le moteur

Toute la mécanique travaille sur une forme intermédiaire discrète, indépendante du dessin. C’est elle
que le solveur explore, que les tests dorés fixent et que le partage sérialise.

```ts
type Dir8 = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SO' | 'O' | 'NO';
interface SortLu {
  zones: ZoneLue[];               // ≤ 4 tracées + leurs reflets
  fleches: FlecheLue[];
  axe?: { orientation: 'H' | 'V' | 'D1' | 'D2'; offset2: number }; // en demi-cases
  encre: number;                  // gouttes, entier, déjà arrondi
  refus: Refus[];                 // internes (tests, solveur) ; jamais affichés avant le lancer (R1)
}
interface ZoneLue {
  id: string; cases: number[];    // index 0..80 (cases prises, § 1.3)
  cale: { cotes: number; morceaux: number; trous: number }; // contour calé : périmètre en côtés de case
  matieres: { id: Matiere; force: 1 | 2 | 3 | 4 }[];   // après Inversion
  inversion: boolean; tenue: boolean; guet: boolean; bord: boolean; garde: boolean;
  elan?: { force: 1 | 2 | 3 | 4 };
  tourbillon?: { sens: 'horaire' | 'antihoraire'; pivot2: [number, number] }; // demi-cases
  renfort: boolean; dormante: boolean; reflet: boolean;
}
interface FlecheLue { source: string; dir: Dir8; L: number; type: 'canal' | 'vecteur' | 'relais'; cible?: string; cases: number[] }
```

---

## 2. Vocabulaire : 14 glyphes

### 2.1 Principes

- **6 matières** (quoi) + **8 opérateurs** (comment, combien de temps, où exactement). Les 6 matières
  inversées donnent 6 matières de plus sans glyphe supplémentaire ; les chevauchements donnent
  11 fusions : **23 effets matériels** pour 14 formes à mémoriser.
- Formes prises dans la grille de 15 primitives d’Interaction (§ 11.2), conçue pour respecter C1–C11
  (pas de paire qui ne diffère que par rotation ou miroir, ≤ 3 traits, aucun point, aucune boucle
  convexe simple, aucun trait droit à pointe). J’en retiens 14 et j’écarte le **ressort** (paire à risque
  avec la spirale).
- Seuls **Élan** et les matières portent une **force** (leur palier de taille compte, et se paie) ; les
  autres opérateurs ont un coût fixe, quelle que soit leur taille (au-dessus du plancher de reconnaissance).

### 2.2 La liste

| # | Nom de travail | Famille | Forme (primitive Interaction) | Traits | Paramètre lu | Longueur canonique L₁ (gouttes) | Rôle |
|---|---|---|---|---|---|---|---|
| 1 | **Feu** | matière | zigzag à 3 pointes (flammes) | 1 | force | 3,5 | chauffe, allume, brûle, fond |
| 2 | **Eau** | matière | vague à 2 périodes | 1 | force | 1,6 | mouille, éteint, abreuve, remplit |
| 3 | **Vent** | matière | boucle sur tige (ℓ couché) | 1 | force | 2,2 | sèche, disperse, attise |
| 4 | **Pierre** | matière | escalier à 2 marches **inégales** (1ʳᵉ marche nettement plus large que la 2ᵉ, A22) | 1 | force | 2,5 | dresse un muret, comble, consolide |
| 5 | **Lumière** | matière | étoile à 5 branches d’un trait | 1 | force | 4,8 | éclaire, révèle, allume les cristaux |
| 6 | **Sève** | matière | trident | 2 | force | 2,6 | fait germer, pousser, grimper |
| 7 | **Inversion** | opérateur | huit couché (lemniscate) | 1 | — | 2,9 | chaque matière du contour devient son contraire |
| 8 | **Élan** | opérateur (force) | fourche en V barré (∀) | 2 | force | 2,6 | transforme la flèche en déplacement |
| 9 | **Tourbillon** | opérateur | spirale de 2 tours — **une classe, deux gabarits** (gauche, droite) | 1 | chiralité (sens), pivot | 3,1 | fait pivoter d’un quart de tour |
| 10 | **Tenue** | opérateur | arc posé sur une barre **qui dépasse des deux côtés** ; l’arc touche la barre sans la traverser (A22) | 2 | — | 3,0 | la zone reste active 3 tours |
| 11 | **Guet** | opérateur | œil (amande + trait traversant) | 2 | — | 3,6 | la zone dort jusqu’à ce qu’une entité y entre |
| 12 | **Bord** | opérateur | crochet (J) | 1 | — | 1,8 | l’effet ne touche que les cases du bord |
| 13 | **Garde** | opérateur | croix (+) | 2 | — | 2,0 | la zone est protégée de tout effet |
| 14 | **Miroir** | opérateur (axe) | double barre (=) | 2 | orientation, position | 2,0 | reflète le sceau entier |

Les matières inversées (aucun glyphe en plus) : Feu ↔ **Givre**, Eau ↔ **Sécheresse**,
Vent ↔ **Calme**, Pierre ↔ **Effritement**, Lumière ↔ **Ombre**, Sève ↔ **Flétrissure** (table
`INVERSIONS` actuelle, sans Son/Silence).

**Paires à surveiller** (à mesurer dans la matrice de confusion, critère < 3 %) :

| Paire | Glyphes | Risque | Parade |
|---|---|---|---|
| Feu / Eau | zigzag / vague | **la plus fréquente du jeu** ; une vague anguleuse ressemble à un zigzag | pointes du zigzag ≤ 60° ; 3 pointes vs 2 périodes |
| Vent / Bord | boucle-tige / crochet | crochet refermé = boucle | le crochet n’a pas de croisement (C7) |
| Sève / Élan | trident / fourche | trois branches vs V barré | trident 2 traits sans croisement ; fourche 2 croisements |
| Garde / Miroir | + / = | deux traits droits | croisement 1 vs 0 |
| Feu / Pierre | zigzag / escalier | un escalier régulier tourné de 45° ressemble au zigzag (Interaction § 11.3) | marches **inégales** ; angles droits contre pointes aiguës ≤ 60° (A22) |
| Tenue / Guet | arc sur barre / œil | arc qui traverse la barre = amande barrée ; arc fermé = dôme | barre qui dépasse, arc sans croisement (A22) |

**Chiralité du Tourbillon (réglé, A11)** : une seule classe, deux gabarits (spirale gauche, spirale
droite) ; le sens est un **paramètre mesuré** sur la forme (pas sur le sens du geste), comme l’orientation
d’une flèche ; il se voit dans la **spirale nettoyée** (R3), redessinée dans son sens, centrée sur le pivot
calé — aucune flèche de rotation n’est affichée (ce serait montrer l’effet, R1). Aucune confusion de classe
possible. Point de contrôle en P1 : si la chiralité est mal lue dans plus de 3 % des cas, le sens passe à
une **flèche courbe** tracée dans le contour (et le Tourbillon devient sans paramètre).

### 2.3 Correspondance avec la proposition d’Univers (§ 5.11)

| Univers | Ici | Commentaire |
|---|---|---|
| Eau, Roc, Vent, Feu, Bois | Eau, Pierre, Vent, Feu, Sève | même famille. Je garde **Lumière** à part du Feu : Ombre, cristaux et révélation ont besoin d’un contraire propre |
| Enceinte | le contour | d’accord pour que la *famille Zone* soit enseignée, mais ce n’est pas un glyphe à reconnaître |
| Levée (trait ouvert = barrière) | flèche-canal d’une Pierre | même géométrie (une ligne coûte sa longueur) sans un 4ᵉ type de trait |
| Repère (effet ponctuel) | contour d’une case (Ø 1,5) | inutile en glyphe |
| Cours / Retour / Hausse | flèche ; pas de Retour (pas de lanceur) ; pas de Hausse (pas de relief en v2) | |
| Double | double contour | identique |
| Hachure (intensité) | taille relative du glyphe | une hachure se compte mal au doigt ; la taille se voit |
| Pointillé (temporaire) | (par défaut : instantané) ; Tenue = durable | l’idée « pointillé » peut habiller la Tenue (Univers) |
| Biffure (inversion) | huit couché | une biffure par-dessus un glyphe casserait la reconnaissance du glyphe barré |

---

## 3. Grammaire

### 3.1 Les règles en douze phrases (ce que le joueur finit par savoir)

1. Ce que tu entoures (plus de la moitié d’une case) est touché ; le contour calé te montre quelles cases.
2. Le glyphe de matière dit *quoi* ; plus il remplit son contour, plus il est fort.
3. Deux contours qui se chevauchent : dans le chevauchement, les deux matières se **mêlent**
   (elles fusionnent, s’annulent ou se brouillent).
4. Un contour doublé est plus fort d’un cran.
5. Une flèche fait couler l’effet en ligne droite, jusqu’au premier obstacle.
6. Avec l’Élan, la flèche déplace les objets **entièrement** entourés — si ce n’est pas trop lourd ; jamais un être.
7. Le Tourbillon fait tourner d’un quart de tour ce qui est entièrement entouré, autour du glyphe.
8. L’Inversion change chaque matière en son contraire.
9. Le Bord n’agit que sur le tour de la zone ; la Garde protège sa zone de tout.
10. La Tenue fait durer trois tours ; le Guet attend que quelqu’un entre.
11. Une flèche qui pointe dans un autre contour le réveille quand le premier agit.
12. Le Miroir recopie tout le sceau de l’autre côté de son axe.

### 3.2 Composition dans un contour

| Contenu du contour | Résultat |
|---|---|
| 1 matière | la matière sur toute la zone, force = celle du glyphe |
| 2 matières différentes | **mélange sur toute la zone** (table § 3.4), force = **la plus faible** des deux |
| 3 matières ou plus | « brouillé » : rien |
| même glyphe deux fois | le second est ignoré ; il coûte quand même |
| Inversion | s’applique à **toutes** les matières du contour, avant le mélange ; sans matière : sans effet |
| Élan | la flèche du contour devient vecteur ; sans flèche : sans effet |
| Élan + Tourbillon | le Tourbillon d’abord, puis le déplacement |
| Bord | restreint la zone (et la matière) aux cases du bord (§ 5.2) |
| Garde + matière | la matière est ignorée (« la Garde protège, elle n’agit pas ») |
| Tenue | la zone (matière, Garde, Lumière…) est réappliquée aux 2 tours du monde suivants |
| Guet | la zone dort ; elle agit une fois quand une entité mobile entre dans une de ses cases |
| aucun glyphe | zone vide : rien, même si elle est la cible d’un relais |

L’**ordre de tracé ne compte jamais** et la **position des glyphes dans le contour ne compte pas**,
sauf deux paramètres explicites : le pivot du Tourbillon (centre de la spirale, aimanté au point de réseau
le plus proche — centre ou coin de case) et l’axe du Miroir. Ces deux-là se voient.

### 3.3 Composition entre contours : des opérations d’ensembles

C’est le cœur géométrique de la grammaire : le joueur manipule des **ensembles de cases**.

| Opération | Comment la tracer | Exemple |
|---|---|---|
| **Union** | deux contours de la même matière qui se touchent ou se chevauchent | un L de feu = deux bandes |
| **Intersection** | deux contours de matières différentes qui se chevauchent : le mélange n’a lieu **que** dans le chevauchement ; hors chevauchement, chaque matière seule | Feu sur d5–e5, Eau sur e5–f5 : Feu en d5, **Vapeur en e5**, Eau en f5 |
| **Différence** | un contour Garde chevauchant une zone de matière : la matière n’agit pas sur les cases gardées | Pierre 5×5 moins Garde 3×3 = un anneau |
| **Symétrie** | Miroir | voir § 1.6 |
| **Translation** | Élan + flèche | voir § 5.5 |
| **Rotation** | Tourbillon | voir § 5.5 |

Règles de mélange sur une case (qu’elle vienne d’un même contour ou d’un chevauchement) :
1. Matières **contraires** (Feu et Givre, Lumière et Ombre…) → **annulation** : la case n’est pas
   touchée.
2. Paire présente dans la table des fusions → **fusion**, force = min des deux.
3. Autre paire → **brouillée** : rien. Trois matières ou plus → brouillée.
4. Même matière deux fois → force = max (pas d’addition : on n’empile pas pour tricher).

### 3.4 Table des fusions (reprise de `elements.ts`, réduite aux 6 matières)

| | Eau | Vent | Pierre | Lumière | Sève | Givre (Feu inv.) |
|---|---|---|---|---|---|---|
| **Feu** | Vapeur | Embrasement | Magma | Éclat | *brouillé* | *annulé* |
| **Eau** | — | Brume | Boue | *brouillé* | Croissance | Glace |
| **Vent** | | — | *brouillé* | *brouillé* | *brouillé* | Blizzard |
| **Pierre** | | | — | Cristal | Racine | *brouillé* |

11 fusions. Toute paire impliquant une matière inversée hors Givre (Sécheresse, Calme, Effritement,
Ombre, Flétrissure) est brouillée, sauf sa propre annulation. Effets des fusions : § 5.4.

### 3.5 L’erreur de *sens* (troisième type d’erreur) : ce qu’on voit avant, ce qu’on voit après

Le brief sépare *quel glyphe* (reconnaissance) et *comment* (qualité). La grammaire ajoute l’erreur de
**sens** : le sceau est bien tracé mais ne dit pas ce que le joueur croit. Sous R1, elle ne se signale
**jamais avant le lancer** : le nettoyage (R3) écarte l’erreur de tracé, le monde montre l’erreur de sens
**après**. Les codes ci-dessous sont internes (tests, solveur, `refus` du `SortLu`), jamais affichés en mots.

| Code | Avant le lancer (dessin seul) | Après le lancer (dans le monde) | Encre |
|---|---|---|---|
| `zone-vide` | le trait reste brut, en tirets | — | rien (non lu) |
| `glyphe-flottant` | le glyphe reste brut (non nettoyé, non lu) | — | rien (non lu) |
| `redondant` | deux glyphes nettoyés identiques | rien de plus qu’avec un seul | compté |
| `brouille` / `annule` | rien | rien ne se passe sur la case | compté |
| `elan-sans-fleche`, `inversion-sans-matiere`, `garde-et-matiere` | rien | rien ne se passe | compté |
| `trop-lourd` | rien | l’objet frémit sans bouger | compté |
| `pas-entierement` | le contour calé montre que l’objet dépasse | l’objet ne bouge pas | compté |
| `non-inscriptible` | la partie du trait sur ces cases reste brute et pâle | — | — |
| `pierre-occupee` | rien | la terre se soulève et retombe sous l’être (A9) | compté |

### 3.6 Dix sorts canoniques et leur décomposition

Noms de sorts alignés sur `PEDAGOGIE.md` § 2.2 (A29 : aucun nom de sort ne contient un nom de
légende de glyphe). Notation : `○n` = contour de n cases ; `[G^f]` = glyphe G de force f ; `→d L` = flèche ;
`⊚` = double contour ; `∩` = chevauchement. Encre selon A3 (glyphe : L₁ × 0,5 / 1 / 1,5 selon le palier,
§ 4.1 ; opérateur : L₁ ; contour : périmètre calé, A34), qualité correcte.

| # | Sort canonique (nom de travail) | Formule | Encre | Ce qu’il enseigne |
|---|---|---|---|---|
| 1 | **Étincelle** | `○1[Feu²]` | 8 | contour = où, glyphe = quoi |
| 2 | **Brasier** | `○1[Feu³]` (glyphe qui remplit le contour) | 10 | taille relative = force |
| 3 | **Gué de givre** | `○1[Feu², Inversion] →E 3` | 15 | Inversion ; la flèche-canal franchit l’eau courante |
| 4 | **Muret** | `○1[Pierre²] →E 4` (5 cases en ligne) | 12 | une ligne coûte sa longueur ; la même en bande `○5[Pierre]` coûte 15 |
| 5 | **Bourrade** | `○1[Élan²] →N 2` | 10 | vecteur, poids ≤ force |
| 6 | **Lanterne** | `○1[Lumière², Tenue]` | 12 | durée |
| 7 | **Rideau de brume** | `○3[Eau, Vent]` en bande | 12 | mélange dans un contour |
| 8 | **Lentille de vapeur** | `○2[Feu] ∩ ○2[Eau]` | 18 | intersection |
| 9 | **Enclos** | `◇13[Pierre¹, Bord]` (losange calé en escalier) | 24 | bord vs intérieur, 4-connexité |
| 10 | **Piège dormant** | `○1[Guet] ⇢ ◇13[Pierre, Bord]` | 33 | relais, temps |

(L’Abri `○[Garde, Tenue]`, la Volte `○1[Tourbillon]` et les Jumeaux `… + Miroir` sont introduits par
les énigmes 7, 8, 9.)

### 3.7 Du sort connu à la création (modèle « apprendre une langue »)

Chaque sort canonique est une phrase toute faite ; le joueur le **décompose** en remarquant ce qui varie
d’un sort à l’autre (paires minimales, Pédagogie § 2.1), puis **substitue** un constituant :

| Axe de variation | Exemple à partir de l’Étincelle `○1[Feu²]` | Résultat |
|---|---|---|
| matière | `○1[Eau²]` | Goutte : éteint, abreuve |
| inversion | `○1[Feu², Inversion]` | Gelure : gèle une flaque |
| taille du glyphe | `○1[Feu³]` | Brasier |
| forme / position du contour | `○5[Feu²]` en bande | Ligne de mèches (énigme 1) |
| flèche | `○1[Feu²] →E 4` | Traînée ardente |
| opérateur | `○1[Feu², Tenue]` | Veilleuse : tient 3 tours (dégèle chaque tour) |
| deuxième contour | `○1[Feu] ∩ ○1[Eau]` | Vapeur ponctuelle |
| symétrie | Étincelle + Miroir | deux foyers symétriques pour une seule encre |

Deux **créations** que la grammaire permet sans qu’aucun personnage ne les enseigne :
- **Couronne froide** : `◇13[Feu, Inversion, Bord]` autour d’un incendie de broussailles : un anneau de
  Givre sur 8 cases ; le feu intérieur ne passe pas (givre = ni inflammable ni conducteur), et la
  diagonale du losange suffit car le feu se propage en 4-voisinage (§ 5.2).
- **Conduite de vapeur** : `○1[Feu, Eau] →E 3` : la Vapeur coule le long du canal et dégrippe trois
  engrenages alignés pour 14 gouttes, là où trois lentilles en coûteraient 54.

Le joueur garde ses créations comme il veut : il peut **coller une copie de son tracé** dans le carnet
(R4) et l’y annoter ; le jeu ne lit ni ne juge le carnet, nommer n’apporte aucun bonus (brief, pt 12).
Reposer un tracé copié comme **calque** (forme seule, qualité du timbre 0,6, encre ×1,0) reste possible :
le calque est relu comme un dessin neuf (calage, nettoyage), il retire le geste, pas le savoir.

---

## 4. Économie

### 4.1 L’encre = la longueur du trait *lu* **[Désaccord partiel avec le brief]**

La piste « encre = longueur réelle » est bonne : elle fait du **périmètre un coût** et de l’**aire un
effet**, ce qui met la confusion aire/périmètre au centre de cent décisions (Pédagogie G1). Mais la
longueur **brute** du geste a trois défauts :

| Défaut de la longueur brute | Conséquence |
|---|---|
| un tremblement allonge le trait de 10 à 30 % | le *comment* est puni deux fois (qualité **et** encre) ; exclusion des troubles moteurs |
| un trait repassé coûte double | punit la correction, que le brief veut gratuite |
| la longueur dépend du lissage et de l’appareil | un même sort coûte différemment au doigt et à la souris : non déterministe pour le joueur |

**Règle retenue (A3, précisée par A34)** : l’encre est mesurée sur le sceau **tel que le jeu l’a lu et
redessiné** — on paie ce qu’on voit :

| Élément | Longueur comptée |
|---|---|
| Contour | **périmètre du contour calé, en côtés de case** (entier) : côtés extérieurs, bords de trous et morceaux compris (§ 1.3) |
| Double contour | les deux périmètres calés |
| Glyphe portant une force (matières, Élan) | **longueur canonique L₁ × palier** : petit ×0,5, moyen ×1, grand ×1,5. Sous la taille plancher (0,5 c et plancher physique d’Interaction), le glyphe n’est pas lu |
| Glyphe opérateur (sans force) | L₁, quelle que soit sa taille |
| Flèche | longueur de la flèche **redressée** : L (ou L√2 en diagonale) + 1,3 (départ dans la case de queue + pointe) |
| Copie par Miroir | 0 |

Total du sceau arrondi **au supérieur** (gouttes entières), affiché par la jauge d’encre avant le lancer
(un coût n’est pas un effet), **dépensé pour de bon** au lancer (R5). Avant le lancer, annuler un trait
ou tout effacer est gratuit. Un contour tremblé et un contour soigné qui se calent sur les mêmes cases
coûtent la même encre : le tremblement n’est jamais une décision ; la **forme calée** en est une.

Pourquoi le palier et non la taille exacte pour les glyphes : le coût se lit d’un coup d’œil (« plus
fort = plus cher »), il ne varie pas d’un millimètre à l’autre, et il ne récompense pas l’écriture
minuscule à l’intérieur d’un palier.

**Mode timbre** (ex-« tampon ») — **réglé, A5** : qualité 0,6 fixe, encre **×1,0** (mêmes longueurs
canoniques ; les contours d’Interaction « rectangle » et « polygone » sont calés par construction). Le timbre paie seulement par sa qualité (pas de rabais « net »).

### 4.2 Coûts de référence

**Contours** (périmètre calé, exact ; A34) :

| Zone | Cases | Encre (côtés) | Encre / case |
|---|---|---|---|
| 1 case | 1 | 4 | 4 |
| bande 1×2 | 2 | 6 | 3 |
| bloc 2×2 | 4 | 8 | 2 |
| bande 1×n | n | 2n + 2 | ≈ 2 |
| croix de 5 | 5 | 12 | 2,4 |
| bloc 3×3 | 9 | 12 | 1,33 |
| bloc 4×4 | 16 | 16 | 1 |
| losange de 13 (escalier) | 13 | 20 | 1,54 |
| bloc 5×5 | 25 | 20 | 0,8 |
| grille entière | 81 | 36 | 0,44 |

**Glyphes à force** (petit / moyen / grand) : Feu 1,75 / 3,5 / 5,25 · Eau 0,8 / 1,6 / 2,4 · Vent 1,1 /
2,2 / 3,3 · Pierre 1,25 / 2,5 / 3,75 · Lumière 2,4 / 4,8 / 7,2 · Sève 1,3 / 2,6 / 3,9 · Élan 1,3 / 2,6 / 3,9.
**Opérateurs** (fixe) : Inversion 2,9 · Tourbillon 3,1 · Tenue 3,0 · Guet 3,6 · Bord 1,8 · Garde 2,0 ·
Miroir 2,0.

**Flèches** : orthogonale L + 1,3 ; diagonale 1,41 L + 1,3. Une flèche de 3 = 4,3 ; diagonale de 2 = 4,1.

### 4.3 Aire contre périmètre : ce que la géométrie fait au joueur

Avec le contour calé, aire et périmètre deviennent **exacts et entiers** : le joueur peut les compter
sur la grille. Quatre lois, que les énigmes rendent visibles :

1. **Plus grand = moins cher par case** : un carré de côté n coûte 4n pour n² cases ; doubler le côté
   double l’encre et quadruple l’aire (3×3 → 6×6 : 12 → 24 gouttes, 9 → 36 cases). Le garde-fou n’est
   pas une règle de « dilution » mais le **dommage collatéral** : la grande zone touche ce qu’il ne
   fallait pas.
2. **Un escalier coûte autant que sa boîte** : toute zone sans creux (chaque ligne et chaque colonne la
   coupe en un seul segment) a le périmètre de son rectangle englobant. Losange de 13 = carré 5×5 = 20 ;
   croix de 5 = carré 3×3 = 12. À boîte égale, les cases en plus sont **gratuites** : c’est le collatéral
   et la médaille « juste » qui départagent. Un creux (U, C) ou un trou, lui, se paie.
3. **Isopérimétrie, version grille** : à périmètre donné, c’est le **carré** qui couvre le plus (et non
   plus le cercle : calé, un cercle devient un escalier qui coûte sa boîte). Le cliché du cercle à signes
   (risque R7) perd sa prime.
4. **Les lignes par la flèche** : 9 cases en bande 1×9 = 20 ; `○1 + flèche 8` = 4 + 9,3 → 14.

### 4.4 La force

**Force = palier de taille + renfort − tremblé, bornée à [1, 4].**

| Composante | Valeur | Mesure |
|---|---|---|
| Palier de taille du glyphe (Interaction C10) | **petit = 1** (< 35 % de la plus petite dimension du contour), **moyen = 2**, **grand = 3** (> 70 %) | plus grand côté du glyphe / plus petit côté de la boîte du **contour calé** ; visible seulement par la taille du glyphe nettoyé (aucun badge, R1) |
| Renfort (double contour) | +1 | § 1.4 |
| Tracé tremblé (qualité < 0,35) | −1 | § 4.5 |

Pourquoi une taille **relative** (A4, adopté) : la contrainte d’Interaction (écrans de téléphone,
loupe) est juste, et le palier se voit pendant le tracé. Avec le coût par palier (A3), la force a un
prix **fixe**, indépendant de la zone ; c’est le **contour** qui porte la loi d’échelle :

| Pour obtenir la force 3 sur… | Feu grand | Contour calé | Total | Gouttes par case |
|---|---|---|---|---|
| 1 case | 5,25 | 4 | 10 | 10 |
| bloc 3×3 | 5,25 | 12 | 18 | 2 |
| bloc 5×5 | 5,25 | 20 | 26 | 1,04 |

Conséquence assumée : la force est relativement bon marché sur une grande zone. Le frein n’est pas une
règle de dilution mais le **collatéral** (une grande zone de force 3 brûle tout ce qu’elle couvre) et le
périmètre. [Changement par rapport à ma première version, où le glyphe coûtait sa taille réelle et la
force croissait avec le côté de la zone.]

**Seuils de force** (repris et resserrés de `reactions.ts`) : allumer 1 ; allumer du mouillé, incendie,
liane-pont, pont de pierre sur gouffre 3 ; dégripper 2 ; déplacer : poids ≤ force (poids 1–4).

### 4.5 Qualité de tracé (le *comment*)

Interaction fournit pour chaque élément une qualité q ∈ [0, 1] (forme, proportions, fermeture, angles,
régularité, économie). Effets, **par élément** (pour que l’explication désigne le coupable) :

| Palier | q | Effet | Affiché |
|---|---|---|---|
| Tremblé | < 0,35 | force du glyphe −1 (min 1) ; aucun effet sur contour et flèche (calés) | rien en mots ; le nettoyage le redessine tel quel (la force n’est jamais affichée, R1) |
| Correct | 0,35–0,85 | aucun | rien |
| Net | ≥ 0,85 | encre **du glyphe** −20 % (contour et flèche coûtent leur forme calée, quelle que soit la qualité) | la jauge d’encre baisse d’autant |

Garanties :
- La qualité ne change **jamais** la classe, les cases, la direction, la longueur.
- Mode timbre : q = 0,6 fixe, encre ×1,0 (A5) → « correct » ; **aucun contenu n’exige q > 0,6**
  (contrainte d’Interaction acceptée) : les budgets sont calibrés à q = 0,6.
- La pratique se voit sans compteur : le joueur fluide paie jusqu’à 20 % d’encre en moins (brief pt 9).
- Écart maximal timbre / tracé parfait : 20 % de l’encre des glyphes, jamais une solution en plus.

Pourquoi pas la « stabilité » à 0–100 de la v1 : elle mêlait le tracé et la composition (conflits
d’adjacence). Ici la composition a ses propres règles explicites (§ 3.2–3.3) ; la qualité ne mesure que
le geste. Un seul nombre ne peut pas expliquer deux causes.

### 4.6 Effets pervers et garde-fous

| Effet pervers | Garde-fou |
|---|---|
| Dessiner minuscule pour économiser | contour : la règle des 50 % et le calage (une case coûte toujours 4) ; glyphe : coût par palier (aucun gain à écrire petit dans un palier), plancher 0,5 c et plancher physique d’Interaction (8 mm au doigt) ; un petit glyphe est **faible** |
| Une immense zone qui couvre tout | collatéral (objets fragiles, inflammables, terrains à ne pas changer sous les êtres, dans chaque énigme) ; médaille « juste » (§ 9) |
| Gribouiller / repasser | encre sur le contour calé ; gribouillis rejeté par Interaction |
| Empiler des glyphes identiques | ignorés (redondants), force = max, jamais somme |
| Empiler des contours de même matière | force = max ; seul le double contour (+1, une fois) renforce |
| Multiplier les flèches | ≤ 2 par contour, chacune paie sa longueur |
| Le Miroir gratuit | un seul axe ; la copie subit les mêmes cases non inscriptibles et les mêmes collatéraux |
| Le joueur à troubles moteurs paie plus | non : encre sur le contour calé et la flèche redressée ; seul le palier « tremblé » joue (−1 force), et le timbre l’évite |
| Le mode timbre devient optimal | non : q = 0,6 < net ; mêmes longueurs canoniques, encre ×1,0 |

### 4.7 Budget d’énigme, lancer irréversible, recommencer (R5)

- **Un lancer est irréversible** (R5) : son encre est dépensée, ses effets restent. Pas de rembobinage.
  Le lancement est volontaire (maintien de 800 ms, A37).
- **Recommencer la scène est gratuit** (A35) : feuille vierge, scène remise à son état initial, budget
  rendu entier. Le bouton est toujours là, mis en avant quand l’encre est épuisée ou qu’une impasse est
  détectée. Les médailles se jugent sur la **tentative qui réussit** ; les tentatives précédentes ne
  comptent pas.
- **Budget** d’énigme = max(**1,5 × par** ; solution documentée la plus chère, revisites comprises,
  **+ 2** ; **piège principal + réparation la moins chère**). La troisième borne est nouvelle : sans
  aperçu (R1), le piège instructif se paie pour de bon, et le joueur doit pouvoir le **réparer** dans la
  même tentative quand il est réparable. Le **par** est calculé par le solveur à q = 0,6.
- **Pas d’impasse cachée** : après chaque lancer et chaque « Attendre », le solveur cherche une suite
  de lancers qui atteint l’objectif avec l’encre restante. S’il **prouve** qu’il n’y en a pas, ou si un
  objectif est définitivement perdu (parchemin brûlé, chèvre au potager…), la scène le dit — « cette
  feuille ne peut plus aboutir » — et propose de recommencer. Elle ne dit jamais *pourquoi* en termes
  d’effet de glyphe (R1), seulement l’objectif perdu ou l’encre insuffisante. Si le solveur ne conclut
  pas dans son temps (≤ 1 s), il ne dit rien : le doute ne se signale pas.
- L’expérimentation libre a son lieu : le **terrain d’entraînement** (§ 9.2, R6), où l’encre ne
  manque jamais.
- **Pas de réserve d’encre globale, ni de récolte, ni de fabrication** dans le prototype : la v1 montrait
  qu’elle rythmait la journée mais pas la réflexion (GAME_DESIGN § 4.1 : « le budget d’énigme fait
  réfléchir, pas la réserve »). Décision D6.

---

## 5. Le monde sur la grille

### 5.1 Deux couches

| Couche | Porte | Exemple |
|---|---|---|
| **Terrain** (une valeur par case) | type + étiquettes de case | `sol`, `herbe` (+`inflammable`), `eau` (dormante, inscriptible), `courant` (non inscriptible), `glace`, `gouffre`, `sable`, `boue`, `muret`, `mur` (bloquant, non inscriptible), `verre` |
| **Entités** (0 à n) | emprise (liste de cases, polyomino), étiquettes, poids 0–4, orientation éventuelle, comportement éventuel | brasero (1), tas de foin (2×2), tronc (1×3, `flotte`), caisse, statue (orientée), mouton (`vivant`), chèvre (`vivant`, trajet) |

Étiquettes d’état reprises du vocabulaire de `reactions.ts` (`allume`, `mouille`, `sec`, `gele`,
`grippe`/`libre`, `pousse`, `brule`, `cendres`, `eclaire`, `cache`/`revele`, `fragile`…).

Règles d’entité :
- Une entité est **touchée** par une matière si **au moins une** de ses cases est touchée ; elle reçoit
  les matières de toutes ses cases touchées, mélangées comme sur une case (§ 3.3), à la force maximale.
- Elle n’est **déplacée ou tournée** que si **toutes** ses cases sont dans la zone (« on n’emporte que
  ce qu’on entoure »). Refus interne : `pas-entierement`.
- Pierre, Glace (fusion) et tout ce qui crée un `muret` ne se posent **pas** sur une case occupée par une
  entité (`pierre-occupee`).

**Le vivant n’est jamais une cible (A9, loi du monde)** : un sort agit sur le **terrain** (et les objets),
jamais sur un être. Les êtres (`vivant` : moutons, chèvre, loup, guetteurs) ne sont ni « touchés », ni
déplacés par Élan, ni tournés ; aucune règle de réaction n’a `vivant` dans `requires`. Ils **réagissent
au terrain** pendant le tour du monde : ils s’écartent d’une case en feu ou sous vapeur, contournent
l’eau et les murets, sont arrêtés par la boue, déclenchent un Guet en y entrant. Sur la carte ils
apparaissent comme des **repères relevés** ; rien, avant le lancer, n’annonce leur réaction (R1). Les plantes (`vegetal`) ne sont pas des êtres au sens de A9.

### 5.2 Voisinage : 4 pour le monde, 8 pour les directions

| Usage | Voisinage | Pourquoi |
|---|---|---|
| Propagation (feu, eau qui coule, ronces) | **4** | lisible : on voit les « ponts » de cases ; deux cases en diagonale ne se touchent pas |
| Déplacement des créatures, chemins d’objectif | **4** | un mur en diagonale bloque : le losange suffit (énigme 6) |
| Cases du **Bord** | **4** : une case de la zone ayant au moins une voisine-4 hors zone (ou le bord de grille) | le bord d’un losange de 13 = 8 cases, celui d’un carré 5×5 = 16 |
| Flèches, canaux, déplacements par Élan | **8 directions** | les diagonales coûtent √2 en encre mais une seule case par pas : la grille enseigne qu’« un pas en diagonale » n’a pas la longueur d’un côté |
| Exception : **Embrasement** (Feu + Vent) | **8** | le vent fait sauter le feu en diagonale : la fusion se reconnaît à ce qu’elle franchit les coins |

Pas en diagonale d’une entité : refusé si les **deux** cases orthogonales traversées sont bloquantes
(pas de passage « par le coin »), cohérent avec la règle de chemin.

### 5.3 Un tour : ordre de résolution (déterministe)

Un **lancer** (ou « Attendre ») déclenche un tour :

| Phase | Contenu | Détail |
|---|---|---|
| 0. Lecture | `SortLu` (cases, matières, forces, flèches, reflets) | calculé du dessin calé et nettoyé ; seul ce dessin a été montré |
| 1. Gardes | cases protégées pour tout le tour (et les suivants si Tenue) | aucune autre phase ne les modifie |
| 2. Canaux | rastérisation des canaux, réflexions de Lumière | |
| 3. Matières | pour chaque case et chaque entité touchée : mélange (§ 3.3), puis **première règle qui correspond** (règles de l’énigme, puis globales — comme `world.ts`) | **synchrone** : toutes les règles lisent l’état d’avant la phase |
| 4. Mouvements | Tourbillons, puis Élans (§ 5.5) | les entités emportent leurs nouvelles étiquettes (« on charge, puis on emporte ») |
| 5. Propagation | pas synchrones jusqu’à stabilité (max 16 pas) | § 5.4 (règle générique) |
| 6. Tour du monde | (a) zones en Tenue réappliquées (phases 3–5), (b) créatures bougent d’une case, un Guet se déclenche dès qu’une entité entre dans sa zone, (c) règles de scène (« gel nocturne »), (d) propagation, (e) décompte des Tenues | une énigme sans créature ni Tenue n’a pas besoin de tours |
| 7. Objectifs | vérifiés sur l’état final | |

Pourquoi la propagation va **jusqu’à stabilité** dans le tour plutôt qu’une case par tour : elle teste la
**connexité** (géométrie) et non les réflexes ; l’animation montre chaque pas (≈ 0,2 s) pour que la chaîne
se lise. Le temps « en tours » est réservé à ce qui doit se planifier : créatures, Tenue, Guet.

### 5.4 Réactions (catalogue réduit, adapté de `reactions.ts`)

Format inchangé (`ReactionRule` : `element`, `requires`, `forbids`, `minPower`, `add`, `remove`,
`discovery`…) avec trois ajouts : `layer: 'case' | 'entite'`, `propage?: { voisinage: 4 | 8 ; vers:
string[] }`, `bloque?: boolean` (pour les canaux).

| Matière | Sur | Force | Résultat |
|---|---|---|---|
| Feu | combustible sec (brasero, mèche, four) | 1 | `allume` (persistant, ne se propage pas) |
| Feu | combustible `mouille` | 3 | sèche et allume ; < 3 : « siffle » |
| Feu | `inflammable` (herbe, ronces, foin, bois) | 2 | `brule` → `cendres` ; **propage** (4) |
| Feu | `glace` / `gele` | 1 | fond → `eau` |
| (réaction d’un être) | case en feu, voisine-4 en feu, vapeur | — | l’être s’écarte d’une case (tour du monde) ; jamais blessé |
| Givre | `eau` / `courant` | 1 | `glace` (praticable) |
| Givre | `allume`, feu en cours | 1 | éteint |
| Givre | `inflammable` | 1 | `givre` : ni inflammable ni conducteur pendant le tour |
| Eau | `allume`, `brule` | 1 (incendie : 3) | éteint |
| Eau | `inflammable` | 1 | `mouille` (ne brûle plus, ne conduit plus) |
| Eau | `graine` | 1 | `pousse` |
| Eau | `creux` | 3 | `eau` dormante |
| Sécheresse | `eau` dormante / `mouille` / `boue` | 1 / 1 / 2 | `sol` / `sec` / `sol` |
| Vent | `mouille` | 1 | `sec` |
| Vent | `brume`, fumée | 1 | dissipée |
| Vent | feu en cours | 1 | attisé : propagation +1 pas même sur `mouille` voisin |
| Calme | case | 1 | aucune propagation n’entre ni ne sort pendant le tour |
| Pierre | `sol`, `herbe` libres | 1 | `muret` (bloquant, non inflammable) |
| Pierre | `gouffre` / `eau` / `courant` (canal seulement) | 3 / 1 / 1 | `pont` / `sol` / `gue` (praticable) |
| Pierre | `fissure` | 1 | consolidé |
| Effritement | `muret` / roche | 1 / 3 | `sable` (praticable) |
| Lumière | `sombre` / `cache` / `cristal` | 1 | `eclaire` (tant que la zone agit) / `revele` / `allume` |
| Ombre | `eclaire`, lanterne | 1 | éteint ; la case devient `sombre` : un guetteur n’y voit rien (réaction au terrain) |
| Sève | `graine` (sur `mouille` ou `eau` voisine) | 1 | `pousse` ; force 3 près d’un gouffre : `liane-pont` |
| Sève | `ronces` | 1 | les ronces **croissent** (propage 4 sur `herbe`) — piège |
| Flétrissure | `ronces`, plante | 1 | `poussiere` (praticable) |
| Vapeur | `grippe` | 2 | `libre` |
| Brume | case | 1 | `brume` (masque la vue, non bloquante), 3 tours |
| Glace (fusion) | `sol` | 1 | bloc de glace (bloquant, fond au Feu) |
| Embrasement | `inflammable` | 1 | brûle, propage en **8** |
| Boue | `sol` | 1 | `boue` : une créature y perd un tour |
| Cristal | `sol` | 2 | entité `cristal` (renvoie la Lumière comme un miroir `/`) |
| Croissance | `graine` | 1 | arbuste directement |
| Racine | `fissure` / `muret` | 2 | consolide / fend |
| Éclat, Magma, Blizzard | — | — | catalogue v1 à reprendre au besoin (hors prototype) |

Règle de propagation générique : à chaque pas, une case `brule` (ou `ronces` en croissance, ou `eau` qui
coule vers un `creux`) transmet l’effet à ses voisines-4 qui portent l’étiquette cible et ne sont ni
gardées, ni `mouille`, ni `givre`, ni en zone Calme. Les entités multi-cases brûlent entières dès qu’une
case brûle.

### 5.5 Mouvements : translation et rotation

**Élan (translation)** : chaque objet (entité non vivante) **entièrement** dans la zone, `mobile`, de poids ≤ force de
l’Élan, avance pas à pas de **L cases** dans la direction d. Elle s’arrête avant une case bloquante, une
autre entité, le bord, ou un terrain non praticable — sauf : entité `flotte` sur `eau`/`courant` (devient
`pont-flottant`), entité `lourd` dans un `gouffre` (le comble : `pont`). Ordre : de la plus avancée dans
la direction à la plus reculée, égalités par ordre de lecture (ligne puis colonne). Aucune position
d’arrivée n’est montrée avant le lancer (R1).

**Tourbillon (rotation)** : pivot = centre de la spirale (Interaction § 3), aimanté au point de réseau le plus proche (centre
de case ou coin) ; seuls ces deux types de pivot envoient la grille sur elle-même par quart de tour.
Chaque objet (non vivant, A9) entièrement dans la zone tourne de 90° (sens = chiralité de la spirale ; 180° si double
contour) : emprise **et** orientation. Si une case d’arrivée est bloquée ou hors grille, **cette** entité
ne bouge pas, les autres si. Le terrain ne tourne pas.

Propriété enseignée (énigme 8) : tourner autour d’un point déplace ce qui n’est pas sur le pivot ;
pour réorienter une statue sans la déplacer, le pivot doit être **sur** elle.

### 5.6 Le temps : Tenue, Guet, créatures

- **Instantané par défaut** : une zone agit pendant le tour de son lancer, puis disparaît ; ce qu’elle a
  **transformé** le reste (cendres, muret, glace, pousse) ; ce qu’elle **maintient** (éclairé, gardé,
  calme) cesse.
- **Tenue** : la zone est réappliquée pendant les **2 tours du monde suivants** (3 en tout), visible
  sur la grille avec trois encoches qui se barrent.
- **Guet** : la zone (et les zones qu’elle relaie) dort jusqu’à la fin de l’énigme ; dès qu’une entité
  mobile entre dans une de ses cases, elle agit une fois, au moment de l’entrée (phase 6b).
- **Créatures** : comportement en données, jamais aléatoire : `trajet` (liste de cases en boucle) ou
  `vers` (plus court chemin 4-connexe vers une cible, égalités N > E > S > O), `fuit` (s’écarte d’un
  terrain : feu, vapeur). Ils ne sont jamais déplacés par un sort. Leur prochain pas est **toujours affiché** (flèche fantôme) : c’est un état du monde, pas l’effet d’un
  sort (R1 ne l’interdit pas) ; on planifie, on ne devine pas.
- **Attendre** : bouton qui joue un tour du monde sans lancer.

### 5.7 Relais

Une flèche de A vers l’intérieur de B rend B **dormante** : B agit quand A agit. Avec un Guet en A,
c’est un piège dont la détente (A) et l’effet (B) sont à des endroits différents (énigme 10). Une zone ne
peut relayer que vers une zone du même sceau ; pas de boucle (A → B → A : B ignoré).

---

## 6. Ce que le joueur voit de son dessin (avant le lancer)

**Révision du porteur R1–R3** : avant le lancer, l’interface ne dit **rien** de ce que fera le sort — ni
effet, ni nom, ni couleur, ni « ? », ni conséquence, ni case surlignée. Elle confirme **ce que le jeu a
lu** en redessinant le dessin lui-même. Cela sépare l’erreur de **tracé** (visible avant : le dessin
redessiné n’est pas celui que je voulais) de l’erreur de **compréhension** (visible après : le monde ne
fait pas ce que j’attendais). L’ancienne « lecture » L1–L3 (arbitrages A6, A24) est supprimée.

| Élément tracé | À la levée du doigt | Ce que cela confirme |
|---|---|---|
| **Contour** | le trait **se cale** sur les lignes de la grille (§ 1.3) : polygone orthogonal, aucun remplissage ; plusieurs morceaux ou un trou se voient | exactement les cases incluses |
| **Double contour** | deux polygones calés parallèles (ou superposés) | le renfort (pas sa valeur) |
| **Glyphe** | redessiné proprement (R3), à sa taille, centré sur son centroïde, dans le contour calé auquel il appartient ; spirale dans son sens | la classe lue et sa taille relative — **forme seule** : jamais son nom, sa couleur, son effet, sa force chiffrée |
| Glyphe ambigu / non lu / hors zone | brut (Interaction § 3.5 : deux petites formes propres à choisir, ou tirets) | il ne sera pas lu tel quel |
| **Flèche** | redressée sur l’une des 8 directions, de centre de case à centre de case, L cases | direction et longueur (pas l’arrêt d’un canal, pas l’arrivée d’un objet) |
| **Axe** (Miroir) | le « = » nettoyé ; la droite calée se prolonge en tireté | l’axe (jamais la copie reflétée) |
| **Encre** | jauge : encre du sceau / encre restante | le coût, qui n’est pas un effet |

**Jamais montré avant le lancer** : cases teintées, mélanges, annulations, cases du Bord, cases gardées,
parcours effectif d’un canal, positions d’arrivée, copie reflétée, refus mécaniques (`trop-lourd`…),
réactions des êtres, conséquences en chaîne, noms de glyphes.

Corrections : tant que le sort n’est pas lancé, annuler un trait, déplacer ou effacer est **gratuit**
(Interaction). Le lancer est un geste volontaire (A37).

**Après le lancer** : le monde résout le tour sous les yeux du joueur, pas à pas (≈ 0,2 s par pas de
propagation) ; un bouton « Revoir » rejoue l’animation du dernier tour. Aucun texte n’explique en termes
de glyphe ; les refus se voient dans le monde (§ 3.5). Ce que le joueur en conclut, il l’écrit — s’il le
veut — dans son carnet libre (R4) : le jeu ne le lit pas. Les cours (R6) disent ce que font les glyphes
enseignés ; les glyphes trouvés se comprennent en essayant, d’abord sur le terrain d’entraînement (§ 9.2).

---

## 7. Énigmes

### 7.1 Principes

1. **Une notion nouvelle par énigme**, les précédentes en appui ; les glyphes requis sont introduits
   dans cet ordre (§ 7.3).
2. **≥ 2 solutions distinctes** (pas deux variantes d’un même sceau), prouvées par le solveur et
   rejouées depuis le dessin (critère P3 de Prototype).
3. **Un piège instructif** : la solution naïve échoue d’une façon que le monde **montre** après le lancer
   (R1 : rien ne l’annonce avant) ; quand il est réparable, le budget permet de le réparer (§ 4.7).
4. Le **par** est souvent la solution la moins évidente ; le budget (§ 4.7) laisse passer toutes les solutions documentées.
5. **Aucune exigence de qualité > 0,6**, aucune de vitesse.
6. Collatéral présent dans chaque énigme : c’est lui, et non une règle arbitraire, qui borne la taille.
7. Objectifs exprimés en **états** (« allumé », « aucun chemin 4-connexe du loup au mouton »), jamais en
   « utilise tel glyphe ».
8. **Pas d’impasse cachée** (R5) : chaque énigme liste ses **impasses** (états d’où l’objectif est perdu) ;
   la scène les détecte et propose de recommencer, gratuitement (§ 4.7, A35).
9. **Un glyphe trouvé n’est jamais exigé dans l’énigme qui le fait découvrir** (A36) : elle garde au
   moins une solution sans lui.

Légende des cartes : `.` sol · `"` herbe sèche · `~` eau courante (non inscriptible) · `#` mur
(bloquant, non inscriptible) · lettres = entités (définies sous chaque carte).
Coûts : gouttes à q = 0,6, selon § 4.1–4.2 (contour = périmètre calé, A34 ; glyphe = L₁ × palier ;
flèche redressée), arrondis par lancer.

### 7.2 Les dix énigmes

#### É1 — Les trois mèches · *contour = zone ; une zone ou plusieurs*

```
    a b c d e f g h i
 1  . . . . . . . . .
 2  . . . . . . . . .
 3  . . P . P . P . .
 4  . . T . T . T . .
 5  . . P . P . P . .
 6  . . . . . . . . .
 7  . . . . . . . . .
 8  . . . . . . . . .
 9  . . . . . . . . .
```
T = mèche (combustible, sec) · P = parchemin (inflammable).
**Objectif** : 3 mèches allumées, 0 parchemin brûlé. **Glyphes** : Feu. **Budget** 26 · **par** 16.

| Solution | Sceau | Encre |
|---|---|---|
| A — une bande | `○5[Feu²]` : bande c4–g4 (hauteur ≤ 1,5 : les parchemins sont à 25 %, le calage montre qu’ils ne sont pas pris) | 12 + 3,5 → **16** |
| B — trois foyers | 3 × `○1[Feu²]` (un ou trois lancers) | 3 × 7,5 → **23** (un lancer) à **24** (trois) |

Piège : un rectangle c3–g5 « pour être sûr » — le contour calé montre 15 cases, parchemins compris ; lancé,
il les brûle. **Impasse** : un parchemin brûlé → la scène propose de recommencer. Notion : la bande et
trois cases isolées ont le **même périmètre** (12) — les cases vides d4, f4 ne coûtent rien ; c’est le
glyphe unique qui fait l’économie. Le calage apprend à viser « plus de la moitié » d’une case.

#### É2 — Le brasero trempé · *taille relative du glyphe = force*

```
    a b c d e f g h i
 1  # # # # # # # # #
 2  # . . . . . . . #
 3  # . . . . . . . #
 4  # . . . . . . . #
 5  # . . S B S . . #
 6  # . . . . . . . #
 7  # . . . . . . . #
 8  # . . . . . . . #
 9  # # # # # # # # #
```
B = brasero, bûches `mouille` (Feu ≥ 3 pour sécher et allumer) · S = sac de grain (inflammable).
**Objectif** : brasero allumé, sacs intacts. **Glyphes** : Feu ; Vent (trouvé, facultatif). **Budget** 18 · **par** 10.

| Solution | Sceau | Encre |
|---|---|---|
| A — glyphe grand | `○1[Feu³]` en e5 : glyphe qui occupe > 70 % de la case calée | 4 + 5,25 → **10** |
| B — sécher, puis allumer (Vent) | lancer 1 `○1[Vent²]` (sèche) ; lancer 2 `○1[Feu²]` | 7 + 8 = **15** |
| C — (revisite) double contour | `⊚1[Feu²]` (deux traits calés sur e5) → force 3 | 4 + 4 + 3,5 → **12** |

Piège : un Feu moyen — les bûches sifflent et restent mouillées (8 gouttes dépensées) ; réparable : le
budget laisse 10 pour A. **Impasse** : une bande d5–f5 avec un grand Feu brûle les sacs. Notion : la
force ne dépend pas de la taille de la zone mais de la **part** que le glyphe en occupe. A36 : Vent,
trouvé ici, n’est pas exigé (A).

#### É3 — La dalle · *Élan : vecteur, poids, diagonales*

```
    a b c d e f g h i
 1  # # # # # # # # #
 2  # . . . . . . . #
 3  # . . . . . . . #
 4  # . . . . . . . #
 5  # . . . . . . . #
 6  # . K . R . O . #
 7  # # # # # # # # #
 8  # # # # # # # # #
 9  # # # # # # # # #
```
K = caisse (mobile, poids 2) · R = rocher (mobile, poids 3) · O = dalle (s’abaisse sous poids ≥ 2).
**Objectif** : la dalle abaissée. **Glyphes** : Élan (enseigné), Feu, Vent. **Budget** 24 · **par** 12.

| Solution | Sceau | Encre |
|---|---|---|
| A — pousser le rocher | `○1[Élan³] →E 2` sur e6 (Élan grand) | 4 + 3,9 + 3,3 → **12** |
| B — contourner avec la caisse | lancer 1 `○1[Élan²] →NE 2` (c6 → e4) ; lancer 2 `→SE 2` (e4 → g6) | 11 + 11 = **22** |
| B′ — en orthogonal | N 1, E 4, S 1 : trois lancers | 9 + 12 + 9 = 30 (hors budget) |

Piège : pousser la caisse vers l’est — elle s’arrête en d6 contre le rocher (10 gouttes) ; ou Élan moyen
sur le rocher — il ne bouge pas, `trop-lourd` (10). Les deux se réparent par A (10 + 12 = 22 ≤ 24).
**Impasse** : seulement par l’encre (aucun objet ne peut être coincé : la ligne 6 reste dégagée). Notions :
l’objectif est « du poids sur la dalle », pas « la caisse » ; une diagonale de 2 cases coûte 2√2 ≈ 2,8
gouttes mais économise un lancer.

#### É4 — Le gué · *flèche-canal, cases non inscriptibles (Inversion facultative)*

```
    a b c d e f g h i
 1  . . . ~ ~ ~ . . .
 2  . . . ~ ~ ~ . . .
 3  N N N ~ ~ ~ . . .
 4  . . . ~ ~ ~ . . .
 5  . . m ~ ~ ~ . . .
 6  . . . ~ ~ ~ . . .
 7  . . . ~ ~ ~ . . .
 8  . . . ~ ~ ~ . . .
 9  . . . ~ ~ ~ . . .
```
~ = eau courante (non inscriptible) · m = mare (eau dormante, **inscriptible**, non praticable) ·
N = tronc 1×3 (a3–c3, mobile, poids 2, `flotte`).
**Objectif** : un chemin 4-connexe praticable de la colonne a à la colonne i.
**Glyphes** : Pierre (enseignée avant É4, A27), Élan, Feu ; Inversion **trouvée ici, facultative** (A36).
**Budget** 22 · **par** 11.

| Solution | Sceau | Encre |
|---|---|---|
| A — gué de pierre depuis la mare | `○1[Pierre²] →E 3` sur la mare c5 : la Pierre comble la mare (`sol`), gué en d5–f5 | 4 + 2,5 + 4,3 → **11** |
| B — le tronc | `○3[Élan²] →E 3` autour de a3–c3 : le tronc flotte en d3–f3 | 8 + 2,6 + 4,3 → **15** |
| C — (Inversion) gué de givre | `○1[Feu², Inversion] →E 3` depuis c5 : la mare gèle, glace en d5–f5 | 4 + 3,5 + 2,9 + 4,3 → **15** |

Piège : `○1[Pierre] →E 3` depuis c4 (ou toute case de `sol`) fait un gué… et un **muret** sur la case de
départ : le gué est inaccessible. Réparable : A depuis la mare (11 + 11 = 22). Un contour ne peut pas
prendre l’eau courante (le calage l’exclut), une flèche la traverse. **Impasse** : seulement par l’encre.
Notion : la zone reçoit aussi la matière ; il faut choisir une origine que la Pierre **améliore**.

#### É5 — Le four, la roue et la jardinière · *intersection = mélange*

```
    a b c d e f g h i
 1  # # # # # # # # #
 2  # . . . . . . . #
 3  # . . . . . . . #
 4  # . . . X . . . #
 5  # . . F W J . . #
 6  # . . . . . . . #
 7  # . . . . . . . #
 8  # . . . . . . . #
 9  # # # # # # # # #
```
F = four (combustible) · W = roue (`grippe` : Vapeur ≥ 2) · J = jardinière (`graine`) ·
X = tonneau de poudre (Feu : explose, échec ; Eau : ruiné, échec).
**Objectif** : four allumé, roue libre, graine poussée, poudre intacte.
**Glyphes** : Feu, Eau. **Budget** 28 · **par** 18.

| Solution | Sceau | Encre |
|---|---|---|
| A — deux bandes chevauchantes | `○2[Feu²]` sur d5–e5 ∩ `○2[Eau²]` sur e5–f5 : Feu en d5, **Vapeur 2** en e5, Eau en f5 | 6 + 6 + 3,5 + 1,6 → **18** |
| B — trois zones | `○1[Feu]` d5, `○1[Eau]` f5, `○1[Feu, Eau]` e5 (mélange dans un contour) | 12 + 3,5 + 1,6 + 3,5 + 1,6 → **23** |
| C — trois lancers | idem en trois fois | 8 + 6 + 10 = **24** |

Piège : une seule bande d5–f5 `[Feu, Eau]` (14) : Vapeur partout, la roue est libre mais le four ne
s’allume pas et la graine n’est pas arrosée. Réparable : `○1[Feu²]` d5 + `○1[Eau²]` f5 (14) → 28.
**Impasse** : tout contour calé qui prend e4 (poudre). Notion : le chevauchement est une
**intersection** ; ce qui n’est que d’un côté garde sa matière.

#### É6 — L’enclos · *bord vs intérieur, 4-connexité, différence*

```
    a b c d e f g h i
 1  L . . . . . . . .
 2  . . . . . . . . .
 3  . . . . . . . . .
 4  . . . . M . . . .
 5  . . . M . M . . .
 6  . . . . . . . . .
 7  . . . . . . . . .
 8  . . . . . . . . .
 9  . . . . . . . . .
```
L = loup (immobile pendant l’énigme) · M = mouton endormi (`vivant`).
**Objectif** : aucun chemin 4-connexe du loup à un mouton ; aucun mouton déplacé.
**Glyphes** : Bord (enseigné), Pierre ; Garde **trouvée après É6** (A27). **Budget** 38 · **par** 24.

| Solution | Sceau | Encre |
|---|---|---|
| A — anneau par le bord | `◇13[Pierre, Bord]` centré e5 : murets sur les 8 cases \|dx\|+\|dy\| = 2 ; ils ne se touchent que par les coins, mais le 4-voisinage ne passe pas ; Pierre petite (force 1 suffit). Variante même prix : `□25[Pierre, Bord]` c3–g7 (16 murets) | 20 + 1,25 + 1,8 → **24** |
| B — murets en diagonale | `○1[Pierre²]` sur c5 avec `→NE 2` (d4, e3) et `→SE 2` (d6, e7) + `○1[Pierre²]` sur g5 avec `→NO 1` (f4) et `→SO 1` (f6) : le même anneau de 8 cases, fait de lignes | 14,7 + 11,9 → **27** |
| C — (revisite, Garde connue) plein moins gardé | `□25[Pierre]` c3–g7 ∩ `○9[Garde]` d4–f6 | 20 + 1,25 + 12 + 2 → **36** |

Piège : `□9[Pierre, Bord]` d4–f6 (16) : le bord passe **par** les cases où dorment les moutons (d5, f5,
e4) — aucun muret ne s’y dresse (`pierre-occupee`, A9) : trois brèches. Réparable : `○1[Pierre]` sur
c5, e3 et g5 (16) → 32. **Impasse** : seulement par l’encre. Notions : bord (8 cases) contre intérieur
(5) ; **le losange coûte autant que le carré** (un escalier coûte sa boîte, § 4.3) mais il est plus
« juste » ; des lignes diagonales ferment autant qu’un mur plein ; l’anneau peut aussi s’obtenir par
**différence** (au retour, avec la Garde).

#### É7 — Le coupe-feu · *propagation, connexité, plusieurs voies*

```
    a b c d e f g h i
 1  # # # # # # # # #
 2  # " " R R " " " #
 3  # " " " " " " " #
 4  # " " " " " " " #
 5  # " " " " " " " #
 6  # " " " " " " " #
 7  # " " Q Q " " " #
 8  # " " Q Q " " " #
 9  # # # # # # # # #
```
R = ronces (inflammables) · Q = moulin 2×2 (bois, inflammable).
**Objectif** : ronces détruites ; moulin intact. **Glyphes** : Sève (**trouvée ici, facultative**, A36), Garde,
Feu, Eau, Inversion si trouvée. **Budget** 25 · **par** 12 (20 sans Sève ni Inversion).

| Solution | Sceau | Encre |
|---|---|---|
| A — flétrir (Sève + Inversion) | `○2[Sève, Inversion]` sur d2–e2 : Flétrissure, les ronces tombent en poussière, aucun feu | 6 + 2,6 + 2,9 → **12** |
| B — garder le moulin | `○4[Garde]` sur d7–e8 + `○2[Feu²]` sur d2–e2 : tout le pré brûle, pas le moulin | 8 + 2 + 6 + 3,5 → **20** |
| C — coupe-feu | `○2[Feu²]` sur d2–e2 + `○1[Eau] →E 6` depuis b5 : la ligne 5 mouillée coupe toute la largeur | 6 + 3,5 + 4 + 1,6 + 7,3 → **23** |

Pièges, tous des **impasses** (la scène propose de recommencer) : `○2[Feu]` seul — l’incendie gagne le
moulin ; `○2[Sève]` sans Inversion — les ronces **envahissent** le pré. Notion : une composante connexe
brûle entière ; on coupe un chemin, on protège un ensemble, ou on change de matière. A36 : B et C se
passent de la Sève.

#### É8 — Les deux statues · *rotation, pivot, le reflet inverse le sens*

```
    a b c d e f g h i
 1  # # # # # # # # #
 2  # . . . . . . . #
 3  # . S . . . . . #
 4  # . . . . . . . #
 5  # . A . . . . . #
 6  # . . . . . . . #
 7  # . S . . . . . #
 8  # . . . . . . . #
 9  # # # # # # # # #
```
S = statue (fixe pour l’Élan, orientée ; les deux regardent **l’est**) · A = autel.
**Objectif** : les deux statues regardent l’autel (c3 vers le sud, c7 vers le nord), sans bouger de case.
**Glyphes** : Tourbillon (enseigné) ; Miroir **trouvé après É8** (A27). **Budget** 33 · **par** 15 (10 avec Miroir, en revisite).

| Solution | Sceau | Encre |
|---|---|---|
| A — deux tourbillons | `○1[Tourbillon horaire]` sur c3 + `○1[Tourbillon antihoraire]` sur c7 | 2 × 7,1 → **15** |
| B — trois quarts de tour | lancer 1 : `○1[Tourbillon horaire]` sur c3 et sur c7 ; lancers 2 et 3 : `○1[Tourbillon horaire]` sur c7. Trois quarts de tour horaires = un quart de tour antihoraire. Variante : lancer 2 en double contour (180°) : 15 + 12 = 27 | 15 + 8 + 8 = **31** |
| C — (revisite, Miroir connu) un tourbillon et son reflet | `○1[Tourbillon horaire]` sur c3 + Miroir horizontal posé sur la ligne 5 : la copie sur c7 tourne en **antihoraire** | 4 + 3,1 + 2 → **10** |

Piège 1 : deux Tourbillons horaires (15) — la statue c7 finit tournée vers le sud, dos à l’autel ;
réparable par deux quarts de tour de plus (B : 31 ≤ 33). Piège 2, **impasse** : un seul Tourbillon sur
une bande c3–c7, pivot c5 (16) — la statue c3 est **emportée** en e5 (celle de c7 bute sur le mur a5) ;
la ramener puis la tourner dépasse le budget : la scène le détecte et propose de recommencer. Notions :
pivot sur l’objet pour tourner sans déplacer ; 3 × 90° dans un sens = 90° dans l’autre ; une symétrie
axiale inverse le sens de rotation.

#### É9 — La nuit de gel · *tours, Tenue, ce qui dure et ce qui se maintient*

```
    a b c d e f g h i
 1  # # # # # # # # #
 2  # . . . . . . . #
 3  # . . . . . . . #
 4  # . . P H . . . #
 5  # . H P P . . . #
 6  # . . . . . . . #
 7  # . . . . . . . #
 8  # . . . . . . . #
 9  # # # # # # # # #
```
P = pousse (`vegetal`, inflammable — pas un être au sens de A9) · H = brasero éteint (combustible sec).
**Règle de scène** : à chaque tour du monde, une pousse ni gardée ni voisine-4 d’un brasero allumé
**gèle**. La nuit dure 3 tours (bouton Attendre).
**Objectif** : 3 pousses vivantes après 3 tours. **Glyphes** : Tenue (enseignée), Garde, Feu.
**Budget** 25 · **par** 13.

| Solution | Sceau | Encre |
|---|---|---|
| A — abri durable | `○4[Garde, Tenue]` sur d4–e5 (bloc 2×2) | 8 + 2 + 3 → **13** |
| B — allumer les braseros | `○1[Feu²]` sur c5 + `○1[Feu²]` sur e4 : `allume` est un état **qui reste** ; c5 réchauffe d5, e4 réchauffe d4 et e5 | 2 × 7,5 → **15** |

Piège : `○4[Garde]` sans Tenue (10) — les pousses sont protégées ce tour-ci seulement. Réparable si le
joueur relance avant d’attendre (B : 10 + 15 = 25). **Impasses** : une pousse gelée (le joueur a attendu
sans abri) ; une zone de Feu qui touche une pousse la brûle. Notion : distinguer un état transformé
(persiste) d’un état maintenu (cesse avec la zone).

#### É10 — La chèvre · *Guet, relais, planifier le temps*

```
    a b c d e f g h i
 1  . . . . . . . . .
 2  . . . . . . . . .
 3  . . . . . . . . .
 4  . . . . . . . . .
 5  C . . . . . . . V
 6  # . # . . . . . .
 7  # . # . . . . . .
 8  # . # . . . . . .
 9  # # # . . . . . .
```
C = chèvre (`vivant` : repère relevé, jamais ciblée ; comportement `vers` le potager, une case par tour, prochain pas affiché) ·
V = potager (i5) · enclos = b7–b8, ouverture en b6.
**Objectif** : chèvre enfermée (aucun chemin 4-connexe vers V) avant qu’elle n’atteigne V ; potager
intact. **Glyphes** : Guet (**trouvé ici, facultatif**, A36), Pierre, Bord. **Budget** 36 · **par** 24.

| Solution | Sceau | Encre |
|---|---|---|
| A — attendre et encercler | Attendre ×5 (chèvre en f5) puis `◇13[Pierre, Bord]` centré f5 | 20 + 1,25 + 1,8 → **24** |
| B — piège dormant, posé tout de suite (Guet) | `○1[Guet]` sur f5 `→E 1` relais vers `◇13[Pierre, Bord]` centré f5. La chèvre traverse d5 (bord dormant), e5, entre en f5 : les 8 murets tombent autour d’elle | 4 + 3,6 + 2,3 + 20 + 1,25 + 1,8 → **33** |

Piège : un losange `[Pierre, Bord, Guet]` en un seul contour (27) se déclenche quand la chèvre entre dans
**d5**, case du bord : la Pierre ne se pose pas sous elle (`pierre-occupee`), elle ressort par la brèche ;
le reste d’encre (9) ne suffit plus à l’encercler : **impasse** signalée. Autre **impasse** : la chèvre
atteint le potager. Il faut séparer la détente (centre) de l’effet (bord) : c’est le relais. Notions :
prévoir un état futur ; la chèvre n’est jamais visée — seul le terrain autour d’elle change (A9). A36 :
A se passe du Guet.

### 7.3 Progression

| É | Notion | Glyphes nouveaux | Géométrie (Pédagogie G…) | Contours / sceau |
|---|---|---|---|---|
| 1 | contour = zone, périmètre | Feu | aire / périmètre | 1 |
| 2 | taille relative = force | (Vent trouvé, facultatif) | proportion | 1 |
| 3 | translation, poids | Élan | vecteur, diagonale √2 | 1 |
| 4 | canal, non inscriptible, choisir l’origine | (Pierre enseignée juste avant) ; Inversion trouvée, facultative | ligne, contraire | 1 |
| 5 | intersection | Eau | ensembles | 2 |
| 6 | bord, 4-connexité | Bord (Garde trouvée juste après) | périmètre en cases, « un escalier coûte sa boîte », 4-connexité ; différence au retour | 1–2 |
| 7 | propagation | Sève (trouvée, facultative) | connexité | 2 |
| 8 | rotation (symétrie au retour) | Tourbillon (Miroir trouvé juste après) | quart de tour, 270° = −90°, symétrie axiale | 1–2 (+ axe) |
| 9 | durée | Tenue | — (démarche : variable contrôlée) | 1–2 |
| 10 | déclenchement, temps | Guet (trouvé, facultatif) | planification | 1–2 |

Glyphes **absents** des 10 énigmes : Lumière (et l’Ombre), réservés au lot suivant (miroirs, cristaux,
guetteurs) — et Vent n’est qu’une voie secondaire en É2. Les 4 premières énigmes n’exigent qu’un contour
par sceau (Prototype H3 tenable pour P2).

**Vérification A27 et A36** (glyphes disponibles au **premier** passage ; un glyphe trouvé n’est pas
exigé là où il se découvre) : É1 A, B · É2 A, B (A sans Vent) · É3 A, B · É4 A, B (sans Inversion) ·
É5 A, B, C · É6 A, B (sans Garde) · É7 A, B, C (B et C sans Sève ni Inversion) · É8 A, B (sans Miroir) ·
É9 A, B · É10 A, B (A sans Guet). Chaque énigme garde ≥ 2 solutions distinctes ; les solutions
« revisite » ouvrent le retour. **Budgets recalculés** (contour calé, A34 ; piège + réparation, § 4.7) :
É1 16/26 · É2 10/18 · É3 12/24 · É4 11/22 · É5 18/28 · É6 24/38 · É7 12/25 · É8 15/33 · É9 13/25 ·
É10 24/36 (par/budget).

---

## 8. Ce qui reste des systèmes actuels

| Système v1 | Verdict | Justification |
|---|---|---|
| Cercle à emplacements, anneau ordonné, adjacences, harmonies/conflits | **Abandonné** | remplacés par la géométrie : chevauchements, ensembles. Les conflits d’adjacence étaient invisibles ; un chevauchement se voit |
| Cercles simple / double / étoilé | **Transformé** | le contour libre ; le cercle double devient le **double contour** (+1 force) |
| Stabilité 0–100 (stable / instable / échec) | **Transformé** | réduite à la qualité du geste, en trois paliers ; l’**échec total** disparaît (le brief interdit de punir le geste) |
| Tête du sceau | **Abandonné** | l’ordre et la position des glyphes ne comptent pas (sauf pivot et axe, visibles) |
| Ligatures | **Abandonné** | deux glyphes fusionnés cassent la reconnaissance ; le chevauchement de contours joue ce rôle |
| Encres spéciales (argentée, ambrée, nocturne) | **Abandonné pour le prototype** | l’encre devient une longueur ; une « encre de scène » (qui s’efface après 2 tours, qui ne prend que sur la pierre…) est une piste pour Univers (*La Craie*) |
| Météo du jour (bonus aléatoire) | **Transformé** | en **conditions de scène** fixes : vent dominant (+2 cases aux canaux de Vent), pluie (inflammables `mouille`), brouillard (cases non inscriptibles) ; plus de bonus tiré au sort |
| Éléments, inversions, fusions (`elements.ts`) | **Gardé, réduit** | 6 matières, 6 contraires, 11 fusions ; Son/Silence/Résonance/Chant abandonnés (non visuels, vocabulaire) |
| Réactions à étiquettes (`reactions.ts`, première règle qui correspond, découvertes) | **Gardé, adapté** | par case et par entité, + propagation 4/8, + `bloque` ; catalogue à réduire à ~40 règles |
| Formes (Rayon, Sphère, Rempart, Courant) | **Transformé** | Rayon → flèche-canal ; Sphère → le contour ; Rempart → Pierre + Bord ou canal ; Courant → Eau + flèche + Tenue |
| Vecteurs (Élan, Attraction, Ascension, Spirale) | **Transformé** | Élan + flèche (pousser et attirer des **objets**, puisqu’il n’y a pas de lanceur ; jamais un être, A9) ; Spirale → Tourbillon (rotation) ; Ascension abandonnée (pas de relief) |
| Modulateurs (Amplification, Atténuation) | **Transformé** | taille relative du glyphe |
| Persistance, Éphémère, Ancrage | **Transformé** | instantané par défaut, Tenue = 3 tours ; la permanence vient des états transformés |
| Seuil | **Transformé** | Guet + relais |
| Liaison | **Abandonné** | deux matières dans un contour, ou chevauchement |
| Miroir (sur soi) | **Transformé** | il n’y a plus de « soi » : Miroir = symétrie axiale |
| Équilibre | **Abandonné** | plus de pénalités de conflit à diviser |
| Voile (illusion), Mémoire, Temps (différé) | **Abandonnés** | Voile : hors du système matériel (à rouvrir si Univers en fait un thème) ; Mémoire → copie de tracé dans le carnet (R4) ; Temps → Guet/Tenue |
| Interdit (ancrer dans le vivant), transgression | **Abandonné comme mécanique** | remplacé par la loi A9 : **le vivant n’est jamais une cible** ; les êtres réagissent au terrain (s’écartent du feu et de la vapeur, contournent l’eau), aucun muret ne se dresse sous eux, rien ne les blesse. Diégèse : Univers § 5.1 (« la carte relève le terrain, pas les êtres ») |
| Duels (`duel.ts`, COUNTERS) | **Reporté, transformé** | piste : la **joute de calques** — le sceau adverse apparaît sur la grille avec un tour d’avance (son dessin calé visible, jamais son effet, R1) ; on le contre par annulation (contraire en chevauchement), Garde, ou en déplaçant ce qu’il vise. Excellent exercice de lecture ; pas dans le prototype |
| Solveur (`solver.ts`) | **Gardé, réécrit** | même architecture (coût uniforme, élagage) sur `SortLu` : zones tirées d’une bibliothèque de formes canoniques (§ 9.3) |
| Générateur, partage (`generator.ts`, `share.ts`) | **Gardés** | défis générés et sorts/énigmes partagés au format `SortLu` |
| Signatures de sort | **Gardé** | signature = (matières, opérateurs, structure : canal / chevauchement / reflet / relais) ; sert au solveur et à la médaille « inventif » |
| Maîtrise (niveau 3 : −1 encre), virtuosité, outils | **Transformés / abandonnés** | la maîtrise se lit dans le tracé net (−20 %) ; outils abandonnés |
| Commissions, savoir, rangs, réserve d’encre, récolte | **Hors siège / abandonnés pour le prototype** | progression : Pédagogie ; économie globale : décision D6 |

---

## 9. Rejouabilité et créativité

### 9.1 Récompenser sans prescrire

La v1 donnait la 3ᵉ étoile à l’encre minimale : une seule solution « vraie ». Ici, **quatre médailles
indépendantes**, dont aucune ne bloque la suite et qu’aucune solution ne cumule toutes en général :

| Médaille | Critère | Ce qu’elle valorise |
|---|---|---|
| **Économe** | encre ≤ par | géométrie du coût |
| **Juste** | justesse ≥ 80 % : cases touchées qui ont changé d’état ou portent un objectif / cases touchées | précision, pas d’arrosage |
| **Sobre** | un seul lancer | composition dans un sceau |
| **Inventif** | une solution dont la **signature** n’est pas parmi les approches répertoriées de l’énigme | création |

Exemple É7 : A (flétrir) est économe, juste et sobre ; C (coupe-feu) n’est rien de tout cela, mais
c’est la seule qui sauve le pré — une énigme « bis » facultative peut l’exiger. É10 : B (piège dormant) est
« prévoyant », A est économe.

L’écran de la scène (pas le carnet, que le jeu ne lit pas, R4) affiche « **approches trouvées : 2 / 3
connues** », sans les décrire : une invitation à revenir, pas une liste à cocher. Les médailles se jugent
sur la tentative qui réussit ; recommencer ne coûte rien et ne se compte pas (A35).

### 9.2 Créer

- **Terrain d’entraînement (R6)** — la « table à sable » de Pédagogie : voir ci-dessous.
- **Copies de tracés** : le joueur colle ses sceaux dans son carnet libre (R4), les annote, les repose en
  calque (§ 3.7).
- **Énigmes inversées** : on montre l’état final, le joueur trouve un sceau qui y mène (le solveur
  vérifie).
- **Défis à contrainte** générés (`generator.ts`) : « sans Feu », « un seul contour », « ≤ 12 gouttes »,
  « aucune case inutile ».
- **Partage** : un sceau ou une énigme créée s’échange en code (`share.ts`) ; le solveur prouve qu’une
  énigme partagée est faisable et calcule son par.

**Le terrain d’entraînement (R6)** : on y teste librement, **sans conséquence**.

| Aspect | Règle |
|---|---|
| Accès | depuis la carte, à tout moment ; proposé après chaque cours (le personnage qui enseigne y invite) |
| Scène | grille 9×9 à part ; **bancs** fixes (un par cours, qui reprend sa scène) + un **banc libre** où le joueur pose, depuis un plateau, les terrains et objets **déjà rencontrés** (herbe, eau dormante, courant, mur, gouffre, glace ; caisses de poids 1 à 3, statue orientée, brasero sec ou mouillé, graine, ronces, tronc ; un mouton comme repère vivant, A9) |
| Mêmes règles | même calage, même nettoyage, **aucun aperçu** (R1), même résolution (§ 5) : ce qu’on y apprend vaut dans les scènes |
| Encre | **comptée** (la jauge apprend les coûts) mais **illimitée** |
| Irréversible ? | chaque lancer agit comme ailleurs ; « **Remettre à neuf** » rend le banc à son état initial, instantanément ; « Attendre » fait passer les tours (Tenue, Guet, êtres) ; « Revoir » rejoue l’animation |
| Glyphes | tout glyphe reconnu agit : le jeu ne vérifie pas ce que le joueur « sait » (un glyphe trouvé sur un mur peut s’y essayer dès qu’on l’a recopié) |
| Ce qu’on y teste | les cases qu’un tracé prend (calage) ; la force selon la taille du glyphe (brasero mouillé : quel palier l’allume ?) ; le canal et ses obstacles ; poids et Élan ; mélanges et chevauchements ; propagation dans un pré (et le mouton qui s’écarte) ; durée (Tenue) et détente (Guet) ; pivot et sens d’un Tourbillon ; reflets |
| Sans conséquence | aucune médaille, aucun score, aucun objectif, rien n’est enregistré ni compté pour la progression ; le carnet reste libre (copie de tracé possible, R4) |

Ce n’est pas une aide à la solution : les bancs ne reproduisent pas les énigmes (le banc libre le permet
en partie, et c’est toléré : refaire une scène à la main est déjà de la démarche expérimentale).

### 9.3 Garantir la pluralité (outillage)

Le solveur explore `SortLu`, pas le dessin. Bibliothèque de zones calées : rectangles, losanges, croix,
disques calés, bandes 1×n dans les 4 orientations, avec leur encre **exacte** (périmètre calé, § 4.2).
Le même solveur, borné à l’encre restante et à ≤ 3 lancers, sert à la détection d’impasse (§ 4.7). Pour chaque énigme, le test exige **≥ 2 signatures de solution distinctes**
dans le budget, et vérifie que la solution naïve documentée échoue. Ordre de grandeur : ~2 000 zones ×
~60 contenus utiles par énigme, élagage par « ne touche aucune entité ni case d’objectif » : quelques
dizaines de milliers d’états, < 1 s.

---

## 10. Dépendances

### Envers Interaction (INTERACTION.md)

| Je demande | Pourquoi | État |
|---|---|---|
| Règle des **50 %** + **calage** sur la frontière des cases (R2) ; plusieurs morceaux = une zone ; trous avec bord intérieur | § 1.3 | **accord** (leur § 3.2, alignée) |
| Boîte de contour ≥ 1,5 c ; glyphe ≤ boîte du contour calé hôte | reconnaissance (le coût ne dépend plus de la taille du trait) | accord |
| Taille du glyphe en **3 paliers relatifs** au contour | force § 4.4 | **j’adopte leur C10** |
| Catégorie « axe » dans la segmentation (Miroir hors contour) | § 1.6 | **réglé A10** |
| Chiralité de la spirale comme paramètre, pivot = centre de la spirale | Tourbillon | **réglé A11** (une classe, deux gabarits ; contrôle P1 à 3 %) |
| Qualité q par élément (glyphe, contour, flèche) | § 4.5 | accord ; timbre : encre **×1,0** (**réglé A5**) |
| Encre : contour = **périmètre calé** ; flèche redressée ; glyphe **L₁ × palier** | § 4.1 | **réglé A3, A34** |
| Matrice de confusion sur les 14 formes retenues, paires du § 2.2 en priorité | | demandé |
| Plusieurs contours par sceau (≤ 4), double contour reconnu | § 1.4, § 1.7 | **réglé A7** (dès É5) |
| Flèche : longueur en **cases entières**, redressée de centre à centre ; queue dans un contour ; pointe dans un autre = relais | § 1.5 | accord |
| Miroir posé **dans** un contour | § 1.6 (A23 : axe où qu’il soit) | **désaccord** : leur § 3.4 b le laisse brut ; à trancher (§ 14) |

### Envers Pédagogie (PEDAGOGIE.md)

- Ordre d’introduction des glyphes compatible avec § 7.3 ; les sorts canoniques du § 3.6 comme
  « phrases toutes faites » et paires minimales.
- Plus de lecture ni de carnet validé (R1, R4) : l’aide vient des **cours** (sorts nommés, effets des
  glyphes enseignés) et du **terrain d’entraînement** (§ 9.2), qui reprend leurs scènes.
- **Coût des glyphes** : réglé par A3 (longueur canonique × palier) : ni forfait (Pédagogie), ni taille
  exacte (ma première version).
- Grille 9×9 (A1) dans leurs exemples. Transformations : Miroir, Tourbillon, translation par flèche (A8,
  pas de glyphe « Double »).
- Lancer irréversible, scène recommençable gratuitement (R5, A35) ; médailles indépendantes ; A36 appliquée (§ 7.3).

### Envers Univers (UNIVERS.md)

- Noms définitifs des 14 glyphes et des matières inversées ; justification diégétique de : encre =
  longueur, cases non inscriptibles (eau courante, verre, brouillard), double contour, Miroir.
- Vivant : réglé A9 (jamais une cible, réaction au terrain) ; É10-C (Élan sur la chèvre) retiré.
- Iconographie sans ornement circulaire (A14) : le cercle économe reste une leçon, pas une esthétique.
- Lumière séparée du Feu (désaccord avec leur « Feu = chaleur et lumière »).

### Envers Prototype (PROTOTYPE.md)

- `SortLu` (§ 1.8) comme interface entre `read.ts` et `simulate.ts` ; règles en données (format § 5.4).
- Rastérisation par échantillonnage 16 × 16 entier puis **calage** (§ 1.3) ; fixtures dorées avec périmètre calé ;
  solveur de détection d’impasse (§ 4.7).
- Sceaux à plusieurs contours à partir de P3 (H3 révisée, A7).
- Solveur sur bibliothèque de zones (§ 9.3) ; test « ≥ 2 signatures distinctes » par énigme.
- Pour P2 : 6 glyphes et ~15 règles = Feu, Eau, Vent, Pierre, Élan, Inversion et les règles d’É1–É4.

---

## 11. Risques

| # | Risque | Prob. | Impact | Parade |
|---|---|---|---|---|
| R1 | Le calage surprend aux bords (« j’ai entouré la torche ! ») | moyenne | moyen | le calage montre les cases **avant** le lancer ; annulation de trait gratuite ; mesure Interaction (contours redessinés < 1 sur 5) |
| R2 | Trop de règles pour le public visé (12 phrases + table de fusions) | moyenne | fort | introduction une notion par énigme ; fusions découvertes, jamais exigées avant É5 ; cours et terrain d’entraînement (R6) |
| R3 | Confusion Feu / Eau au doigt (paire la plus fréquente) | moyenne | fort | formes très contrastées (zigzag aigu / vague ronde), matrice de confusion avant de figer ; repli : échanger avec une primitive plus distincte |
| R4 | Propagation illisible (incendies en chaîne) | moyenne | moyen | 4-voisinage, pas animés, explication par case, max 16 pas |
| R5 | Solutions non prévues trop bon marché (grand contour + petit glyphe) | forte | moyen | collatéral dans chaque énigme, solveur qui cherche le par réel, budgets recalculés en test |
| R6 | Miroir et relais trop abstraits | moyenne | moyen | arrivent en É8 et É10, avec une solution sans eux à chaque fois |
| R7 | L’isopérimétrie pousse au cercle → icône WHA | **faible** (A34) | moyen (image) | levé par le calage : un cercle coûte sa boîte, le carré est le plus économe (§ 4.3) |
| R8 | Glyphe « grand » dans une case d’1,5 c inconfortable au téléphone | forte | moyen | loupe d’écriture (Interaction), double contour comme autre voie vers la force 3 |
| R9 | Chiralité du Tourbillon mal lue (écriture en miroir) | faible | faible | A11 : la spirale nettoyée montre le sens lu (R3) ; contrôle P1 à 3 %, repli flèche courbe ; deux gabarits en timbre |
| R11 | Avec le coût par palier (A3), une force élevée sur une grande zone est bon marché | moyenne | moyen | collatéral dans chaque énigme ; médaille « juste » ; budgets recalculés par le solveur |
| R12 | Sans aperçu et sans rembobinage (R1, R5), une erreur coûte une tentative : frustration | moyenne | fort | budgets « piège + réparation » (§ 4.7) ; recommencer gratuit (A35) ; terrain d’entraînement ; un glyphe trouvé jamais exigé là où il se découvre (A36) |
| R13 | La détection d’impasse est lente ou incomplète | moyenne | moyen | solveur borné (encre restante, ≤ 3 lancers, 1 s) ; ne signale que l’impasse **prouvée** ; bouton Recommencer toujours visible |
| R10 | Multi-contours trop lourds pour la segmentation | moyenne | fort | É1–É4 à un contour ; repli : un contour + flèches, les intersections passent par « deux matières dans un contour » |

---

## 12. Décisions à trancher par le porteur du projet

« Réglé » = arbitré par le conseil (`CONSEIL.md` § 2) ; « Q » = remonté au porteur (`CONSEIL.md` § 3).

| # | Décision | Options | Recommandation | Statut |
|---|---|---|---|---|
| D1 | **Taille de grille** | 8×8 · **9×9** · 10×10 · 7×7 | **9×9** logique + loupe ; repli 7×7 après mesure P0 | **réglé A1** |
| D2 | **Case dans la zone** | centre de case · **≥ 50 % d’aire** · tout recouvrement | **50 %**, rendue visible par le **contour calé** (plus de cases limites) | **réglé A2 modifié par R2** |
| D3 | **Mesure de l’encre** | longueur brute · trait nettoyé partout · **contour/flèche nettoyés + glyphe L₁ × palier** · forfait | **périmètre calé** pour le contour, L₁ × palier pour le glyphe | **réglé A3, A34** |
| D4 | **Source de la force** | **taille relative du glyphe (3 paliers)** · taille absolue · glyphe d’amplification | taille relative + double contour | **réglé A4** |
| D5 | **Ce qui est montré avant le lancer** | tout · version A6 · **le dessin lu seulement** | dessin calé et nettoyé, aucun effet | **tranché par le porteur (R1–R3)** |
| D6 | **Économie globale d’encre** | réserve + récolte + fabrication (v1) · **budget par énigme seul** | **budget seul** pour le prototype | ouvert (porteur) |
| D7 | **Rembobinage après lancement** | **interdit, scène recommençable** · gratuit | irréversible ; recommencer gratuit ; impasse signalée | **tranché par le porteur (R5)**, A35 |
| D8 | **Sceaux multi-contours** | un contour · **jusqu’à 4** | jusqu’à 4, dès É5 | **réglé A7** |
| D9 | **Miroir** | absent · **un axe, copie gratuite** · deux axes | un axe, élément de premier rang | **réglé A10** (nombre d’axes : ouvert, 1 au prototype) |
| D10 | **Propagation** | 1 case par tour · **jusqu’à stabilité dans le tour** | stabilité | ouvert (détail Magie, appliqué) |
| D11 | **Duels** | supprimés · **reportés (« joute de calques »)** · portés | reportés | ouvert (porteur) |
| D12 | **Effet de la qualité** | aucun · **tremblé −1 force / net −20 % encre** · stabilité continue | paliers ; net = encre du glyphe −20 % ; timbre 0,6, encre ×1,0 | **réglé A3/A5** |
| D13 | **Le vivant** | cible protégée · **jamais une cible, réagit au terrain** | loi A9 | **réglé A9** |
| D14 | **Chiralité du Tourbillon** | paramètre · **une classe, deux gabarits** · flèche courbe | A11, repli flèche courbe si > 3 % d’erreur en P1 | **réglé A11** |

---

## 13. Relecture croisée (après `CONSEIL.md`)

> Trace du premier conseil. Les lignes A6, A24 et A2 (cases limites) sont **caduques** depuis la révision
> du porteur (R1, R2) ; les coûts et budgets ci-dessous sont remplacés par ceux du § 7.3. Voir § 14.

### 13.1 Ce que j’ai changé dans ce document

| Arbitrage | Changement | Sections |
|---|---|---|
| A3 | glyphe = **L₁ × palier** (×0,5 / ×1 / ×1,5), opérateurs à coût fixe L₁ ; contour/flèche inchangés ; **tous les coûts recalculés** (sorts canoniques, énigmes, par et budgets) ; § 4.4 réécrit : la force a désormais un prix fixe, le contour porte seul la loi d’échelle (risque R11) | § 0, 2.1–2.2, 3.6–3.7, 4.1–4.6, 7.2 |
| A5 | « tampon » → **timbre**, encre ×1,0 | § 0, 3.7, 4.1, 4.5, 4.6 |
| A6 | lecture : cases toujours, effet « ? » pour un glyphe jamais observé, chaîne pour les règles validées | § 0, 6 |
| A9 | règle « le vivant n’est jamais une cible » (§ 5.1) ; réactions reformulées en réactions au terrain ; Élan sur objets seulement ; **É10-C retirée** (poussait la chèvre) ; É6 reformulée ; pousses = `vegetal` | § 5.1, 5.4–5.6, 7.2, 8 |
| A10, A11 | axe = élément de premier rang ; Tourbillon une classe / deux gabarits, pivot = centre de la spirale | § 1.1, 1.4, 1.6, 2.2, 3.2, 5.5 |
| A1, A2, A7, A14 | repli 7×7 ; limites 40–60 % ; phasage multi-contours ; cercle assumé comme leçon | § 1.2, 1.3, 0, 4.3, R7 |
| A24 | lecture : forme du glyphe ou étiquette du joueur avant validation de la page, jamais le nom de matière ; couleur d’effet après observation | § 0, 6 |
| A27 | Pierre trouvée avant É4 : É4 reçoit une **mare** inscriptible (c5) et la solution « gué de pierre » (par 12), Inversion facultative ; É6 sans Garde : solution C « murets en diagonale » (29), la différence devient revisite ; É8 sans Miroir : solution B « trois quarts de tour » (32, budget 34), le reflet devient revisite ; § 7.3 vérifié énigme par énigme | § 7.2, 7.3 |
| A29 | noms de sorts : Poussée → **Bourrade**, Pivot → **Volte**, Traînée de feu → **Traînée ardente**, « Foyer qui tient » → **Veilleuse** (Germoir, ex-Pousse, n’apparaît pas ici) | § 3.6, 3.7 |
| — | correction : les échantillons de rastérisation peuvent tomber sur un bord (égalité tranchée par la règle semi-ouverte) | § 1.3 |

Par / budget après recalcul : É1 15/29 · É2 10/18 · É3 12/28 · É4 12/22 · É5 18/27 · É6 16/33 ·
É7 12/28 · É8 10/34 (16 sans Miroir) · É9 11/20 · É10 16/30. Chaque énigme garde ≥ 2 solutions (É10 : A et B).

### 13.2 Test de prédiction de Pédagogie (C6, `PEDAGOGIE.md` § 6.5) vérifié contre mes règles

| Item | Verdict | Correction |
|---|---|---|
| 1 — bande de Feu c4–g4, parchemins à 25 % (B : bande verticale d6–d2) | juste : 25 % < 50 %, le parchemin n’est pas pris (§ 1.3) ; depuis R2 le contour calé le montre | — |
| 2 — Brasier / Étincelle sur bûches mouillées (B : petit Feu dans grand contour) | juste : le palier est relatif au contour (§ 4.4) | **corrigé** : le mouillé demande force **3** (§ 5.4) — le Brasier allume, l’Étincelle siffle |
| 3 — `○1[Eau²] →E 3` depuis b4 | juste | — |
| 3 B — `→N 3` depuis e8, muret en e6, « le canal s’arrête en e7 » | **faux** | le canal s’arrête **sur** la première case bloquante (§ 1.5) : il s’arrête **en e6**, le muret reçoit l’Eau (sans effet) ; e5 n’est pas touchée |
| 4 — Élan E2 sur caisse poids 2, rocher sur le trajet (B : diagonale NE 2) | juste : arrêt devant le rocher (§ 5.5) | préciser pour B : un pas diagonal est **refusé** si les deux cases orthogonales voisines sont bloquantes |
| 5 — `○1[Feu², Inversion]` sur flaque (B : `○1[Eau², Inversion]` sur boue) | juste : Givre → glace ; Sécheresse sur boue demande force 2, Eau² suffit | — |
| 6 — `○2[Feu] ∩ ○2[Eau]` sur trois objets (B : recouvrement vertical) | juste : mélange dans le seul chevauchement | **corrigé** (ma réponse précédente) : Feu ∩ Eau = **Vapeur** (fusion, § 3.4), pas une annulation ; l’annulation est réservée aux contraires (Feu/Givre…) |

### 13.3 Contradictions relevées dans les autres documents

> **État final (coordination)** : toutes les lignes ci-dessous ont été corrigées par les sièges concernés lors de la relecture croisée ; le tableau est conservé comme trace. Voir CONSEIL.md § 2.

| Document | Endroit | Contradiction | Ce qu’il faudrait |
|---|---|---|---|
| INTERACTION.md | § 3.2 (l. ~147) et § 7 (l. ~499) | cases limites **35–65 %** | 40–60 % (A2) |
| INTERACTION.md | § 6.3 (l. ~441–446), § 13 point 4 (l. ~849), risques (l. ~895), décisions (l. ~910) | grille **8×8** par défaut au téléphone | 9×9 + loupe, repli 7×7 (A1) |
| INTERACTION.md | risques (l. ~904) | parade « encre **×1,1** » au timbre | ×1,0 (A5) |
| PROTOTYPE.md | H1 (l. 15), § 3.4 (l. ~255–257), § 5.3 (l. ~468), P0 (l. ~517), R3, D9 | grille **10×10** ; case dans la zone = **centre** | 9×9 (A1) ; ≥ 50 % d’aire (A2), fixtures § 1.3 |
| PROTOTYPE.md | H3 (l. 17), R2, D8 (l. ~610, 671) | un seul contour ; encre des glyphes encore ouverte | A7 (≤ 4 contours dès P3) ; A3 |
| PEDAGOGIE.md | en-tête (l. 7–9), exemples (l. ~503) | grille **10×10** ; « le glyphe ajoute un **coût fixe** » | 9×9 ; L₁ × palier (A3) |
| PEDAGOGIE.md | § 3 (l. ~234) | « un tracé **plus petit** et plus net coûte moins d’encre » | seul le palier et le « net » comptent : plus petit **dans un palier** ne coûte pas moins (A3) |
| PEDAGOGIE.md | § 5.3 (l. ~358–373), D7 (l. ~581) | glyphes **Retour** et **Double** (agrandit ×2), **Centre** ; noms Durer / Inverse / Pivot | pas de Retour (pas de lanceur), pas de Double (A8) ; aligner les noms sur la légende d’Univers (Épingle, Négatif, Pivot) |
| UNIVERS.md | § 5.2 (l. ~305), dépendances (l. ~701, 716) | carroyage « 8×8 à 10×10 », **A-H / 1-8** | 9×9 : a–i / 1–9 (A1) |
| UNIVERS.md | § 5.1 (l. ~310), § 5.11 (l. ~560) | renvoi au « cas qui frotte encore (Élan sur la chèvre, É10-C) » | sans objet : É10-C retirée |
| UNIVERS.md | § 12 (l. ~637) | « l’enclos est ouvert » | compatible : l’enclos reste sur la carte d’É10, mais aucune solution ne l’utilise (décor, ou énigme « bis ») |

Accords constatés sans action : Univers adopte mes 14 glyphes (je garde mes noms de travail ; noms de légende Foyer, Eau, Vent, Roc,
Fanal, Pousse, Négatif, Halage, Pivot, Épingle, Guet, Bordure, Réserve, Pliure) et les 10 énigmes ;
Interaction adopte le pivot en demi-cases (`pivot2`) et la mesure de chiralité indépendante du sens du geste.

## 14. Révision R1–R7 (révision du porteur, BRIEF.md) — ce que j’ai changé

| Point | Changement | Sections |
|---|---|---|
| **R1** aucun aperçu de l’effet | l’ancienne « lecture avant lancement » (L1–L3, « ? », couleurs, fantômes, conséquences ; A6, A24) est **supprimée** ; plus d’avertissement en mots avant le lancer : l’erreur de sens se voit **après**, dans le monde (§ 3.5) ; plus de flèche de rotation, de copie reflétée, de position d’arrivée ni de force affichées ; le prochain pas des êtres reste affiché (état du monde, pas effet) | § 0, 2.2, 3.1–3.5, 5.1, 5.3, 5.5, 6 |
| **R2** contour calé | règle de calage **alignée sur INTERACTION.md § 3.2** : cases à ≥ 50 % (calcul entier 16 × 16 inchangé), contour calé = frontière de ces cases sur les lignes de la grille ; plusieurs morceaux = **une** zone ; un trou garde son bord intérieur ; cases non inscriptibles exclues ; plus de « cases limites » ; glyphe rattaché et palier mesurés sur le **contour calé** ; flèche **redressée** de centre de case à centre de case ; axe calé, prolongé en tireté ; **double contour redéfini en cases** (Z ⊆ Z′, bande d’au plus une case, ou mêmes cases) ; tests dorés avec périmètre calé | § 1.1, 1.3–1.6, 1.8 |
| **R2 → encre (A34)** | **confirmé** : encre du contour = **périmètre du contour calé, en côtés de case** (« on paie ce qu’on voit ») ; aire et périmètre **exacts et entiers** ; **un contour en escalier coûte autant que sa boîte** (losange de 13 = carré 5×5 = 20) ; isopérimétrie version grille : le **carré** couvre le plus, le cercle perd sa prime (R7 levé) ; § 4.2 recalculé (1 case 4 · 2×2 8 · 3×3 12 · losange 20 · 5×5 20 · grille 36) ; « net −20 % » ne porte plus que sur les glyphes ; sorts canoniques recalculés | § 0, 3.6–3.7, 4.1–4.6, R7 |
| **R3** nettoyage du glyphe | le glyphe est redessiné à sa taille, forme seule, sans nom, couleur, effet ni force chiffrée ; la spirale montre son sens | § 2.2, 4.4, 4.5, 6 |
| **R4** carnet libre | supprimé : observations automatiques, pages validées, hypothèses, « nourrir le carnet », compteur d’approches dans le carnet (déplacé sur l’écran de la scène), grimoire ; reste la **copie de tracé** (et le calque) | § 3.7, 6, 8, 9.1–9.2, 10 |
| **R5** lancer irréversible | plus de rembobinage ; **recommencer gratuit** (A35) ; nouvelle règle de budget = max(1,5 × par ; solution la plus chère + 2 ; **piège + réparation**) ; **détection d’impasse** par le solveur borné, signalée sans parler d’effet ; chaque énigme liste ses impasses ; médailles jugées sur la tentative qui réussit | § 4.7, 7.1, 7.2, 9.1, 9.3, R12, R13, D7 |
| **R6** cours et terrain d’entraînement | le **terrain d’entraînement** (bancs des cours + banc libre, encre comptée mais illimitée, remise à neuf, rien de jugé ni d’enregistré) remplace l’« atelier libre » ; § 7.3 marque glyphes enseignés et trouvés (7/7) | § 9.2, 7.3 |
| **R7** adultes, téléphone | inchangé pour la mécanique (9×9 + loupe, repli 7×7) | § 1.2 |
| **A36** glyphe trouvé non exigé | vérifié énigme par énigme : Vent (É2), Inversion (É4), Sève (É7), Guet (É10) ont chacun au moins une solution sans eux ; É10 : la solution sans Guet devient A (par 24) | § 7.2, 7.3 |
| Correction | § 13.2 : deux verdicts de ma relecture du test C6 étaient faux (item 2 : le mouillé demande force 3 ; item 6 : Feu ∩ Eau = Vapeur, pas une annulation) | § 13.2 |

**Énigmes recalculées** (par / budget) : É1 16/26 · É2 10/18 · É3 12/24 · É4 11/22 · É5 18/28 ·
É6 24/38 · É7 12/25 · É8 15/33 (10 avec Miroir en revisite) · É9 13/25 · É10 24/36. Toutes gardent
≥ 2 solutions avec les glyphes disponibles au premier passage.

**Ouvert** : un Miroir posé **dans** un contour — MAGIE § 1.6 (A23) le lit comme axe ; INTERACTION
§ 3.4 b le laisse brut. Je recommande la règle d’Interaction (plus simple à dire : « l’axe se pose hors
des contours ») si le conseil rouvre A23 ; É8-C n’en dépend pas (Miroir posé sur la ligne 5, hors contour).

## Annexe A — provenance des chiffres

Couvertures du § 1.3 : échantillonnage (24 × 24 points par case) de cercles centrés sur un centre ou un
coin de case (rayons minimaux : 1,05 → 5 cases ; 1,47 → 9 ; 2,04 → 13 ; 3,18 → 37 ; sur un coin :
0,81 → 4 ; 2,16 → 16). Périmètres du § 4.2 : comptage exact des côtés de case de la frontière calée
(une zone sans creux a le périmètre de sa boîte : 2 (largeur + hauteur)). Coûts des énigmes : somme des
coûts de référence, arrondie au supérieur par lancer. Ces valeurs servent de fixtures au test de calage
(Prototype P2) et doivent être recalculées par le solveur.
