# Pédagogie — L’Atelier des Sceaux

Siège **Pédagogie** du conseil. Livrables : `src/data/lessons.ts` (14 leçons), ce document,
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
  `l-double-cercle`, et l’encre commune. Les encres spéciales ne sont jamais exigées. Le test le vérifie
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
