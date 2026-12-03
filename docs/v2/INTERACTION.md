# Interaction, reconnaissance de tracé & accessibilité (v2)

Siège **Interaction, reconnaissance & accessibilité**. Construit sur `docs/v2/BRIEF.md`, aligné sur
les arbitrages de `docs/v2/CONSEIL.md` (A1–A16, qui font autorité) et sur les 14 glyphes de
`docs/v2/MAGIE.md` (relecture croisée en fin de document). Vocabulaire : « mode timbre » (ex‑tampon, A5).
**La « Révision du porteur » (BRIEF.md, R1–R7) fait autorité sur tout le document** ; ce qu’elle
change est résumé dans la dernière section.
Ce que je reprends du code actuel : `core/trace.ts` (rééchantillonnage, couverture/précision, borne
d’encre anti‑gribouillis B1 de `docs/QA.md`) devient le **moteur de suivi de patron** (§ 4), pas le
reconnaisseur. Ce que j’abandonne : la couleur par famille de glyphe (`ui/glyph.ts`,
`FAMILY_COLORS`) — elle **révèle la sémantique** et contredit le point 7 du brief.

Principe directeur, d’où découle presque tout le reste :

> **Rien de ce qui a un sens dans le sort ne dépend d’une information invisible sur le dessin final.**
> Ni l’ordre des traits, ni leur sens de parcours, ni la vitesse, ni la pression, ni le temps.
> Ce qui compte se voit sur la grille ; donc l’erreur est explicable après coup, sur le dessin, et
> le mode timbre, le clavier et le tracé manuel produisent des sorts identiques.
>
> Corollaire depuis R1–R3 : **ce qui est lu se nettoie (glyphe) ou se cale (contour, flèche, axe) ;
> ce qui reste brut n’est pas lu.** C’est le seul retour avant lancement, et il ne porte que sur la
> *forme* lue, jamais sur l’effet.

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
accepté avec le sens du gabarit le plus proche ; la spirale nettoyée est redessinée **dans ce
sens**, ce qui suffit à le montrer (R3 : la forme, rien d’autre), et l’appui long propose la forme
miroir. Pivot = centre de la spirale, aimanté au centre ou au coin de case le plus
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
Sceau lu (SortLu, MAGIE § 1.8) recalculé (déterministe, < 16 ms) ─► AUCUN affichage d’effet (R1) ;
seuls changent le dessin (nettoyé / calé / brut) et la jauge d’encre
```

Toutes les décisions sont prises **à la levée du doigt**, jamais pendant le trait : décider en cours
de trait fait « sauter » l’affichage sous la main, et R2 place le calage à la levée.

### 3.2 Contour : reconnaissance et calage sur la grille (R2)

Critères de reconnaissance (unité : la case, notée c) :
- Fermeture : distance entre extrémités ≤ max(0,35 c ; 8 % du périmètre). Un contour peut être fait
  de **2 à 4 traits** dont les extrémités se rejoignent à ≤ 0,35 c (on lève le doigt au milieu : ça
  arrive sans cesse sur téléphone).
- Taille : boîte englobante ≥ 1,5 c de côté (en dessous, c’est un glyphe).
- **Glyphes fermés** (Lumière, Inversion, Guet) : un trait fermé passe d’abord par le classifieur.
  Accepté comme glyphe fermé **et** centroïde dans un contour existant → glyphe ; sinon → contour.
  Un appui long le requalifie (« c’est un glyphe »).

**Calage (R2), à la levée du doigt :**
1. Cases prises : règle de MAGIE § 1.3 (≥ 50 % de l’aire, calcul entier en 1/64 c), inchangée —
   c’est elle qui décide ; le calage ne fait que la **rendre visible**.
2. Tracé calé = **frontière de l’ensemble des cases prises, le long des lignes de la grille**
   (polygone orthogonal ; une composante par groupe de cases connexes en 4‑voisinage ; les trous
   gardent leur bord intérieur).
3. Animation de 220 ms : chaque point du trait brut glisse vers le point le plus proche du tracé
   calé ; puis le brut disparaît (filigrane 15 % pendant 1 s, puis rien ; réglage pour le garder).
   `prefers-reduced-motion` : remplacement direct. Haptique 15 ms, son « accord grave » (§ 7.3).
4. Rendu : trait d’encre épais (5 px CSS), angles vifs, **aucun remplissage** des cases (R2 : pas de
   surbrillance). Le joueur lit les cases incluses en suivant le trait sur les lignes de la grille.
5. Pas d’aperçu pendant le tracé. Le trait reste libre sous le doigt ; le calage est la réponse.

Cas particuliers, tous rendus **par la forme**, sans texte :

| Situation | Ce que voit le joueur | Lu par le moteur |
|---|---|---|
| Contour ouvert (écart trop grand) | reste **brut**, en tirets | non |
| Fermé mais aucune case ≥ 50 % | reste **brut**, en tirets | non |
| Cases en deux groupes séparés (taille de guêpe) | deux polygones calés | une seule zone (MAGIE à confirmer) |
| Passe sur des cases non inscriptibles (eau courante, verre…) | la partie du trait sur ces cases reste brute et pâle (« l’encre ne prend pas ») ; le calage les exclut | cases exclues |
| Deux contours emboîtés à une case l’un de l’autre (double contour, MAGIE § 1.4) | deux polygones calés parallèles | renfort (règle à réécrire par Magie en cases : bande d’au plus 1 case) |
| Jusqu’à 4 contours (A7), chevauchants | chaque polygone calé, les chevauchements se voient | ensembles (MAGIE § 3.3) |

Appui long sur un élément brut : la **raison** de lecture, en mots de dessin seulement (« pas
fermé », « trop petit pour prendre une case », « forme non reconnue », « hors de toute zone ») —
jamais un mot d’effet (R1).

**Conséquences du calage pour Magie** (à coordonner : MAGIE.md n’a pas encore sa règle R2) :
- Cases limites (A2) : plus de liseré ni de pourcentage ; l’ambiguïté se voit au calage, et l’on
  corrige avant de lancer (annuler le trait, redessiner).
- Encre du contour : je recommande le **périmètre du tracé calé**, en bords de case (entier,
  lisible : « ce que tu vois est ce que tu paies »). C’est le « trait nettoyé » de A3 poussé au bout.
  Effet de bord à assumer ou à corriger par Magie : en métrique de bords de case, un disque et sa
  boîte coûtent pareil — la leçon d’isopérimétrie (§ 4.3 de MAGIE) change de forme (le joueur
  apprend qu’un « escalier » coûte autant que son rectangle). Option contraire : périmètre du tracé
  brut simplifié (garde l’isopérimétrie, mais le coût ne se lit plus sur le dessin). Décision 8.
- Appartenance d’un glyphe : centroïde dans le **polygone calé** (ce qu’on voit), pas dans le brut.
- Double contour, bande, renfort : à redéfinir en cases.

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

Appartenance au contour : un glyphe appartient au **plus petit** contour calé qui contient son
centroïde (MAGIE § 1.4). Glyphe hors de tout contour : **non nettoyé** (reste brut, donc non lu),
**sauf Miroir**, qui devient l’axe (§ 3.4 b). Au plus 4 glyphes par contour ; un 5ᵉ reste brut.
Règle : on ne nettoie que ce qui sera lu.

**Palier de taille (A4)** : mesuré (plus grand côté du glyphe / plus petit côté du contour calé ;
< 35 % petit, > 70 % grand, hystérésis 3 points) et transmis au moteur, mais **plus affiché** : ni
badge, ni cadres de seuil (R1 : un badge de force annoncerait un effet). La taille se voit sur le
dessin nettoyé ; ce qu’elle fait, les cours le disent (R6). Encre du glyphe = longueur canonique ×
palier (A3), jamais la longueur tracée.

### 3.4 Flèches

- Trait ouvert, longueur ≥ 1 c, courbure moyenne faible (rapport longueur/corde ≤ 1,25) **et**
  une **pointe** : deux segments courts (0,2–0,8 c) formant un angle de 30–120° à une extrémité,
  dans le même trait ou en traits séparés (groupés par la règle § 3.3).
- **La direction vient de la pointe, pas du sens du tracé.** Une flèche tracée de la pointe vers la
  queue est la même flèche. Pas de pointe → le trait reste brut (non lu).
- Pointe ≤ 40 % de la hampe : sinon c’est un « V » (risque de confusion avec Élan ∀, § 11.3).
- Paramètres (MAGIE § 1.5) : contour source (queue dans un contour ou sur son bord, ≤ 0,5 c),
  direction quantifiée à 8 (hystérésis 10°), **L = cases entières traversées hors du contour source**
  (1–8), contour cible si la pointe tombe dans un autre contour (relais). Au plus 2 flèches par
  contour.
- **Redressement (R2)**, à la levée, 220 ms : la flèche devient un segment droit dans l’une des 8
  directions, partant du **centre de la case de queue** et finissant au **centre de la L‑ième case**
  hors du contour source, pointe redessinée. Les cases traversées se lisent sur la grille (le trait
  passe par leurs centres) ; rien n’est surligné.
- Encre (A3) : longueur de la flèche redressée (L, ou L√2 en diagonale, + 1,3 c).
- Un trait droit sans pointe reste **en attente** 1,5 s (ce peut être la 1ʳᵉ barre d’un Miroir).

### 3.4 b Axe (A10)

Un groupe reconnu comme *Miroir* (« = ») dont le centroïde est hors de tout contour devient l’axe :
droite médiane entre les deux barres, orientation quantifiée H / V / ↗ / ↘ (hystérésis 10°),
position aimantée à la ligne de centres ou de bords de cases la plus proche (diagonale : point de
réseau le plus proche). Affichage (R2) : le Miroir se nettoie, et la droite calée se prolonge en
tireté sur toute la grille ; **pas** de copie reflétée en filigrane (ce serait montrer l’effet, R1).
Un seul axe : un second Miroir hors contour reste brut. Un Miroir **dans** un contour reste brut. Au clavier et en timbre : outil « axe »
qui pose directement la droite.

### 3.5 Confiance, ambiguïté, rejet

Score par classe : `s = 1 − d / d95(classe)`, où `d95` est le 95ᵉ centile des distances des tracés de
calibration de la classe à leur gabarit (§ 12). s est donc comparable entre classes.

| Cas | Condition (valeurs initiales, à calibrer) | Ce que voit le joueur | Lu par le moteur |
|---|---|---|---|
| **Accepté** | s₁ ≥ 0,55 et s₁ − s₂ ≥ 0,12 | le tracé se nettoie (§ 3.6) | oui |
| **Ambigu** | s₁ ≥ 0,55 et marge < 0,12 | tracé brut + deux petites formes propres à côté (formes seules) ; toucher l’une choisit | comme s₁ si le joueur lance sans choisir |
| **En attente** | le groupe est un préfixe plausible d’un glyphe multitrait (1ᵉʳ trait d’une croix) | tracé brut, pulsation légère 1,5 s | non tant que le groupe est ouvert |
| **Non lu** | s₁ < 0,55 ou filtre structurel vide | tracé brut en tirets (pas d’icône « ? », R1) | non |

Règles :
- **Jamais de rejet silencieux** (le brut reste visible) ; **jamais de coût** à une mauvaise
  reconnaissance avant le lancement (annulation par trait gratuite tant qu’on n’a pas lancé).
- Les alternatives montrées en cas d’ambiguïté sont prises parmi les glyphes **enseignés en cours ou
  déjà nettoyés dans un tracé du joueur** (le jeu ne lit pas le carnet, R4) ; la reconnaissance, elle, porte sur **tous** les glyphes du jeu : un joueur qui
  recopie un glyphe vu sur un mur sans l’avoir « appris » doit être reconnu. Le savoir est dans sa
  tête, pas dans un déblocage.
- Le jeu n’affiche **aucun nom, aucune couleur** de glyphe sur la grille (R3) : la confirmation est
  la forme propre, seule.
- Correction manuelle : toucher longuement un élément → « Ce n’est pas ça » → les formes candidates
  (dessinées, sans nom), triées par score. Une correction ajoute le tracé aux gabarits personnels (§ 3.7).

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

Depuis R4 et R6, deux sources, et le carnet n’en est plus une :
- **Patrons des cours** (glyphes enseignés, 7 sur 14) : rangés dans l’onglet « Cours » avec les
  sorts nommés ; en cours, le jeu pose le calque **à la bonne place et à la bonne taille** et anime
  l’ordre des traits une fois (exemple résolu) ; ensuite le joueur le pose lui‑même.
- **Glyphes trouvés** (7 sur 14) : ils restent **dans le monde** (mur, borne, geste d’un personnage).
  Rien n’est consigné automatiquement (R4). Le joueur les **relève à la main** dans son carnet, ou
  les essaie directement sur la grille. Le relevé est un vrai geste d’apprentissage, pas une corvée :
  la forme passe par la main une première fois.

Poser un patron de cours sur la grille comme calque fantôme :

1. Glisser la vignette de l’onglet Cours sur la grille (ou la toucher puis toucher une case : placement
   « armé », même interaction au doigt, à la souris et au clavier, cf. QA § 5.1).
2. Ajuster : poignées d’angle (taille), poignée ronde (rotation, crans de 45° avec aimantation,
   libre en maintenant Maj ou deux doigts), glisser au centre (position). Pincer à deux doigts sur
   le calque = taille + rotation ensemble.
3. Le calque ne montre que sa forme (pas de cases, pas d’effet).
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

Pédagogie fixe les niveaux et leurs règles de passage (A25 « à revoir » depuis R4/R6 : l’aide est
celle des cours et des patrons) ; je fixe leur rendu. Il ne s’applique qu’aux glyphes **enseignés** ;
pour un glyphe trouvé, il n’y a pas de patron fourni par le jeu.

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
hésitation (délai entre l’entrée sur la grille et le premier trait), nombre d’annulations avant
lancement (il n’y a plus de lecture à consulter, R1).
La qualité se voit ailleurs : rabais d’encre « net » et filigrane du tracé brut.

## 4 b. Carnet : bloc‑notes libre (R4)

Le carnet est **à la joueuse et au joueur**. Le jeu ne le lit pas, ne le juge pas, n’y écrit rien
(R4) : pas de pages créées par le jeu, pas d’observations, pas d’hypothèses à valider, pas de
reconnaissance de forme ni de calage dans le carnet (un glyphe dessiné dans le carnet **ne se
nettoie pas** : sinon le joueur croirait que le carnet « compte »).

### Interaction (téléphone portrait d’abord)

- **Ouverture** : bouton « Carnet » de la barre d’outils, ou glisser du bord bas vers le haut. Deux
  hauteurs : **demi‑feuille** (55 % de l’écran, la grille reste visible au‑dessus, réduite et non
  dessinable) pour consulter ses notes en traçant ; **plein écran** (glisser encore) pour écrire.
  Fermer : glisser vers le bas, ou toucher la grille.
- **Pages** : libres, illimitées, défilement horizontal d’une page à l’autre ; « + » ajoute une page
  à la fin ; vue « toutes les pages » en vignettes (appui long sur l’en‑tête), titre libre par page,
  réordonner par glisser. Page = format portrait, zoom ×1 à ×4.
- **Outils** (bandeau en bas de la feuille, 6 boutons ≥ 44 px) :

| Outil | Geste | Détail |
|---|---|---|
| Plume | un doigt / stylet | 2 épaisseurs, encre + 2 couleurs libres (c’est le carnet du joueur : la couleur y est permise, elle n’est jamais celle du jeu) ; même lissage et même rejet de paume que la grille, stabilisateur commun |
| Texte | toucher un endroit | zone de texte, clavier du téléphone (dictée vocale incluse) ; police réglable |
| Gomme | toucher un trait | efface le trait entier (comme sur la grille) |
| Sélection | lasso | déplacer, redimensionner, supprimer un groupe (dessin, texte, tracé collé) |
| **Coller un tracé** | toucher, puis choisir | ouvre l’historique des tracés (ci‑dessous) ; le tracé choisi est posé au centre de la page, sélectionné, prêt à déplacer |
| Annuler / rétablir | boutons, tap deux doigts | illimité dans la session de carnet |

- Deux doigts : déplacer / zoomer la page (même convention que la grille, § 6.2).

### Coller une copie d’un tracé (le seul outil factuel)

- **Historique des tracés** : le sceau en cours et les 50 derniers sceaux **lancés**, en vignettes
  datées par scène, le plus récent d’abord.
- Ce qui est collé : **le dessin tel que le joueur l’a tracé** (traits bruts, vectoriels, à
  l’échelle), sur un fond de grille fine pour garder la position ; **pas** la scène, pas le résultat,
  pas la version nettoyée par défaut (la version nettoyée est déjà une lecture du jeu, même sans
  effet ; décision 9). Aucune légende automatique : ni date d’effet, ni « réussi/raté ».
- Collé, c’est un objet du carnet comme un autre : on peut le recadrer au lasso, l’annoter, le
  dupliquer.
- Raccourci : appui long sur la grille → « Copier ce tracé dans le carnet » ; après un lancer,
  bandeau de 10 s (§ 6.5).

### Persistance et accessibilité

- Sauvegarde à chaque trait, locale, dans la sauvegarde de partie ; jamais touché par « Recommencer
  la scène ». Export d’une page en image (partage entre adultes) : optionnel, P4 ou plus tard.
- Pour qui ne peut pas dessiner : tout le carnet fonctionne au texte et aux tracés collés (qui
  peuvent venir du mode timbre).
- Taille : vecteurs simplifiés (Douglas–Peucker ε = 0,5 px), ~2 ko par page dessinée, 1 Mo pour 500
  pages : sans souci en stockage local.

---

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
Avant lancement, **seule la jauge d’encre** reflète le rabais « net » (c’est un coût, pas un effet) ;
la perte de force d’un tracé tremblé n’est jamais annoncée (R1). Les marques de qualité (trois mots,
§ 5.2) restent consultables à la demande, en mots de dessin uniquement.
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

**Téléphone en portrait d’abord (R7)** :
- Portrait (référence de conception) : bandeau haut (menu ⋯, jauge d’encre) ; grille 9×9 pleine
  largeur ; barre d’outils sous la grille (annuler, rétablir, gomme, patron, carnet) ; **bouton
  Lancer** en bas à droite, zone du pouce, à ≥ 16 mm de tout outil (§ 6.5). Pas de panneau de lecture
  (R1) : la grille et le dessin sont tout l’écran utile.
- Le carnet s’ouvre en **feuille** par‑dessus le bas de l’écran (§ 4 b), la grille restant visible
  en haut.
- Paysage : pris en charge, non optimisé (grille à gauche, outils et carnet à droite).
- Tablette / bureau ≥ 900 px : carnet ouvert en colonne à droite, grille centrale.
- Pas de rotation d’écran forcée ; la grille garde son orientation (nord en haut) dans les deux
  modes : une flèche « vers le nord » ne doit pas changer de sens en tournant le téléphone.

### 6.4 Annuler, effacer, corriger

- **Annuler / rétablir** : par trait (pas par élément : un glyphe à 3 traits s’annule en 3 fois, ce
  qui permet de corriger la barre ratée). Boutons ↶ ↷, Ctrl+Z / Ctrl+Maj+Z, tap deux doigts.
  Illimité **avant** lancement ; l’encre est intégralement rendue. **Après lancement, rien ne
  s’annule** (R5) : seul « Recommencer la scène » (§ 6.5) remet tout à zéro.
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

### 6.5 Lancement irréversible et « Recommencer la scène » (R1, R5)

Il n’y a plus de lecture avant lancement (R1) : ni cases surlignées, ni effet, ni « ? », ni
avertissement de sens. Avant de lancer, le joueur voit **son dessin tel que le jeu l’a lu** (nettoyé,
calé, ou resté brut) et la jauge d’encre. C’est tout.

Comme le lancer est irréversible (R5), le geste doit être **volontaire** et **protégé** :
- **Maintenir « Lancer » 800 ms** (anneau qui se remplit, petit tic haptique au début, 30 ms à la
  fin). Relâcher avant la fin annule, sans rien dépenser. 800 ms plutôt que 500 ms : un appui
  accidentel dure < 300 ms, un appui « pour voir » ~500 ms.
- Le bouton est **inactif tant qu’un doigt touche la grille et 400 ms après la dernière levée** :
  impossible de lancer avec la paume ou le deuxième doigt pendant un tracé.
- S’il reste des éléments bruts (non lus), l’anneau dure 1,2 s et ces éléments pulsent une fois :
  rappel de **forme** (« ceci ne sera pas lu »), sans un mot d’effet.
- Alternatives (réglage, pour qui ne peut pas maintenir) : toucher → feuille de confirmation plein
  écran « Lancer ce sort ? Ce sera définitif. » avec « Lancer » et « Pas encore » séparés de ≥ 20 mm ;
  au clavier, `Entrée` puis `Entrée` dans les 3 s sur la confirmation.
- Pendant la résolution (animation de l’effet sur la carte), la grille est verrouillée ; puis le sceau
  s’efface, l’encre est dépensée. Un bandeau propose 10 s « Copier ce tracé dans le carnet » (R4) ;
  le tracé reste de toute façon dans l’historique des tracés (§ 4 b).
- **Recommencer la scène** : menu ⋯ → « Recommencer la scène » → confirmation (« Feuille vierge,
  encre rendue, la scène revient à son début »). Toujours disponible ; mis en avant (bouton visible
  dans la barre) quand la jauge d’encre est vide, pour ne jamais rester bloqué. Le carnet n’est
  jamais touché par un recommencement.

### 6.6 Sessions courtes et reprise (public adulte, Q2)

Sessions visées de 10–20 min (CONSEIL § 2 bis). L’interface doit donc **se quitter à tout moment**
et **se reprendre sans relecture** :
- Sauvegarde continue du sceau en cours (chaque levée de doigt) ; on reprend la grille telle quelle,
  traits bruts et filigranes compris.
- **Écran de reprise** (après ≥ 1 jour d’absence, 1 seule vue, passable) : « Là où tu en étais » —
  uniquement des choses que le joueur a faites ou que le jeu lui a enseignées, sans interprétation :
  (1) la **dernière page de son carnet** ouverte, telle quelle ; (2) ses **3 derniers sorts lancés**,
  rejoués en accéléré (3 s chacun) avec leur résultat sur la carte, comme il les a vus ; (3) les
  **cours suivis** (sorts nommés et glyphes enseignés, R6). Pas d’hypothèses validées (il n’y en a
  plus, R4), pas de liste de glyphes trouvés, aucun nom ni effet ajouté.
- Premier tracé après une absence de > 14 jours : le calque redescend d’un niveau pour ce seul tracé
  (règle de Pédagogie), sans message.
- Les réglages (stabilisateur, lancement, loupe) et les gabarits personnels sont retrouvés tels quels.
- Fin de session : le bouton « Pause » referme proprement sur l’état courant ; aucune perte, aucune
  pénalité à quitter au milieu d’une énigme.

---

## 7. Retours et lisibilité

### 7.1 Visuel

- **Trois états, codés par la forme** (WCAG 1.4.1 : la couleur ne fait que doubler) : *brut* (trait
  du doigt, en tirets s’il est terminé et non lu), *nettoyé* (glyphe redessiné, R3), *calé* (contour
  sur les lignes de la grille, flèche redressée, axe sur une ligne, R2). Une seule couleur d’encre
  pour tous les glyphes : jamais de couleur par glyphe ou par famille (R3).
- Aucune case n’est jamais remplie, hachurée ou surlignée (R2), ni avant ni pendant le tracé. Après
  le lancer, c’est **le monde** qui change (l’effet sur la carte), pas un calque d’interface.
- Repères de grille : lettres a–i en colonnes, chiffres 1–9 en lignes (comme MAGIE.md), sur deux
  bords, désactivables ; case centrale e5 marquée d’un petit repère (A1). En 7×7 : a–g / 1–7.
- Contrastes : lignes de grille ≥ 3:1 contre le fond (WCAG 1.4.11) — elles portent maintenant le
  sens du contour calé, elles doivent rester lisibles **sous** l’encre ; 1 px (2 px en contraste
  élevé) contre 5 px pour le contour calé ; encre ≥ 7:1.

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
- **Signature sonore par type d’élément** : contour calé (accord grave), glyphe nettoyé (note
  claire, **la même pour tous les glyphes** : une note par glyphe serait une couleur sonore, R3),
  flèche redressée (glissando, panoramique selon la direction), resté brut (petit son mat).
- Lancement : son distinct, jamais réutilisé ailleurs.

### 7.4 Haptique

`navigator.vibrate` : 8 ms à l’acceptation d’un glyphe, 15 ms à la fermeture d’un contour,
2 × 8 ms pour un élément resté brut, tic au début et 30 ms à la fin du maintien de Lancer. **Indisponible sur iOS Safari** :
l’haptique ne porte jamais d’information exclusive. Réglage on/off.

---

## 8. Accessibilité

Ce qu’on peut raisonnablement promettre pour un jeu dont le cœur est le dessin :

| Public | Niveau visé | Moyens |
|---|---|---|
| Motricité réduite, fatigue | **complet** | mode timbre (§ 9) ; maintien de Lancer remplaçable ; pas de chronomètre dans le tracé ; cibles ≥ 44 px CSS (≥ 9 mm) ; aucune action à double geste obligatoire |
| Tremblements | **complet** | stabilisateur « à corde » réglable 0–40 px (le pinceau suit le doigt avec retard, absorbant le tremblement) ; lissage renforcé ; rature désactivable ; régularité calculée **après** stabilisateur (non pénalisant) |
| Dyspraxie | **complet** | ordre et sens des traits libres ; multitrait ; patron complet toujours disponible avec chevrons d’ordre suggéré ; tolérances élargies (réglage « reconnaissance tolérante » : seuil 0,45 au lieu de 0,55) ; timbre |
| Malvoyance | **bon** | zoom ×3 ; épaisseurs ×1,5 ; thème contraste élevé ; description textuelle du dessin lu (§ 8.2) ; sons par type ; repères de grille |
| Lecteur d’écran, cécité | **partiel, assumé** | jouable au clavier en mode timbre avec description vocale du dessin ; les **formes** des glyphes restent un savoir visuel (description verbale possible, voir ci‑dessous) |
| Daltonisme | **complet** | § 7.2 |
| Dyslexie, fatigue de lecture | **bon** | aucun texte nécessaire pour tracer ni lancer ; synthèse vocale du navigateur en option ; police et interlignage réglables ; aucun texte obligatoire pour tracer |
| Joueurs occasionnels, retour après pause | **complet** | sessions courtes et reprise visuelle (§ 6.6) ; aucune action chronométrée ; tout réglage retrouvé tel quel |
| Troubles de l’attention | **bon** | pas d’animation d’interface non sollicitée ; `prefers-reduced-motion` respecté ; écran de tracé sans panneau annexe |

### 8.1 Clavier (tous publics, et lecteur d’écran)

La grille est un `role="grid"` de 81 cellules (9×9), curseur aux flèches, position annoncée (« c4,
dans la zone 1 »).
- **Contour au clavier** : `C` démarre un contour à la case du curseur ; les flèches ajoutent des
  sommets ; Entrée ferme. Le contour suit les bords de cases (exactement rastérisé).
- **Glyphe** : `G` ouvre la palette des timbres (§ 9.1, numérotées dans l’ordre de découverte),
  chiffre pour choisir, flèches pour placer, `+`/`−` taille (3 paliers), `R` / `Maj+R` : orientation
  (axe : 4 crans ; Tourbillon : inverse le sens).
- **Flèche** : `F` à la case de départ, flèches pour orienter et allonger (cases entières), Entrée.
- **Axe** : `A` à une ligne de la grille, flèches pour orienter (H, V, diagonales) et déplacer par
  demi‑case, Entrée.
- `Suppr` supprime l’élément sous le curseur, `Ctrl+Z` annule (avant lancement), `D` décrit le
  dessin à voix haute (région `aria-live`), `Entrée` puis `Entrée` lance (§ 6.5), `N` ouvre le carnet.
- Qualité des éléments posés au clavier = qualité timbre (§ 9) : mêmes règles, mêmes sorts.

### 8.2 Lecteur d’écran : honnêteté

- Le lecteur d’écran reçoit **la même chose que l’œil, pas plus** (R1) : la **description du dessin
  lu**. « Contour calé : 6 cases, de b3 à c5. Dedans : une forme en vague, moyenne ; une forme en
  croix, petite. Flèche redressée : depuis c4 vers l’est, 3 cases. Un trait resté brut en c7. »
  Les cases d’un contour calé sont annoncées parce qu’un voyant les lit sur la grille (R2 : c’est
  le dessin, pas une surbrillance). Les glyphes sont décrits par **leur forme** (« vague »,
  « croix », « spirale horaire ») — jamais par un nom du jeu ni par un nom tiré du carnet (le jeu ne
  le lit pas, R4).
- Les glyphes trouvés dans le monde ont un **texte alternatif descriptif de forme** (« une spirale
  qui tourne deux fois ») rédigé par Univers, sans dire ce qu’ils font.
- Carnet : le texte du carnet est accessible normalement (champ de texte) ; les dessins du carnet
  n’ont pas de description automatique (le jeu ne les lit pas) — le joueur peut les légender.
- On ne promet pas le tracé libre en non‑voyant. On promet : tout sort constructible au tracé est
  constructible au clavier, avec la même description.

### 8.3 Réglages (écran unique, regroupés)

Entrée : stabilisateur (0–40 px), lissage (bas/moyen/fort), reconnaissance tolérante, dessiner au
doigt avec un stylet, rature on/off, loupe d’écriture on/off. Lancement : maintien / tap + confirmation
/ double Entrée. Affichage : thème, contraste élevé, épaisseur des traits, filigrane du tracé brut
(glyphe et contour),
notes de qualité en nombres. Sons et haptique : séparés. Grille : repères a–i / 1–9 on/off. Patrons : temps avant l’amorce
(6 / 12 / 20 s).
Les réglages d’accessibilité **ne sont jamais présentés comme une difficulté** et n’ont aucun effet
sur la progression ou les succès.

---

## 9. Mode timbre (ex‑« tampon », arbitrage A5)

### 9.1 Interaction

- Palette en bandeau : les glyphes **enseignés en cours** et les glyphes **trouvés** dès que le
  joueur les a eus à l’écran dans le monde (sinon un joueur qui ne peut pas tracer ne pourrait jamais
  essayer un glyphe trouvé), dans l’ordre de découverte, **formes seules** : pas de nom, pas de
  famille, pas de couleur, pas d’effet (R1, R3). Le savoir reste à avoir.
- **Contours** : deux outils, calés par construction (R2) — rectangle (glisser d’une case à l’autre)
  et polygone de grille (toucher des points de la grille, toucher le premier pour fermer ; seuls les
  bords de case sont permis, comme le résultat d’un calage). L’ellipse disparaît : calée, elle ne
  serait qu’un polygone. Le joueur fixe forme, position et taille de la zone **comme au tracé**.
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
  porte son origine (tracé / timbre) dans la description pour lecteur d’écran.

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

## 10. Maquettes (texte) — téléphone portrait (R7)

### 10.1 Tracé sur grille (≈ 390×844, grille 9×9, case ≈ 6,7 mm)

```
┌─────────────────────────────────────┐
│ ⋯              Encre ━━━━━━━━┄┄┄    │  ← menu (recommencer la scène), jauge d’encre
├─────────────────────────────────────┤
│   a   b   c   d   e   f   g   h   i │
│ 1 ┼───┼───┼───┼───┼───┼───┼───┼───┼ │
│ 2 ┼───┼───┼───┼───┼───┼───┼───┼───┼ │
│ 3 ┼───┏━━━━━━━┓───┼───┼───┼───┼───┼ │   ┏━┓ contour CALÉ sur les lignes
│ 4 ┼───┃ ∿∿    ┃━━━━━━━━━━━━━━━━▶ ─┼ │       (aucune case remplie)
│ 5 ┼───┃    ✕  ┃───┼───╋───┼───┼───┼ │   ∿∿ ✕ glyphes NETTOYÉS (forme seule)
│ 6 ┼───┗━━━━━━━┛───┼───┼───┼───┼───┼ │   ━▶ flèche REDRESSÉE, centre à centre
│ 7 ┼───┼── ╌╌╌ ┼───┼───┼───┼───┼───┼ │   ╌╌╌ trait resté BRUT (non lu)
│ 8 ┼───┼───┼───┼───┼───┼───┼───┼───┼ │   ╋  repère de la case centrale e5
│ 9 ┼───┼───┼───┼───┼───┼───┼───┼───┼ │
├─────────────────────────────────────┤
│  ↶   ↷   ⌫   ▦ patron   ▤ carnet    │
│                          ╭───────╮  │
│                          │ ◯ LANCER│ │  ← maintenir 800 ms ; inactif pendant
│                          ╰───────╯  │     un tracé et 400 ms après
└─────────────────────────────────────┘
```

Rien d’autre avant le lancement : pas de feuille de lecture, pas d’effet, pas de case surlignée (R1,
R2). Loupe d’écriture : quand le contour b3–c5 se cale, la vue zoome ×2 sur lui pour écrire.

### 10.2 Lancement, puis après

```
 maintien en cours            après le lancer                  menu ⋯
┌───────────────────┐   ┌───────────────────────────┐   ┌───────────────────────────┐
│ (grille inchangée)│   │ (la CARTE change : effet  │   │ Recommencer la scène      │
│                   │   │  animé sur le terrain ;   │   │  Feuille vierge, encre    │
│ éléments bruts :  │   │  le sceau s’efface)       │   │  rendue, la scène revient │
│ pulsent une fois  │   │                           │   │  à son début.             │
│        ╭───────╮  │   │ ┌───────────────────────┐ │   │   [Annuler] [Recommencer] │
│        │ ◔ 60 %│  │   │ │ Copier ce tracé dans  │ │   │ Réglages                  │
│        ╰───────╯  │   │ │ le carnet       10 s  │ │   │ Quitter (pause)           │
│ relâcher = annuler│   │ └───────────────────────┘ │   └───────────────────────────┘
└───────────────────┘   └───────────────────────────┘
```

### 10.3 Carnet en demi‑feuille

```
┌─────────────────────────────────────┐
│ (grille réduite, visible, inactive) │
│   ┏━━━┓ ∿∿ ━━▶                      │
├──────────── ─── ────────────────────┤  ← poignée : glisser = plein écran / fermer
│ ◂  Page 4 · « le moulin »   ⋯    ▸  │
│ ┌─────────────────────────────────┐ │
│ │  (dessin libre du joueur :      │ │
│ │   relevé du signe du mur)       │ │
│ │       ~spirale~   → la roue a   │ │
│ │                     tourné ?!   │ │
│ │  ┌ tracé collé (brut) ┐          │ │
│ │  │ ┏━━┓ ✕    ━━▶      │ ← mardi  │ │
│ │  └────────────────────┘          │ │
│ └─────────────────────────────────┘ │
│  ✎ plume  T texte  ⌫ gomme  ◌ lasso │
│  ⧉ coller un tracé   ↶  ↷           │
└─────────────────────────────────────┘
```

Tout ce qui est dans la page a été écrit, dessiné ou collé par le joueur. Le jeu n’y ajoute rien.

### 10.4 Mode timbre

```
┌─────────────────────────────────────┐
│   a   b   c   d   e   f   g   h   i │
│ 3 ┼───┏━━━━━━━┓───┼───┼───┼───┼───┼ │
│ 4 ┼───┃ ∿∿    ┃━━━━━━━━━━━━━━━━▶ ─┼ │  ━▶ flèche glissée, cases entières
│ 5 ┼───┃  [✕]  ┃───┼───┼───┼───┼───┼ │  [✕] timbre sélectionné : ◰ taille 3 crans
│ 6 ┼───┗━━━━━━━┛───┼───┼───┼───┼───┼ │      (pas de rotation : elle ne compte pas)
│ ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌ │  ╌ axe (outil Axe), sans copie reflétée
├─────────────────────────────────────┤
│ Contour : ▭ rectangle  ⬚ polygone    │  ← calés par construction (R2)
│ Formes : ∿∿  ✕  ⌇  ◌  ⋯  ▸           │  ← formes seules, ordre de découverte
│ Flèche : ➚     Axe : ╌               │
│                          ◯ LANCER    │
└─────────────────────────────────────┘
```

### 10.5 Reprise après une pause (« Là où tu en étais »)

```
┌─────────────────────────────────────┐
│ Là où tu en étais — Val‑Croisé      │
│ ┌ Ta dernière page de carnet ─────┐ │
│ │ (la page telle quelle)          │ │
│ └─────────────────────────────────┘ │
│ Tes derniers sorts   ▶ ▶ ▶ (3 s ch.)│
│ Cours suivis : 3 (Le Gué, la Haie…) │
│        [Reprendre]   [Carnet]       │
└─────────────────────────────────────┘
```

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
| Erreur de case de contour (case calée ≠ case voulue, hors cases à 40–60 %) | < 2 % des cases | ≥ 5 % |
| Contours redessinés parce que le calage surprend | < 1 pour 5 contours | > 1 pour 3 |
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
connu en < 2 min). Observer : **lancers accidentels (cible 0, critère bloquant : le lancer est
irréversible)**, lancers « avant d’avoir fini » regrettés, découverte de « Recommencer la scène »
quand l’encre manque (cible 6/6 sans aide), découverte du geste deux doigts (≥ 4/6 sans aide, sinon
tutoriel), compréhension du **brut = non lu** (le joueur sait‑il quoi faire ?), compréhension du
**calage** (demander, avant le lancer, « quelles cases ton contour prend‑il ? » : ≥ 90 % de
réponses justes), usage spontané du carnet et de « coller un tracé », écart occasionnels / réguliers (si les occasionnels ratent deux
fois plus la reconnaissance, les tolérances sont réglées sur les réguliers). Répéter à chaque palier
de prototype.

---

## 13. Désaccords et précisions sur le brief (état après arbitrage et révision R1–R7)

1. **Encre** — *réglé par A3* : glyphes à la longueur canonique × palier ; contour et flèche au trait
   nettoyé. Depuis R2, le « trait nettoyé » du contour peut être **le tracé calé** (décision 8).
2. **« Le glyphe se nettoie »** et **« qualité continue »** tirent en sens inverse : un nettoyage
   total cache l’imperfection que la qualité mesure. D’où le filigrane du tracé brut (§ 3.6),
   réglable.
3. **Mode timbre** — *réglé par A5* : 0,6, encre ×1,0 ; aucun contenu n’exige plus de 0,6.
4. **Grille** — *réglé par A1* : 9×9 + loupe d’écriture ; repli 7×7 ; critère à préciser (§ 6.3).
5. **Lecture avant lancement** — *supprimée par R1*. Je m’y range, avec une réserve d’interface :
   sans lecture, l’erreur de *forme* doit être impossible à manquer avant le lancer (d’où calage,
   nettoyage et brut visibles, § 3) et l’erreur de *sens* s’apprend au lancer, irréversible (R5) —
   ce qui rend le lancement protégé (§ 6.5) et « Recommencer la scène » indispensables.
6. **Tactile + souris (point 10)** : j’ajoute le **clavier** comme mode de premier rang (pas une
   rustine), parce qu’il donne l’accessibilité lecteur d’écran et des tests e2e déterministes.

---

## Dépendances

**Envers Magie (MAGIE.md)** — l’essentiel est livré (14 glyphes, politiques, encre, qualité). Reste :
- Gabarits SVG de référence (repère 0–100) intégrant les corrections du § 11.3 (Pierre : marches
  inégales ; Tenue : barre dépassante, arc sans traverser ; Feu : pointes ≤ 45° ; Bord : tige longue ;
  Tourbillon : ≥ 1,5 tour, deux gabarits).
- Comportement d’un Miroir **dans** un contour (je le laisse brut) et d’un glyphe superposé à un
  autre.
- **Règle de calage (R2)** écrite dans MAGIE.md et cohérente avec § 3.2 : cases à ≥ 50 % → frontière
  sur les lignes ; encre du contour (périmètre calé ou brut simplifié, décision 8) ; zone en
  plusieurs morceaux ; double contour redéfini en cases ; recalcul des coûts de référence (§ 4.2 de
  MAGIE) si l’encre devient le périmètre calé.

**Envers Pédagogie (PEDAGOGIE.md)**
- Règles de passage N0–N4 (adoptées, § 4.3–4.4) ; indicateurs que je fournis (§ 4.4) : format et
  fréquence de journalisation.
- Ce qui fait reculer l’aide depuis R4/R6 (A25 à revoir) : cours et patrons, pas le carnet.
- Ce que les cours montrent exactement d’un glyphe enseigné (R6) et où l’on retrouve un cours suivi
  (onglet Cours, écran de reprise).

**Envers Univers (UNIVERS.md)**
- Où et comment les glyphes trouvés apparaissent dans le monde (mur, borne, geste), assez grands et
  nets sur un téléphone pour être relevés à la main dans le carnet.
- Texte alternatif descriptif de chaque patron (forme, jamais effet).
- Vocabulaire du jeu (*Arpenteurs*, R7 ; A16 : tracé, tracé‑type, timbre, carnet) ; thème clair
  (papier, carte) par défaut, sombre en option.

**Envers Prototype (PROTOTYPE.md)**
- Module pur `recognize.ts` ($Q + filtres + rotation + chiralité) testable en Vitest, sans DOM ; le
  `sampleGlyph` actuel dépend du DOM (`getTotalLength`) → précalculer les gabarits au build.
- Page `/calibration` et format JSON des tracés ; tests de propriété (ordre/sens/rotation ; sens du
  Tourbillon invariant au sens du geste).
- P0 : mesure des mm par case **sans et avec loupe** sur les 3 appareils (§ 6.3).
- Budget : décision < 30 ms p95 ; rendu du tracé à 60 i/s sur canvas avec `getCoalescedEvents`.
- Fumée e2e étendue (contour calé, double contour, glyphe nettoyé, flèche redressée, axe,
  gribouillis, clavier, timbre, maintien de Lancer interrompu = rien dépensé, recommencer la scène,
  carnet : coller un tracé).
- Carnet : stockage vectoriel des pages, historique des 50 derniers sceaux.

## Risques

| Risque | Proba. | Impact | Parade |
|---|---|---|---|
| Paires de MAGIE trop proches (confusion > 3 %), surtout Feu/Eau, Feu/Pierre, Tenue/Guet | haute au 1ᵉʳ jet | fort | § 11.3 ; matrice dès P1 ; redessin ; repli : ressort |
| Reconnaissance au doigt < 85 % (critère P1) | moyenne | fort (arrêt < 80 %) | gabarits personnels ; tolérances par mode ; redessin des paires |
| Glyphes écrits trop petits au doigt sur téléphone | haute | fort | loupe adaptative (≥ 30 mm), plancher 8 mm à l’écran |
| Petits écrans 320 px : case 5,1 mm | basse (parc) | moyen | repli 7×7 ou zoom permanent, décidé par la mesure P0 |
| Sens du Tourbillon mal lu (écriture en miroir) | faible | moyen (irréversible) | mesure double § 2.4 ; spirale nettoyée dans le sens lu ; repli flèche courbe |
| Glyphe fermé grand pris pour un contour (ou l’inverse) | moyenne | moyen | règle § 3.2 ; le calage ou le nettoyage le montre ; requalification à l’appui long |
| Groupage temporel raté (Miroir en deux barres, glyphes collés) | moyenne | moyen | attente des traits droits ; repli par partitions ; réouverture ; appui long |
| Contour à la limite des cases : calage différent de l’intention | haute | moyen | le calage le montre avant le lancer ; annuler + redessiner ; option « pousser un bord » (décision 10) |
| Sans lecture, le joueur lance un sort mal formé sans le voir | moyenne | fort (irréversible) | brut = non lu, éléments bruts qui pulsent au lancement, anneau rallongé |
| Frustration de l’irréversible (une erreur de sens coûte la scène) | moyenne | fort | « Recommencer la scène » toujours là ; terrain d’entraînement (R6) ; lancement protégé |
| Le carnet reste vide (personne ne prend de notes sur téléphone) | moyenne | moyen | demi‑feuille consultable pendant le tracé ; « coller un tracé » en un geste ; mesure § 12.3 |
| Dérive des gabarits personnels | basse | moyen | garde‑fou de distance ; réinitialisation |
| Rature qui efface par accident ; croix d’effacement lue Garde | moyenne | faible | bandeau Annuler 4 s ; avertissement de superposition |
| Le nettoyage rend la qualité incompréhensible | moyenne | moyen | filigrane + 3 mots + marques |
| Lancer accidentel | basse | **très fort** (irréversible, R5) | maintien 800 ms, inactif pendant le tracé, zone du pouce séparée |
| Collecte de tracés (RGPD) | certaine | faible (adultes) | Q6 : adultes volontaires, consentement écrit, anonymat, stockage hors dépôt |
| Reprise ratée après une pause (occasionnels) | moyenne | moyen | écran « Là où tu en étais » (§ 6.6) : carnet, derniers sorts, cours ; test § 12.3 |
| Haptique absente sur iOS | certaine | faible | jamais d’information exclusive |
| Le stabilisateur rend « net » facile | moyenne | faible | assumé (−20 % d’encre au plus, jamais une solution de plus) |

## Décisions à trancher par le porteur du projet

Déjà tranchées par le conseil (CONSEIL § 2) ou par la révision du porteur (R1–R7) et retirées de ma
liste : grille (A1), encre des glyphes (A3, Q4), timbre (A5), lecture avant lancement (supprimée,
R1), candidats de reconnaissance (A13), public adulte et téléphone (R7, Q2), données d’adultes
volontaires (Q6), note sonore par glyphe (abandonnée : ce serait une couleur sonore, R3). Restent :

1. **Direction de la flèche** : (a) par la pointe dessinée ; (b) par le sens du tracé.
   **Recommandé : (a)** — visible, explicable, identique au timbre et au clavier (MAGIE l’a adopté).
2. **Critère de repli 7×7** : (a) lettre d’A1 (< 6 mm avec loupe) ; (b) deux critères, sans loupe
   pour les contours et avec loupe pour les glyphes (§ 6.3). **Recommandé : (b)**.
3. **Stabilisateur et qualité** : (a) aucun effet ; (b) plafond de qualité quand il est actif.
   **Recommandé : (a)** — c’est un outil d’accessibilité, le pénaliser rompt la promesse.
4. **Rature comme geste d’effacement** : oui (désactivable) / non. **Recommandé : oui.**
5. **Geste de lancement** (irréversible) : (a) maintien 800 ms ; (b) glisser pour lancer ; (c) toucher
   + confirmation. **Recommandé : (a)** par défaut, (c) en réglage ; (b) écarté (conflit avec le
   tracé et les gestes deux doigts).
6. **Annulation** : (a) par trait ; (b) par élément reconnu (PROTOTYPE H9). **Recommandé : (a)**.
7. **Filigrane du tracé brut sous un glyphe nettoyé** : (a) visible par défaut ; (b) caché par
   défaut. **Recommandé : (b) au‑delà des cours**, (a) en réglage : R3 veut une confirmation nette.
8. **Encre du contour depuis R2** : (a) périmètre du tracé calé (en bords de case) ; (b) périmètre du
   tracé brut simplifié. **Recommandé : (a)** (on paie ce qu’on voit) ; à arbitrer avec Magie car
   cela change l’isopérimétrie.
9. **Ce que colle « coller un tracé »** : (a) le dessin brut ; (b) la version nettoyée et calée ;
   (c) au choix. **Recommandé : (a)** (R4 « tel quel ») ; (c) si les testeurs le demandent.
10. **Corriger un calage sans redessiner** (« pousser un bord » d’une case) : oui / non.
    **Recommandé : non au prototype**, à rouvrir si la mesure « contours redessinés » (§ 12.1)
    dépasse la cible.

---

## Relecture croisée (après CONSEIL.md) — historique, en partie remplacé par la révision R1–R7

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

---

## Révision R1–R7 (porteur du projet) — ce que ce document applique

| Règle | Ce qui change ici |
|---|---|
| **R1** aucun aperçu de l’effet | Panneau de lecture supprimé (§ 6.5, maquette 10.2 remplacée) ; plus de « ? », de badge de force, de copie reflétée de l’axe, de flèche de rotation, de message de qualité sur la force ; lecteur d’écran : description du **dessin** seulement (§ 8.2). Seul retour : la forme lue (corollaire en tête de document) et la jauge d’encre. |
| **R2** pas de surbrillance, calage | § 3.2 réécrit : calage à la levée sur la frontière des cases à ≥ 50 % (règle de MAGIE inchangée), animation 220 ms, aucune case remplie, plus de cases limites affichées ; flèche redressée centre à centre (§ 3.4), axe calé (§ 3.4 b) ; contours du timbre calés par construction, ellipse retirée (§ 9.1). Ce qui n’est pas lu reste **brut**. |
| **R3** nettoyage sans nom ni couleur | § 3.6 conservé ; une seule couleur d’encre ; plus de note sonore par glyphe ; alternatives d’ambiguïté et timbres en formes seules ; glyphe hors zone non nettoyé (« on ne nettoie que ce qui sera lu »). |
| **R4** carnet libre | Nouveau § 4 b (plume, texte, gomme, lasso, pages libres, **coller un tracé** brut depuis l’historique), maquette 10.3 ; le carnet n’est ni lu ni reconnu ; tout ce qui touchait validation, pages du jeu, hypothèses, noms donnés retiré (§ 3.5, 6.6, 8.2, 9.1) ; patrons trouvés non consignés automatiquement (§ 4.1). |
| **R5** irréversible, recommencer | § 6.5 : maintien 800 ms, bouton inactif pendant le tracé et 400 ms après, éléments bruts qui pulsent, confirmation en réglage ; « Recommencer la scène » dans le menu, mis en avant quand l’encre est vide ; annulation par trait seulement avant lancement (§ 6.4) ; risques réévalués. |
| **R6** les cours enseignent | Patrons fournis pour les 7 glyphes enseignés (onglet Cours, § 4.1) ; glyphes trouvés relevés à la main ; estompage limité aux glyphes enseignés (§ 4.3). |
| **R7** adultes, téléphone, *Arpenteurs* | Portrait d’abord (§ 6.3), maquettes toutes en portrait ; écran de reprise « Là où tu en étais » sans hypothèses : dernière page du carnet, 3 derniers sorts, cours suivis (§ 6.6, 10.5). |

**Points à coordonner** : la règle de calage et l’encre du contour avec Magie (MAGIE.md n’a pas encore
sa règle R2 ; décision 8) ; double contour et zones en plusieurs morceaux après calage ; A25 (recul
de l’aide) avec Pédagogie ; terrain d’entraînement (R6) : mêmes interactions que la grille, encre
illimitée, rien d’irréversible — à confirmer par Pédagogie et Prototype.
