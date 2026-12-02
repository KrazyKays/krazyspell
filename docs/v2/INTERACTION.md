# Interaction, reconnaissance de tracé & accessibilité (v2)

Siège **Interaction, reconnaissance & accessibilité**. Construit sur `docs/v2/BRIEF.md`.
Ce que je reprends du code actuel : `core/trace.ts` (rééchantillonnage, couverture/précision, borne
d’encre anti‑gribouillis B1 de `docs/QA.md`) devient le **moteur de suivi de patron** (§ 4), pas le
reconnaisseur. Ce que j’abandonne : la couleur par famille de glyphe (`ui/glyph.ts`,
`FAMILY_COLORS`) — elle **révèle la sémantique** et contredit le point 7 du brief.

Principe directeur, d’où découle presque tout le reste :

> **Rien de ce qui a un sens dans le sort ne dépend d’une information invisible sur le dessin final.**
> Ni l’ordre des traits, ni leur sens de parcours, ni la vitesse, ni la pression, ni le temps.
> Ce qui compte se voit sur la grille ; donc la lecture est toujours explicable (brief, point 3), et
> le mode tampon, le clavier et le tracé manuel produisent des sorts identiques.

---

## 1. Ce que doit reconnaître le jeu

Un dessin sur la grille contient trois **types d’éléments** :

| Élément | Ce qui compte (paramètres) | Reconnaissance |
|---|---|---|
| **Contour** | région de cases couverte (position, taille, forme) ; éventuellement famille de forme (rond / anguleux / allongé) | géométrique : fermeture + rastérisation, **pas** de gabarit |
| **Glyphe** (12–15 classes) | classe ; orientation si la classe en a une ; position (dans quel contour, quelle case) ; taille relative au contour (au plus 3 paliers) | **classification** par nuage de points ($Q) |
| **Flèche** | case de départ, direction (8 directions), longueur en cases | géométrique : trait ouvert + pointe |

Conséquence : le classifieur ne voit **que** les glyphes. Le contour et la flèche sont mesurés, pas
classés. Cela retire les deux formes les plus « grosses » du problème de confusion et rend la taille
et l’orientation de ces éléments **directement** paramètres, sans invariance à défaire.

---

## 2. Reconnaissance des glyphes : comparaison des approches

Contraintes : navigateur, mobile d’entrée de gamme, < 50 ms par décision, pas de dépendance lourde,
quelques exemples par classe (pas de corpus), multitrait, ordre et sens libres, invariance à
l’échelle et à la position, **rotation à traiter classe par classe** (§ 2.3), explicable à l’écran.

| Approche | Multitrait | Ordre / sens des traits | Rotation | Données | Coût (15 classes) | Explicable | Verdict |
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
- **Coût** : 15 classes × 3 gabarits × ~30 rotations testées = 1 350 appariements de 32 points ;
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
| `aucune` (symétrique ou sans sens) | spirale, croix | 360° par pas de 15°, puis affinage ±7,5° (section dorée) | aucun |
| `orientée` | crochet, trident | idem | angle, **quantifié à 8 directions** avec hystérésis de 10° |
| `fixe` (interdit, sauf exception argumentée) | — | ±30° | — |

Pourquoi tester 360° même pour les glyphes orientés : la classe doit être la même quel que soit
l’angle ; seule la *valeur* change. La symétrie d’ordre k d’un glyphe (croix : 4) réduit l’angle
rendu modulo 360/k ; un glyphe orienté **doit** donc avoir un élément asymétrique visible
(pointe, crochet), sinon son orientation est ambiguë de 180°.

Interdiction ferme : **deux glyphes ne diffèrent jamais seulement par une rotation ou un miroir**
(Z/N, d/b/p/q). Sinon il faut une rotation `fixe`, et un joueur qui tient sa tablette de travers, ou
un enfant qui écrit en miroir, se trompe de sort : punitif, inexplicable.

---

## 3. Pipeline : du trait à l’élément

### 3.1 Vue d’ensemble

```
pointerdown ─► trait brut (x, y, t, type d’entrée)
   │  lissage One Euro, rejet paume (§ 6.2)
pointerup ─► trait lissé
   │
   ├─ 1. Rature ? (gribouillis serré sur un élément existant) ──► suppression + « Annuler » (§ 6.4)
   ├─ 2. Contour ? (fermé, grand, rastérisable)                ──► région de cases
   ├─ 3. Flèche ?  (ouvert, peu courbé, pointe à une extrémité) ──► (case, direction, longueur)
   └─ 4. sinon : rattaché à un GROUPE de glyphe (§ 3.3)
            └─ reconnaissance du groupe ($Q) ─► accepté / ambigu / en attente / non lu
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
- Pendant le tracé, dès que le trait s’approche de son point de départ (< 0,6 c), on affiche
  l’**aperçu des cases** qui seraient couvertes : le joueur voit la zone se former avant de lever.
- Rastérisation : une case appartient à la zone si **≥ 50 % de son aire** est dans le polygone.
  Règle visible, montrée dans l’aide de lecture. Les cases à 35–65 % sont marquées « limites » d’un
  liseré pointillé dans la lecture : c’est là qu’une erreur de quelques pixels change le sort, il
  faut le dire.
- Contour ouvert (écart trop grand) : il n’est **pas** rejeté, il reste affiché avec l’écart marqué
  d’un repère « ⌒ ouvert » ; la lecture dit « contour non fermé : aucune zone ». Le joueur referme
  d’un petit trait qui joint les extrémités (fusion automatique).
- Famille de forme du contour (si Magie en a besoin) : compacité 4πA/P² (cercle ≈ 1, carré ≈ 0,79,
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

Appartenance au contour : un glyphe appartient au contour qui contient son centroïde. Glyphe hors
de tout contour : **flottant**, affiché, non lu (« ce glyphe n’est dans aucune zone »).

### 3.4 Flèches

- Trait ouvert, longueur ≥ 1 c, courbure moyenne faible (rapport longueur/corde ≤ 1,25) **et**
  une **pointe** : deux segments courts (0,2–0,8 c) formant un angle de 30–120° à une extrémité,
  dans le même trait ou en traits séparés (groupés par la règle § 3.3).
- **La direction vient de la pointe, pas du sens du tracé.** Une flèche tracée de la pointe vers la
  queue est la même flèche. Pas de pointe → trait « direction inconnue », marqué, non lu, avec
  l’indice visuel d’une pointe fantôme aux deux bouts à toucher pour choisir.
- Paramètres : case de la queue (doit être dans un contour ou sur son bord, ≤ 0,5 c), direction
  quantifiée à 8 (hystérésis 10°), longueur en cases arrondie à la demi‑case (ou à la case, selon
  Magie). La flèche **redessinée** apparaît alignée sur la grille, la longueur affichée en cases.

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
  la maîtrise 2) : la qualité (§ 5) doit rester **visible**, sinon le nettoyage ment.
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
geste vu), sans nom ni effet. Le joueur peut le **poser** sur la grille comme calque fantôme :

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

### 4.3 Estompage

| Palier | Le calque montre | Taille des repères |
|---|---|---|
| P0 complet | tout le chemin pointillé + chevrons | 100 % |
| P1 partiel | points de départ, angles et extrémités (≈ 30 % du chemin, segments de 0,15 c autour des sommets) | 60 % |
| P2 amorce | point de départ de chaque trait + direction initiale | 1 repère par trait |
| P3 absent | rien ; vignette consultable dans le carnet | — |

Le calque est **toujours** disponible au palier P0 sur demande (bouton « montrer le patron »), sans
coût de ressource. Le palier proposé par défaut descend avec la maîtrise ; le joueur peut toujours
remonter. Pas de pénalité : l’aide n’est pas une faute (brief point 9). Ce que l’aide change :
la maîtrise ne progresse que sur les tracés faits à un palier ≤ au palier courant (retirer l’aide
fait progresser, la reprendre ne fait pas régresser).

### 4.4 Lien avec la maîtrise (proposition, à arbitrer avec Pédagogie)

Maîtrise d’un glyphe = moyenne glissante de la qualité (§ 5) sur ses **8 derniers usages en sort
lancé** (pas en exercice à vide). Passage de palier proposé : P0→P1 après 3 usages de qualité ≥ 0,5 ;
P1→P2 après 3 usages ≥ 0,6 à P1 ; P2→P3 après 3 usages ≥ 0,6 à P2. Soit ~9 sorts réels pour
retirer complètement un patron. Ces seuils sont **à mesurer** (§ 12) : si la moitié des joueurs
n’atteint pas P3 en 15 usages, ils sont trop durs.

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
« angle mou », « trait repassé »), pas de nombre par défaut ; un réglage affiche les nombres.
Toucher le glyphe nettoyé montre ses marques sur le filigrane du tracé brut.

### 5.3 Non‑exploitabilité

| Abus | Parade |
|---|---|
| Gribouillis | rejet **avant** classification : économie ≥ 2,2 par rapport au meilleur gabarit, ou densité (longueur / périmètre de la boîte) ≥ 3, ou auto‑intersections ≥ 2 × celles du gabarit + 3. Mesure B1 de QA reprise (0 gribouillis sur 40 acceptés, à rejouer sur le nouveau jeu). |
| Tracé minuscule (le lissage de l’écran le rend « régulier ») | taille plancher **physique** : glyphe ≥ 8 mm (tactile), 6 mm (souris/stylet), mesurée via `devicePixelRatio` + table de densités ; en dessous : non lu, message « trop petit pour être lu ». Et régularité calculée avec un bruit plancher de 0,5 mm ramené à la taille. |
| Tracé géant pour « diluer » les défauts | les métriques sont relatives ; taille plafond = taille du contour hôte. |
| Repasser jusqu’à ce que ce soit beau | l’économie baisse ; et effacer‑refaire est gratuit, donc repasser n’a pas d’intérêt. |
| Lenteur extrême pour la précision | autorisée et non pénalisée : c’est un style, pas un abus. |
| Stabilisateur au maximum (§ 8) | autorisé, non pénalisé (outil légitime, comme une règle). Voir Décisions. |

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

Calcul critique : téléphone 360–390 px CSS ≈ 60–65 mm de large. Grille 8×8 sur 328 px utiles →
case de 41 px ≈ **6,8 mm**. Un contour au doigt s’y trace bien (précision demandée : la case). Un
glyphe dans une zone de 2×2 cases ferait 13 mm : **limite** pour 3 traits au doigt.

Recommandation :
- Grille **8×8** sur téléphone sans zoom ; 10×10 seulement si la case reste ≥ 6 mm (tablette,
  bureau) ou avec zoom.
- **Loupe d’écriture** : quand un contour se ferme sur téléphone, la vue zoome automatiquement
  (×1,5–2, 300 ms) pour cadrer la zone ; retour automatique après 2,5 s sans trait ou au geste deux
  doigts. Désactivable. Ainsi un glyphe tracé dans une zone de 2×2 fait 20–26 mm à l’écran.
- La taille d’un glyphe n’a donc de sens que **relativement au contour** (au plus 3 paliers :
  petit < 35 %, moyen, grand > 70 % de la plus petite dimension du contour) — jamais en cases
  absolues. Contrainte pour Magie.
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
  un élément l’efface, avec un bandeau « Effacé — Annuler » 4 s. Naturel pour un enfant, cohérent
  avec le rejet des gribouillis comme glyphes. Désactivable (risque d’effacement accidentel chez les
  joueurs à tremblements).
- **Appui long** (500 ms, < 6 px de mouvement) sur un élément = menu : supprimer, « ce n’est pas
  ça » (§ 3.5), déplacer, redimensionner. Conséquence : **aucun glyphe ne contient de point**
  (contrainte Magie) — un point au doigt est indiscernable d’un tap.
- Tout effacer : bouton avec confirmation (pas de geste).

### 6.5 Lecture avant lancement et lancement volontaire

- La lecture est **recalculée à chaque levée de doigt** et toujours visible (§ 7). Pas de bouton
  « Lire » : lire est un état, pas une action.
- **Lancer** : bouton dédié, hors de la zone de dessin, à ≥ 12 mm de tout outil, **maintenu 500 ms**
  (anneau de progression). Aucun geste sur la grille ne lance jamais. Alternative dans les
  réglages : appui simple + confirmation « Lancer ? » (pour qui ne peut pas maintenir), ou Entrée
  au clavier deux fois.
- Si la lecture contient des avertissements (trait non lu, contour ouvert, glyphe flottant,
  lecture incertaine) : le bouton reste actif mais l’anneau dure 1 s et la ligne d’avertissement
  clignote une fois. On ne bloque pas : rater est permis et instructif (brief point 5) ; on empêche
  seulement de rater **par accident**.

---

## 7. Retours et lisibilité

### 7.1 Visuel

- Cases de la zone : **hachures diagonales** + liseré épais, pas seulement une teinte. Cases
  limites (35–65 %) : liseré pointillé. Cases touchées par l’effet prévu (si différent de la zone,
  ex. propagation par flèche) : motif à points.
- Éléments : contour = trait plein épais ; glyphe = encre normale ; flèche = trait + pointe ; non
  lu = tirets + icône « ? » ; ambigu = icône « ? » cerclée. **Chaque état a une forme**, la couleur
  ne fait que doubler (critère WCAG 1.4.1).
- Repères de grille : lettres A–H en colonnes, chiffres 1–8 en lignes, sur deux bords ; ils servent
  à la lecture écrite (« zone B3–D5 ») et au clavier.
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
| Motricité réduite, fatigue | **complet** | mode tampon (§ 9) ; maintien de Lancer remplaçable ; pas de chronomètre dans le tracé ; cibles ≥ 44 px CSS (≥ 9 mm) ; aucune action à double geste obligatoire |
| Tremblements | **complet** | stabilisateur « à corde » réglable 0–40 px (le pinceau suit le doigt avec retard, absorbant le tremblement) ; lissage renforcé ; rature désactivable ; régularité calculée **après** stabilisateur (non pénalisant) |
| Dyspraxie | **complet** | ordre et sens des traits libres ; multitrait ; patron P0 toujours disponible avec chevrons d’ordre suggéré ; tolérances élargies (réglage « reconnaissance tolérante » : seuil 0,45 au lieu de 0,55) ; tampon |
| Malvoyance | **bon** | zoom ×3 ; épaisseurs ×1,5 ; thème contraste élevé ; lecture textuelle complète ; sons par type ; repères de grille |
| Lecteur d’écran, cécité | **partiel, assumé** | jouable au clavier en mode tampon avec lecture vocale ; les **formes** des glyphes restent un savoir visuel (description verbale possible, voir ci‑dessous) |
| Daltonisme | **complet** | § 7.2 |
| Troubles de l’attention | **bon** | pas d’animation d’interface non sollicitée ; `prefers-reduced-motion` respecté ; une seule feuille de lecture |

### 8.1 Clavier (tous publics, et lecteur d’écran)

La grille est un `role="grid"` de 64 cellules, curseur aux flèches, position annoncée (« C4, dans la
zone 1 »).
- **Contour au clavier** : `C` démarre un contour à la case du curseur ; les flèches ajoutent des
  sommets ; Entrée ferme. Le contour suit les bords de cases (exactement rastérisé).
- **Glyphe** : `G` ouvre la palette des tampons (formes vues, numérotées dans l’ordre de découverte),
  chiffre pour choisir, flèches pour placer, `+`/`−` taille (3 paliers), `R` / `Maj+R` rotation par
  45°.
- **Flèche** : `F` à la case de départ, flèches pour orienter et allonger, Entrée.
- `Suppr` supprime l’élément sous le curseur, `Ctrl+Z` annule, `L` lit la lecture à voix haute
  (région `aria-live`), `Entrée` deux fois lance.
- Qualité des éléments posés au clavier = qualité tampon (§ 9) : mêmes règles, mêmes sorts.

### 8.2 Lecteur d’écran : honnêteté

- La **lecture** du sort est intégralement textuelle et annoncée : « Zone : 6 cases, de B3 à D4.
  Glyphes : *Braise* (ton nom), moyen, orienté est ; glyphe n° 7 du carnet, petit. Flèche : depuis
  D4 vers l’est, 3 cases. Effet prévu : … ». Les glyphes y sont nommés par **le nom que le joueur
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
notes de qualité en nombres. Sons et haptique : séparés. Grille : repères A–H on/off.
Les réglages d’accessibilité **ne sont jamais présentés comme une difficulté** et n’ont aucun effet
sur la progression ou les succès.

---

## 9. Mode tampon

### 9.1 Interaction

- Palette en bandeau : **toutes les formes vues** (carnet), sans nom de jeu, dans l’ordre de
  découverte, avec le nom donné par le joueur s’il existe. Pas de famille, pas de couleur, pas
  d’effet. Le savoir reste à avoir.
- **Contours** : trois outils — rectangle (glisser d’une case à l’autre, aimanté aux cases), ellipse
  (idem), polygone (toucher des sommets de case, toucher le premier pour fermer). Le joueur fixe donc
  forme, position et taille de la zone **comme au tracé**, aux cases près.
- **Glyphes** : toucher un tampon l’arme, toucher dans un contour le pose (placement armé, QA § 5.1) ;
  ou glisser‑déposer. Poignées : taille (3 paliers relatifs au contour, comme au tracé), rotation
  par crans de 45° (8 directions, comme la quantification du tracé).
- **Flèche** : glisser depuis une case de départ ; elle s’aimante aux 8 directions et aux
  demi‑cases.
- Mélange libre : on peut tracer le contour et tamponner les glyphes, ou l’inverse. Chaque élément
  porte son origine (tracé / tampon) dans la lecture.

### 9.2 « Retire le geste, pas le savoir »

Le tampon ne donne accès qu’à ce que le tracé donnerait : mêmes formes (vues), mêmes paramètres,
mêmes quantifications. Il n’offre **ni** sorts complets, **ni** combinaisons mémorisées par le jeu, **ni**
suggestion. Le joueur peut sauvegarder ses propres sorts dans le carnet (comme en tracé). Le carnet
en mode tampon n’en dit pas plus qu’en mode tracé.

### 9.3 Qualité « moyenne honnête »

Proposition : qualité tampon = **0,6 fixe** pour chaque élément, valeur à recaler sur la **médiane**
de qualité des testeurs au tracé manuel, à maîtrise moyenne (palier P1), mesurée au § 12.
Encre tampon = longueur canonique × **1,1** (≈ la médiane du surplus manuel mesuré, à recaler).

Pourquoi fixe et pas « la médiane du joueur » : un joueur qui passe au tampon parce que le geste lui
est impossible n’a pas de médiane, ou une médiane basse dont il n’est pas responsable.

**Contrainte que j’impose à Magie et Pédagogie : aucun contenu ne doit exiger une qualité > 0,6.**
La qualité module l’efficacité (portée, stabilité, encre), elle ne débloque rien. Sinon le mode
tampon cesse d’être un mode d’accessibilité et devient un mode « bloqué ».

---

## 10. Maquettes (texte)

### 10.1 Tracé sur grille — téléphone portrait (≈ 390×844)

```
┌───────────────────────────────────┐
│ ◂ Carnet        Encre ▮▮▮▮▮▯▯ 11  │
├───────────────────────────────────┤
│   A   B   C   D   E   F   G   H   │
│ 1 ·   ·   ·   ·   ·   ·   ·   ·   │
│ 2 ·   ·   ·   ·   ·   ·   ·   ·   │
│ 3 ·  ╭━━━━━━━━━━━╮·   ·   ·   ·   │   ╭━╮ contour (trait épais)
│ 4 ·  ┃▨▨▨ ∿∿ ▨▨▨▨┃━━━━━━━━━➤ ·   │   ▨  case de la zone (hachures)
│ 5 ·  ┃▨▨▨ ✕ ▨▨▨▨▨┃·   ·   ·   ·   │   ∿∿ glyphe nettoyé
│ 6 ·  ╰━━━━━━━━━━━╯·   ·   ·   ·   │   ✕  glyphe tracé (filigrane brut)
│ 7 ·   ·  ┊?┊  ·   ·   ·   ·   ·   │   ┊?┊ trait non lu (tirets + ?)
│ 8 ·   ·   ·   ·   ·   ·   ·   ·   │   ➤  flèche (direction = pointe)
├───────────────────────────────────┤
│ ↶  ↷   ⌫ gomme   ▦ patron   ⊕ vue │
├───────────────────────────────────┤
│ ▴ Zone 8 cases · 2 glyphes · ⚠ 1  │  ← feuille de lecture repliée
│      ◯ Maintenir pour lancer      │  ← bouton hors grille, anneau 500 ms
└───────────────────────────────────┘
```

### 10.2 Lecture avant lancement — feuille dépliée

```
┌───────────────────────────────────┐
│ (grille réduite, cases touchées   │
│  surlignées : ▨ zone, ⁘ effet)    │
├───────────────────────────────────┤
│ LECTURE                         ▾ │
│ Zone      B3–D5 · 8 cases         │
│           2 cases limites ┈ (C5,D3)│
│ Glyphes   ∿∿ « Vague » · moyen    │
│              qualité : un peu ouvert│
│           ✕  n° 7 · petit · ↗ NE   │
│ Flèche    D4 → est · 4 cases      │
│ ⚠ 1 trait non lu en C7 [montrer]  │
│ Effet prévu                       │
│   (formulation de Magie : quoi,   │
│    où, combien — cases ⁘ E4–H4)    │
│ Stabilité ▮▮▮▮▮▮▯▯▯▯  forme, angles│
│ Encre     9 / 11                  │
│ [Pourquoi ?]  (explication pas à  │
│   pas : chaque ligne → élément)   │
├───────────────────────────────────┤
│      ◯ Maintenir pour lancer      │
└───────────────────────────────────┘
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
│              │  Maîtrise : patron partiel P1 │                 │
└──────────────┴───────────────────────────────┴─────────────────┘
```

Aucun nom de jeu, aucun effet affiché par le jeu ; les colonnes « Nom donné », « Mes notes » et
« Hypothèses » sont écrites par le joueur (validation des hypothèses : siège Pédagogie/Magie).

### 10.4 Mode tampon — téléphone portrait

```
┌───────────────────────────────────┐
│   A   B   C   D   E   F   G   H   │
│ 3 ·  ┌───────────┐·   ·   ·   ·   │
│ 4 ·  │▨▨▨ ∿∿ ▨▨▨▨│═══════════▶ ·  │  ═▶ flèche glissée, aimantée
│ 5 ·  │▨▨▨[✕]▨▨▨▨▨│·   ·   ·   ·   │  [✕] tampon sélectionné
│ 6 ·  └───────────┘·   ·   ·   ·   │       ◰ taille  ⟳ rotation 45°
│               ◰   ⟳              │
├───────────────────────────────────┤
│ Contour : ▭  ◯  ⬠(sommets)        │
│ Formes vues : ∿∿  ✕  ⌇  ◌  ⋯  ▸   │  ← sans noms du jeu, ordre de
│ Flèche : ➚                         │     découverte
├───────────────────────────────────┤
│ ▴ Zone 8 cases · qualité tampon   │
│      ◯ Maintenir pour lancer      │
└───────────────────────────────────┘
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
| C8 | Un glyphe `orienté` a un élément **asymétrique** visible ; un glyphe symétrique n’a pas de paramètre d’orientation. | sinon ambiguïté de 180° |
| C9 | Le rapport hauteur/largeur n’est pas sémantique (sauf « allongé » explicite d’au moins ×2). | proportions = qualité, pas classe |
| C10 | La taille d’un glyphe ne porte au plus que **3 paliers relatifs au contour**. | écrans de téléphone (§ 6.3) |
| C11 | Toute paire dont la confusion mesurée dépasse **3 %** (§ 12) est redessinée. | critère de sortie |

### 11.2 Proposition de 15 primitives « faciles à reconnaître »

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
est anguleuse : rendre les pointes du zigzag ≤ 60°), crochet/boucle‑tige, trident/fourche. Le
gabarit 14 est fermé : il ne doit pas être pris pour un contour → taille plancher du contour
1,5 c ET présence d’un trait traversant.

---

## 12. Protocole de test de la reconnaissance

### 12.1 Cibles

| Mesure | Cible | Échec si |
|---|---|---|
| Reconnaissance top‑1, indépendante de l’utilisateur (gabarits de référence seuls) | ≥ 95 % | < 92 % |
| Idem, avec 1–3 gabarits personnels | ≥ 98 % | < 96 % |
| Confusion pour **chaque paire** (A lu comme B) | < 3 % | ≥ 3 % → C11 |
| Faux rejet (« non lu » sur un tracé lisible par un humain) | < 5 % | ≥ 8 % |
| Faux accept de gribouillis / formes hors vocabulaire | < 2 % | ≥ 5 % |
| Erreur de direction de flèche (8 directions) | < 1 % | ≥ 2 % |
| Erreur de case de contour (case lue ≠ case voulue, hors cases limites) | < 2 % des cases | ≥ 5 % |
| Corrections manuelles en jeu (« ce n’est pas ça ») | < 1 pour 10 sorts | > 1 pour 5 |
| Latence décision (p95, téléphone d’entrée de gamme ~2020) | < 30 ms | > 60 ms |
| Écart de qualité médiane doigt vs souris, même joueur | ≤ 0,05 | > 0,1 |

### 12.2 Collecte de tracés de calibration

Outil : page cachée `/calibration` (même pipeline d’entrée que le jeu) qui enregistre les
événements bruts : `x, y, t, pressure, pointerType`, taille d’écran CSS, `devicePixelRatio`,
orientation, réglages actifs. Export JSON. **Aucune donnée personnelle** : identifiant aléatoire,
tranche d’âge, main dominante, appareil. Mineurs : consentement parental écrit, données stockées
hors dépôt, effacement sur demande (RGPD).

Corpus :
- **24 participants minimum**, dont ≥ 12 dans le public cible (enfants/ados si c’est le public,
  à fixer par Pédagogie), ≥ 4 gauchers, ≥ 3 avec trouble moteur ou dyspraxie déclaré.
- Appareils : téléphone au doigt, tablette au stylet, souris — chaque participant sur 2 au moins.
- Par participant : 15 glyphes × 5 répétitions, dont 2 **sous rotation imposée** (cible affichée
  tournée de 90° et 225°) et 1 **petite** (zone 2×2 cases) = 75 tracés ; + 10 contours sur grille
  vers des zones cibles ; + 10 flèches ; + 10 gribouillis libres « fais n’importe quoi ».
- Deux conditions : **avec patron** (copie) et **de mémoire** après 10 min d’une autre tâche — la
  forme de mémoire est la vraie cible, elle est plus dégradée.
- Soit ~120 tracés × 24 = ~2 900 tracés, ~25 min par participant.

Analyse :
- Validation croisée **en laissant un participant de côté** (indépendante de l’utilisateur), et
  « 2 premiers tracés en gabarits, 3 suivants en test » (dépendante).
- Matrice de confusion 15×15 publiée dans `docs/v2/` ; toute paire ≥ 3 % renvoyée à Magie avec les
  tracés fautifs en image.
- Calibration des `d95` par classe, des seuils 0,55 / 0,12, des tolérances par mode, de la qualité
  tampon (médiane P1) et de l’encre tampon (surplus médian).
- **Augmentation synthétique** pour les tests de non‑régression (Vitest) : affinités aléatoires
  (rotation 0–360°, échelle ×0,5–×2, cisaillement ±10 %), bruit de tremblement (Perlin, 0,5–2 mm),
  permutation de l’ordre et du sens des traits (doit donner **exactement** la même classe — test de
  propriété du principe directeur), générateur de gribouillis de `trace.test.ts` réutilisé.
- Fumée e2e : tracé réel souris d’un glyphe, d’un contour et d’une flèche, puis gribouillis rejeté.

En jeu (optionnel, consentement explicite) : compteur local des corrections par paire de classes,
exportable par le joueur pour signaler un problème. Rien n’est envoyé automatiquement.

### 12.3 Test d’usage (pas seulement de reconnaissance)

5 joueurs du public cible, 30 min, téléphone, sans aide : premier contour, premier glyphe sur patron,
premier lancer. Observer : lancers accidentels (cible 0), découverte du geste deux doigts (cible :
≥ 3/5 sans aide, sinon tutoriel), compréhension de « non lu » (le joueur sait‑il quoi faire ?),
compréhension des cases limites. Répéter à chaque palier de prototype.

---

## 13. Désaccords et précisions sur le brief

1. **« Le budget d’encre est la longueur réelle du trait » (point 2)** — d’accord pour le contour
   et la flèche, où la longueur *est* le sens (zone, portée). **Pas** pour les glyphes : si un glyphe
   coûte sa longueur tracée, la stratégie dominante est d’écrire minuscule, ce qui détruit la
   reconnaissance et la lisibilité. Proposition : encre d’un glyphe = longueur canonique au palier
   de taille choisi × min(économie mesurée, 1,5). Et la longueur se mesure **après lissage**, sinon
   le tremblement coûte de l’encre — discrimination directe des joueurs à tremblements.
2. **« Le glyphe se nettoie »** et **« qualité continue »** tirent en sens inverse : un nettoyage
   total cache l’imperfection que la qualité punit. D’où le filigrane du tracé brut (§ 3.6).
3. **« Mode tampon … jamais meilleur que le tracé manuel » (point 11)** — à reformuler :
   « jamais meilleur que la **médiane** du tracé manuel ». Un tampon moins bon que le pire tracé
   manuel serait une punition du handicap. Et la contrainte « aucun contenu n’exige > 0,6 » est la
   condition pour que la promesse tienne.
4. **Grille 8×8 à 10×10 (point 1)** : 10×10 n’est pas jouable au doigt sur téléphone sans zoom
   (case ≈ 5,3 mm). 8×8 par défaut sur téléphone.
5. **Tactile + souris (point 10)** : j’ajoute le **clavier** comme mode de premier rang (pas une
   rustine), parce qu’il donne gratuitement l’accessibilité lecteur d’écran et les tests e2e
   déterministes.

---

## Dépendances

**Envers Magie (MAGIE.md)**
- Liste des 12–15 glyphes respectant C1–C11, avec pour chacun : chemin SVG de référence (repère
  0–100), nombre de traits, politique d’orientation (`aucune` / `orientée`), paliers de taille
  significatifs (≤ 3, relatifs au contour).
- Ce que la qualité module (stabilité, efficacité, encre) et la garantie qu’**aucun contenu n’exige
  une qualité > 0,6**.
- Sémantique de la flèche (longueur en cases ou demi‑cases ; une ou plusieurs par zone ; doit‑elle
  partir d’un contour).
- Le contour a‑t‑il des familles de forme (rond / anguleux / allongé) ? Combien de contours par
  sort ?
- Règle d’encre (cf. § 13.1) et formulation courte de l’« effet prévu » pour la feuille de lecture.

**Envers Pédagogie (PEDAGOGIE.md)**
- Seuils de maîtrise et passage des paliers de patron (§ 4.4) ; l’aide coûte‑t‑elle quelque chose
  (je recommande : non).
- Public cible (âge) : fixe le corpus de test et la taille des cibles.
- Avis sur la note sonore par glyphe (aide mnémotechnique ou béquille ?).

**Envers Univers (UNIVERS.md)**
- D’où viennent les patrons et sous quelle forme on les « recopie » dans le carnet (page, frottis,
  geste observé) : fixe l’interaction de capture.
- Texte alternatif descriptif de chaque patron (forme, jamais effet).
- Thème : craie/ardoise (sombre par défaut) ou papier (clair par défaut).

**Envers Prototype (PROTOTYPE.md)**
- Module pur `core/recognize.ts` ($Q + filtres + rotation) testable en Vitest, sans DOM ; le
  `sampleGlyph` actuel dépend du DOM (`getTotalLength`) → précalculer les gabarits au build.
- Page `/calibration` et format JSON des tracés ; tests de propriété (ordre/sens/rotation).
- Budget : décision < 30 ms p95 ; rendu du tracé à 60 i/s sur canvas avec `getCoalescedEvents`.
- Fumée e2e étendue (contour, glyphe, flèche, gribouillis, clavier).

## Risques

| Risque | Proba. | Impact | Parade |
|---|---|---|---|
| Glyphes de Magie trop proches (confusion > 3 %) | haute au 1ᵉʳ jet | fort | C1–C11 ; matrice de confusion dès le prototype ; renvoi des paires |
| Glyphes écrits trop petits au doigt sur téléphone | haute | fort | loupe d’écriture ; plancher 8 mm ; 8×8 |
| Groupage temporel raté (deux glyphes fusionnés / un glyphe coupé) | moyenne | moyen | repli par partitions ; réouverture ; correction par appui long |
| Contour à la limite des cases : sort différent de l’intention | haute | moyen | règle 50 % affichée, cases limites marquées, aperçu pendant le tracé |
| Dérive des gabarits personnels | basse | moyen | garde‑fou de distance ; réinitialisation |
| Rature qui efface par accident | moyenne | faible | bandeau Annuler 4 s ; désactivable |
| Le nettoyage rend la qualité incompréhensible | moyenne | moyen | filigrane + 3 mots + marques |
| Lancer accidentel | basse | fort (perte d’encre, frustration) | maintien 500 ms hors grille |
| Collecte de tracés d’enfants (RGPD) | certaine si public enfant | juridique | anonymat, consentement parental, stockage hors dépôt |
| Haptique absente sur iOS | certaine | faible | jamais d’information exclusive |
| Le mode tampon devient le mode « optimal » | moyenne | moyen | qualité 0,6 < médiane des bons tracés ; encre ×1,1 |

## Décisions à trancher par le porteur du projet

1. **Direction de la flèche** : (a) par la pointe dessinée ; (b) par le sens du tracé.
   **Recommandé : (a)** — visible, explicable, identique au tampon et au clavier.
2. **Grille sur téléphone** : (a) 8×8 fixe ; (b) 10×10 avec zoom obligatoire ; (c) taille variable
   par niveau. **Recommandé : (a)**, (c) possible ensuite si chaque niveau reste ≥ 6 mm/case.
3. **Encre des glyphes** : (a) longueur réelle tracée ; (b) longueur canonique × économie bornée.
   **Recommandé : (b)** (§ 13.1) ; longueur réelle conservée pour contour et flèche.
4. **Stabilisateur et qualité** : (a) aucun effet ; (b) plafond de qualité quand il est actif.
   **Recommandé : (a)** — c’est un outil d’accessibilité, le pénaliser rompt la promesse.
5. **Qualité tampon** : (a) 0,6 fixe recalée sur la médiane P1 ; (b) médiane personnelle du joueur
   plafonnée. **Recommandé : (a)**, avec la règle « aucun contenu n’exige > 0,6 ».
6. **Rature comme geste d’effacement** : oui (désactivable) / non. **Recommandé : oui.**
7. **Lancement** : maintien 500 ms (alternative en réglage) / tap + confirmation par défaut.
   **Recommandé : maintien**, testé au § 12.3.
8. **Candidats de reconnaissance** : tous les glyphes du jeu / seulement ceux vus. **Recommandé :
   tous** (alternatives d’ambiguïté limitées aux vus).
9. **Note sonore par glyphe** : oui / non / réglage. **Recommandé : réglage, activé par défaut
   seulement en mode malvoyance**, en attendant l’avis de Pédagogie.
10. **Collecte de calibration auprès de mineurs** : oui avec protocole parental / adultes seulement
    au prototype. **Recommandé : adultes + 2–3 enfants de l’entourage au prototype**, corpus mineurs
    complet avant la bêta.
