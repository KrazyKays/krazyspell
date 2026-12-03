# Refonte v2 — Synthèse du conseil et arbitrages

Coordination du conseil. Ce document fait autorité quand deux sièges se contredisent. Il ne remplace
pas les documents des sièges : il dit lequel l'emporte, et pourquoi.

| Siège | Document | Contenu |
|---|---|---|
| Magie & systèmes | [MAGIE.md](MAGIE.md) | grille, 14 glyphes, grammaire d'ensembles, économie, monde, 10 énigmes |
| Pédagogie & progression | [PEDAGOGIE.md](PEDAGOGIE.md) | compétences, boucle N0–N4, cours, carnet, évaluation furtive, première heure |
| Univers & narration | [UNIVERS.md](UNIVERS.md) | diagnostic WHA, 4 univers notés, bible *Les Arpenteurs* |
| Interaction & reconnaissance | [INTERACTION.md](INTERACTION.md) | pipeline $Q, qualité, patrons, timbre, entrées, accessibilité, protocole de test |
| Technique & prototype | [PROTOTYPE.md](PROTOTYPE.md) | inventaire du code, architecture `src/v2/`, tests, jalons P0–P5, go/no-go |

---

**État** : deux tours de travail (rédaction, puis relecture croisée alignée sur les arbitrages
ci-dessous). Chaque document se termine par une section de relecture croisée qui trace ce qui a changé.
Aucune contradiction connue ne subsiste entre documents ; les décisions de direction restent au porteur
(§ 3). Rien n'a encore été implémenté ni mesuré : tous les chiffres (coûts, seuils, taux de
reconnaissance) sont des cibles calculées à la main, à vérifier par le code et les tests de P0–P2.

## 0. Révision du porteur (fait autorité sur tout ce document)

Après le premier conseil, le porteur du projet a tranché (détail : BRIEF.md, « Révision du porteur ») :
**aucun aperçu de l'effet jamais** (R1), **pas de surbrillance des cases, le contour se cale sur la
grille** (R2), **nettoyage du glyphe sans nom ni effet** (R3), **carnet = bloc-notes libre avec copie de
tracé** (R4), **sort irréversible, scène recommençable** (R5), **les cours enseignent, terrain
d'entraînement** (R6), **adultes, téléphone, *Arpenteurs*** (R7).

Arbitrages rendus caducs ou modifiés :

| Arbitrage | Statut |
|---|---|
| A6 (lecture avant lancement, « ? », épreuves voilées) | **caduc** (R1) |
| A24 (nom de la matière dans la lecture) | **caduc** (R1) ; reste vrai que l'interface ne nomme jamais un glyphe trouvé |
| A26 (validation du carnet par page) | **caduc** (R4) |
| A25 (ce qui fait reculer l'aide) | **à revoir** : l'aide est celle des cours et des patrons, pas du carnet |
| A29 (noms de sorts qui trahissent un glyphe) | **assoupli** : vaut pour les glyphes trouvés ; un glyphe enseigné peut être nommé en cours (R6) |
| A2 (cases à ≥ 50 %, cases limites affichées) | **modifié** : le contour calé sur la grille (R2) supprime l'ambiguïté des cases limites |
| A32 (budgets d'É8) et tout « rembobinage gratuit » | **modifié** (R5) : chaque lancer coûte pour de bon ; budgets et pars à revoir |
| Q3 (exception sur la lecture) | **sans objet** (R1) |

Nouveaux arbitrages après la révision :

| # | Point | Arbitrage | Raison |
|---|---|---|---|
| A34 | **Encre du contour** | **Le périmètre du contour calé, en côtés de case** (Interaction et Pédagogie d'accord) | On paie ce qu'on voit. Aire et périmètre deviennent exacts, et la loi « côté ×2 → aire ×4 » aussi. La leçon d'isopérimétrie change de forme sans disparaître : sur une grille, c'est le carré qui couvre le plus pour un périmètre donné, et un contour en escalier coûte autant que sa boîte |
| A35 | **Recommencer une feuille** | **Gratuit** : budget d'encre rendu, scène remise à son état initial | Recommencer n'est pas une punition, c'est la seule façon de ne jamais rester bloqué (R5) |
| A36 | **Glyphe trouvé dans l'énigme qui le fait découvrir** | **Jamais exigé** : chaque énigme garde au moins une solution sans lui (proposition DP5 de Pédagogie) | Sans aperçu ni validation, l'exiger serait un pari |
| A38 | **Miroir posé dans un contour** (révise A22) | **Non lu** : un axe se trace hors de tout contour, à travers la grille, et se cale sur une ligne ; il vaut pour tout le sceau (règle d'Interaction, recommandée par Magie) | Une seule façon de poser un axe, visible au calage ; É8 n'en dépend pas |
| A39 | **Budgets sans rembobinage** | Formule de Magie : budget = max(1,5 × par ; solution la plus chère + 2 ; erreur typique + réparation). Pars et budgets : MAGIE.md § 7 | Laisse de la place à une erreur de tracé et à sa réparation sans forcer à recommencer |
| A37 | **Lancement** | Maintien de 800 ms, bouton inactif pendant le tracé ; « Recommencer la scène » mis en avant quand l'encre est épuisée | Un sort irréversible doit être lancé volontairement |

## 1. Ce sur quoi les cinq sièges s'accordent

- **Le sceau, c'est la carte.** On dessine sur la grille de la scène ; la scène *est* la carte (vue du
  dessus). Contour = zone, glyphes = quoi, flèche = vers où.
- **Rien de ce qui a un sens ne dépend d'une information invisible** (ordre ou sens des traits, vitesse,
  pression). Tracé, timbre et clavier produisent des sorts identiques.
- **Seuls les glyphes sont classés** par la reconnaissance ; le contour et la flèche sont *mesurés*
  géométriquement. La classe d'un glyphe est invariante en rotation et en taille ; orientation, taille
  et position sont extraites comme paramètres.
- **La qualité de tracé ne change jamais quel glyphe ni quelles cases.** Elle joue sur l'économie, par
  paliers visibles.
- **Budget d'encre par énigme, rembobinage gratuit**, pas de réserve globale au prototype : la démarche
  expérimentale ne doit rien coûter.
- **Les cours enseignent des sorts nommés et la grammaire, jamais le sens d'un glyphe isolé** ; le monde
  donne les glyphes sans étiquette ; chaque glyphe apparaît dans une paire de sorts nommés qui ne
  diffèrent que par lui.
- **Carnet validé par pages** (3–4 glyphes), nouvelle observation exigée après un échec : la force brute
  coûte plus cher que le raisonnement.
- **Pas d'interdit hérité de *Witch Hat Atelier*** : remplacé par une règle physique douce sur le vivant
  (§ 2, A9).
- **Prototype isolé** dans `src/v2/` avec son propre point d'entrée, la 0.6 reste jouable à côté.

## 2. Arbitrages entre sièges

| # | Point de friction | Positions | Arbitrage | Raison |
|---|---|---|---|---|
| A1 | **Taille de grille** | Magie 9×9 ; Interaction 8×8 sur téléphone ; Pédagogie raisonnait en 10×10 | **9×9 logique**, loupe d'écriture sur téléphone ; repli **7×7** (pas 8×8) selon le critère d'A1 bis | La case centrale porte les symétries, les pivots et les axes — c'est de la géométrie enseignée. Une grille paire n'a pas de centre. Le repli garde un centre. Tous les docs passent en 9×9 |
| A2 | **Quand une case est dans la zone** | Magie et Interaction : ≥ 50 % d'aire ; Prototype : centre de case | **≥ 50 % d'aire**, calcul en entiers (Prototype garde ses unités 1/64 de case), cases limites (40–60 %) signalées à la lecture | Deux sièges sur trois, plus intuitif, et donne un plancher de taille naturel. Le surcoût de calcul est négligeable sur 81 cases |
| A3 | **Encre** | Brief : longueur réelle ; Magie : trait lu et nettoyé, glyphe proportionnel à sa taille ; Interaction : longueur canonique ; Prototype : proportionnelle + taille minimale ; Pédagogie supposait un forfait | **Contour et flèche : longueur du trait nettoyé** (lissé, le tremblement ne coûte rien). **Glyphes : longueur canonique × palier de taille** (3 paliers, ceux qui donnent la force) ; sous la taille plancher, le glyphe n'est pas lu. Tracé net : −20 % | Garde la géométrie (périmètre = coût, aire = effet) là où elle enseigne ; empêche d'écrire minuscule ; ne punit ni le tremblement ni l'appareil. C'est une évolution assumée du brief (décision 2) |
| A4 | **Force** | Magie : taille du glyphe relative au contour, 3 paliers | Adopté. Le palier se voit pendant le tracé | Lisible, et cohérent avec A3 (plus fort = plus cher) |
| A5 | **Mode timbre** (ex-« tampon ») | Interaction : qualité 0,6 et encre ×1,1 ; Magie refuse le ×1,1 | **Qualité 0,6 fixe, encre ×1,0.** Aucun contenu n'exige une qualité > 0,6 | Le timbre n'obtient déjà jamais le rabais « net » (−20 %) : il est donc plus cher qu'un bon tracé. Un surcoût en plus punirait l'accessibilité |
| A6 | **Lecture avant lancement** | Brief : lecture complète ; Pédagogie : « ? » pour un glyphe jamais observé, épreuves voilées ; Magie : conséquences seulement pour les règles validées au carnet | **Les cases touchées sont toujours affichées.** L'effet s'affiche pour les glyphes déjà observés ; « ? » sinon ; les **conséquences en chaîne** (réactions, propagation) seulement pour les règles validées au carnet. **Épreuves de prédiction à lecture voilée : facultatives**, réservées à la confirmation de règles | Sans cela la lecture devient un oracle et les patrons muets n'ont plus de sens. L'erreur reste explicable : le lancer, gratuit à rembobiner, montre et explique. **Exception au brief : soumise au porteur (Q3)** |
| A7 | **Plusieurs contours par sceau** | Magie : jusqu'à 4 ; Prototype : un seul | **Jusqu'à 4, introduits à l'énigme 5** ; P2 livre d'abord un contour, P3 les opérations d'ensembles | Intersection et différence sont la meilleure géométrie du jeu ; les énigmes 1–4 n'en ont pas besoin, le phasage est donc gratuit |
| A8 | **Glyphes de transformation** | Pédagogie en demande au moins deux ; Magie a Miroir (axe) et Tourbillon (quart de tour) + translation par flèche | **Couvert par Magie** (symétrie axiale, rotation, translation). Pas de « Double » séparé : l'agrandissement passe par la taille du contour | Évite un 15ᵉ glyphe ; la règle aire ×4 se vit déjà en redessinant plus grand |
| A9 | **Le vivant** | Univers : « la carte ne montre pas les vivants », aucun tracé ne les vise ; Magie : « on ne blesse pas, on écarte » | **Synthèse** : le vivant n'est jamais une cible — un sort agit sur le terrain, jamais sur un être. Les êtres *réagissent au terrain* (ils s'écartent du Feu, contournent l'eau). Sur la carte, ils apparaissent comme des repères relevés, pas comme des cases ciblables | Garde les énigmes de Magie (chèvre, mouton), donne sa loi au monde, protège le jeune public |
| A10 | **Miroir hors contour** | Magie : l'axe se pose hors de tout contour ; Interaction le lirait « flottant » | **Autorisé** : un axe est un élément de premier rang du sceau (comme un contour), pas un glyphe rattaché. Interaction ajoute la catégorie « axe » au pipeline de segmentation | Un axe *doit* pouvoir être entre deux contours, sinon la symétrie perd son sens |
| A11 | **Chiralité du Tourbillon** | Magie : le sens de la spirale donne le sens de rotation ; Interaction : pas de paires qui ne diffèrent que par un miroir (C1) | **Une seule classe, deux gabarits** (gauche et droite) ; la chiralité est un **paramètre** mesuré, comme l'orientation d'une flèche, affiché à la lecture. Point de contrôle en P1 : si la chiralité est mal lue > 3 %, on passe à une flèche courbe | Pas de confusion de classe possible ; reste un risque de mesure, testable tôt |
| A12 | **Public** | Pédagogie : 10–13 noyau ; Univers : 10–14 + adultes | **Tranché par le porteur (Q2) : adultes, joueurs occasionnels à réguliers.** L'éducatif devient le plaisir de comprendre (famille *Euclidea*, *Outer Wilds*, *Chants of Sennaar*), sans programme scolaire. Le jeu reste accessible aux adolescents sans les viser | Décision du porteur ; conséquences en § 2 bis |
| A13 | **Candidats de reconnaissance** | Interaction : tous les glyphes ; Prototype : seulement ceux connus du joueur | **Tous les glyphes du jeu**, mais les alternatives d'ambiguïté proposées au joueur sont limitées à ceux qu'il a vus | Restreindre aux connus ferait reconnaître un glyphe jamais vu comme un glyphe connu : faux positifs silencieux |
| A14 | **Le cercle optimal** | Magie signale que le cercle est le contour le plus économe, donc l'économie pousse vers le « cercle à signes » que l'Univers veut éviter | **On l'assume comme leçon** (isopérimétrie : à périmètre égal, le cercle couvre le plus), mais la rastérisation à 50 % rend un carré aligné presque aussi rentable, et beaucoup d'énigmes demandent des formes non circulaires (bandes, L, losanges). Aucun ornement circulaire dans la direction artistique | La découverte « le rond est le plus économe » est une victoire pédagogique, pas un cliché ; le cliché, c'est l'esthétique, et elle est de ressort Univers |
| A15 | **Nombres à l'écran** | Pédagogie : quantités visuelles, chiffres sur demande | Adopté pour tout le prototype (encre en jauge de trait, aire en cases surlignées) | La règle ×4 se voit avant de se calculer |
| A3 bis | **Formule exacte du coût d'un glyphe** | Magie : L₁ × palier (×0,5 / ×1 / ×1,5), opérateurs à coût fixe ; Prototype : L₁ × ratio du palier × côté du contour hôte | **Formule de Magie** (MAGIE.md § 4.1–4.2, coûts déjà recalculés) | « Plus fort = plus cher » se lit d'un coup d'œil, sans dépendre du contour. La loi d'échelle est déjà portée par le périmètre du contour, qui croît avec le côté : c'est lui qui enseigne aire contre périmètre. Le risque d'une force bon marché sur une grande zone (MAGIE R11) est tenu par le collatéral et la médaille « juste » |
| A17 | **Seuils de reconnaissance** | Interaction : ≥ 95 % sur corpus ; conseil : ≥ 90 % souris, ≥ 85 % doigt en situation | **Conseil = critère de sortie de P1, Interaction = cible** | Le premier se mesure en jeu, le second sur un corpus enregistré : ils ne mesurent pas la même chose |
| A18 | **Déterminisme du calcul** | Interaction emploie section dorée, `exp` et `ln` | **Tables précalculées** pour toute grandeur qui change une lecture (Prototype § 4) | Un même dessin doit donner la même lecture sur tous les navigateurs |
| A19 | **Longueur de flèche** | Interaction aimante le timbre aux demi-cases ; Magie lit en cases entières | **Cases entières partout** | Un seul modèle, celui du moteur |
| A20 | **Thème visuel par défaut** | Univers : papier clair ; Interaction : craie sur ardoise sombre | **Papier clair par défaut** si Q1 = *Arpenteurs* (c'est le support du métier), mode sombre en réglage et automatique selon le système | La direction artistique suit l'univers |
| A1 bis | **Critère de repli 7×7** | A1 disait « < 6 mm par case avec loupe », qui ne se déclenche jamais (la loupe agrandit toujours) | **Repli 7×7 si la case fait < 5,5 mm sans loupe** sur le téléphone de référence, **ou** si en P0 la loupe sert à plus de la moitié des contours tracés au doigt | Mesure ce qui compte : le confort sans aide. Interaction mesure 6,3–6,7 mm sur un téléphone courant (5,1 mm sur un écran de 320 px) |
| A21 | **Granularité de l'annulation** | Interaction : par trait ; Prototype : par élément | **Par trait** (un geste d'annulation retire le dernier trait) ; un appui long sur un élément l'efface entier | Le trait est l'unité du geste ; l'élément s'efface aussi, mais volontairement |
| A22 | **Portée de l'axe (Miroir)** | Magie ne dit pas ce que fait un axe tracé dans un contour | **L'axe vaut toujours pour tout le sceau**, où qu'il soit posé ; sa position ne fixe que la ligne de symétrie | Une seule règle, visible, sans cas particulier |
| A23 | **Retouches de formes** | Interaction (§ 11.3) : Pierre (escalier tourné de 45° ≈ zigzag) et Tenue (risque de confusion avec Guet) | **Adoptées** : marches inégales pour Pierre ; barre dépassante et arc qui ne la traverse pas pour Tenue. Six glyphes à surveiller en P1 : Feu, Eau, Vent, Sève, Bord, Tourbillon | Contrainte de reconnaissance, non négociable ; le sens ne change pas |
| A24 | **Nom de la matière dans la lecture** | Magie § 6 nomme et colore la matière ; Pédagogie : ça donne la réponse avant le carnet | **Tant que la page du carnet n'est pas validée**, la lecture montre la *forme* du glyphe ou l'étiquette que le joueur lui a lui-même donnée, jamais son nom. La couleur d'effet n'apparaît qu'après une observation (c'est un fait vu, pas une révélation) | Prolonge A6 : l'interface ne dit jamais ce que le joueur n'a pas encore découvert |
| A25 | **Ce qui fait reculer l'aide** | Interaction § 4.4 : la qualité du tracé ; Pédagogie : la reconnaissance et la réussite | **Reconnaissance et réussite** ; la qualité n'intervient jamais dans l'estompage | La qualité est du *comment* ; l'estompage mesure le *savoir* (brief, décision 4) |
| A26 | **Unité de validation du carnet** | Prototype § 3.8 : par hypothèse ; Pédagogie et § 1 : par page | **Par page** (3–4 glyphes), nouvelle observation exigée après échec | Seule parade à la force brute (§ 1) |
| A27 | **Rythme d'introduction des glyphes** | Magie : É4, É6, É8 introduisent deux glyphes chacune | **Proposition de Pédagogie adoptée** : Pierre avant É4 (Inversion y devient facultative), Garde après É6, Miroir après É8. Les énigmes ne changent pas, seul le moment où le glyphe est trouvé | Un glyphe nouveau toutes les ~12 minutes, c'est trop dense pour un joueur occasionnel qui joue par sessions courtes |
| A28 | **Loi « côté ×2 → aire ×4 »** | Pédagogie note qu'elle n'est qu'approchée avec la règle des 50 % | **Assumée** : les épreuves demandent de *comparer* (« environ 4 fois plus »), pas de calculer | La grille rend la loi visible ; l'exactitude n'est pas l'objectif |
| A29 | **Noms des sorts enseignés** | Pédagogie nomme un sort *Foyer tenu*, Univers appelle le glyphe Feu « Foyer » dans la légende | **Aucun nom de sort ne contient un nom de légende de glyphe** (*Foyer tenu* devient *Veilleuse*) | Sinon le nom du sort donne le sens du glyphe avant le carnet |
| A30 | **Nombre de testeurs** | Conseil et Prototype : 10 ; Pédagogie : 12–16 | **10 au minimum** (seuil des critères go/no-go), **cible 12–16** si le recrutement le permet, adultes, moitié joueurs occasionnels, moitié réguliers | Le minimum rend le test faisable ; la cible rend les écarts de compréhension lisibles |
| A31 | **Simplification du contour selon l'appareil** | Prototype note que la tolérance (ε 0,10 c souris, 0,15 c doigt) fait varier légèrement l'encre d'un même dessin selon l'appareil | **Conservé**, ε enregistré dans le contexte de capture | Un doigt tremble plus qu'une souris : c'est le même principe que « le tremblement ne coûte rien ». L'écart est inférieur à une goutte sur les contours de référence |
| A32 | **Budget de l'énigme 8 avant Miroir** | Avec A27, É8 se joue d'abord sans Miroir : la solution « trois quarts de tour » coûte 32, le budget passe de 18 à 34 | **Budget 34 au premier passage, par 16** ; l'énigme revient après la découverte du Miroir avec budget 18 et par 10 (le reflet) | Rembobinage gratuit et médailles indépendantes : un budget large ne coûte rien à l'apprentissage, et la revisite fait *sentir* ce que le Miroir économise |
| A33 | **Part des glyphes trouvés** | Univers : 8 en cours, 6 trouvés ; Pédagogie (après Q2) : 7 et 7, la Garde devient trouvée | **7 et 7** : la Garde (*Réserve*) est trouvée après É6 ; le cours 7 la suppose trouvée et montre ce qu'on en fait | Pour des adultes, le plaisir est dans la découverte. Et la *Réserve*, le « non » des Passeurs, gagne à se trouver sur une borne de la Marge plutôt qu'à s'apprendre en cours |
| A16 | **Vocabulaire du jeu** | Univers : « tracé », « tracé-type », « mode timbre » | **Adopté dans le texte du jeu si Q1 = *Arpenteurs*** ; les termes du brief restent dans le code et la doc technique | Dépend du choix d'univers |

## 2 bis. Conséquences du public adulte (Q2)

| Domaine | Avant | Après |
|---|---|---|
| **Éducatif** | géométrie de cycle 3–4, lexique-pont scolaire, mode classe envisagé | **plaisir de comprendre** : la géométrie intuitive et la démarche expérimentale restent le cœur, mais sans référence scolaire ni mode classe ; le jeu se range près d'*Euclidea* ou d'*Outer Wilds*, pas des jeux éducatifs |
| **Rythme** | sessions guidées, voix pour les 9 ans | **sessions courtes** (10–20 min) qui se ferment sur une découverte, reprise facile ; profondeur pour les réguliers (défis, revisites, création, partage) |
| **Cours** | démonstrations explicites, ton bienveillant | plus brefs, plus elliptiques ; le joueur adulte infère vite, l'estompage démarre plus tôt |
| **Carnet** | 5 niveaux d'aide, pages courtes | même mécanique, ton moins scolaire ; il devient le principal outil de **reprise** après une pause |
| **Ton et univers** | chaleureux, lisible par un enfant | lucide, nuancé ; enjeux moraux adultes (*Arpenteurs* : qui a le droit de redessiner la terre des autres) |
| **Difficulté** | courbe très douce | courbe douce au départ (occasionnels), plafond haut (réguliers) : médailles, contraintes facultatives, énigmes de création |
| **Test et données** | mineurs, consentement parental | adultes volontaires ; testeurs moitié occasionnels, moitié réguliers |

## 2 ter. Le téléphone comme appareil principal (Q10)

| Domaine | Conséquence |
|---|---|
| **Écran** | conçu d'abord en **portrait** sur un téléphone de 390 px de large ; paysage et grands écrans viennent ensuite |
| **Grille** | 9×9 avec loupe d'écriture ; la mesure de P0 sur le téléphone Android de référence décide du repli 7×7 (A1 bis). C'est maintenant le risque n° 1 du projet |
| **Reconnaissance** | le **doigt** est l'entrée de référence : le seuil de sortie de P1 au doigt (≥ 85 %) devient le critère principal, la souris passe au second plan |
| **Sessions** | 10–20 min, interruption à tout moment (appel, notification) sans rien perdre : sauvegarde à chaque trait (INTERACTION.md § 6.6) |
| **Appareils de test** | téléphone Android de milieu de gamme d'abord, iPhone ensuite ; tablette et ordinateur gardés pour vérifier que rien ne casse |
| **Distribution** | le prototype reste une page web (jouable sur téléphone, installable comme application web) ; la question des magasins d'applications vient après le go |

## 3. Ce qui reste au porteur du projet

Les décisions ci-dessous changent la direction du jeu : elles ne sont pas arbitrables par le conseil.
Les décisions de détail de chaque siège (seuils, réglages) suivent les recommandations des documents
tant que le porteur ne dit pas autre chose.

| # | Question | Recommandation du conseil |
|---|---|---|
| Q1 | **Univers** | **Tranché : *Les Arpenteurs*** (avec les greffes Craie et Épure d'UNIVERS.md) ; vocabulaire « tracé », « tracé-type », « mode timbre » adopté dans le texte du jeu (A16) |
| Q2 | **Public** | **Tranché** : adultes, joueurs occasionnels à réguliers |
| Q3 | Lecture avant lancement | **Sans objet** : aucun aperçu (R1) |
| Q4 | **Encre** | **Tranché par le conseil** : glyphes à longueur canonique × palier (A3), contour au périmètre calé (A34) |
| Q5 | **Moyens** (P0 livré, P1 en première itération) : environ 42 jours-développeur, soit 1 développeur ~10 semaines ou 2 développeurs ~6 semaines, plus le test utilisateur en deux séances ; appareils de référence : téléphone Android de milieu de gamme, puis iPhone | Selon disponibilité ; acquérir le téléphone de référence avant P0 |
| Q6 | **Données de tracés** (calibration de la reconnaissance) | **Tranché : le porteur est le seul testeur** tant que le jeu ne lui convient pas ; ses tracés, sur son appareil (`#/calibration`). La généralisation à d'autres mains reste à mesurer avant P5 (PROTOTYPE § 6.1) |
| Q7 | **Télémétrie** du test utilisateur | Locale, opt-in, export manuel ; aucune donnée envoyée à un serveur |
| Q8 | **Sort de la 0.6** | **Tranché : supprimée** de `main` dès la fin de P0 (0.7.0), sans archive jouable ; elle reste dans l’historique git (`7612d93`) |
| Q9 | **Titre du jeu** | **Tranché : *Les Arpenteurs*** |
| Q10 | **Appareil principal** | **Tranché : téléphone** (§ 2 ter) |
| Q11 | **Terrain d'entraînement : peut-on y recopier la scène en cours ?** | **Tranché : non** : on y pose des accessoires génériques à la main (PEDAGOGIE DP1). Recopier la scène serait un aperçu déguisé, contraire à R1 |
| Q12 | **Recueil de ce qui a été dit en veillée** (sorts enseignés et ce qu'en dit le maître) | **Tranché :** veillées **rejouables** ; un recueil consultable seulement si les tests montrent que les joueurs occasionnels oublient les glyphes *enseignés* (PEDAGOGIE DP2) |
| Q13 | **Aide des compagnons** quand on recommence souvent une scène (sans jamais dire le sens d'un glyphe trouvé) | **Tranché : oui, réglable** (PEDAGOGIE DP3) |

Arbitrage de dernière minute : **A40** — pas de flèche de sens sur le Tourbillon nettoyé (demandée par
Pédagogie) : la spirale nettoyée montre déjà son sens par sa forme, et une flèche annoncerait l'effet,
contraire à R1 et R3.

## 4. Plan proposé

Jalons de [PROTOTYPE.md](PROTOTYPE.md), § Plan, mis à jour par les arbitrages :

| Jalon | Contenu | Critère de sortie |
|---|---|---|
| **P0** Tracé + grille | capture souris/doigt/stylet, grille 9×9 avec loupe, rendu Canvas en calques | mesure du mm par case sur les 3 appareils, sans loupe, et part des contours tracés à la loupe (décide le repli 7×7, A1 bis) ; 60 fps pendant le tracé |
| **P1** Reconnaissance | $Q + filtre structurel, 14 glyphes, corpus de tracés, matrice de confusion | ≥ 90 % souris, ≥ 85 % doigt au premier coup ; **arrêt si < 80 % au doigt** ; chiralité (A11) |
| **P2** Lecture + simulation | rastérisation 50 % en entiers, un contour, lecture avant lancement (A6), monde en 4-voisinage | tests de rastérisation sur les fixtures de MAGIE.md annexe A |
| **P3** 10 énigmes | énigmes de MAGIE.md § 7 dans l'ordre d'introduction d'A27, multi-contours dès l'énigme 5, revisites (É6 avec Garde, É8 avec Miroir) | chaque énigme ≥ 2 solutions trouvées par le solveur et rejouées par tracé synthétisé |
| **P4** Patrons, carnet, timbre | estompage N0–N4, carnet par pages, mode timbre (A5), première heure de PEDAGOGIE.md | partie complète de la première heure en timbre comme en tracé |
| **P5** Test utilisateur | 10 adultes au minimum (moitié occasionnels, moitié réguliers), séance de 15–20 min puis reprise 3 à 7 jours plus tard | critères go/no-go de PROTOTYPE.md, tenus dans les deux groupes, dont la reprise (C13) et la fin de séance sur une découverte (C14) |

**À lancer tout de suite, sans attendre le code** : collecte du corpus de tracés (P1) et recrutement
des testeurs (P5).

## 5. Risques transverses

| Risque | Sièges | Parade |
|---|---|---|
| La reconnaissance au doigt n'atteint pas 85 % | Interaction, Prototype | point d'arrêt en P1 ; redessin des paires confondues > 3 % ; gabarits personnels |
| Le jeu se lit comme un exercice scolaire ou un « jeu éducatif » pour enfants | Pédagogie, Univers | aucun chiffre par défaut, pas de quiz, cours dispensables, métier diégétique ; on vend le plaisir de comprendre, jamais une leçon |
| Un jeu de savoir perd le joueur occasionnel entre deux sessions | Pédagogie, Interaction | carnet de reprise, aide graduée, sessions de 10–20 min qui se ferment sur une découverte |
| Le carnet décourage les plus jeunes | Pédagogie | 5 niveaux d'aide graduée, pages courtes |
| Sous-texte colonial de la cartographie (*Arpenteurs*) | Univers | garde-fous d'écriture d'UNIVERS.md ; les Passeurs ont raison sur des points essentiels |
| Proximité avec *Carto* | Univers | différenciation par la magie dessinée et la géométrie ; à surveiller en direction artistique |
| Trop de contenu pour une petite équipe | Prototype | 10 énigmes, une seule scène (Val-Croisé, feuille 12) pour la tranche verticale |
