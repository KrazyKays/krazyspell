# Interaction, reconnaissance de tracé & accessibilité (v2)

Siège **Interaction, reconnaissance & accessibilité**. Construit sur `docs/v2/BRIEF.md`, aligné sur
les arbitrages de `docs/v2/CONSEIL.md` (A1–A16, qui font autorité) et sur les 14 glyphes de
`docs/v2/MAGIE.md` (relecture croisée en fin de document). Vocabulaire : « mode timbre » (ex‑tampon, A5).
Ce que je reprends du code actuel : `core/trace.ts` (rééchantillonnage, couverture/précision, borne
d’encre anti‑gribouillis B1 de `docs/QA.md`) devient le **moteur de suivi de patron** (§ 4), pas le
reconnaisseur. Ce que j’abandonne : la couleur par famille de glyphe (`ui/glyph.ts`,
`FAMILY_COLORS`) — elle **révèle la sémantique** et contredit le point 7 du brief.

Principe directeur, d’où découle presque tout le reste :

> **Rien de ce qui a un sens dans le sort ne dépend d’une information invisible sur le dessin final.**
> Ni l’ordre des traits, ni leur sens de parcours, ni la vitesse, ni la pression, ni le temps.
> Ce qui compte se voit sur la grille ; donc la lecture est toujours explicable (brief, point 3), et
> le mode timbre, le clavier et le tracé manuel produisent des sorts identiques.

---

## 1. Ce que doit reconnaître le jeu

Un dessin sur la grille (9×9, A1) contient quatre **types d’éléments** :

| Élément | Ce qui compte (paramètres) | Reconnaissance |
|---|---|---|
| **Contour** | région de cases couverte (position, taille, forme) ; éventuellement famille de forme (rond / anguleux / allongé) | géométrique : fermeture + rastérisation, **pas** de gabarit |
| **Glyphe** (14 classes, MAGIE § 2.2) | classe ; orientation si la classe en a une ; position (dans quel contour, quelle case) ; taille relative au contour (au plus 3 paliers) | **classification** par nuage de points ($Q) |
| **Flèche** | case de départ, direction (8 directions), longueur L en cases **entières** (1–8), cible éventuelle (relais) | géométrique : trait ouvert + pointe |
| **Axe** (A10) | orientation (H, V, deux diagonales) et position (ligne de centres ou de bords de cases) | glyphe *Miroir* (« = ») reconnu par $Q **et** posé hors de tout contour → promu élément de premier rang |

Conséquence : le classifieur ne voit **que** les glyphes (l’axe est un glyphe dont la *position*
change le rôle). Le contour et la flèche sont mesurés, pas classés. Cela retire les deux formes les plus « grosses » du problème de confusion et rend la taille
et l’orientation de ces éléments **directement** paramètres, sans invariance à défaire.

---

## 2. Reconnaissance des glyphes : comparaison des approches

Contraintes : navigateur, mobile d’entrée de gamme, < 50 ms par décision, pas de dépendance lourde,
quelques exemples par classe (pas de corpus), multitrait, ordre et sens libres, invariance à
l’échelle et à la position, **rotation à traiter classe par classe** (§ 2.3), explicable à l’écran.

| Approche | Multitrait | Ordre / sens des traits | Rotation | Données | Coût (14 classes) | Explicable | Verdict |
|---|---|---|---|---|---|---|---|
| **$1** (Wobbrock 2007) | non | sens compte | invariante (angle indicatif) | 1–3 ex./classe | < 1 ms | oui (gabarit le plus proche) | non : unitrait |
| **$N** (2010) | oui, en concaténant les permutations | gère par permutations (n!·2ⁿ) | invariante, bornable | 1–3 ex. | explose à 3+ traits (48 permutations pour 3 traits) | oui | non : combinatoire, faux positifs entre permutations |
| **$P** (Vatavu 2012) | oui, nuage de points | **indifférent** | **non** (aucune normalisation) | 1–4 ex. | ~ n²·classes ; 2–8 ms en JS pour n = 32 | oui | bon candidat |
| **$P+** (2017) | oui | indifférent | non | 1–4 ex. | ≈ $P ×1,5 | oui | mieux sur tracés atypiques (handicap moteur) — à garder en tête |
| **$Q** (2018) | oui | indifférent | non | 1–4 ex. | $P ÷ 10 à 100 (table de recherche + abandon précoce) | oui | **retenu** |
| Caractéristiques (Rubine, 13 traits) | non (unitrait) | sens compte | selon les traits | 15+ ex./classe | < 1 ms | moyen | non comme classifieur ; **oui comme filtre et mesure de qualité** |
| Réseau léger (CNN sur image 28×28, ~50 k paramètres) | oui | indifférent | apprise (augmentation) | 200–1 000 ex./classe | 2–5 ms + 200 ko de poids | **non** | non : corpus à collecter, échec opaque, contraire au point 3 |

Ordres de grandeur publiés (à revérifier sur nos données, § 12) : $P et $Q dépassent 98 % de
reconnaissance dépendante de l’utilisateur avec 2–4 exemples par classe sur 16 classes multitrait ;
$Q est l’option choisie par ses auteurs pour mobiles faibles.

### 2.1 Recommandation : $Q + filtres structurels + recherche de rotation par classe

Pourquoi $Q :
- **Ordre et sens indifférents** par construction (nuage de points) : c’est mon principe directeur
  transformé en algorithme. Un joueur dyspraxique qui trace la croix « à l’envers » est reconnu.
- **Gabarits = données lisibles** : un gabarit est un chemin SVG (comme `glyphs.ts` aujourd’hui) ; on
  ajoute une classe sans entraînement.
- **Explicable** : le résultat est « le gabarit le plus proche, à telle distance, après telle
  rotation » ; on peut dessiner l’appariement point à point et montrer **où** le tracé s’écarte.
- **Coût** : 14 classes × 3 gabarits (+ 1 pour le Tourbillon) × ~30 rotations testées ≈ 1 300 appariements de 32 points ;
  avec la table de $Q et l’abandon précoce : 3–10 ms en JS sur mobile 2020. Une décision par levée
  de doigt, pas par image.

Ce que $Q ne fait pas et qu’on ajoute :
1. **Filtre structurel** (rejette avant d’apparier) : nombre de traits (± 1), fermé/ouvert, nombre
   d’angles vifs (± 1), nombre d’auto‑intersections (± 1), rapport longueur/diagonale. Ces
   caractéristiques viennent de la famille Rubine, calculées en < 1 ms, et **sont les mots de
   l’explication** (« 2 traits, 1 croisement : ressemble à… »).
2. **Rotation** : $Q n’est pas invariant. On teste des rotations (§ 2.3).
3. **Rejet** : $Q donne toujours un plus proche voisin ; on ajoute un seuil calibré par classe et
   une marge (§ 3.5).
4. **Anti‑gribouillis** en amont (§ 5.3), reprise de la borne `MAX_INK_RATIO` de `trace.ts`.

### 2.2 Normalisation et paramètres extraits

Pour chaque groupe de traits candidat :

1. Lissage d’entrée (filtre *One Euro*, réglage par mode d’entrée, § 6.1).
2. Rééchantillonnage à **n = 32 points** répartis sur l’ensemble des traits au prorata de la longueur
   (`resample` de `trace.ts`, généralisé).
3. Translation : centroïde à l’origine → **position** = centroïde en coordonnées de grille.
4. Échelle **uniforme** (on garde le rapport hauteur/largeur, sinon « = » et « ‖ » se confondent) →
   **taille** = racine de l’aire de la boîte englobante, en cases.
5. Rotation : recherche (§ 2.3) → **orientation** = angle qui minimise la distance.
6. Appariement $Q contre les gabarits candidats → classe, distance, appariement.

La classe est invariante ; position, taille, orientation sont **mesurées** pendant la normalisation
et rendues au moteur comme paramètres. C’est la réponse à « la rotation et la taille ont un sens » :
on ne jette pas ces informations, on les **sort** du problème de classification.

### 2.3 Politique de rotation par classe

Chaque glyphe déclare dans les données (contrainte pour Magie) :

| Politique | Exemple | Recherche | Paramètre rendu |
|---|---|---|---|
| `aucune` (symétrique ou sans sens) | Garde (+), Feu, Eau, Bord… | 360° par pas de 15°, puis affinage ±7,5° (section dorée) | aucun |
| `orientée` | Miroir (axe, modulo 180° → 4 orientations) | idem | angle, **quantifié** (8 directions, ou 4 pour un axe) avec hystérésis de 10° |
| `chirale` (A11) | Tourbillon | idem, contre **deux gabarits miroirs** | sens (horaire / antihoraire), § 2.4 |
| `fixe` (interdit, sauf exception argumentée) | — | ±30° | — |

Pourquoi tester 360° même pour les glyphes orientés : la classe doit être la même quel que soit
l’angle ; seule la *valeur* change. La symétrie d’ordre k d’un glyphe (croix : 4) réduit l’angle
rendu modulo 360/k ; un glyphe orienté **doit** donc avoir un élément asymétrique visible
(pointe, crochet), sinon son orientation est ambiguë de 180°.

Interdiction ferme : **deux glyphes ne diffèrent jamais seulement par une rotation ou un miroir**
(Z/N, d/b/p/q). Sinon il faut une rotation `fixe`, et un joueur qui tient sa tablette de travers, ou
un joueur qui écrit en miroir (fréquent chez les dyspraxiques), se trompe de sort : punitif, inexplicable. Seule exception admise
(A11) : le Tourbillon, où le miroir ne change pas la **classe** mais un **paramètre** affiché.

Dans les 14 glyphes de MAGIE.md, seuls Miroir (axe) et Tourbillon (sens) rendent un paramètre
d’orientation ; tous les autres sont `aucune` : leur rotation est ignorée.

### 2.4 Chiralité du Tourbillon (A11)

Une seule classe, deux gabarits (spirale horaire, spirale antihoraire). La classe est décidée contre
les deux gabarits réunis ; le **sens** est un paramètre, mesuré de deux façons qui doivent concorder :
1. le gabarit le plus proche ($Q, après recherche de rotation — une rotation ne transforme jamais une
   spirale gauche en droite) ;
2. un indice géométrique **indépendant du sens du geste** : signe(Σ angles de virage signés) ×
   signe(r_début − r_fin), où r est la distance au centre de la spirale. Tracer la même spirale de
   l’extérieur vers le centre ou du centre vers l’extérieur inverse les deux signes : le produit
   reste le même. C’est le principe directeur appliqué à la chiralité.

Si les deux mesures divergent, ou si la spirale fait moins de 1,25 tour (sens mal défini) : glyphe
accepté, **sens incertain** ; la lecture montre la grosse flèche de rotation au pivot avec un « ? » et
un toucher l’inverse. Pivot = centre de la spirale, aimanté au centre ou au coin de case le plus
proche (demi‑cases, comme `pivot2` de MAGIE § 1.8). Point de contrôle P1 : sens mal lu > 3 % → repli
décidé par le conseil (flèche courbe à la place de la chiralité).

---

## 3. Pipeline : du trait à l’élément

### 3.1 Vue d’ensemble

```
pointerdown ─► trait brut (x, y, t, type d’entrée)
   │  lissage One Euro, rejet paume (§ 6.2)
pointerup ─► trait lissé
   │
   ├─ 1. Rature ? (gribouillis serré sur un élément existant) ──► suppression + « Annuler » (§ 6.4)
   ├─ 2. Contour ? (fermé, grand, ET pas un glyphe fermé, § 3.2) ──► région de cases (≤ 4 contours,
   │                                                                 double contour = renfort)
   ├─ 3. Flèche ?  (ouvert, peu courbé, pointe à une extrémité) ──► (case, direction, L entière)
   └─ 4. sinon : rattaché à un GROUPE de glyphe (§ 3.3)
            └─ reconnaissance du groupe ($Q) ─► accepté / ambigu / en attente / non lu
                     ├─ Miroir hors de tout contour ─► AXE (§ 3.4 b)
                     └─ « nettoyage » visuel après 350 ms sans trait voisin (§ 3.6)
   ▼
Lecture du sort recalculée (déterministe, < 16 ms) ─► panneau de lecture (§ 7)
```

Toutes les décisions sont prises **à la levée du doigt**, jamais pendant le trait (sauf l’aperçu du
contour, § 3.2) : décider en cours de trait fait « sauter » l’affichage sous la main.

### 3.2 Contour

Critères (unité : la case, notée c) :
- Fermeture : distance entre extrémités ≤ max(0,35 c ; 8 % du périmètre). Un contour peut être fait
  de **2 à 4 traits** dont les extrémités se rejoignent à ≤ 0,35 c (on lève le doigt au milieu : ça
  arrive sans cesse sur téléphone).
- Taille : boîte englobante ≥ 1,5 c de côté (en dessous, c’est un glyphe).
- **Glyphes fermés** (Lumière, Inversion, Guet ; MAGIE § 2.2) : un trait fermé passe d’abord par le
  classifieur. S’il est accepté (s ≥ 0,55) comme glyphe fermé **et** que son centroïde est dans un
  contour existant, c’est un glyphe ; sinon c’est un contour, avec l’avertissement « ce contour
  ressemble à un glyphe » et un toucher pour le requalifier. Une étoile ou un huit tracés en grand
  seuls sur la grille sont donc des zones (lisible : les cases se hachurent).
- **Plusieurs contours** (A7 : jusqu’à 4, introduits à l’énigme 5) : chaque contour est une zone ;
  les chevauchements sont lus par le moteur (ensembles, MAGIE § 3.3). **Double contour (renfort)** :
  deux contours emboîtés dont l’écart reste ≤ 0,75 c sur ≥ 80 % du périmètre et sans centroïde de
  glyphe entre eux (MAGIE § 1.4) ; affiché comme un seul contour doublé, badge « renfort ».
- **Cases non inscriptibles** (eau courante, verre… selon la scène) : la partie du trait qui les
  traverse est rendue en pointillé pâle, « l’encre ne prend pas » ; un contour peut passer à côté.
- Pendant le tracé, dès que le trait s’approche de son point de départ (< 0,6 c), on affiche
  l’**aperçu des cases** qui seraient couvertes : le joueur voit la zone se former avant de lever.
- Rastérisation : une case appartient à la zone si **≥ 50 % de son aire** est dans le polygone.
  Règle visible, montrée dans l’aide de lecture (calcul entier en 1/64 c, MAGIE § 1.3). Les cases à
  **40–60 %** (A2) sont marquées « limites » d’un
  liseré pointillé dans la lecture : c’est là qu’une erreur de quelques pixels change le sort, il
  faut le dire.
- Contour ouvert (écart trop grand) : il n’est **pas** rejeté, il reste affiché avec l’écart marqué
  d’un repère « ⌒ ouvert » ; la lecture dit « contour non fermé : aucune zone ». Le joueur referme
  d’un petit trait qui joint les extrémités (fusion automatique).
- Contour fermé qui ne prend aucune case : « zone vide », avec la case la plus couverte et son %.
- Encre du contour (A3) : périmètre après simplification Douglas–Peucker (ε = 0,1 c ; 0,15 c au
  doigt) : le tremblement ne coûte rien, le détour voulu coûte ce qu’il mesure.
- Famille de forme du contour (si Magie en a besoin ; MAGIE n’en demande pas à ce jour) : compacité 4πA/P² (cercle ≈ 1, carré ≈ 0,79,
  triangle ≈ 0,6) + nombre d’angles vifs. Trois familles au plus, sinon les seuils sont fragiles.

### 3.3 Glyphes : à quel élément appartient un trait

Un trait non‑contour, non‑flèche rejoint le **groupe ouvert** le plus proche si :
- il commence moins de **1,5 s** après la fin du dernier trait du groupe, **et**
- sa boîte englobante recouvre celle du groupe dilatée de 30 %, **et**
- le groupe a moins de 3 traits (contrainte de forme C3, § 11).

Sinon il ouvre un nouveau groupe. Un groupe se **ferme** après 1,5 s sans trait voisin, ou quand un
trait commence ailleurs. Le temps sert ici à *découper*, pas à *signifier* : un groupe fermé peut
toujours être rouvert par un trait qui le recouvre (le joueur revient ajouter la barre manquante),
on recalcule alors.

Repli : si un groupe de 2–3 traits n’est reconnu à aucun seuil, on essaie ses partitions
(au plus 4 pour 3 traits) ; si une partition donne deux glyphes acceptés, on la retient. Cela
rattrape deux glyphes écrits trop près et trop vite.

Appartenance au contour : un glyphe appartient au **plus petit** contour qui contient son centroïde
(MAGIE § 1.4). Glyphe hors de tout contour : **flottant**, affiché, non lu (« ce glyphe n’est dans
aucune zone »), **sauf Miroir**, qui devient l’axe (§ 3.4 b). Au plus 4 glyphes par contour ; un
5ᵉ est affiché et non lu (« zone pleine »).

**Palier de taille (A4)** : dès la reconnaissance, un badge à trois crans (●○○ / ●●○ / ●●●) s’affiche
contre le glyphe : taille = plus grand côté du glyphe / plus petit côté de la boîte du contour
(< 35 % petit, > 70 % grand). Pendant le tracé, deux cadres fantômes très pâles centrés sur le doigt
montrent les seuils 35 % et 70 % du contour hôte : le joueur voit le palier qu’il vise **avant** de
lever. Hystérésis de 3 points de % pour qu’un glyphe à la limite ne clignote pas entre deux paliers.
Encre du glyphe = longueur canonique × palier (A3), jamais la longueur tracée.

### 3.4 Flèches

- Trait ouvert, longueur ≥ 1 c, courbure moyenne faible (rapport longueur/corde ≤ 1,25) **et**
  une **pointe** : deux segments courts (0,2–0,8 c) formant un angle de 30–120° à une extrémité,
  dans le même trait ou en traits séparés (groupés par la règle § 3.3).
- **La direction vient de la pointe, pas du sens du tracé.** Une flèche tracée de la pointe vers la
  queue est la même flèche. Pas de pointe → trait « direction inconnue », marqué, non lu, avec
  l’indice visuel d’une pointe fantôme aux deux bouts à toucher pour choisir.
- Pointe ≤ 40 % de la hampe : sinon c’est un « V » (risque de confusion avec Élan ∀, § 11.3).
- Paramètres (MAGIE § 1.5) : contour source (queue dans un contour ou sur son bord, ≤ 0,5 c),
  direction quantifiée à 8 (hystérésis 10°), **L = cases entières traversées hors du contour source**
  (1–8), contour cible si la pointe tombe dans un autre contour (relais). La flèche **redessinée**
  apparaît alignée sur la grille, les L cases du canal marquées. Au plus 2 flèches par contour.
- Encre (A3) : longueur de la flèche redressée (L, ou L√2 en diagonale, + 1,3 c).
- Un trait droit sans pointe reste **en attente** 1,5 s (ce peut être la 1ʳᵉ barre d’un Miroir).

### 3.4 b Axe (A10)

Un groupe reconnu comme *Miroir* (« = ») dont le centroïde est hors de tout contour devient l’axe :
droite médiane entre les deux barres, orientation quantifiée H / V / ↗ / ↘ (hystérésis 10°),
position aimantée à la ligne de centres ou de bords de cases la plus proche (diagonale : point de
réseau le plus proche). Affichage : la droite se prolonge en tireté sur toute la grille, la copie
reflétée du sceau apparaît en filigrane, recalculée à chaque levée. Un seul axe : un second Miroir
hors contour est affiché et non lu (« un seul axe par sceau »). Un Miroir **dans** un contour est non
lu, avec « pose‑le hors des zones pour en faire un axe ». Au clavier et en timbre : outil « axe »
qui pose directement la droite.

### 3.5 Confiance, ambiguïté, rejet

Score par classe : `s = 1 − d / d95(classe)`, où `d95` est le 95ᵉ centile des distances des tracés de
calibration de la classe à leur gabarit (§ 12). s est donc comparable entre classes.

| Cas | Condition (valeurs initiales, à calibrer) | Ce que voit le joueur | Effet sur la lecture |
|---|---|---|---|
| **Accepté** | s₁ ≥ 0,55 et s₁ − s₂ ≥ 0,12 | le tracé se nettoie (§ 3.6) | lu |
| **Ambigu** | s₁ ≥ 0,55 et marge < 0,12 | tracé brut + deux petites formes propres à côté ; toucher l’une choisit | lu comme s₁ avec repère « ? » ; la lecture le signale |
| **En attente** | le groupe est un préfixe plausible d’un glyphe multitrait (1ᵉʳ trait d’une croix) | tracé brut, pulsation légère 1,5 s | non lu tant que le groupe est ouvert |
| **Non lu** | s₁ < 0,55 ou filtre structurel vide | tracé brut en tirets, icône « ? » | **non lu**, la lecture dit « 1 trait non lu » et le désigne |

Règles :
- **Jamais de rejet silencieux** ; **jamais de coût** à une mauvaise reconnaissance avant le
  lancement (annulation gratuite, brief point 10).
- Les alternatives montrées en cas d’ambiguïté sont prises parmi les glyphes **déjà vus** par le
  joueur (carnet) ; la reconnaissance, elle, porte sur **tous** les glyphes du jeu : un joueur qui
  recopie un glyphe vu sur un mur sans l’avoir « appris » doit être reconnu. Le savoir est dans sa
  tête, pas dans un déblocage.
- Le jeu n’affiche **aucun nom** de glyphe (point 7) : la confirmation est la forme propre, et le nom
  que le joueur lui a donné dans son carnet s’il l’a fait.
- Correction manuelle : toucher longuement un élément → « Ce n’est pas ça » → liste des formes vues,
  triées par score. Une correction ajoute le tracé aux gabarits personnels (§ 3.7).

### 3.6 « Le glyphe se nettoie sous la main »

À l’acceptation, après **350 ms sans trait voisin** (sinon on attendrait la fin d’un multitrait) :
- Morphose de 250 ms du tracé brut vers le gabarit propre **posé avec la position, la taille et
  l’orientation mesurées** (l’appariement $Q donne la correspondance point à point : on interpole
  chaque point vers son partenaire, ce qui donne une animation naturelle).
- Le tracé brut reste dessous en filigrane à 20 % d’opacité (réglable, éteint par défaut au‑delà de
  le niveau N3 de Pédagogie) : la qualité (§ 5) doit rester **visible**, sinon le nettoyage ment.
- `prefers-reduced-motion` : remplacement instantané, sans morphose.
- Petit retour sonore et haptique (§ 7.3, 7.4). Si le groupe est rouvert, le glyphe se « dé‑nettoie »
  (retour au brut) le temps de la nouvelle décision.

### 3.7 Gabarits personnels (adaptation à l’utilisateur)

$Q gagne 5–10 points de reconnaissance en dépendant de l’utilisateur. On garde jusqu’à **3 gabarits
personnels par classe**, pris parmi : (a) les corrections explicites, (b) les tracés acceptés avec
s ≥ 0,8 et lancés sans correction. Remplacement du plus ancien. Garde‑fou contre la dérive : un
gabarit personnel ne peut pas rapprocher deux classes à moins de la distance minimale entre
gabarits de référence (sinon il est refusé). Réinitialisable dans les réglages. Stocké localement.

---

## 4. Patrons

### 4.1 Ce qu’est un patron à l’écran

Un patron trouvé dans le monde est consigné dans le carnet **comme une image** (la page, le mur, le
geste vu), sans nom ni effet. Au niveau N0 de Pédagogie (copier un sort nommé), le jeu pose le
calque **à la bonne place et à la bonne taille** et anime l’ordre des traits une fois (exemple
résolu). À partir de N1, c’est le joueur qui le **pose** sur la grille comme calque fantôme :

1. Glisser la vignette du carnet sur la grille (ou la toucher puis toucher une case : placement
   « armé », même interaction au doigt, à la souris et au clavier, cf. QA § 5.1).
2. Ajuster : poignées d’angle (taille), poignée ronde (rotation, crans de 45° avec aimantation,
   libre en maintenant Maj ou deux doigts), glisser au centre (position). Pincer à deux doigts sur
   le calque = taille + rotation ensemble.
3. Le calque montre les **cases qu’il couvrirait** si c’est un contour, rien d’autre : il ne dit pas
   ce qu’il fait.
4. Tracer par‑dessus. Le calque ne contraint **ni** la reconnaissance **ni** l’encre : il guide l’œil.

Rendu : trait pointillé 1:6 (comme `.trace-model` actuel), épaisseur 60 % du trait d’encre,
contraste ≥ 3:1 contre la grille, **sens de parcours suggéré** par de petits chevrons (aide, pas
règle : l’ordre ne compte pas, mais un ordre suggéré soulage les débutants et les dyspraxiques).

### 4.2 Suivi du patron

Le code actuel sert ici : `scoreTrace` (couverture / précision / rapport d’encre) appliqué au patron
**posé** (repère local du calque) mesure le suivi. Usage :
- Les segments du patron couverts (distance ≤ 9 % de la taille du calque) **se remplissent**
  d’encre : on voit ce qui manque. C’est exactement l’étape « compléter » du brief.
- Ce score ne bloque rien et ne remplace pas la reconnaissance ; il alimente la maîtrise (§ 4.4).

### 4.3 Estompage (rendu des niveaux de PEDAGOGIE.md § 2)

Pédagogie fixe les niveaux et leurs règles de passage ; je fixe leur rendu.

| Niveau Pédagogie | Le calque montre | Rendu |
|---|---|---|
| N0 Copier | sort complet posé par le jeu, ordre des traits animé une fois | pointillé 1:6, chevrons, 100 % |
| N1 Compléter (1ᵉʳ succès) | glyphe complet **flottant**, posé par le joueur | idem, poignées de placement |
| N1 (après le 2ᵉ succès) | premier trait + points clés (départs, angles, extrémités ; segments de 0,15 c) | 60 % d’épaisseur |
| N2 Rappeler | rien ; après **6 s** sans trait sur la grille, **amorce** : point de départ du premier trait | un point pulsé une fois, pas d’animation continue |
| N3–N4 | rien | vignette consultable dans le carnet |

Le calque complet reste **toujours** disponible sur demande (bouton « montrer le patron »), sans coût
de ressource ; le solliciter est un signal de ré‑étayage pour Pédagogie (local, temporaire, sans
message d’échec). Les 6 s d’amorce sont mesurées depuis le dernier contact **avec la grille** ; le
réglage « temps de réflexion » les porte à 12 ou 20 s (joueurs lents, dyspraxie : 6 s c’est court).

### 4.4 Lien avec la maîtrise

Règle de Pédagogie (fait foi) : **l’estompage suit la reconnaissance, pas la qualité**. La qualité
(§ 5) ne retarde jamais un passage de niveau ; seul le passage N0→N1 en tient compte (1 réussite si
la qualité ≥ médiane, sinon 2). Je retire donc ma proposition initiale (paliers conditionnés à
q ≥ 0,5–0,6). Ce que la reconnaissance fournit à Pédagogie, par tentative : reconnu du premier coup
(oui/non), état (accepté / ambigu / non lu), corrigé à la main (oui/non), amorce ou calque sollicité,
hésitation (délai entre l’entrée sur la grille et le premier trait), nombre de cycles lire‑modifier.
La qualité se voit ailleurs : rabais d’encre « net » et filigrane du tracé brut.

---

## 5. Qualité du tracé (*comment*)

### 5.1 Exigences

- Continue (0–1), **jamais** utilisée pour choisir la classe.
- Normalisée : indépendante de la taille d’écran, du zoom, du mode d’entrée (corrigée, § 6.1).
- Explicable : chaque composante a une marque dessinable sur le tracé.
- Non exploitable : un gribouillis, un tracé minuscule, un tracé lent ou repassé n’obtiennent pas
  une bonne note.
- **Ne mesure jamais la vitesse** (exclusion des joueurs lents, des tremblements, du clavier).

### 5.2 Métriques

Calculées dans le repère normalisé du glyphe (taille = 1), après alignement sur le gabarit **de
référence** (pas sur un gabarit personnel, sinon on note le joueur contre lui‑même).

| Composante | Calcul | Marque à l’écran | Plage utile |
|---|---|---|---|
| **Forme** | 1 − d_Q / d95 (distance $Q au gabarit de référence), bornée 0–1 | les 3 points les plus éloignés reliés en pointillé à leur partenaire | toujours |
| **Proportions** | exp(−\|ln(r_joueur / r_gabarit)\| / 0,35) où r = rapport hauteur/largeur après rotation | double flèche sur l’axe trop long | toujours |
| **Fermeture** | 1 − min(1, écart / (0,15 × périmètre)) | arc « ⌒ » sur l’écart | glyphes fermés, contours |
| **Netteté des angles** | pour chaque angle du gabarit : rayon de l’arrondi du joueur ; note = 1 si ≤ 0,05, 0 si ≥ 0,2 | point sur l’angle mou | glyphes anguleux |
| **Régularité** | rapport longueur du trait / longueur après lissage fort (σ = 0,08) ; 1,00 → 1 ; ≥ 1,15 → 0 | segment tremblé surligné | toujours |
| **Économie** | longueur tracée / longueur du gabarit à cette taille ; ≤ 1,15 → 1 ; ≥ 1,8 → 0 | « trait repassé » sur la portion doublée | toujours |

Note globale : moyenne **géométrique** pondérée (forme 0,35, proportions 0,15, fermeture/angles 0,2,
régularité 0,15, économie 0,15). Géométrique pour qu’un défaut grave ne soit pas masqué par cinq
composantes parfaites — même logique que les seuils séparés de `trace.ts`.

À l’écran : **trois mots au plus**, ceux des composantes les plus basses (« un peu ouvert »,
« angle mou », « trait repassé »), pas de nombre par défaut (A15) ; un réglage affiche les nombres.
Toucher le glyphe nettoyé montre ses marques sur le filigrane du tracé brut.

**Effets (MAGIE § 4.5, adoptés)** : q < 0,35 « tremblé » → force du glyphe −1 (min 1), aucun effet
sur contour et flèche ; 0,35–0,85 « correct » → rien ; q ≥ 0,85 « net » → encre de l’élément −20 %.
La lecture le dit en clair contre l’élément (« tracé net : encre −20 % », « tremblé : force 3 → 2 »).
Les seuils 0,35 et 0,85 sont à recaler au corpus (§ 12) pour que ~10 % des tracés soigneux du public
cible soient « nets » et < 10 % des tracés ordinaires « tremblés ».

### 5.3 Non‑exploitabilité

| Abus | Parade |
|---|---|
| Gribouillis | rejet **avant** classification : économie ≥ 2,2 par rapport au meilleur gabarit, ou densité (longueur / périmètre de la boîte) ≥ 3, ou auto‑intersections ≥ 2 × celles du gabarit + 3. Mesure B1 de QA reprise (0 gribouillis sur 40 acceptés, à rejouer sur le nouveau jeu). |
| Tracé minuscule (le lissage de l’écran le rend « régulier ») | taille plancher **physique** : glyphe ≥ 8 mm (tactile), 6 mm (souris/stylet), mesurée via `devicePixelRatio` + table de densités ; en dessous : non lu, message « trop petit pour être lu ». Et régularité calculée avec un bruit plancher de 0,5 mm ramené à la taille. |
| Tracé géant pour « diluer » les défauts | les métriques sont relatives ; taille plafond = taille du contour hôte. |
| Repasser jusqu’à ce que ce soit beau | l’économie baisse ; et effacer‑refaire est gratuit, donc repasser n’a pas d’intérêt. |
| Lenteur extrême pour la précision | autorisée et non pénalisée : c’est un style, pas un abus. |
| Stabilisateur au maximum (§ 8) | autorisé, non pénalisé (outil légitime, comme une règle) ; il aide à atteindre « net » (−20 % d’encre) : assumé, voir Décisions. |

### 5.4 Qualité du contour et de la flèche

Contour : fermeture, régularité ; **pas** de forme (n’importe quelle forme est légitime : c’est la
carte). Flèche : rectitude (rapport corde/longueur) et pointe nette. Ces qualités jouent sur la
stabilité/efficacité selon Magie, jamais sur les cases touchées, qui sont lues telles que dessinées.

---

## 6. Modes d’entrée

### 6.1 Tolérances par mode

Détecté par `PointerEvent.pointerType`, par trait (un joueur peut alterner).

| Paramètre | Souris | Stylet | Doigt | Clavier |
|---|---|---|---|---|
| Lissage One Euro (min cutoff, β) | 1,0 Hz ; 0,007 | 1,5 Hz ; 0,01 | 0,6 Hz ; 0,005 | — |
| Taille plancher glyphe | 6 mm | 6 mm | 8 mm | — |
| Tolérance de fermeture | 0,3 c | 0,3 c | 0,4 c | exacte |
| Correction de régularité (bruit d’entrée retranché) | 0,3 mm | 0,2 mm | 0,8 mm | — |
| Seuil de début de trait (anti‑contact) | 0 px | 2 px | 6 px | — |
| Survol | curseur croix | aperçu du point (hover stylet) | — | curseur de case |

L’objectif est qu’un même joueur obtienne **la même qualité médiane ± 0,05** au doigt et à la souris
sur le même glyphe (mesuré § 12). Le doigt masque le tracé sous lui : le trait s’affiche avec 40 ms
d’avance prédite (extrapolation linéaire), coupée si la prédiction s’écarte.

### 6.2 Gestes et rejet de paume

- **Un doigt / stylet / bouton gauche = dessiner.** Toujours. Aucune autre action ne se déclenche
  par un geste à un doigt sur la grille, sauf l’appui long (§ 6.4).
- **Deux doigts = vue** : glisser pour déplacer, pincer pour zoomer (×1 à ×3). Si un second doigt se
  pose dans les **150 ms** suivant le premier et que le premier a parcouru < 10 px, le trait
  commencé est annulé (c’était le début d’un geste). Au‑delà, le second doigt est ignoré.
- **Touche à deux doigts** (tap) = annuler le dernier trait (convention Procreate). Trois doigts =
  rétablir.
- Souris : molette = zoom centré sur le curseur ; bouton du milieu ou Espace + glisser = déplacer.
- **Rejet de paume** : dès qu’un stylet a été vu, les contacts doigt sont ignorés pour le dessin
  pendant toute la séance (ils restent actifs pour la vue à deux doigts et l’interface) ; réglage
  « dessiner au doigt aussi ». Sans stylet : contact de grande surface (`width`/`height` > 25 mm)
  ignoré.
- `touch-action: none` sur la grille uniquement ; le reste de la page défile normalement.

### 6.3 Petits et grands écrans, portrait et paysage

Grille **9×9** (A1). Calcul, à 0,165 mm par px CSS (téléphone 390 px ≈ 64 mm de large ; à
remesurer sur l’appareil de référence en P0) :

| Écran (largeur CSS) | Utile (marges 2×12 px) | Case 9×9 | Case 7×7 (repli) |
|---|---|---|---|
| 390 px (iPhone 12–15, Android courant) | 366 px | 40,7 px ≈ **6,7 mm** | 52 px ≈ 8,6 mm |
| 360 px (Android d’entrée de gamme, ~0,17 mm/px) | 336 px | 37,3 px ≈ **6,3 mm** | 48 px ≈ 8,2 mm |
| 320 px (petits anciens appareils, ~0,156 mm/px) | 296 px | 32,9 px ≈ **5,1 mm** | 42 px ≈ 6,6 mm |
| Tablette 768 px (~0,2 mm/px), bureau | ≥ 600 px | ≥ 66 px ≈ 13 mm | — |

- **Contour sans loupe** : la précision demandée est la case (règle des 50 %) ; ≥ 6 mm par case
  suffit au doigt. 9×9 passe sur 390 et 360 px, pas sur 320 px.
- **Glyphes : loupe d’écriture adaptative.** Quand un contour se ferme (ou quand un trait commence
  dans un contour existant) sur écran < 900 px, la vue zoome (300 ms) pour que le **plus petit côté
  du contour fasse ≥ 30 mm à l’écran**, facteur plafonné à ×3. Retour après 2,5 s sans trait ou au
  geste deux doigts ; désactivable. Exemples à 6,7 mm/case : zone d’une case (boîte 1,5 c ≈ 10 mm)
  → ×3 → 30 mm, un glyphe « petit » (< 35 %) y fait jusqu’à 10,5 mm (≥ plancher 8 mm), un « grand »
  ≥ 21 mm ; zone 3×3 (20 mm) → ×1,5. Sans loupe, un glyphe « petit » dans une zone d’une case ferait
  3,5 mm : illisible au doigt. La loupe n’est donc pas un confort, c’est une **condition** du
  palier « petit » sur téléphone.
- **Critère de repli 7×7 (A1)** : la lettre de l’arbitrage (« < 6 mm par case avec loupe ») ne se
  déclenche pratiquement jamais (la loupe donne ≥ 10 mm). Je propose de mesurer en P0 **deux**
  critères : case ≥ 6 mm **sans** loupe (tracé des contours) et plus petit côté d’une zone d’une
  case ≥ 25 mm **avec** loupe ×3. Échec du premier seul → 7×7 pour cet appareil, ou zoom ×1,25
  permanent avec défilement ; à trancher par le conseil avec les mesures (320 px est le cas limite).
- La taille d’un glyphe n’a de sens que **relativement au contour** (3 paliers, A4 ; C10) — jamais
  en cases absolues ; le plancher physique (8 mm doigt, 6 mm souris) s’applique à la taille **à
  l’écran**, loupe comprise, et le plancher d’encre (0,5 c) à la taille sur la grille.

- Portrait téléphone : grille en haut (pleine largeur), barre d’outils au‑dessous, lecture en
  **feuille repliable** en bas (une ligne repliée, 50 % de hauteur dépliée) ; le bouton Lancer est
  toujours visible, hors de la grille (corrige D4 de QA : le résultat s’affiche dans la feuille, au
  ras du bouton).
- Paysage téléphone : grille à gauche (hauteur pleine), lecture à droite (colonne 40 %).
- Tablette / bureau ≥ 900 px : carnet en colonne gauche (280 px), grille centrale, lecture droite.
- Pas de rotation d’écran forcée ; la grille garde son orientation (nord en haut) dans les deux
  modes : une flèche « vers le nord » ne doit pas changer de sens en tournant le téléphone.

### 6.4 Annuler, effacer, corriger

- **Annuler / rétablir** : par trait (pas par élément : un glyphe à 3 traits s’annule en 3 fois, ce
  qui permet de corriger la barre ratée). Boutons ↶ ↷, Ctrl+Z / Ctrl+Maj+Z, tap deux doigts.
  Illimité avant lancement ; l’encre est **intégralement rendue**.
- **Gomme** (outil) : touche un trait → le supprime entier. Pas de gomme au pixel : les éléments
  sont discrets, une gomme partielle créerait des traits ouverts incompréhensibles.
- **Rature** (geste, sans changer d’outil) : un gribouillis serré (≥ 3 allers‑retours) **par‑dessus**
  un élément l’efface, avec un bandeau « Effacé — Annuler » 4 s. Geste naturel (on rature ce qu’on veut effacer), cohérent
  avec le rejet des gribouillis comme glyphes. Désactivable (risque d’effacement accidentel chez les
  joueurs à tremblements).
- **Appui long** (500 ms, < 6 px de mouvement) sur un élément = menu : supprimer, « ce n’est pas
  ça » (§ 3.5), déplacer, redimensionner. Conséquence : **aucun glyphe ne contient de point**
  (contrainte Magie) — un point au doigt est indiscernable d’un tap.
- Tout effacer : bouton avec confirmation (pas de geste).

### 6.5 Lecture avant lancement et lancement volontaire

- La lecture est **recalculée à chaque levée de doigt** et toujours visible (§ 7). Pas de bouton
  « Lire » : lire est un état, pas une action.
- **Ce que montre la lecture (A6, fait autorité)** :
  1. *toujours* : les cases touchées (zones, canaux, copie par l’axe, positions d’arrivée en
     fantôme), la force par zone, l’encre, les avertissements ;
  2. *l’effet* d’un glyphe seulement s’il a **déjà été observé** en jeu ; sinon un « ? » sur ses
     cases (« effet inconnu : lance pour voir ») ;
  3. *les conséquences en chaîne* (réactions, propagation) seulement pour les **règles validées au
     carnet** ; sinon « ? » sur les cases où une réaction pourrait se produire.
  4. *Épreuves de prédiction* (Pédagogie, facultatives) : lecture **voilée** pour l’effet, les cases
     restent visibles ; un bandeau « épreuve : la lecture de l’effet est cachée » l’annonce.
  L’erreur reste explicable : le lancer, gratuit à rembobiner, montre et explique case par case.
- **Quantités visuelles (A15)** : encre en jauge de trait, aire en cases surlignées, force en crans ;
  chiffres sur demande (toucher la jauge, ou réglage « afficher les nombres »).
- **Lancer** : bouton dédié, hors de la zone de dessin, à ≥ 12 mm de tout outil, **maintenu 500 ms**
  (anneau de progression). Aucun geste sur la grille ne lance jamais. Alternative dans les
  réglages : appui simple + confirmation « Lancer ? » (pour qui ne peut pas maintenir), ou Entrée
  au clavier deux fois.
- Si la lecture contient des avertissements (trait non lu, contour ouvert, glyphe flottant,
  lecture incertaine) : le bouton reste actif mais l’anneau dure 1 s et la ligne d’avertissement
  clignote une fois. On ne bloque pas : rater est permis et instructif (brief point 5) ; on empêche
  seulement de rater **par accident**.

### 6.6 Sessions courtes et reprise (public adulte, Q2)

Sessions visées de 10–20 min (CONSEIL § 2 bis). L’interface doit donc **se quitter à tout moment**
et **se reprendre sans relecture** :
- Sauvegarde continue du sceau en cours (chaque levée de doigt) ; on reprend la grille telle quelle,
  traits bruts et filigranes compris.
- **Écran de reprise** (après ≥ 1 jour d’absence, 1 seule vue, passable) : « Ce que tu savais » —
  les formes vues, **dessinées avec les tracés du joueur lui‑même** (pas les gabarits du jeu), avec les
  noms qu’il leur a donnés, ses 3 dernières hypothèses validées et le dernier sort lancé rejoué en
  accéléré (3 s) sur sa grille. Aucun nom ni effet ajouté par le jeu : on rappelle le savoir du
  joueur, on ne le lui donne pas.
- Premier tracé après une absence de > 14 jours : le calque redescend d’un niveau pour ce seul tracé
  (règle de Pédagogie), sans message.
- Les réglages (stabilisateur, lancement, loupe) et les gabarits personnels sont retrouvés tels quels.
- Fin de session : le bouton « Pause » referme proprement sur l’état courant ; aucune perte, aucune
  pénalité à quitter au milieu d’une énigme.

---

## 7. Retours et lisibilité

### 7.1 Visuel

- Cases de la zone : **hachures diagonales** + liseré épais, pas seulement une teinte. Cases
  limites (40–60 %, A2) : liseré pointillé. Cases touchées par l’effet prévu (si différent de la zone,
  ex. propagation par flèche) : motif à points.
- Éléments : contour = trait plein épais ; glyphe = encre normale ; flèche = trait + pointe ; non
  lu = tirets + icône « ? » ; ambigu = icône « ? » cerclée. **Chaque état a une forme**, la couleur
  ne fait que doubler (critère WCAG 1.4.1).
- Repères de grille : lettres a–i en colonnes, chiffres 1–9 en lignes (comme MAGIE.md), sur deux
  bords ; ils servent à la lecture écrite (« zone b3–d5 ») et au clavier. Case centrale e5 marquée
  d’un petit repère (pivots, axes : A1). En 7×7 : a–g / 1–7, centre d4.
- Contrastes : traits de grille ≥ 3:1 contre le fond (WCAG 1.4.11) mais plus fins que l’encre
  (1 px vs 4–7 px) pour ne pas concurrencer le dessin ; encre ≥ 7:1.

### 7.2 Mode sombre et daltonisme

- Mode sombre natif (`prefers-color-scheme` + réglage) : fond ardoise, encre claire. Si le lore
  « La Craie » est retenu, le **sombre est le thème naturel** (craie sur ardoise), le clair une
  variante papier.
- Palette d’états dérivée d’Okabe‑Ito (sûre pour deutéranopie/protanopie/tritanopie) : bleu
  `#0072B2` / orange `#E69F00` / vermillon `#D55E00`, mais **aucune information portée par la
  seule couleur** : tout état a motif + forme + texte. Vérification : rendu en niveaux de gris
  doit rester lisible (test automatisable par capture + désaturation).
- Plus de couleur par famille de glyphe (fuite de savoir, cf. introduction).

### 7.3 Son

- Grattement d’encre pendant le tracé, volume lié à la vitesse (texture, non informative ; réglage
  séparé « sons d’ambiance »).
- **Signature sonore par type d’élément** à l’acceptation : contour fermé (accord grave), glyphe
  reconnu (note claire), flèche (glissando dans le sens de la flèche, panoramique gauche/droite selon
  la direction), non lu (petit son mat). Option : **une note par classe de glyphe** — mnémotechnique
  pour tous, information réelle pour les malvoyants ; c’est une identité, pas un sens (ne dit pas
  ce que fait le glyphe). À valider avec Pédagogie (risque de contourner la mémoire de la forme).
- Lancement : son distinct, jamais réutilisé ailleurs.

### 7.4 Haptique

`navigator.vibrate` : 8 ms à l’acceptation d’un glyphe, 15 ms à la fermeture d’un contour,
2 × 8 ms pour « non lu », 30 ms à la fin du maintien de Lancer. **Indisponible sur iOS Safari** :
l’haptique ne porte jamais d’information exclusive. Réglage on/off.

---

## 8. Accessibilité

Ce qu’on peut raisonnablement promettre pour un jeu dont le cœur est le dessin :

| Public | Niveau visé | Moyens |
|---|---|---|
| Motricité réduite, fatigue | **complet** | mode timbre (§ 9) ; maintien de Lancer remplaçable ; pas de chronomètre dans le tracé ; cibles ≥ 44 px CSS (≥ 9 mm) ; aucune action à double geste obligatoire |
| Tremblements | **complet** | stabilisateur « à corde » réglable 0–40 px (le pinceau suit le doigt avec retard, absorbant le tremblement) ; lissage renforcé ; rature désactivable ; régularité calculée **après** stabilisateur (non pénalisant) |
| Dyspraxie | **complet** | ordre et sens des traits libres ; multitrait ; patron complet toujours disponible avec chevrons d’ordre suggéré ; tolérances élargies (réglage « reconnaissance tolérante » : seuil 0,45 au lieu de 0,55) ; timbre |
| Malvoyance | **bon** | zoom ×3 ; épaisseurs ×1,5 ; thème contraste élevé ; lecture textuelle complète ; sons par type ; repères de grille |
| Lecteur d’écran, cécité | **partiel, assumé** | jouable au clavier en mode timbre avec lecture vocale ; les **formes** des glyphes restent un savoir visuel (description verbale possible, voir ci‑dessous) |
| Daltonisme | **complet** | § 7.2 |
| Dyslexie, fatigue de lecture | **bon** | lecture du sort en pictogrammes et cases avant le texte ; synthèse vocale du navigateur en option ; police et interlignage réglables ; aucun texte obligatoire pour tracer |
| Joueurs occasionnels, retour après pause | **complet** | sessions courtes et reprise visuelle (§ 6.6) ; aucune action chronométrée ; tout réglage retrouvé tel quel |
| Troubles de l’attention | **bon** | pas d’animation d’interface non sollicitée ; `prefers-reduced-motion` respecté ; une seule feuille de lecture |

### 8.1 Clavier (tous publics, et lecteur d’écran)

La grille est un `role="grid"` de 81 cellules (9×9), curseur aux flèches, position annoncée (« c4,
dans la zone 1 »).
- **Contour au clavier** : `C` démarre un contour à la case du curseur ; les flèches ajoutent des
  sommets ; Entrée ferme. Le contour suit les bords de cases (exactement rastérisé).
- **Glyphe** : `G` ouvre la palette des timbres (formes vues, numérotées dans l’ordre de découverte),
  chiffre pour choisir, flèches pour placer, `+`/`−` taille (3 paliers), `R` / `Maj+R` : orientation
  (axe : 4 crans ; Tourbillon : inverse le sens).
- **Flèche** : `F` à la case de départ, flèches pour orienter et allonger (cases entières), Entrée.
- **Axe** : `A` à une ligne de la grille, flèches pour orienter (H, V, diagonales) et déplacer par
  demi‑case, Entrée.
- `Suppr` supprime l’élément sous le curseur, `Ctrl+Z` annule, `L` lit la lecture à voix haute
  (région `aria-live`), `Entrée` deux fois lance.
- Qualité des éléments posés au clavier = qualité timbre (§ 9) : mêmes règles, mêmes sorts.

### 8.2 Lecteur d’écran : honnêteté

- La **lecture** du sort est intégralement textuelle et annoncée : « Zone : 6 cases, de b3 à d4.
  Glyphes : *Braise* (ton nom), moyen ; glyphe n° 7 du carnet, petit, effet inconnu. Flèche :
  depuis d4 vers l’est, 3 cases. Effet prévu : … » (mêmes règles de dévoilement que la lecture
  visuelle, A6). Les glyphes y sont nommés par **le nom que le joueur
  leur a donné**, sinon par leur numéro de carnet — jamais par un nom du jeu.
- Les patrons trouvés dans le monde ont un **texte alternatif descriptif de forme** (« une spirale
  qui tourne trois fois vers l’intérieur ») rédigé par Univers, sans dire ce qu’ils font. Pour un
  joueur aveugle, découvrir qu’« une spirale » éteint les feux reste une vraie démarche
  expérimentale.
- On ne promet pas le tracé libre en non‑voyant. On promet : tout sort constructible au tracé est
  constructible au clavier, avec la même lecture.

### 8.3 Réglages (écran unique, regroupés)

Entrée : stabilisateur (0–40 px), lissage (bas/moyen/fort), reconnaissance tolérante, dessiner au
doigt avec un stylet, rature on/off, loupe d’écriture on/off. Lancement : maintien / tap + confirmation
/ double Entrée. Affichage : thème, contraste élevé, épaisseur des traits, filigrane du tracé brut,
notes de qualité en nombres. Sons et haptique : séparés. Grille : repères a–i / 1–9 on/off. Patrons : temps avant l’amorce
(6 / 12 / 20 s).
Les réglages d’accessibilité **ne sont jamais présentés comme une difficulté** et n’ont aucun effet
sur la progression ou les succès.

---

## 9. Mode timbre (ex‑« tampon », arbitrage A5)

### 9.1 Interaction

- Palette en bandeau : **toutes les formes vues** (carnet), sans nom de jeu, dans l’ordre de
  découverte, avec le nom donné par le joueur s’il existe. Pas de famille, pas de couleur, pas
  d’effet. Le savoir reste à avoir.
- **Contours** : trois outils — rectangle (glisser d’une case à l’autre, aimanté aux cases), ellipse
  (idem), polygone (toucher des sommets de case, toucher le premier pour fermer). Le joueur fixe donc
  forme, position et taille de la zone **comme au tracé**, aux cases près.
- **Glyphes** : toucher un timbre l’arme, toucher dans un contour le pose (placement armé, QA § 5.1) ;
  ou glisser‑déposer. Poignée de taille à 3 crans (paliers relatifs au contour, A4, comme au tracé).
  Pas de poignée de rotation pour les glyphes `aucune` (leur rotation ne compte pas : la proposer
  laisserait croire le contraire).
- **Flèche** : glisser depuis une case de départ ; elle s’aimante aux 8 directions et aux cases
  entières (L = 1–8).
- **Axe** : outil dédié (pas un timbre de glyphe à poser hors zone), glisser le long d’une ligne de
  la grille ; il s’aimante aux 4 orientations et aux demi‑cases. Le Miroir figure dans la palette
  des formes vues comme les autres ; le poser hors de tout contour crée l’axe, comme au tracé.
- **Tourbillon** : la palette montre une seule forme ; le sens se choisit par la poignée ⟳
  (inversion), comme on choisirait la forme gauche ou droite au tracé.
- Techniquement (PROTOTYPE § 3.8), le timbre produit des traits synthétiques qui passent par la
  **même chaîne** de segmentation et de lecture ; sa qualité n’est pas mesurée sur ces traits, elle
  est **fixée** à 0,6.
- Mélange libre : on peut tracer le contour et timbrer les glyphes, ou l’inverse. Chaque élément
  porte son origine (tracé / timbre) dans la lecture.

### 9.2 « Retire le geste, pas le savoir »

Le timbre ne donne accès qu’à ce que le tracé donnerait : mêmes formes (vues), mêmes paramètres,
mêmes quantifications. Il n’offre **ni** sorts complets, **ni** combinaisons mémorisées par le jeu, **ni**
suggestion. Le joueur peut sauvegarder ses propres sorts dans le carnet (comme en tracé). Le carnet
en mode timbre n’en dit pas plus qu’en mode tracé.

### 9.3 Qualité « moyenne honnête » (A5)

Arbitré : qualité timbre = **0,6 fixe** pour chaque élément (palier « correct » de MAGIE § 4.5 :
ni « tremblé », ni « net ») ; encre timbre = **×1,0**, mêmes longueurs canoniques que le tracé
(contour simplifié, glyphe canonique × palier, flèche redressée). J’ai retiré mon surcoût ×1,1 :
le timbre n’obtient jamais le rabais « net » (−20 %), il est donc déjà plus cher qu’un bon tracé ;
un surcoût de plus punirait l’accessibilité.

Pourquoi fixe et pas « la médiane du joueur » : un joueur qui passe au timbre parce que le geste lui
est impossible n’a pas de médiane, ou une médiane basse dont il n’est pas responsable. La valeur 0,6
doit rester dans le palier « correct » après recalage des seuils 0,35 / 0,85 (§ 5.2, § 12).

**Garantie (A5) : aucun contenu n’exige une qualité > 0,6** ; les budgets d’énigme sont calibrés à
q = 0,6 (MAGIE § 4.7), et chaque solution de référence est rejouée en timbre (test Prototype).
Écart maximal timbre / tracé parfait : 20 % d’encre, jamais une solution de plus.

---

## 10. Maquettes (texte)

### 10.1 Tracé sur grille — téléphone portrait (≈ 390×844, grille 9×9, case ≈ 6,7 mm)

```
┌─────────────────────────────────────┐
│ ◂ Carnet         Encre ━━━━━━━━┄┄┄  │  ← jauge de trait (A15), chiffres au toucher
├─────────────────────────────────────┤
│   a   b   c   d   e   f   g   h   i │
│ 1 ·   ·   ·   ·   ·   ·   ·   ·   · │
│ 2 ·   ·   ·   ·   ·   ·   ·   ·   · │
│ 3 ·  ╭━━━━━━━━━━━╮·   ·   ·   ·   · │   ╭━╮ contour (trait épais)
│ 4 ·  ┃▨▨▨ ∿∿ ▨▨▨▨┃━━━━━━━━━━━➤   · │   ▨  case de la zone (hachures)
│ 5 ·  ┃▨▨▨ ✕ ▨▨▨▨▨┃·   · ┼ ·   ·   · │   ∿∿ glyphe nettoyé  ●●○ palier
│ 6 ·  ╰━━━━━━━━━━━╯·   ·   ·   ·   · │   ✕  glyphe tracé (filigrane brut)
│ 7 ·   ·  ┊?┊  ·   ·   ·   ·   ·   · │   ┊?┊ trait non lu (tirets + ?)
│ 8 ·   ·   ·   ·   ·   ·   ·   ·   · │   ➤  flèche (direction = pointe)
│ 9 ·   ·   ·   ·   ·   ·   ·   ·   · │   ┼  repère de la case centrale e5
├─────────────────────────────────────┤
│ ↶  ↷   ⌫ gomme   ▦ patron   ⊕ vue   │
├─────────────────────────────────────┤
│ ▴ ▨ zone · 2 glyphes · ⚠ 1          │  ← feuille de lecture repliée
│       ◯ Maintenir pour lancer       │  ← bouton hors grille, anneau 500 ms
└─────────────────────────────────────┘
```

Loupe d’écriture : dès que le contour b3–c5 se ferme, la vue zoome ×2 sur lui (côté ≈ 3 c ≈ 20 mm
→ 40 mm) ; deux cadres pâles montrent les seuils de palier pendant que le joueur écrit.

### 10.2 Lecture avant lancement — feuille dépliée

```
┌─────────────────────────────────────┐
│ (grille réduite : ▨ zone, ⁘ canal,  │
│  ? cases où l’effet est inconnu)    │
├─────────────────────────────────────┤
│ LECTURE                           ▾ │
│ Zone 1   b3–c5 ▨ (cases surlignées) │
│          2 cases limites ┈ c5, b3   │
│ Glyphes  ∿∿ « Vague » ●●○           │
│             tracé net : encre −20 % │
│          ✕  n° 7 ●○○ · effet ? (jamais│
│             observé : lance pour voir)│
│ Flèche   d4 → est · canal ⁘ e4–h4   │
│ ⚠ 1 trait non lu en c7 [montrer]    │
│ Effet prévu                         │
│   ∿∿ sur la zone et le canal        │
│   (formulation de Magie)            │
│   Conséquences : ? (règle « ∿∿ +    │
│   braise » pas encore validée)      │
│ Encre ━━━━━━━━┄┄┄  [nombres]        │
│ [Pourquoi ?] (chaque ligne → élément)│
├─────────────────────────────────────┤
│       ◯ Maintenir pour lancer       │
└─────────────────────────────────────┘
```

### 10.3 Carnet — tablette paysage

```
┌──────────────┬───────────────────────────────┬─────────────────┐
│ CARNET       │  Page « Mur du moulin »       │ HYPOTHÈSES      │
│ ▸ Formes vues│  ┌─────────────────────────┐  │ ∿∿ + flèche     │
│   ∿∿ Vague   │  │ (croquis du mur, tel    │  │  « pousse l’eau │
│   ✕  n° 7    │  │  que vu : patron dans   │  │  vers la pointe»│
│   ⌇  n° 9    │  │  son contexte)          │  │  preuves : 2/3  │
│ ▸ Pages      │  └─────────────────────────┘  │  [● ● ○]        │
│ ▸ Mes sorts  │  Patron : ∿∿  [Poser sur la   │                 │
│ ▸ Hypothèses │            grille]            │ ✕ « refroidit » │
│              │  Mes notes : ___________      │  à vérifier     │
│              │  Nom donné : [Vague      ]    │                 │
│              │  Patron : points clés (N1)    │                 │
└──────────────┴───────────────────────────────┴─────────────────┘
```

Aucun nom de jeu, aucun effet affiché par le jeu ; les colonnes « Nom donné », « Mes notes » et
« Hypothèses » sont écrites par le joueur (validation des hypothèses : siège Pédagogie/Magie).

### 10.4 Mode timbre — téléphone portrait

```
┌───────────────────────────────────┐
│   a   b   c   d   e   f   g   h   i │
│ 3 ·  ┌───────────┐·   ·   ·   ·   · │
│ 4 ·  │▨▨▨ ∿∿ ▨▨▨▨│═══════════▶   · │  ═▶ flèche glissée, cases entières
│ 5 ·  │▨▨▨[✕]▨▨▨▨▨│·   ·   ·   ·   · │  [✕] timbre sélectionné
│ 6 ·  └───────────┘·   ·   ·   ·   · │       ◰ taille : 3 crans ●○○
│               ◰                     │       (pas de rotation : sans effet)
│ ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌ │  ╌ axe posé (outil Axe), copie en filigrane
├─────────────────────────────────────┤
│ Contour : ▭  ◯  ⬠(sommets)   Axe : ╌ │
│ Formes vues : ∿∿  ✕  ⌇  ◌  ⋯  ▸     │  ← sans noms du jeu, ordre de
│ Flèche : ➚                           │     découverte
├─────────────────────────────────────┤
│ ▴ ▨ zone · qualité timbre (correct) │
│       ◯ Maintenir pour lancer       │
└─────────────────────────────────────┘
```

---

## 11. Formes de glyphes : contraintes pour Magie et jeu idéal

### 11.1 Contraintes de distinguabilité (à respecter, ou à contester avec mesure)

| # | Contrainte | Raison |
|---|---|---|
| C1 | Aucune paire ne diffère seulement par **rotation** ou **miroir**. | reconnaissance invariante (§ 2.3) |
| C2 | Aucune paire ne diffère seulement par un détail < **15 %** de la longueur totale (petit trait, petite boucle). | ce détail tombe sous le bruit au doigt |
| C3 | **≤ 3 traits** par glyphe, idéalement 1–2. Les glyphes actuels en ont jusqu’à 5 (`soleil`, `rose`) : trop. | groupage temporel, fatigue, $Q |
| C4 | Aucun **point** isolé. | réservé au tap / appui long |
| C5 | Aucun glyphe n’est une **boucle fermée simple convexe** (cercle, carré, triangle seuls) ni un **trait droit avec pointe**. | réservés au contour et à la flèche |
| C6 | Le sens d’un glyphe ne dépend **ni de l’ordre ni du sens** de ses traits. | principe directeur |
| C7 | Chaque paire diffère par **au moins une** caractéristique structurelle : nombre de traits, ouvert/fermé, nombre d’angles vifs (±2), nombre de croisements, courbe/anguleux. | filtre structurel + explication |
| C8 | Un glyphe `orienté` n’a de paramètre d’orientation que **modulo sa symétrie** (axe « = » : modulo 180°) ; s’il faut 8 directions, un élément **asymétrique** visible. | sinon ambiguïté de 180° |
| C9 | Le rapport hauteur/largeur n’est pas sémantique (sauf « allongé » explicite d’au moins ×2). | proportions = qualité, pas classe |
| C10 | La taille d’un glyphe ne porte au plus que **3 paliers relatifs au contour**. | écrans de téléphone (§ 6.3) |
| C11 | Toute paire dont la confusion mesurée dépasse **3 %** (§ 12) est redessinée. | critère de sortie |

### 11.2 Proposition initiale de 15 primitives (Magie en a retenu 14, sans le ressort)

Choisies pour couvrir les axes structurels (traits × fermé × angles × croisements × courbure) avec
un minimum de collisions. Magie choisit, renomme, attribue le sens ; je fournis la grille.

| # | Forme | Traits | Fermé | Angles vifs | Croisements | Orientation |
|---|---|---|---|---|---|---|
| 1 | Spirale (2 tours) | 1 | non | 0 | 0 | aucune |
| 2 | Vague (2 périodes) | 1 | non | 0 | 0 | orientée (axe) |
| 3 | Zigzag / éclair (3 pointes) | 1 | non | 3–4 | 0 | orientée |
| 4 | Huit / lemniscate | 1 | oui | 0 | 1 | aucune (axe) |
| 5 | Étoile à 5 branches d’un trait | 1 | oui | 5 | 5 | aucune |
| 6 | Crochet / hameçon (J) | 1 | non | 0–1 | 0 | orientée |
| 7 | Boucle sur tige (ℓ) | 1 | non | 0 | 1 | orientée |
| 8 | Escalier (2 marches) | 1 | non | 4 | 0 | orientée |
| 9 | Ressort (3 boucles en ligne) | 1 | non | 0 | 2–3 | orientée (axe) |
| 10 | Croix + | 2 | non | 0 | 1 | aucune |
| 11 | Double barre = | 2 | non | 0 | 0 | aucune (axe) |
| 12 | Arc + barre (Ω / ⊥ courbé) | 2 | non | 0–2 | 0 | orientée |
| 13 | Trident (3 traits convergents) | 2–3 | non | 2 | 0 (contact) | orientée |
| 14 | Œil (amande + trait traversant) | 2 | oui | 2 | 2 | aucune (axe) |
| 15 | Fourche en V barré (∀) | 2 | non | 1 | 2 | orientée |

Paires à surveiller d’emblée : spirale/ressort (si le ressort est serré), vague/zigzag (si la vague
est anguleuse : rendre les pointes du zigzag ≤ 60°), crochet/boucle‑tige, trident/fourche.

### 11.3 Vérification des 14 glyphes de MAGIE.md contre C1–C11

C3 (≤ 3 traits : tous ont 1 ou 2), C4 (aucun point), C6 (sens et ordre indifférents) et C10
(3 paliers relatifs) sont respectés par **tous** ; le tableau ne détaille que ce qui coince. « Virage
total » = somme des valeurs absolues des angles de virage : caractéristique robuste à l’arrondi des
angles au doigt, que j’ajoute au filtre structurel (§ 2.1) à cause de ce tableau.

| # | Glyphe (forme) | Politique | Verdict | Contrainte en jeu | Proposition |
|---|---|---|---|---|---|
| 1 | Feu (zigzag 3 pointes) | aucune | **risque** | C7 avec Eau ; et avec Pierre (paire **non listée** par Magie) : un escalier tourné de 45° est un zigzag à angles droits, et la reconnaissance est invariante en rotation | pointes ≤ 45° (virage ≈ 135° par pointe, total ≈ 540°) ; segments de même longueur |
| 2 | Eau (vague 2 périodes) | aucune | **risque** | C7 avec Feu : seule la netteté des angles les sépare, et elle s’émousse au doigt | vague **ronde et basse** (amplitude ≤ 0,35 × longueur) ; caractéristique « pics de courbure » au filtre ; paire n° 1 de la matrice P1 |
| 3 | Vent (boucle sur tige ℓ) | aucune | **risque** | C7 avec Bord (crochet refermé = boucle) et avec Inversion (huit mal fermé = ouvert à 1 croisement) | boucle nettement croisée, tige ≥ 1,5 × la boucle ; Inversion « fermé » toléré seulement à ≤ 10 % de la longueur |
| 4 | Pierre (escalier 2 marches) | aucune | **à redessiner (léger)** | C1/C2 de fait avec Feu (voir 1) : angles 90° contre 45°, au doigt l’écart fond | marches **inégales** : giron ≥ 2 × contremarche (le zigzag a des segments égaux) ; virage total ≈ 270° contre ≈ 540° pour Feu. Mesure P1 ; repli : échanger avec le ressort écarté si la paire dépasse 3 % |
| 5 | Lumière (étoile 5 branches d’un trait) | aucune | conforme, **risque de segmentation** | C5 : fermée (pas convexe) ; tracée grande et seule, elle a les critères d’un contour | règle § 3.2 (glyphe fermé dans un contour = glyphe, sinon contour + avertissement). Geste le plus difficile du jeu (dyspraxie, tremblements) : prévoir son patron plus longtemps |
| 6 | Sève (trident, 2 traits) | aucune | **risque** | C7 avec Élan (∀) et Garde (+) : un dépassement du doigt transforme un contact en croisement | branches **courbes** vers le haut (ψ), tige qui s’arrête au contact ; caractéristique « 3 extrémités libres du même côté » |
| 7 | Inversion (huit couché) | aucune | conforme | C5 / segmentation comme Lumière ; C7 avec Vent (voir 3) | — |
| 8 | Élan (∀, 2 traits) | aucune | conforme | flèche : la pointe d’une flèche est un « V » ; ∀ n’a pas de hampe | règle § 3.4 « pointe ≤ 40 % de la hampe » |
| 9 | Tourbillon (spirale 2 tours) | chirale (A11) | conforme **sous A11** | C1 (miroir) : levée par A11 (paramètre, pas classe) ; C7 avec Bord (une spirale d’un seul tour ≈ crochet) | ≥ 1,5 tour exigé au gabarit ; virage total ≥ 540° ; sens mesuré § 2.4 ; contrôle P1 > 3 % |
| 10 | Tenue (arc sur barre, Ω) | aucune | **à redessiner (léger)** | C5 : si les pieds de l’arc tombent sur la barre sans la dépasser, c’est un dôme **fermé convexe** (contour) ; C7 avec Guet : un arc qui traverse la barre = œil aplati (2 croisements) | **barre dépassant de ≥ 30 % de chaque côté** et arc posé **sans traverser** (ou disjoint, écart ≤ 0,2 × hauteur : le groupage § 3.3 le rattrape) |
| 11 | Guet (œil + trait traversant) | aucune | conforme | segmentation (fermé) ; C7 avec Tenue réglé par 10 | trait traversant qui dépasse nettement des deux côtés |
| 12 | Bord (crochet J) | aucune | **risque** | forme la plus simple : « attrape‑tout » des traits courbes ratés et des préfixes (1ᵉʳ trait de Tenue) ; C7 avec Vent et Tourbillon | seuil d’acceptation propre plus haut (s ≥ 0,65) ; tige droite ≥ 50 % de la longueur ; virage total 150–210° |
| 13 | Garde (croix +) | aucune | conforme, **risque d’usage** | beaucoup de joueurs **barrent** d’une croix ce qu’ils veulent effacer : une croix sur un glyphe serait lue Garde | la rature reste le gribouillis (§ 6.4) ; une croix superposée à un glyphe → avertissement « deux glyphes superposés : effacer ? » avec bouton |
| 14 | Miroir (= ) | orientée mod 180° (axe) | conforme, **risque de segmentation** | chaque barre seule, longue de ≥ 1 c, ressemble à une flèche sans pointe ; deux barres tracées à > 1,5 s d’intervalle ne se groupent pas | trait droit sans pointe mis **en attente** (§ 3.4) ; parallélisme ± 15° et écart ≤ 0,6 × longueur pour grouper même au‑delà de 1,5 s |

Bilan : **0 glyphe bloquant, 2 à redessiner légèrement (Pierre, Tenue), 6 à risque mesurable** ;
paires prioritaires de la matrice P1, dans l’ordre : Feu/Eau, Feu/Pierre, Tenue/Guet, Vent/Bord,
Sève/Élan, Bord/Tourbillon, Tourbillon (sens). Les gabarits SVG de MAGIE (repère 0–100) doivent
intégrer ces proportions avant la collecte du corpus.

---

## 12. Protocole de test de la reconnaissance

### 12.1 Cibles

Critères de **sortie du prototype P1** (CONSEIL § 4, font foi) : ≥ 90 % à la souris, ≥ 85 % au
doigt au premier coup, **arrêt si < 80 % au doigt**. Le tableau ci‑dessous donne les cibles de
**publication**, plus strictes.

| Mesure | Cible | Échec si |
|---|---|---|
| Reconnaissance top‑1, indépendante de l’utilisateur (gabarits de référence seuls) | ≥ 95 % | < 92 % |
| Idem, avec 1–3 gabarits personnels | ≥ 98 % | < 96 % |
| Confusion pour **chaque paire** (A lu comme B) | < 3 % | ≥ 3 % → C11 |
| Faux rejet (« non lu » sur un tracé lisible par un humain) | < 5 % | ≥ 8 % |
| Faux accept de gribouillis / formes hors vocabulaire | < 2 % | ≥ 5 % |
| Erreur de direction de flèche (8 directions) | < 1 % | ≥ 2 % |
| Sens du Tourbillon mal lu (A11) | < 1 % | > 3 % → repli flèche courbe |
| Axe : orientation ou position (demi‑case) mal lue | < 2 % | ≥ 5 % |
| Glyphe fermé lu contour ou l’inverse | < 1 % | ≥ 3 % |
| Erreur de case de contour (case lue ≠ case voulue, hors cases limites) | < 2 % des cases | ≥ 5 % |
| Corrections manuelles en jeu (« ce n’est pas ça ») | < 1 pour 10 sorts | > 1 pour 5 |
| Latence décision (p95, téléphone d’entrée de gamme ~2020) | < 30 ms | > 60 ms |
| Écart de qualité médiane doigt vs souris, même joueur | ≤ 0,05 | > 0,1 |

### 12.2 Collecte de tracés de calibration

Outil : page cachée `/calibration` (même pipeline d’entrée que le jeu) qui enregistre les
événements bruts : `x, y, t, pressure, pointerType`, taille d’écran CSS, `devicePixelRatio`,
orientation, réglages actifs. Export JSON. **Aucune donnée personnelle** : identifiant aléatoire,
tranche d’âge, main dominante, appareil, profil (occasionnel / régulier). **Adultes volontaires
seulement** (Q2, Q6) : consentement écrit, tracés anonymes, stockés hors dépôt, effacement sur
demande (RGPD).

Corpus :
- **24 adultes minimum** : **moitié joueurs occasionnels, moitié réguliers** (CONSEIL § 2 bis),
  âges étalés (dont ≥ 4 de plus de 55 ans : précision et vue baissent, c’est là que les tolérances
  cassent), ≥ 4 gauchers, ≥ 3 avec tremblements, trouble moteur ou dyspraxie déclarés, ≥ 2
  malvoyants (correction forte ou basse vision).
- Appareils : téléphone au doigt, tablette au stylet, souris — chaque participant sur 2 au moins.
- Par participant : 14 glyphes × 5 répétitions, dont 2 **sous rotation imposée** (cible affichée
  tournée de 90° et 225°) et 1 **petite** (palier « petit » dans une zone d’une case, loupe active)
  = 70 tracés ; + 6 Tourbillons (3 de chaque sens, dont un tracé du centre vers l’extérieur) ;
  + 10 contours sur grille 9×9 vers des zones cibles (dont 2 doubles contours) ; + 10 flèches ;
  + 4 axes ; + 10 gribouillis libres « fais n’importe quoi » ; + 5 croix « pour effacer ».
- Deux conditions : **avec patron** (copie) et **de mémoire** après 10 min d’une autre tâche — la
  forme de mémoire est la vraie cible, elle est plus dégradée.
- Soit ~120 tracés × 24 = ~2 900 tracés, en **deux séances de 12–15 min** (adultes volontaires :
  la fatigue fausse les dernières répétitions au‑delà de 15 min), la seconde à 2–7 jours, qui sert
  aussi de condition « de mémoire après une pause ».

Analyse :
- Validation croisée **en laissant un participant de côté** (indépendante de l’utilisateur), et
  « 2 premiers tracés en gabarits, 3 suivants en test » (dépendante).
- Matrice de confusion 14×14 (+ « contour », « flèche », « non lu ») publiée dans `docs/v2/` ; toute paire ≥ 3 % renvoyée à Magie avec les
  tracés fautifs en image.
- Calibration des `d95` par classe, des seuils 0,55 / 0,12 (0,65 pour Bord), des tolérances par
  mode, des paliers de qualité 0,35 / 0,85 (MAGIE § 4.5), et vérification que la qualité timbre
  0,6 tombe dans le palier « correct ».
- **Augmentation synthétique** pour les tests de non‑régression (Vitest) : affinités aléatoires
  (rotation 0–360°, échelle ×0,5–×2, cisaillement ±10 %), bruit de tremblement (Perlin, 0,5–2 mm),
  permutation de l’ordre et du sens des traits (doit donner **exactement** la même classe — test de
  propriété du principe directeur), générateur de gribouillis de `trace.test.ts` réutilisé.
- Fumée e2e : tracé réel souris d’un glyphe, d’un contour et d’une flèche, puis gribouillis rejeté.

En jeu (optionnel, consentement explicite) : compteur local des corrections par paire de classes,
exportable par le joueur pour signaler un problème. Rien n’est envoyé automatiquement.

### 12.3 Test d’usage (pas seulement de reconnaissance)

6 adultes (3 occasionnels, 3 réguliers), séance de **15 min** sur téléphone, sans aide : premier
contour, premier glyphe sur patron, premier lancer ; puis **reprise** après 3–7 jours (10 min) :
le joueur retrouve‑t‑il ce qu’il savait sans relire de tutoriel ? (cible : ≥ 5/6 relancent un sort
connu en < 2 min). Observer : lancers accidentels (cible 0), découverte du geste deux doigts (cible :
≥ 3/5 sans aide, sinon tutoriel), compréhension de « non lu » (le joueur sait‑il quoi faire ?),
compréhension des cases limites, écart occasionnels / réguliers (si les occasionnels ratent deux
fois plus la reconnaissance, les tolérances sont réglées sur les réguliers). Répéter à chaque palier
de prototype.

---

## 13. Désaccords et précisions sur le brief (état après arbitrage)

1. **Encre** — *réglé par A3* : contour et flèche paient la longueur du trait **nettoyé** (Douglas–
   Peucker, flèche redressée), les glyphes la **longueur canonique × palier de taille** ; tracé net
   −20 %. C’est mieux que ma proposition (canonique × économie mesurée), qui faisait payer deux fois
   le *comment*. Exception au brief soumise au porteur (Q4).
2. **« Le glyphe se nettoie »** et **« qualité continue »** tirent en sens inverse : un nettoyage
   total cache l’imperfection que la qualité mesure. D’où le filigrane du tracé brut (§ 3.6).
3. **Mode timbre « jamais meilleur que le tracé manuel »** — *réglé par A5* : 0,6, encre ×1,0 ; il
   n’est jamais meilleur qu’un tracé net, et aucun contenu n’exige plus de 0,6.
4. **Grille** — *réglé par A1* : 9×9 + loupe d’écriture ; repli 7×7. Mon 8×8 est abandonné : la case
   centrale est un argument de jeu (pivots, axes) que je n’avais pas pesé. Le critère de repli est à
   préciser (§ 6.3).
5. **Lecture avant lancement** — *A6, exception soumise au porteur (Q3)* : cases toujours, effet « ? »
   pour un glyphe jamais observé. Je m’y range : l’erreur reste explicable *après* un lancer gratuit.
6. **Tactile + souris (point 10)** : j’ajoute le **clavier** comme mode de premier rang (pas une
   rustine), parce qu’il donne l’accessibilité lecteur d’écran et des tests e2e déterministes.

---

## Dépendances

**Envers Magie (MAGIE.md)** — l’essentiel est livré (14 glyphes, politiques, encre, qualité). Reste :
- Gabarits SVG de référence (repère 0–100) intégrant les corrections du § 11.3 (Pierre : marches
  inégales ; Tenue : barre dépassante, arc sans traverser ; Feu : pointes ≤ 45° ; Bord : tige longue ;
  Tourbillon : ≥ 1,5 tour, deux gabarits).
- Comportement d’un Miroir **dans** un contour (je le lis « non lu ») et d’un glyphe superposé à un
  autre.
- Formulation courte de l’effet prévu et des « ? » (A6) pour la feuille de lecture.

**Envers Pédagogie (PEDAGOGIE.md)**
- Règles de passage N0–N4 (adoptées, § 4.3–4.4) ; indicateurs que je fournis (§ 4.4) : format et
  fréquence de journalisation.
- Épreuves à lecture voilée : quand le carnet les ouvre, pour que l’interface annonce le voile.
- Avis sur la note sonore par glyphe (aide mnémotechnique ou béquille ?).

**Envers Univers (UNIVERS.md)**
- Sous quelle forme on « relève » un patron dans le carnet (croquis, frottis, geste observé) : fixe
  l’interaction de capture.
- Texte alternatif descriptif de chaque patron (forme, jamais effet).
- Vocabulaire du jeu si Q1 = *Arpenteurs* (A16 : tracé, tracé‑type, timbre) ; thème clair (papier,
  carte) ou sombre (craie).

**Envers Prototype (PROTOTYPE.md)**
- Module pur `recognize.ts` ($Q + filtres + rotation + chiralité) testable en Vitest, sans DOM ; le
  `sampleGlyph` actuel dépend du DOM (`getTotalLength`) → précalculer les gabarits au build.
- Page `/calibration` et format JSON des tracés ; tests de propriété (ordre/sens/rotation ; sens du
  Tourbillon invariant au sens du geste).
- P0 : mesure des mm par case **sans et avec loupe** sur les 3 appareils (§ 6.3).
- Budget : décision < 30 ms p95 ; rendu du tracé à 60 i/s sur canvas avec `getCoalescedEvents`.
- Fumée e2e étendue (contour, double contour, glyphe, flèche, axe, gribouillis, clavier, timbre).

## Risques

| Risque | Proba. | Impact | Parade |
|---|---|---|---|
| Paires de MAGIE trop proches (confusion > 3 %), surtout Feu/Eau, Feu/Pierre, Tenue/Guet | haute au 1ᵉʳ jet | fort | § 11.3 ; matrice dès P1 ; redessin ; repli : ressort |
| Reconnaissance au doigt < 85 % (critère P1) | moyenne | fort (arrêt < 80 %) | gabarits personnels ; tolérances par mode ; redessin des paires |
| Glyphes écrits trop petits au doigt sur téléphone | haute | fort | loupe adaptative (≥ 30 mm), plancher 8 mm à l’écran |
| Petits écrans 320 px : case 5,1 mm | basse (parc) | moyen | repli 7×7 ou zoom permanent, décidé par la mesure P0 |
| Sens du Tourbillon mal lu (écriture en miroir) | faible | faible | mesure double § 2.4, « sens incertain » inversable, repli flèche courbe |
| Glyphe fermé grand pris pour un contour (ou l’inverse) | moyenne | moyen | règle § 3.2, avertissement, requalification au toucher |
| Groupage temporel raté (Miroir en deux barres, glyphes collés) | moyenne | moyen | attente des traits droits ; repli par partitions ; réouverture ; appui long |
| Contour à la limite des cases : sort différent de l’intention | haute | moyen | règle 50 % affichée, cases limites 40–60 % marquées, aperçu pendant le tracé |
| Dérive des gabarits personnels | basse | moyen | garde‑fou de distance ; réinitialisation |
| Rature qui efface par accident ; croix d’effacement lue Garde | moyenne | faible | bandeau Annuler 4 s ; avertissement de superposition |
| Le nettoyage rend la qualité incompréhensible | moyenne | moyen | filigrane + 3 mots + marques |
| Lancer accidentel | basse | fort (frustration) | maintien 500 ms hors grille |
| Collecte de tracés (RGPD) | certaine | faible (adultes) | Q6 : adultes volontaires, consentement écrit, anonymat, stockage hors dépôt |
| Reprise ratée après une pause (occasionnels) | moyenne | moyen | reprise visuelle § 6.6 ; tracés propres du joueur rappelés ; test § 12.3 |
| Haptique absente sur iOS | certaine | faible | jamais d’information exclusive |
| Le stabilisateur rend « net » facile | moyenne | faible | assumé (−20 % d’encre au plus, jamais une solution de plus) |

## Décisions à trancher par le porteur du projet

Déjà tranchées par le conseil (CONSEIL § 2) et retirées de ma liste : grille (A1), encre (A3, Q4),
qualité et encre du timbre (A5), lecture (A6, Q3), candidats de reconnaissance (A13), public
adulte (Q2) et données de tracés d’adultes volontaires (Q6). Restent, de mon ressort :

1. **Direction de la flèche** : (a) par la pointe dessinée ; (b) par le sens du tracé.
   **Recommandé : (a)** — visible, explicable, identique au timbre et au clavier (MAGIE l’a adopté).
2. **Critère de repli 7×7** : (a) lettre d’A1 (< 6 mm avec loupe) ; (b) deux critères, sans loupe
   pour les contours et avec loupe pour les glyphes (§ 6.3). **Recommandé : (b)**.
3. **Stabilisateur et qualité** : (a) aucun effet ; (b) plafond de qualité quand il est actif.
   **Recommandé : (a)** — c’est un outil d’accessibilité, le pénaliser rompt la promesse.
4. **Rature comme geste d’effacement** : oui (désactivable) / non. **Recommandé : oui.**
5. **Lancement** : maintien 500 ms (alternative en réglage) / tap + confirmation par défaut.
   **Recommandé : maintien**, testé au § 12.3.
6. **Annulation** : (a) par trait ; (b) par élément reconnu (PROTOTYPE H9). **Recommandé : (a)** —
   identique pour les glyphes d’un trait (12 sur 14) et permet de reprendre la 2ᵉ barre d’un Miroir.
7. **Note sonore par glyphe** : oui / non / réglage. **Recommandé : réglage, activé par défaut
   seulement en mode malvoyance**, en attendant l’avis de Pédagogie.

---

## Relecture croisée (après CONSEIL.md)

**Ce que j’ai changé** : 9×9 et repères a–i / 1–9, calculs de mm par case refaits (6,3–6,7 mm sur
téléphone), loupe **adaptative** (contour ≥ 30 mm à l’écran, ×3 max), maquettes en 9×9 (A1) ;
cases limites 40–60 % (A2) ; encre alignée sur A3 (trait nettoyé / canonique × palier) ; badge de
palier visible pendant le tracé (A4) ; « tampon » → **timbre**, qualité 0,6, encre **×1,0**, retrait
du ×1,1 (A5) ; lecture à trois niveaux, effet « ? », conséquences seulement pour les règles validées,
épreuves voilées annoncées (A6) ; jusqu’à 4 contours et double contour dans la segmentation (A7) ;
**4ᵉ type d’élément « axe »** (§ 3.4 b, A10) ; Tourbillon : une classe, deux gabarits, sens mesuré
indépendamment du sens du geste (§ 2.4, A11) ; quantités visuelles (A15) ; flèche en cases entières,
relais, ≤ 2 par contour (MAGIE § 1.5) ; effets de qualité de MAGIE § 4.5 adoptés ; estompage rendu
sur les niveaux N0–N4 de Pédagogie, qualité retirée des critères de passage ; protocole de test
recalé sur 14 glyphes, critères P1 et, après Q2, **public adulte** : corpus et tests avec adultes
volontaires seulement (moitié occasionnels, moitié réguliers, séances courtes avec reprise),
reprise après pause (§ 6.6), accessibilité recalibrée pour des adultes (dyslexie, vue qui baisse,
tremblements) sans rien retirer ; vérification glyphe par glyphe (§ 11.3).

**Contradictions restantes** :
- **A1, critère de repli** : « < 6 mm par case avec loupe » ne se déclenche jamais en pratique ; la
  vraie contrainte est le contour **sans** loupe (320 px → 5,1 mm). Proposition § 6.3, décision 2.
- **Annulation** (PROTOTYPE H9 « par élément ») contre la mienne (« par trait ») : décision 6.
- **Formes de MAGIE** : Pierre et Tenue à retoucher, paire Feu/Pierre absente de leur liste (§ 11.3).
- **Miroir dans un contour** : MAGIE ne dit pas ce qu’il fait ; je le lis « non lu ».
- **PROTOTYPE § 3.8** prévoit un « tremblé des timbres » aléatoire : inutile si la qualité timbre est
  fixée à 0,6 (A5) ; à garder seulement pour l’aspect visuel, jamais pour la mesure.
- **Pédagogie** veut la qualité hors des critères de passage, sauf N0→N1 (« ≥ moyenne ») : adopté,
  mais « moyenne » doit être chiffrée (je propose : palier « correct », q ≥ 0,35).
