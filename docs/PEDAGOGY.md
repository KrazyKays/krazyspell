# Pédagogie — L’Atelier des Sceaux

Siège **Pédagogie** du conseil. Livrables : `src/data/lessons.ts` (18 leçons : 14 pour l’acte 1, 3 pour l’acte 2, 1 pour l’acte 3), ce document,
et `tests/unit/lessons.test.ts` (conformité à la bible et solvabilité de chaque défi).

## 1. Approche

### Apprendre par la manipulation
On n’apprend pas un glyphe en lisant sa fiche. On le découvre parce qu’un problème se pose dans l’atelier
(la bougie est trop loin, le four ne chauffe pas, la serre risque d’éclater), puis on le trace soi-même,
et on s’en sert. Chaque leçon suit le même cycle :

| Étape | Type d’étape | Rôle |
|---|---|---|
| Découvrir | `dialogue` | Une situation concrète et incarnée, souvent un échec qu’on comprend sur le moment (Tibo, Oriane, Ysaline). |
| Observer | `observe` | Anatomie du glyphe : ses traits, pourquoi cette forme, ses chiffres, ses affinités. |
| Tracer | `trace` | Geste moteur (1 à 3 répétitions). Le glyphe est débloqué dès ce moment. |
| Comprendre | `quiz` | 2 à 4 questions de raisonnement : prévoir une stabilité, choisir un glyphe, repérer un conflit. |
| Appliquer | `challenge` | 1 à 2 défis à la table à dessin, ouverts : plusieurs dessins peuvent convenir. |

### L’erreur explicable
Le moteur est déterministe (`readSeal`) et la table à dessin détaille chaque point de stabilité.
Une erreur n’est donc jamais une punition : c’est une lecture. Les quiz exploitent volontairement des erreurs
typiques (deux Amplifications empilées, Amplification + Atténuation, second cœur sans Liaison,
Inversion voisine de la Liaison) et leur `explanation` refait le calcul pas à pas :
cercle, cœur, glyphes, relations entre voisins, relations avec le cœur, contradictions, fusion.
Tous les chiffres des quiz ont été vérifiés avec le moteur, à l’encre commune.

### L’échafaudage
- **Une notion nouvelle par leçon** et au plus deux glyphes.
- **Les règles du moteur arrivent dans l’ordre où elles deviennent utiles** : stabilité et seuils (L1),
  formes et harmonie avec le cœur (L2), un seul cœur au centre (L3), voisinage dans l’anneau et
  modulateurs (L4), compromis puissance, stabilité et encre (L5), durée (L6), vecteurs, poids et
  tensions avec le cœur (L7), contradictions et plancher de puissance (L8), etc.
- **Les indices (`hint`) guident sans donner la réponse** : ils désignent la relation à exploiter
  (« la Persistance s’accorde avec la Sève… et avec la Sphère »).
- **Les défis sont réalisables avec les seuls glyphes garantis** à ce moment : ceux des leçons requises
  (fermeture transitive) et ceux de la leçon en cours, avec le cercle simple, le cercle double seulement après
  `l-double-cercle`, le cercle étoilé seulement au rang 4, et l’encre commune. Les encres spéciales ne sont jamais exigées. Le test le vérifie
  grâce à une solution de référence pour chaque défi.

### Le réinvestissement
Chaque leçon demande d’utiliser des glyphes plus anciens : la Sphère se combine avec la Persistance de
Jessamine, le Givre avec la Sphère, le Double Cercle avec l’Amplification, la Tempête avec la Liaison.
Les défis de fin de leçon sont rarement résolus avec les seuls glyphes du jour.

### La compréhension par l’usage (niveaux 1 → 3)
Apprendre un glyphe le place au **niveau 1** : le grimoire révèle sa première propriété.
Ensuite, c’est l’usage qui fait comprendre :

| Niveau | Condition | Effet |
|---|---|---|
| 1 — appris | leçon (étape `trace`) | 1re propriété visible dans le grimoire |
| 2 — étudié | 3 lancers réussis utilisant le glyphe | 2e propriété révélée |
| 3 — maîtrisé | 8 lancers réussis utilisant le glyphe | 3e propriété révélée ; le glyphe coûte 1 encre de moins (minimum 1) |

Les leçons transmettent les règles. Les propriétés 2 et 3, plus fines (la Flamme portée par un Rayon,
la Lueur ancrée et persistante…), se méritent par la pratique : on encourage ainsi à revenir sur les
anciens glyphes, et la maîtrise se traduit concrètement par une économie d’encre.

## 2. Carte des compétences

| # | Leçon | Mentor | Glyphes | Compétence visée | Règle du moteur introduite |
|---|---|---|---|---|---|
| 1 | `l-premier-trait` | Ysaline | Flamme | Ce qu’est un sceau ; lire avant de lancer | Cercle fermé, cœur, anneau ; base 90 ; stable ≥ 70, instable 40–69 (–1 puissance), échec < 40 |
| 2 | `l-cercle-ferme` | Ysaline | Rayon | Choisir une portée | Sans forme = contact ; harmonie avec le cœur (+5) ; une seule forme par sceau |
| 3 | `l-onde-souffle` | Ysaline | Onde, Souffle | Choisir un élément ; décomposer un calcul | Un seul cœur ; second cœur sans Liaison = échec ; caractère des cœurs (±5) |
| 4 | `l-moduler` | Ysaline (Oriane) | Amplification | Doser la puissance | Voisinage dans l’anneau (+8 / –15) ; en cercle simple, tout se touche ; empilement (–10) ; instabilité |
| 5 | `l-terre-lumiere` | Ysaline (Oriane) | Roche, Lueur | Comparer puissance, stabilité et encre | Économie : répondre à la demande, pas la dépasser |
| 6 | `l-seve` | Jessamine | Sève, Persistance | Choisir une durée | Durée brève par défaut ; Persistance → durable |
| 7 | `l-mouvement` | Ysaline (Tibo) | Ascension, Élan | Déplacer selon le poids | Vecteurs ; puissance ≥ poids ; tension avec le cœur (–10) |
| 8 | `l-sphere-prudence` | Oriane | Sphère, Atténuation | Retenir sa force, agir sur une zone | Sphère (zone proche, –1) ; contradictions ; plancher de puissance à 1 ; plafond de puissance |
| 9 | `l-givre` | Ysaline | Givre, Éphémère | Effet net et sans traîne | Instantané ; Persistance + Éphémère se contredisent (→ bref) |
| 10 | `l-double-cercle` | Oriane | Rempart, Courant | Ordonner un anneau | Cercle double (5 places, +1 puissance, encre ×1,5 arrondie au-dessus) ; l’ordre compte ; un vide rompt le voisinage ; Courant ⇒ au moins durable |
| 11 | `l-liaison` | Ysaline (Tibo) | Liaison, Équilibre | Marier deux éléments | Fusion (–10) et fusions connues ; dissonance (–35) ; Équilibre (+15, conflits et tensions divisés par deux) |
| 12 | `l-miroir-attraction` | Ysaline | Miroir, Attraction | Se viser soi-même sans transgresser ; rapprocher | Miroir = cible le lanceur (licite) ; Attraction ; arbitrage cercle double / Amplification |
| 13 | `l-revers` | Basile | Inversion, Spirale | Prévoir l’ordre de résolution | Inversion du cœur **avant** la fusion ; Spirale (+1) ; Eau + Vent sous Spirale = Tempête |
| 14 | `l-interdits` | Basile (Ysaline) | Ancrage, Seuil | Responsabilité du scribe | Ancrage (durable, permanent avec Persistance) ; Seuil (déclenchement) ; les Trois Interdits |

Deux branches parallèles après `l-moduler` (Terre et Lumière → Mouvement → Double Cercle → Miroir ;
Sève → Sphère → Givre → Liaison → Revers → Interdits) laissent le joueur choisir son rythme.
Les défis ne supposent jamais qu’une autre branche a été suivie.

### Acte 2 — « La Cime des Vents » (rang 3)

| # | Leçon | Mentor | Glyphes | Compétence visée | Règle du moteur introduite |
|---|---|---|---|---|---|
| 15 | `l-echo-voile` | Ysaline (lettre d’Anselme) | Écho, Voile | Agir sans blesser : sonder, détourner, tromper | Cœur Son ; fusions Son + Pierre = Résonance, Son + Vent = Chant ; Inversion → Silence ; Voile = effet **illusoire** (n’active que les réactions d’illusion) ; Écho ✕ Voile ; tête du sceau (pénalité divisée par deux) |
| 16 | `l-duel` | Oriane (Tibo) | — | Lire un sceau adverse et choisir le contre | Contre (table `COUNTERS`, puissance ≥) ; contre parfait (stabilité ≥ 90 : −2) ; renvoi (Miroir + même élément) ; parade (Rempart, sauf Spirale) ; leurre (Voile stable, une fois) ; « moitié » si bon élément trop faible ; Sphère contre plusieurs menaces ; garde (Temps) |
| 17 | `l-memoire-temps` | Anselme | Mémoire, Temps | Économiser l’encre ; raisonner dans le temps | Mémoire = rappel gratuit, une fois ; Temps = effet différé au lancer suivant (ou « laisser passer le temps ») ; Mémoire ✕ Temps |

Les trois leçons sont conditionnées par un drapeau narratif (`requiresFlags` : `chapitre-4`, puis `chapitre-5`)
en plus de `requires`. Le drapeau `chapitre-4` n’est posé qu’à la fin de l’acte 1, dont les quêtes principales
exigent les 14 premières leçons : les défis de l’acte 2 peuvent donc mobiliser **tous** les glyphes de l’acte 1
et le cercle double, ce que le test modélise (`FLAG_GUARANTEES`). Les leçons se font « à l’abri » : jamais de
météo, toujours à l’encre commune. `l-duel` n’enseigne aucun glyphe (ni `observe` ni `trace`) : c’est une
leçon de **lecture**, qui se conclut par le duel d’entraînement `d-oriane`, rejouable, à l’atelier.

#### Compétences de l’acte 2

- **Lecture inverse d’un sceau (`l-duel`).** Jusqu’ici, on composait un sceau pour obtenir un effet. En duel,
  on part de l’effet adverse et l’on remonte : reconnaître les glyphes dessinés (lecture parfois voilée :
  les quiz décrivent le dessin, pas les noms), recalculer l’élément et la puissance, puis chercher dans la table
  des contres l’élément qui le dissipe, à puissance égale ou supérieure. Les distracteurs des quiz séparent des
  notions voisines : parer n’est pas contrer (rien ne passe, mais l’adversaire ne vacille pas), le bon élément
  trop faible ne passe qu’« à moitié », la Pierre n’arrête pas le Feu et un Rempart n’arrête pas une Spirale.
  Le défi du contre parfait demande de viser la stabilité ≥ 90, donc de mobiliser l’Équilibre ou un cercle double :
  la qualité du geste compte autant que l’élément.
- **Raisonnement temporel (`l-memoire-temps`, `l-duel`).** Avec le Temps, un effet n’arrive pas quand on le
  lance : il faut ordonner les actions (« l’Onde agit, puis l’effet différé se produit, dans la foulée »), et
  savoir qu’on peut le déclencher sans encre en laissant passer le temps. En duel, un sceau différé arrive en
  même temps que le suivant : on prépare une **garde** à une passe où rien ne menace, pour répondre à deux
  menaces d’éléments différents que nulle Sphère ne couvrirait.
- **Économie avec la Mémoire.** La Mémoire coûte 3 d’encre : elle ne paie que si le sceau qu’elle double coûte
  plus de 3, et s’il reste une place dans l’anneau (sinon le cercle double, ×1,5, mange le gain). Le quiz fait
  comparer trois cas (perte, gain d’une encre, perte), et le défi plafonne l’encre.
- **Non-violence et illusion.** L’Écho et le Voile règlent des obstacles sans blesser ni brûler : faire tomber
  une paroi déjà fissurée, détourner un guetteur, se déguiser (Voile + Miroir, le moyen licite de se viser). Le
  quiz de la meule de foin montre qu’une illusion ne transforme rien : elle n’agit que sur ce qui regarde. Ysaline
  et Anselme cadrent l’usage : « pour éviter un coup, jamais pour en donner un ». Le duel prolonge cette éthique :
  on y **désarme**, on n’y blesse pas.
- **Réinvestissement.** Chaque défi de l’acte 2 mêle un glyphe neuf à des glyphes anciens : Roche et Liaison
  pour la Résonance, Lueur et Miroir pour le déguisement, Inversion et Équilibre pour le contre parfait,
  Sphère pour la Mémoire, Persistance pour le Temps.

### Acte 3 — « Le Nouveau Pacte » (rang 4)

| # | Leçon | Mentor | Glyphes | Compétence visée | Règle du moteur introduite |
|---|---|---|---|---|---|
| 18 | `l-pacte` | Ysaline (Isaure, Anselme) | — | Synthèse : composer un grand sceau qui demande au lieu d’imposer | Cercle étoilé (7 emplacements, base 85, +2 puissance, encre ×2, cœur compris) ; lecture d’un grand anneau (tête, chaînes de voisins, vides) ; nature du sceau final (`readPact`) : pacte consenti / second ancrage / effacement |

Leçon de rang 4, conditionnée par `chapitre-9` (posé après le Concile : tous les glyphes des actes 1 et 2 sont
garantis, `FLAG_GUARANTEES`). Comme `l-duel`, elle n’enseigne aucun glyphe : 15 étapes, 4 quiz chiffrés (vérifiés
par `QUIZ_CHECKS`), 2 défis lus sans météo, à l’encre commune. Le Cercle étoilé n’est autorisé dans les solutions
de référence qu’à partir du rang 4 (son `rank` dans `CIRCLES`). Elle se conclut en envoyant le joueur à la Source,
où le sceau final est tracé pour de vrai (écran `#/pacte`).

#### Compétences de l’acte 3

- **Lecture d’un grand sceau.** Au cercle simple, tout se touche ; dans l’étoile, presque rien ne se touche et chaque
  vide coupe le fil. Le premier quiz fait mesurer le prix de l’étoile (Écho seul : 85, puissance 4, 4 d’encre, contre
  90, 2, 2 au cercle simple) ; le deuxième montre qu’avec les **mêmes** glyphes et la **même** encre, l’ordre fait
  passer le pacte de 80 (Équilibre en tête, qui n’a rien à diviser ; aucun voisin accordé) à 100 (Seuil, le plus
  pénalisant, au nord ; chaîne Seuil ⟷ Temps ⟷ Équilibre ⟷ Miroir). Méthode transférable : placer en tête ce qui coûte
  le plus, puis enchaîner les affinités sans trou. Le premier défi (un Chant en Sphère, durable, puissance ≥ 4,
  stabilité ≥ 90, encre ≤ 24) n’est faisable que dans l’étoile, et seulement avec l’Équilibre : le cercle double plafonne
  ce Chant à 3 de puissance, et un sixième glyphe crève le plafond d’encre (×2). Le test le vérifie.
- **Synthèse.** Le pacte mobilise ce que le joueur sait depuis le début : le cœur et ses affinités (L1–L3), le voisinage
  (L4, L10), l’Équilibre (L11), le Miroir (L12), le Seuil et l’Ancrage (L14), l’Écho (L15), le Temps (L17), la tête
  du sceau (jalon 0.2). Aucun glyphe neuf : la difficulté est dans l’assemblage, non dans la nouveauté.
- **L’éthique du consentement comme contrainte de conception.** Chaque glyphe du pacte est justifié par ce qu’il fait
  à l’autre, et la règle de conception découle de la règle morale : **Écho** au centre (on demande, on ne dicte pas) ;
  **Seuil** (une porte qu’on ouvre ensemble : rien n’arrive si l’autre ne la franchit pas, il peut refuser) ;
  **Miroir** (le sceau revient d’abord sur le scribe : répondre plutôt qu’ordonner, s’engager soi-même) ; **Équilibre**
  (personne ne prend plus qu’il ne donne) ; **Temps** (un réveil à son heure plutôt qu’une crue) ; ni **Ancrage**
  (enchaîner une seconde fois) ni **Inversion** (effacer sans rien proposer). Le **Deuxième Interdit** (« ne jamais
  effacer le sceau d’autrui sans son consentement ») est relu par Anselme non comme une règle de propriété, mais comme
  une règle de consentement : il protège celui que le sceau engage.
- **Distinguer pacte, second ancrage, effacement.** Deux quiz opposent au pacte des sceaux **parfaitement stables**
  (100) : celui du Grand Archiviste (les cinq glyphes + Ancrage et Persistance → ancré et permanent : second ancrage)
  et celui d’un Ratureur (Inversion : Son → Silence, non ancré : effacement). Leçon : la stabilité mesure la qualité du
  geste, jamais sa légitimité. La règle de `readPact` est donnée en clair par Ysaline avant le défi final, dont
  l’exigence est exactement `PACT_REQUIREMENT`.

### Les Trois Interdits (L14)
1. Ne jamais ancrer un sceau dans un être vivant.
2. Ne jamais effacer le sceau d’autrui sans son consentement.
3. Ne jamais tracer un sceau qu’on ne sait pas lire.

Ils sont préparés dès le début : « un sceau se lit » (L1, qui annonce le 3e), l’avertissement de Jessamine
sur la Sève (L6), le Miroir présenté comme le moyen licite de se viser (L12, qui annonce le 1er). En L14,
on les enseigne par des cas concrets (la plaie de Tibo, le sceau inconnu sur la porte du moulin, le grimoire
des Archives) plutôt que par cœur.

## 3. Objectifs d’apprentissage transférables

- **Raisonnement systémique** : un résultat dépend des relations entre les éléments (voisins, cœur,
  contradictions) autant que des éléments eux-mêmes. Deux fois les mêmes glyphes peuvent donner deux
  stabilités différentes (L10).
- **Anticipation** : prévoir l’effet avant d’agir, puis comparer la prévision à la lecture. Les quiz
  demandent presque tous un pronostic chiffré ou un choix motivé.
- **Économie de moyens** : la meilleure solution est la plus juste, pas la plus puissante (encre plafonnée
  en L2, L3, L4 et L5 ; plafond de puissance en L8 ; l’élégance en encre récompensée dans les énigmes).
- **Décomposition et ordre des opérations** : un calcul se fait par étapes (cercle → cœur → glyphes →
  relations → contradictions → inversion → fusion) ; changer l’ordre change le résultat (L13).
- **Éthique de la compétence** : savoir faire n’autorise pas à tout faire ; on lit, on demande, on respecte
  le travail d’autrui (L14).
- **Concevoir sous contrainte éthique** : une contrainte morale (le consentement) se traduit en exigences
  de conception vérifiables (demander, laisser refuser, s’engager soi-même, ne pas forcer le rythme), et une
  solution techniquement excellente peut rester inacceptable (L18).
