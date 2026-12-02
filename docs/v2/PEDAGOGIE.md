# Pédagogie & progression — refonte v2

Siège **Pédagogie & progression** du conseil. Ce document construit sur `docs/v2/BRIEF.md` (décisions 1 à 11
tenues pour acquises) et instruit les pistes 12 (vocabulaire réduit, matière enseignée, sorts connus).
Les désaccords avec le brief sont signalés par **[Désaccord]** ; les demandes aux autres sièges par **[→ Siège]**.

Noms de glyphes : noms de travail descriptifs, à aligner sur `MAGIE.md`. Grille d’exemple : 10×10, colonnes
A–J, lignes 1–10. « Encre » = longueur réelle du trait, comptée en côtés de case ; les chiffres d’encre
cités ci-dessous sont ceux du **contour seul** (le glyphe ajoute un coût fixe) (piste du brief, que ce
document suppose retenue : elle porte une bonne part de la géométrie).

---

## 0. Ce que la v1 nous apprend

La v1 (`docs/PEDAGOGY.md`, `src/data/lessons.ts`) avait une pédagogie solide sur le papier : une notion par
leçon, erreur explicable, réinvestissement, maîtrise par l’usage (`src/data/mastery.ts` : niveaux 1→3 après
3 puis 8 lancers réussis). Trois défauts à ne pas reconduire :

| Constat v1 | Conséquence | Correction v2 |
|---|---|---|
| Leçons en 5 étapes fixes (dialogue → observe → trace → **quiz** → défi), 18 leçons, 28 glyphes | Rythme scolaire ; le quiz est un contrôle hors situation ; 28 glyphes saturent la mémoire de travail | Cours courts sans quiz ; 12-15 glyphes ; l’évaluation est dans les situations |
| La fiche du glyphe dit ce qu’il fait (propriétés révélées par niveau) | Le savoir est dans l’interface ; on lit au lieu d’induire | Patrons muets ; carnet rempli par le joueur ; le jeu valide, il n’énonce pas |
| Maîtrise = nombre de lancers réussis | Compte la répétition, pas la compréhension ; un lancer réussi par tâtonnement compte autant qu’un lancer prévu | Maîtrise = réussite **sans étayage, dans un contexte nouveau, espacée dans le temps** (§6) |
| Matière transférable = « raisonnement systémique », calcul de stabilité | Compétence réelle mais propre au jeu, peu reliée à un savoir scolaire | Géométrie sur grille et démarche expérimentale, explicitement visées (§1) |

À récupérer : le principe « l’erreur est une lecture », la vérification automatique que chaque défi est soluble
avec les seuls glyphes garantis (test `lessons.test.ts`), la règle « une notion nouvelle à la fois ».

---

## 1. Objectifs d’apprentissage

### 1.1 Position du siège sur la piste « géométrie intuitive + démarche expérimentale »

**On la retient, mais hiérarchisée et resserrée.**

1. **Objectif premier : la démarche expérimentale** (observer → supposer → tester → conclure → réviser).
   C’est le cœur mécanique du jeu (patrons muets + carnet d’hypothèses) : on l’exerce à chaque glyphe trouvé,
   sans rien ajouter. C’est aussi la compétence qui a le plus de chances de se transférer, à condition d’être
   rendue consciente (le carnet le fait).
2. **Objectif second : la géométrie sur quadrillage**, limitée à ce que la grille rend *honnête*.

**[Désaccord partiel avec la piste 12]** La liste « aire/périmètre, échelle, symétries, rotations, angles,
proportions » est trop large pour une grille de 8×8 à 10×10 :

| Notion | Verdict | Raison |
|---|---|---|
| Aire / périmètre | **Cœur** | Si l’encre = longueur du trait, le périmètre est le *coût* et l’aire est l’*effet* : la confusion classique aire/périmètre devient une décision économique jouée cent fois. Rien de plus naturel. |
| Agrandissement, effet sur l’aire (×2 côté → ×4 aire) | **Cœur** | Contre « l’illusion de linéarité » documentée en didactique (De Bock, Van Dooren, Verschaffel). La grille rend le ×4 visible : on compte les cases. |
| Échelle (carte ↔ terrain) | **Cœur si l’Univers retient *Les Arpenteurs*** | « Ce qu’on trace sur la carte arrive au terrain » : une carte 5×5 qui commande un terrain 10×10 *est* une échelle 1:2. Sinon, secondaire. |
| Symétrie axiale | **Retenue** | Axes horizontal, vertical, diagonal : exacts sur quadrillage. |
| Rotation | **Retenue, quarts de tour seulement** | Rotations de 90°/180° exactes sur grille ; au-delà, la grille ment. |
| Angles | **Réduits aux directions** (8 directions, quart et huitième de tour) | On ne mesure pas des degrés sur 10×10. On travaille « tourner d’un quart de tour », « angle droit », « demi-tour ». |
| Proportions | **Fondues dans l’échelle et l’agrandissement** | Pas d’objectif autonome : sans grandeurs continues, on ferait du calcul plaqué. |
| Translation | **Ajoutée** | Un trait orienté qui déplace une zone est une translation ; elle est gratuite mécaniquement. |

Et un **troisième objectif implicite**, qu’il faut nommer pour ne pas le confondre avec les deux autres :
**apprendre une langue artificielle** (vocabulaire de 12-15 glyphes, grammaire de composition). C’est ce que
le joueur apprend *le plus*, et ce qui se transfère *le moins*. Le jeu est donc d’abord un jeu ; la géométrie
et la démarche en sont les retombées visées, pas un programme.

### 1.2 Tranche d’âge

**Recommandation : noyau 10-13 ans (CM2 → 5e), jouable dès 9 ans avec voix, plaisant pour adultes.**

- En dessous de 9 ans : la formulation d’hypothèses par écrit et le carnet deviennent l’obstacle ; la
  distinction aire/périmètre n’est pas encore enseignée.
- 10-13 ans : aire/périmètre et symétrie axiale sont en cours d’apprentissage (cycle 3) ; le jeu tombe pile.
- Contenu de fin de jeu (agrandissement ×k → aire ×k², rotations, échelle) : cycle 4, sert de « défi » aux
  plus âgés et aux adultes sans bloquer les plus jeunes (aucune énigme du fil principal ne l’exige *calculée* :
  on peut la résoudre en comptant les cases).
- Adultes : public des jeux de référence (*Outer Wilds*, *Tunic*, *Chants of Sennaar*) ; ils supportent moins
  bien l’étayage (effet de renversement d’expertise, Kalyuga) → estompage rapide et dispenses (§7).

### 1.3 Carte des compétences

Codes : **G** géométrie, **D** démarche, **L** langue du jeu. Niveaux visés : *E* exposé, *A* autonome, *T* transfert.

| Code | Compétence (vérifiable) | Ce qui la montre dans le jeu | Mécanique porteuse | Lien programme (FR, indicatif) |
|---|---|---|---|---|
| G1 | Distinguer aire et périmètre | Choisir, pour couvrir N cases, le contour qui coûte le moins d’encre ; savoir qu’un même coût peut couvrir des aires différentes | Encre = longueur du contour | Cycle 3, grandeurs et mesures |
| G2 | Comparer des aires en comptant/composant | Prévoir qu’un contour couvre ou non toutes les cibles avant la lecture | Contour = zone | Cycle 3 |
| G3 | Effet d’un agrandissement sur longueurs et aires | Prévoir qu’un contour 2×2 agrandi ×2 couvre 16 cases et coûte 2× plus d’encre | Glyphe d’agrandissement / redimensionnement | Fin cycle 3 (agrandir-réduire), cycle 4 (effet ×k²) |
| G4 | Échelle carte ↔ terrain | Tracer sur une carte réduite pour agir au bon endroit du terrain | Grille-carte (si *Arpenteurs*) | Cycle 3 (lecture de plans), cycle 4 (échelle) |
| G5 | Symétrie axiale sur quadrillage | Placer l’axe pour que la zone réfléchie touche la cible | Glyphe Miroir + trait-axe | Cycle 3 |
| G6 | Rotation d’un quart / demi-tour | Prévoir la position d’une zone tournée autour d’un point | Glyphe Pivot | Cycle 4 (rotations) ; repérage cycle 3 |
| G7 | Directions et translations | Orienter un trait pour déplacer un effet de n cases | Trait orienté | Cycle 3 (repérage, déplacements, programmation) |
| D1 | Observer et consigner | Le carnet relie une observation à un glyphe | Observations auto | Cycle 3 sciences : « pratiquer des démarches scientifiques » |
| D2 | Formuler une hypothèse testable | Associer un sens à un glyphe, compléter une règle à trous | Carnet | idem, cycle 4 |
| D3 | Concevoir un test discriminant | Lancer une *paire minimale* (deux sorts qui ne diffèrent que par un élément) | Bac à sable, situations | idem |
| D4 | Réviser une hypothèse face à une contradiction | Changer une carte de sens après une observation qui la contredit | Contradictions montrées (§4.4) | idem |
| L1 | Reconnaître et tracer les glyphes de mémoire | Tracé sans patron, reconnu du premier coup | Estompage (§2) | — |
| L2 | Décomposer un sort nommé en rôles (où / quoi / vers où / comment) | Modifier un seul constituant pour changer un seul aspect de l’effet | Grammaire | — |
| L3 | Composer un sort jamais vu | Résoudre une situation inédite par une combinaison non montrée | Créer | — |
| L4 | Lire le sort d’un autre | Prévoir l’effet d’un sceau tracé par un personnage | Analyse inverse | — |

**Programmes** : les correspondances ci-dessus sont indicatives ; les programmes de mathématiques des cycles 3
et 4 ont été révisés récemment et doivent être revérifiés sur le texte en vigueur avant toute communication
« alignée sur les programmes ». **On ne transforme pas le jeu en manuel** : pas de vocabulaire scolaire imposé
en jeu, mais un **lexique-pont optionnel** dans le carnet, débloqué *après* qu’une règle est confirmée
(« Les arpenteurs disent *bordure* ; à l’école, on dit *périmètre* »). Le transfert vers l’école n’est pas
automatique (littérature sur le transfert : Perkins & Salomon, « low road / high road ») ; il exige un pont
explicite, que ce lexique fournit à peu de frais, et qu’un éventuel guide enseignant (hors jeu) prolongerait.

---

## 2. Le modèle « apprendre une langue »

### 2.1 Principe

| Langue | Jeu | Exemple |
|---|---|---|
| Phrase toute faite (« Je voudrais un café ») | **Sort nommé** enseigné par un personnage | *Feu de camp* : contour carré 2×2 + glyphe Chaleur |
| Décomposition (« un café » / « un thé ») | **Paires minimales** de sorts nommés | *Feu de camp* vs *Averse* : même contour, glyphe différent → le glyphe dit *quoi*, le contour dit *où* |
| Variation (« deux cafés ») | Changer **un** constituant d’un sort connu | *Feu de camp* étiré en 1×4 pour allumer quatre torches alignées |
| Expression libre | Composer un sort jamais montré | Chaleur + Bord sur un contour 3×3 : un anneau de feu qui protège le centre |

Les sorts nommés sont des **exemples résolus** (effet des exemples résolus, Sweller & Cooper ; synthèse
Atkinson, Derry, Renkl & Wortham) : un problème (« la torche est froide ») et sa solution complète, montrée
par un expert. Le joueur n’induit pas une grammaire à partir d’un seul exemple : il faut **comparer**. La
recherche sur la comparaison de cas (Gentner, Loewenstein & Thompson ; Schwartz & Bransford, « contrasting
cases ») montre qu’on extrait la structure commune bien mieux en confrontant deux exemples qu’en en étudiant
un seul deux fois. Règle de conception :

> **Tout glyphe enseigné par cours apparaît dans au moins deux sorts nommés qui ne diffèrent que par lui
> (paire minimale), et tout constituant grammatical (contour, trait orienté, modificateur) dans deux sorts
> qui ne diffèrent que par ce constituant.**

### 2.2 Répartition entre ce qui est dit et ce qui est trouvé

Le brief demande à la fois l’inspiration *Harry Potter* (on vous apprend des sorts, nommés, avec leur effet)
et des patrons muets (décision 7). Il n’y a pas de contradiction si l’on sépare :

- **Les cours enseignent des phrases** (sorts nommés, dont l’effet *global* est montré et nommé) et la
  **grammaire** (où / quoi / vers où). Ils ne nomment **jamais** un glyphe isolé ni sa signification.
- **Le monde donne des mots** (patrons muets, trouvés sur des murs, pages, gestes). Leur sens s’induit par le
  contexte et l’expérience.
- **Le carnet** est l’endroit où le joueur écrit lui-même ce que chaque mot veut dire.

Ainsi, même un glyphe « enseigné » en cours doit être *décodé* par le joueur (« dans *Feu de camp*, lequel des
traits fait le feu ? »). Environ la moitié des glyphes passe par un cours, l’autre moitié est trouvée (§5.3).

### 2.3 La boucle en 5 étapes

La boucle s’applique à **deux niveaux** : au **glyphe** (le mot) et à la **construction** (contour + glyphe +
trait orienté, la phrase). Chaque glyphe et chaque construction a son propre **niveau d’étayage** (N0 à N4),
suivi séparément. Fondements : étayage/désétayage (Wood, Bruner & Ross), apprentissage cognitif
(Collins, Brown & Newman : modéliser → accompagner → étayer → estomper), estompage des exemples résolus
(Renkl & Atkinson : retirer les étapes une à une, en commençant par la fin ou le début).

| Étape | Ce que voit le joueur | Ce qu’il fait | Critère de réussite | Estompage (retrait de l’aide) | Signaux de ré-étayage |
|---|---|---|---|---|---|
| **N0 Copier** | Le sort complet en filigrane sur la grille, **à la bonne place et à la bonne taille**, ordre des traits animé une fois ; un personnage vient de le tracer | Repasse le contour puis le glyphe | Glyphe reconnu ; contour fermé ; lecture conforme à la cible | Passe à N1 après **1** réussite si la qualité de tracé ≥ moyenne, sinon après 2 | Glyphe non reconnu 2 fois de suite → animation de l’ordre des traits rejouée ; jamais de retour en arrière en dessous de N0 |
| **N1 Compléter** | Le **glyphe** en filigrane mais **flottant** (le joueur le pose) ; le contour absent ; ou l’inverse pour une construction | Choisit **position et taille** du contour (décision 7 : le patron donne la forme, le joueur la place), trace le glyphe sur le filigrane | Lecture qui atteint la cible ; glyphe reconnu | Le filigrane se réduit au **premier trait + points clés** au 2e succès ; passe à N2 après 2 succès dans 2 situations différentes | 2 échecs de reconnaissance ou lecture manquant la cible 3 fois → filigrane complet réaffiché pour ce lancer seulement |
| **N2 Rappeler** | Rien ; après **6 s** d’inactivité sur la grille, une **amorce** discrète (point de départ du premier trait) | Trace de mémoire | Glyphe reconnu du premier coup, sans amorce | Passe à N3 après 2 succès sans amorce, espacés (≥ 1 situation entre les deux) | Amorce sollicitée 2 fois de suite, ou reconnaissance ratée 2 fois → retour N1 pour ce glyphe, remonte dès le succès suivant |
| **N3 Varier** | Une situation où le sort connu **ne marche pas tel quel** (cible plus loin, plus grande, en L, de l’autre côté d’un mur) | Modifie **un** constituant (taille, forme du contour, direction, ajout d’un modificateur) | Situation résolue ; l’analyse montre qu’un seul constituant a changé *intentionnellement* (pas 10 essais de lecture) | Aucun filigrane ; seul indice possible : un personnage rappelle le sort nommé d’origine (« Souviens-toi du *Feu de camp* ») | Plus de **5 cycles lecture-modification** sans progrès → le personnage montre une *variation analogue* sur un autre sort (exemple partiellement résolu), pas la solution |
| **N4 Créer** | Une situation **ouverte** (plusieurs solutions), sans référence | Compose une combinaison jamais montrée ; peut la **nommer** ; elle entre dans son grimoire | Situation résolue par une combinaison absente des sorts nommés ; compétence L3 validée si cela se reproduit dans un 2e contexte | — | Abandon ou plus de 8 cycles → le carnet propose « une piste » : rappelle **deux** observations pertinentes (pas de solution) |

Règles transverses :

- **L’estompage suit la réussite, pas le temps passé.** Un joueur rapide passe de N0 à N2 en trois lancers ;
  un joueur lent garde l’aide autant qu’il le faut. Aucune étape n’est sautée sans preuve… sauf par dispense
  (§7.1).
- **Ré-étayer est local et temporaire** : on remet de l’aide *pour ce lancer, ce glyphe*, et on la retire au
  succès suivant. Pas de « rétrogradation » visible ni de message d’échec.
- **Retour après absence** : un glyphe non utilisé depuis plus de 14 jours réels redescend d’un niveau
  (N3→N2) pour son *premier* usage uniquement ; un succès le restaure.
- **Le geste et le savoir sont suivis à part** (décision 4). Un glyphe reconnu mais tracé tremblant est
  « su » ; la qualité de tracé ne retarde jamais N2→N3, elle ne joue que sur stabilité/encre.

### 2.4 Les sorts nommés et les créations

- **Aucun bonus intrinsèque** aux sorts connus (piste 12) : **le siège soutient**. Un bonus ferait des sorts
  nommés un plafond confortable et tuerait l’étape Créer (le joueur rationnel ne quitte jamais ce qui est
  récompensé).
- Le joueur **nomme ses créations** : effet de génération (Slamecka & Graf) et appropriation. Ses créations
  nommées deviennent des « phrases » réutilisables, au même titre que les sorts enseignés.
- Fin de jeu : le joueur **enseigne** un de ses sorts à un personnage (effet « protégé », Chase et al.,
  agents à qui l’on enseigne). C’est le niveau L4/L3 le plus exigeant et une belle fin d’arc pour l’Univers.

---

## 3. Les cours

### 3.1 Format

Un cours = **une situation, une notion de grammaire, deux à trois sorts nommés**. Quatre temps :

| Temps | Durée | Contenu | Principe |
|---|---|---|---|
| 1. Situation | 30-60 s | Un problème concret sur la grille de la scène (« les quatre torches du pont sont éteintes et la nuit tombe ») | Le besoin précède la réponse |
| 2. Démonstration | 60-90 s | Un personnage trace un sort nommé **en pensant tout haut** (« je prends juste la place des torches, pas plus : l’encre coûte ») ; puis un second sort qui forme une paire minimale avec le premier | Exemple résolu + modélisation ; la verbalisation porte sur les **choix** (où, quelle taille), pas sur la description du glyphe |
| 3. Pratique guidée | 2-3 min | Le joueur refait (N0), puis complète (N1) dans une variante | 2-3 lancers, pas plus |
| 4. Essai libre | 1-2 min | Une petite variation (N3) qui ne se résout pas en recopiant | Clôt le cours sur une réussite *de compréhension* |

**Durée totale : 5 à 7 minutes, plafond dur 8.** Le reste de la pratique se fait **dans le monde**.

Pas de quiz, pas de note, pas de texte d’explication de plus de deux lignes. Un cours peut échouer sans
conséquence : le personnage réessaie avec le joueur.

### 3.2 Nombre et rythme

**10 cours** sur un jeu de 8 à 10 h, un par notion de grammaire (et non un par glyphe) :

| # | Notion | Sorts nommés (exemples de travail) | Compétences |
|---|---|---|---|
| 1 | Le contour dit *où* | *Feu de camp*, *Averse* | L2, G2 |
| 2 | Taille et encre | *Feu de camp* 1×4 (*Rampe*) vs 2×2 | G1 |
| 3 | Le trait orienté dit *vers où* | *Bourrasque*, *Vague* | G7 |
| 4 | Deux glyphes dans un contour | *Brume* (Eau + Chaleur), *Mur de pierre* | L2 |
| 5 | Les modificateurs | *Feu qui dure*, *Gel* (Inverse de Chaleur) | L2, D4 |
| 6 | Bord et centre | *Couronne de feu*, *Phare* | G1, G2 |
| 7 | Miroir | *Reflet*, *Pont symétrique* | G5 |
| 8 | Pivot | *Roue*, *Volte* | G6 |
| 9 | Lire le sort d’un autre | aucun nouveau ; analyse de sceaux tracés par des personnages | L4 |
| 10 | Changer d’échelle | *Grand* / *Petit* (si glyphe Double) ; carte ↔ terrain | G3, G4 |

Rythme : **un cours, puis 25 à 50 minutes de monde** où ce qui a été appris sert, se mélange aux acquis et où
l’on trouve des patrons muets. Au total, les cours occupent **moins de 15 %** du temps de jeu.

### 3.3 Que la pratique compte sans corvée

1. **Maîtrise par l’usage en situation** (décision 9) : on ne demande jamais « trace ce glyphe 5 fois ». Chaque
   lancer résout quelque chose dans le monde. Les situations sont **taguées** par compétence et glyphe requis.
2. **Répétition espacée** (méta-analyse Cepeda et al. ; « difficultés désirables », Bjork) : chaque glyphe a
   un intervalle de retour qui double à chaque réussite autonome (≈ 10 min → 30 min → 1 h 30 → session
   suivante → deux sessions plus tard). Un **ordonnanceur** de contenu place des situations facultatives
   (rencontres, petites demandes de personnages) qui exigent les glyphes « dus ». Ce n’est pas une liste de
   révisions : c’est un tirage de rencontres.
3. **Entrelacement** (Rohrer & Taylor ; Kornell & Bjork) : après les 2-3 premiers usages en bloc (juste après
   le cours), les situations **mélangent les familles** et ne disent pas quel sort utiliser. Choisir *quel*
   sort est la moitié de la compétence ; la pratique groupée la supprime.
4. **Récompense de la fluidité, pas de la répétition** : un tracé plus petit et plus net coûte moins d’encre
   (encre = longueur) et gagne en stabilité. Le joueur voit son propre progrès sans compteur.
5. **Récupération plutôt que relecture** (effet de test, Roediger & Karpicke) : le carnet ne s’ouvre pas
   pendant le tracé. On peut le consulter avant, puis tracer de mémoire : c’est déjà de la récupération.

---

## 4. Le carnet d’hypothèses

### 4.1 Principe

Inspiré de *Chants of Sennaar* : le jeu **consigne**, le joueur **suppose**, le jeu **valide par lots**, sans
jamais dire laquelle des hypothèses d’un lot est fausse. Le carnet est l’instrument de la démarche
expérimentale (D1-D4). Il contient trois sortes de pages : **glyphes**, **règles**, **grimoire** (sorts
nommés et créations).

### 4.2 Modèle de données conceptuel

| Entité | Champs | Remarques |
|---|---|---|
| **Observation** (auto) | id ; moment ; lieu ; source (`lancer du joueur` / `vu chez un personnage` / `inscription trouvée` / `bac à sable`) ; sort observé (glyphes par identité visuelle, contour : cases, aire, périmètre ; trait orienté) ; effets observés (tags visibles : « chauffe », « mouille », « pousse vers l’est »…) ; objets touchés ; vignette | Créée automatiquement à chaque lancer et à chaque démonstration vue. Seules les observations **informatives** sont mises en avant (nouveau glyphe, nouvelle combinaison, effet inattendu). |
| **Glyphe** | identité visuelle ; croquis du joueur (tracé au premier relevé) ; lieu(x) de découverte ; carte de sens posée (ou vide) ; statut ; observations liées ; niveau d’étayage N0-N4 | Le glyphe n’a **pas de nom** côté jeu. Le joueur peut lui en donner un. |
| **Carte de sens** | picto + mot court (« chaleur », « eau », « pousser », « autour », « durer », « contraire »…) ; débloquée par | Une carte apparaît quand un **effet** correspondant a été observé au moins une fois (on ne peut pas supposer « pousser » avant d’avoir vu quelque chose bouger). Il y a **toujours plus de cartes que de glyphes** dans une page (leurres plausibles). |
| **Page** | 3-4 glyphes groupés (par lieu de découverte ou par famille) ; état (`ouverte` / `prête` / `vérifiée`) ; nombre de vérifications ratées ; observations depuis la dernière vérification | Unité de validation. |
| **Règle** | énoncé à trous (« Si je double le côté du contour, l’encre est multipliée par __ et la zone par __ ») ; options ; statut ; épreuves passées | Porte la géométrie (G1, G3, G5, G6) et la grammaire (« le trait orienté agit __ le contour »). |
| **Statut d’une hypothèse** | `vide` → `supposée` → `étayée` (preuves suffisantes) → `confirmée` | `confirmée` est irréversible. |

### 4.3 Règles exactes de validation

**Glyphes (par page).**

1. Une hypothèse « glyphe G = sens S » est **étayée** quand il existe :
   - au moins **2 observations** où G est présent, **dans 2 contextes différents** (objets cibles ou lieux
     différents),
   - dont **au moins 1 lancer du joueur** (une expérience active, pas seulement un spectacle).
   Une **paire minimale** (deux observations dont les sorts ne diffèrent que par G, ou G présent / absent)
   compte pour deux observations.
2. Quand **tous** les glyphes d’une page sont étayés, la page est vérifiée **automatiquement** (pas de bouton :
   on ne vérifie pas pour voir).
3. Tout juste → page **confirmée**, animation sobre, les sorts nommés du grimoire qui contiennent ces glyphes
   s’annotent (« *Feu de camp* = contour + chaleur »). C’est le moment de la **conclusion**, explicite.
4. Au moins une erreur → la page affiche « Pas encore » et **rien d’autre**. On ne dit ni combien ni lesquelles.
5. **Garde contre la force brute** : après une vérification ratée, la page ne se revérifie qu’après **au moins
   une nouvelle observation impliquant un glyphe de la page**. Changer les cartes ne suffit pas ; il faut aller
   tester. Avec 4 glyphes et 6 cartes, il y a 360 attributions possibles : à une expérience par essai, la force
   brute devient plus coûteuse que le raisonnement. Un lancer au bac à sable compte comme observation (coût
   faible, mais réel : il faut concevoir le test).

**Règles (par épreuve).**

6. Une règle se confirme par une **épreuve de vérification** : le carnet propose une petite situation où le
   joueur doit **prédire** l’issue d’un sort donné en choisissant parmi 3 vignettes, **avant** de le lancer.
   Pendant l’épreuve, la lecture avant lancement est **voilée** pour l’effet (les cases restent visibles).
   Deux prédictions justes dans **deux configurations différentes** → règle confirmée. Une prédiction fausse →
   le lancer a lieu quand même, le résultat s’inscrit comme observation : le joueur voit où il s’est trompé.
   C’est littéralement hypothèse → test → conclusion.

**[→ Interaction, Magie]** La lecture voilée pendant les épreuves est une exception volontaire à la décision 3
(lecture avant lancement). Elle reste conforme à son esprit : l’erreur est expliquée juste après, par le
lancer lui-même. Voir D4.

### 4.4 Hypothèses fausses : les traiter sans les révéler brutalement

Progression des aides, du plus discret au plus explicite ; on ne passe au palier suivant que si le précédent
n’a pas suffi :

| Palier | Déclencheur | Ce que fait le carnet |
|---|---|---|
| 0 | Hypothèse posée | Rien. Le joueur est libre de se tromper. |
| 1 | Le joueur lance lui-même un sort dont l’issue contredit sa carte | L’observation s’affiche **à côté** de la carte : « Tu as noté *froid*. Ici, la bougie s’est allumée. » Pas de verdict : une confrontation (conflit cognitif). |
| 2 | 2 vérifications ratées sur la même page | Le carnet met en relief **une** observation, la plus discriminante (celle qui contredit le plus d’hypothèses actuelles), sans dire laquelle elle contredit. |
| 3 | 3 vérifications ratées ou 15 min sans progrès sur la page | Un personnage propose une **épreuve** : une situation construite comme expérience décisive (paire minimale prête à lancer). |
| 4 | Demande explicite du joueur (« souffleur ») | Le carnet indique qu’**une** carte précise ne colle pas. Jamais la bonne réponse. Coût : aucun, mais l’usage est consigné (indicateur, §6). |

Une carte fausse posée n’empêche **jamais** de progresser dans le monde : le savoir du carnet sert le joueur,
il ne garde aucune porte. Ce qui garde les portes, c’est la capacité à résoudre la situation.

### 4.5 Le carnet pour le joueur qui revient après deux semaines

- **Page « Où j’en étais »** ouverte automatiquement à la reprise : les 3 dernières observations informatives,
  les pages ouvertes avec leurs preuves, la question en suspens (« La roue du moulin ne tournait pas avec le
  Souffle… »), le dernier sort créé.
- **Première situation d’échauffement** : elle exige 2 sorts confirmés et anciens (récupération espacée), avec
  le retour temporaire d’un niveau d’étayage (§2.3).
- Le **grimoire** montre pour chaque sort nommé **le tracé du joueur lui-même** (son meilleur lancer), pas un
  tracé canonique : c’est un exemple résolu personnel, et plus mémorable.
- Le croquis du glyphe fait par le joueur à la découverte est conservé : il retrouve sa propre main.

---

## 5. Patrons sans étiquette

### 5.1 Comment le joueur apprend ce que fait un patron trouvé

Quatre sources de preuve, à combiner ; **aucune ne suffit seule** (sinon on retombe dans l’étiquette) :

1. **Contexte du lieu** (indice faible, *suppose*) : un patron gravé au-dessus d’un four, près d’une fontaine,
   sur un vantail de porte. **[→ Univers]** Chaque patron doit avoir un lieu de découverte qui *suggère* sans
   trancher (le patron du four peut être Chaleur… ou Durer).
2. **Geste d’un personnage** (indice moyen, *observe*) : un personnage trace le patron dans une scène ; on voit
   l’effet, mais au milieu d’autres glyphes (quel constituant a produit quoi ?).
3. **Essai du joueur en situation** (preuve forte, *teste*) : le joueur lance le patron dans le monde.
4. **Bac à sable** (preuve contrôlée, *isole*) : voir ci-dessous.

### 5.2 Le bac à sable (« terrain d’essai »)

- Une petite grille **6×6** avec un **jeu fixe d’accessoires** : une bougie, une flaque, un caillou, un pot de
  graines, une girouette, un miroir d’eau. Chaque glyphe a un effet visible sur **au moins un** accessoire, mais
  **pas tous les effets** d’un glyphe y sont visibles (ex. une transformation à grande échelle ne s’y voit pas en
  entier) : le monde reste nécessaire.
- **Coût : encre gratuite, temps réel** (un lancer y prend quelques secondes de plus, pas de pénalité). Pas de
  conséquence sur le monde.
- **Accès : après la première heure** (§8). Avant, le joueur doit apprendre que le monde est le laboratoire.
- **Pourquoi gratuit** : le risque n’est pas que le joueur teste trop — tester systématiquement *est* la
  compétence D3 —, mais qu’il teste sans réfléchir. La garde de §4.3 (une observation nouvelle pour revérifier)
  et le fait que le sens doit être *posé par le joueur* suffisent. Sur l’opposition découverte pure / guidée :
  les méta-analyses (Alfieri et al. ; Mayer, « three-strikes rule » ; Kirschner, Sweller & Clark) sont nettes,
  la découverte **assistée** l’emporte sur la découverte non assistée, surtout chez les novices et les enfants.
  Le bac à sable est assisté par sa conception (accessoires choisis pour rendre les effets lisibles) et par le
  carnet.

### 5.3 Courbe de découverte (14 glyphes, hypothèse de travail)

Familles et noms de travail **proposés à Magie** — le point pédagogique non négociable de ce siège est
qu’**au moins deux glyphes soient des transformations géométriques** (Miroir, Pivot, Double), sinon la
géométrie se réduit à l’aire/périmètre.

| Famille | Glyphes (travail) | Compétences portées |
|---|---|---|
| Élément (5) | Chaleur, Eau, Pierre, Souffle, Lumière | L, D |
| Forme-zone (2) | Bord (n’agit que sur le pourtour), Centre (n’agit que sur la case centrale) | G1, G2 |
| Direction (3) | (trait orienté de base), Retour (attire), Pivot (quart de tour) | G6, G7 |
| Modificateur (4) | Durer, Inverse (contraire), Miroir (symétrie selon un axe tracé), Double (agrandit ×2) | G3, G5, D4 |

| Moment | Glyphes nouveaux | Cumul | Mode d’acquisition |
|---|---|---|---|
| 0-10 min | Chaleur, Eau (+ contour, sans glyphe) | 2 | Cours 1 (sorts nommés) |
| 10-60 min | Souffle (+ trait orienté), Pierre, **Bord** | 5 | Cours 2-3 ; **Bord trouvé muet** |
| 1-3 h | Lumière, Inverse, Durer, Centre | 9 | 2 en cours (4-5), 2 trouvés |
| 3-6 h | Miroir, Pivot, Retour | 12 | 2 en cours (7-8), 1 trouvé |
| 6-9 h | Double | 13 | Cours 10 ou trouvé |
| Facultatif | 1-2 glyphes secrets | 14-15 | Trouvés, jamais exigés par le fil principal |

Contraintes de rythme :
- **Jamais plus d’un glyphe nouveau par tranche de 20 minutes** après la première heure (mémoire de travail ;
  charge cognitive, Sweller).
- **Deux glyphes nouveaux consécutifs ne sont jamais de la même famille** (confusion inter-items moindre,
  et l’entrelacement commence dès l’acquisition).
- **Un glyphe nouveau ne s’introduit que lorsque les précédents sont au moins à N2** pour la majorité des
  joueurs (à mesurer au prototype).
- Proportion trouvés / enseignés ≈ **50/50** : moins de trouvés, on perd le jeu ; plus, on perd les enfants.

---

## 6. Évaluation : savoir que le joueur a compris

### 6.1 Principe : évaluation furtive, centrée sur les preuves

Pas de quiz. On suit l’« evidence-centered design » (Mislevy) et l’« évaluation furtive » (Shute) : pour
chaque compétence de §1.3, on définit **quelles actions de jeu en sont la preuve**, et le jeu l’infère en
silence. L’évaluation sert **au jeu** (ordonnanceur, estompage, ré-étayage), **pas au joueur** sous forme de
note.

### 6.2 Réussi par hasard ou compris ?

Une réussite ne compte comme preuve d’**autonomie** que si elle remplit les trois conditions :

| Condition | Pourquoi | Mesure |
|---|---|---|
| **Sans étayage** | Une réussite sous filigrane prouve la copie | Niveau N2+ ; pas d’amorce, pas de souffleur |
| **Peu de tâtonnement** | La lecture avant lancement est un oracle : on peut réussir en ajustant jusqu’à ce que la lecture soit verte | ≤ 3 cycles « lire → modifier » avant le lancer |
| **Contexte nouveau** | Refaire la même énigme prouve la mémoire de la solution | Situation jamais vue, de préférence d’une autre famille de lieux |

Et pour le **transfert (T)** : réussir **deux fois, espacées d’au moins une session**, dans deux contextes
différents. Une réussite isolée, même parfaite, reste « prometteuse ».

**[Risque pédagogique majeur]** La décision 3 (lecture avant lancement, déterministe) est excellente pour
l’explicabilité, mais elle fournit un oracle gratuit qui court-circuite à la fois l’hypothèse et la prédiction :
le joueur peut tout résoudre par ajustement aveugle de la lecture. Deux parades, sans toucher à la décision :
(a) la lecture montre **toujours les cases** (la géométrie reste explicable), mais pour un glyphe **dont
l’effet n’a jamais été observé**, l’effet prévu s’affiche « ? » jusqu’au premier lancer ; (b) le nombre de
cycles lire-modifier est un indicateur, pas une pénalité. Voir D2.

### 6.3 États par compétence

`non vue` → `exposée` (vue en démonstration) → `guidée` (réussie sous étayage) → `autonome` (§6.2) →
`transférée` (2 contextes espacés). Les états servent à l’ordonnanceur et à l’estompage ; seul `transférée`
d’un glyphe est montré au joueur, de façon diégétique (le glyphe change d’allure dans son carnet : trait plus
assuré, par exemple).

### 6.4 Indicateurs

| Indicateur | Usage en jeu | Usage en test de jeu |
|---|---|---|
| Taux de reconnaissance du glyphe au premier tracé, par niveau d’étayage | Estompage / ré-étayage | Difficulté des formes |
| Cycles « lire → modifier » avant lancer | Distingue compris / tâtonné | Détecte l’usage de l’oracle |
| Réussite au premier lancer en contexte nouveau | État `autonome` | Qualité de l’induction |
| Encre dépensée / encre minimale pour la situation | Preuve G1 | Les joueurs optimisent-ils ? |
| Vérifications ratées par page ; nouvelles observations entre deux vérifications | Paliers d’aide §4.4 | Force brute, pages trop dures |
| Prédictions justes aux épreuves de règles | Confirme G3, G5, G6 | Les règles géométriques passent-elles ? |
| Combinaisons jamais montrées utilisées | Preuve L3 | Le joueur crée-t-il ou recycle-t-il ? |
| Délai depuis le dernier usage d’un glyphe / réussite au retour | Ordonnanceur espacé | Courbe d’oubli réelle |
| Usage du souffleur | Aucun en jeu | Points de blocage |

Pour le prototype, ajouter des **questions hors jeu** en fin de séance (« À quoi sert ce glyphe ? Que se
passe-t-il si on double le carré ? ») : c’est la seule vérité-terrain qui permette de calibrer les inférences
furtives.

---

## 7. Différenciation et accessibilité cognitive

### 7.1 Profils

| Profil | Risque | Réponse |
|---|---|---|
| **Rapide / adulte** | Ennui ; étayage contre-productif (renversement d’expertise) | Estompage dès la 1re réussite ; **dispense** de cours : le personnage propose « montre-moi » (essai libre en premier ; réussi → cours sauté, sorts nommés ajoutés au grimoire) ; glyphes secrets ; défis d’économie d’encre facultatifs |
| **Lent / prudent** | Surcharge ; peur de l’échec | Aucun chronomètre dans le fil principal ; étayage gardé tant qu’il faut ; annulation gratuite ; personnage qui rassure par des ratés montrés (le maître rate aussi) |
| **Enfant 9-10 ans** | Lecture ; formulation des hypothèses | Cartes de sens en **picto + mot**, voix ; pages de 3 glyphes au lieu de 4 ; paliers d’aide §4.4 plus tôt (×0,7 des seuils) |
| **Explorateur** | Saute les cours, veut tout trouver | Les cours sont dispensables ; les sorts nommés restent trouvables dans le monde |

Les seuils ne sont **jamais** choisis par un menu « difficulté » : ils s’ajustent aux indicateurs. Un réglage
explicite « aide du carnet : discrète / normale / généreuse » existe pour les parents et les enseignants.

### 7.2 Mode tampon : retire-t-il l’apprentissage ?

Analyse compétence par compétence :

| Compétence | En tampon | Verdict |
|---|---|---|
| G1-G7 (géométrie) | Contour posé par tampons (rectangle, L, cercle) **redimensionnés** ; encre = périmètre calculé pareil ; position et taille au choix | **Conservée intégralement** |
| D1-D4 (démarche) | Identique | **Conservée** |
| L2-L4 (grammaire, création, lecture) | Identique | **Conservée** |
| L1 sens des glyphes | Les tampons sont **sans étiquette** : choisir le bon tampon = rappeler le sens | **Conservée** |
| L1 forme des glyphes (rappel de la forme) | La palette **montre** les formes : le rappel devient de la **reconnaissance**, plus facile | **Perdue en partie** |

Conséquence : le mode tampon **ne retire pas le savoir**, il retire le **rappel de la forme** (et le bénéfice
moteur de l’écriture manuscrite sur la reconnaissance, documenté chez l’enfant par Longcamp et al.). C’est
acceptable : c’est exactement la part « geste » que le mode tampon a pour mission de retirer. Trois règles pour
ne pas perdre plus :
1. La palette ne contient **que les glyphes rencontrés**, dans un **ordre stable mais non thématique** (pas
   rangée par famille : sinon la palette fait le travail de catégorisation à la place du joueur).
2. Les étapes Copier/Compléter deviennent « placer le tampon sur le filigrane » puis « placer sans filigrane » ;
   Rappeler devient « choisir le bon tampon sans aide » ; Varier/Créer sont inchangés.
3. Le passage tampon ↔ tracé est libre à tout moment, sans perte de progression.

**[→ Interaction]** Qualité « honnête moyenne » : d’accord ; elle ne doit pas rendre une énigme du fil
principal infaisable (chaque solution de référence est testée en tampon).

### 7.3 Accessibilité cognitive

- **Lecture minimale** : aucun texte obligatoire de plus de 12 mots ; toutes les répliques des cours en voix ;
  les cartes de sens sont des pictos d’abord ; les règles à trous ont des options **illustrées**.
- **Dyslexie** : pas de contenu dont la compréhension dépend de l’orthographe ; police adaptée et
  interlignage (→ Interaction) ; les noms donnés par le joueur à ses créations peuvent être un dessin ou une
  dictée vocale.
- **Dyspraxie** : mode tampon ; tolérance de reconnaissance élargie (→ Interaction) ; aucun geste chronométré
  dans le fil principal.
- **Dyscalculie** : les nombres (encre, aire) se montrent d’abord en **quantités visuelles** (cases, gouttes),
  chiffres sur demande ; aucune énigme n’exige un calcul que l’on ne peut pas faire en comptant.
- **Attention / fatigue** : sessions naturelles de 15-25 min (un cours + sa mise en œuvre) ; reprise par la
  page « Où j’en étais ».
- **Mémoire de travail** : jamais plus de 2 notions nouvelles en jeu simultanément ; le carnet sert de
  mémoire externe *des preuves* (pas des réponses).

---

## 8. Plan pédagogique du prototype

Hypothèses : grille 10×10, encre = longueur, glyphes Chaleur, Eau, Souffle, Pierre, Bord ; un personnage
mentor (nom laissé à l’Univers, ici « la mentore ») ; lore neutre.

### 8.1 Les 10 premières minutes

| Min | Situation | Ce que fait le joueur | Étape | Ce qu’on veut voir |
|---|---|---|---|---|
| 0:00-1:00 | Une cour la nuit ; un brasero froid en **D5**. La mentore trace *Feu de camp* : carré 2×2 sur D5-E6, glyphe Chaleur au centre. Le brasero s’allume. | Regarde. | Démonstration | — |
| 1:00-2:30 | Un 2e brasero en **G3**. Le filigrane complet de *Feu de camp* est posé sur G3-H4. | Repasse contour puis glyphe ; voit la **lecture** (cases G3-H4, « chauffe ») ; lance. | N0 Copier | Reconnaissance du glyphe ; découverte de la lecture |
| 2:30-4:00 | Trois torches alignées **B8, C8, D8**. Filigrane du glyphe seul, flottant ; pas de contour. « Prends juste leur place. » | Trace un contour : la plupart font 2×2 (ne couvre pas tout) puis corrigent en **1×3** (encre 8) ; certains font 3×3 (encre 12, ça marche, la mentore note « ça coûte »). | N1 Compléter | Le contour = où ; premier contact encre/taille (G1 exposé) |
| 4:00-5:30 | Un carré de plantes sèches **F7-G8**. La mentore trace *Averse* : **même** carré 2×2, glyphe Eau. | Regarde ; puis repasse *Averse* sur le filigrane. | Paire minimale + N0 | Même contour, glyphe différent |
| 5:30-6:30 | Le carnet s’ouvre pour la première fois : 2 glyphes croqués, 4 observations, 3 cartes (chaleur, eau, lumière). | Pose « chaleur » et « eau ». Page étayée → vérifiée → **confirmée**. | Conclusion D1-D2 | Premier « j’ai compris » ; le leurre « lumière » évite le 50/50 |
| 6:30-8:00 | Un feu de broussaille gagne **H1-J2** (zone 3×2) ; la mentore s’éloigne. Filigrane réduit au premier trait de l’Eau. | Choisit le glyphe (Eau, pas Chaleur), trace un contour 3×2 (encre 10). | N1→N2 | Choix du glyphe sans aide ; taille adaptée |
| 8:00-9:30 | Une lanterne éteinte **A1** et une mare gelée **J10**, aux deux coins. Aucun filigrane. | Deux lancers de mémoire, deux glyphes, deux contours minimaux 1×1 (encre 4). | N2 Rappeler + entrelacement | Rappel des deux formes ; économie spontanée ? |
| 9:30-10:00 | Sur le mur de la cour, un **patron inconnu** (Bord) gravé autour d’un puits. La mentore : « Celui-là, je ne l’ai jamais compris. » | Le croque dans le carnet (relevé = premier tracé). | Amorce de la découverte | Curiosité ; on laisse la question ouverte |

Ce qu’on **mesure** au bout de 10 min : reconnaissance à N2 ≥ 80 % ; page 1 confirmée sans souffleur ;
contour minimal choisi au moins une fois sans indication.

### 8.2 La première heure

| Tranche | Contenu | Nouveauté | Étapes en jeu | Compétences |
|---|---|---|---|---|
| 10-20 min | **Cours 2 « Taille et encre »** : réserve d’encre limitée ; couvrir 6 plants avec le moins d’encre. 1×6 coûte 14, 2×3 coûte 10. *Rampe* (1×4) et *Feu de camp* (2×2) : **même aire, encres 10 et 8**. | Aucun glyphe ; la règle à trous « Pour la même zone, la forme la plus __ coûte le moins » | N0-N3 sur la construction | G1, G2 |
| 20-30 min | Monde : un passage en L, une citerne, un pont de torches. Situations mêlant Chaleur et Eau, aucune ne dit lequel. | — | N2-N3, entrelacement | L1, L2, G1 |
| 30-40 min | **Cours 3 « Vers où »** : *Bourrasque* (contour + Souffle + trait vers l’est) pousse des feuilles ; *Vague* (contour + Eau + trait) pousse de l’eau : la paire minimale montre que le trait orienté vaut pour **n’importe quel** élément. | Souffle ; trait orienté | N0-N1 | G7, L2 |
| 40-48 min | Le puits au patron muet : un sort Eau sur le puits remplit toute la zone et inonde la cour ; une inscription montre Eau + **Bord** autour d’un jardin. Le joueur essaie Eau + Bord sur la cour : seule la bordure est mouillée, le centre reste sec. | **Bord** (trouvé, muet) | Hypothèse → test | D1-D3, G1 (périmètre vs aire, par l’effet cette fois) |
| 48-52 min | Carnet, page 2 (Souffle, Bord + leurres « autour », « dedans », « pousser », « tourner »). Première **vérification ratée** probable sur « dedans/autour » ; il faut un nouveau lancer pour revérifier. | — | D4 | Révision d’hypothèse |
| 52-58 min | Rencontre facultative de l’ordonnanceur : *Feu de camp* « dû » (dernier usage il y a 35 min) ; puis **Pierre** dans les mains d’un maçon (geste observé), à tester sur un gué. | Pierre (observé puis testé) | N2 sur Chaleur ; N0 Pierre | Espacement ; nouvelle famille |
| 58-60 min | **Épreuve de clôture, sans étayage** : une cour à protéger des flammes, ouverte. Solutions attendues : Eau + Bord autour des maisons, ou Pierre + Bord (mur), ou Souffle pour rabattre. Le joueur peut **nommer** sa solution. | — | **N4 Créer** | L3, G1 |

Fin de la première heure : **5 glyphes, 3 cours, 1 patron muet décodé, 1 création nommée**, le bac à sable
débloqué. Si plus de la moitié des testeurs n’arrivent pas à l’épreuve de clôture sans souffleur, le rythme
est trop rapide : on retire Pierre de la première heure.

### 8.3 Protocole de test suggéré (pour Prototype)

- 5 enfants de 10-12 ans, 5 adultes ; pensée à voix haute ; aucune aide de l’observateur.
- Mesures : indicateurs §6.4 + 4 questions hors jeu à la fin (sens de 3 glyphes ; « que coûte un carré deux fois
  plus grand ? »).
- Critère de succès pédagogique du prototype : ≥ 7/10 testeurs donnent le sens juste de Bord **sans l’avoir
  lu nulle part**, et ≥ 6/10 choisissent spontanément un contour économe dans la dernière situation.

---

## 9. Dépendances

| Siège | Ce que ce document attend |
|---|---|
| **Magie** | (1) **Encre = longueur du trait**, contour compris : sans elle, G1 perd sa mécanique porteuse. (2) **Au moins deux glyphes de transformation géométrique** (Miroir, Pivot, Double) dans les 12-15. (3) Une grammaire qui permet des **paires minimales** (changer un seul constituant change un seul aspect de l’effet) ; éviter les interactions cachées entre glyphes qui rendent l’induction impossible. (4) Effets **observables** : chaque glyphe a au moins un effet visible sur un accessoire courant. (5) Des noms de travail et des familles stables pour la courbe §5.3. |
| **Univers** | (1) Des **personnages qui enseignent** (cours) et qui *ratent* parfois ; un mentor dont la parole n’énonce jamais le sens d’un glyphe. (2) **D’où viennent les patrons** et pourquoi ils ne sont pas étiquetés, avec un lieu de découverte qui sert d’indice. (3) Un **objet diégétique pour le carnet** et un vocabulaire pour les cartes de sens. (4) Si *Arpenteurs* : la carte ↔ terrain comme mécanique d’échelle (G4). (5) Une fin d’arc où le joueur **enseigne**. |
| **Interaction** | (1) **Lecture avant lancement** avec effet « ? » pour un glyphe jamais observé, et **lecture voilée** en épreuve. (2) Filigranes à 5 niveaux (complet, flottant, premier trait, amorce après 6 s, rien). (3) Mesure du **nombre de cycles lire-modifier** et de l’**hésitation** avant tracé. (4) Carnet manipulable au toucher (glisser des cartes picto). (5) Palette tampon non thématique. (6) Accessibilité : voix, police, tolérance élargie. |
| **Prototype** | (1) Contenu **tagué** (glyphes et compétences requis par situation) ; (2) un **ordonnanceur** d’espacement minimal ; (3) journalisation des indicateurs §6.4 ; (4) un test automatique « chaque situation du fil principal est soluble avec les glyphes garantis, en tracé **et** en tampon » (héritier de `lessons.test.ts`) ; (5) le scénario §8 comme tranche verticale. |

## 10. Risques

| Risque | Gravité | Parade |
|---|---|---|
| **La lecture avant lancement sert d’oracle** : on réussit sans comprendre, le carnet devient décoratif | Haute | Effet « ? » pour glyphes jamais observés ; épreuves à lecture voilée ; indicateur cycles lire-modifier (§6.2) |
| **Découverte trop pure pour des enfants** (*Tunic* / *Outer Wilds* visent des adultes) | Haute | 50 % des glyphes passent par des cours ; paliers d’aide §4.4 ; bac à sable conçu pour être lisible |
| **Géométrie décorative** : on « fait » des aires sans jamais y penser | Moyenne | Règles à trous + épreuves de prédiction rendent la notion consciente ; lexique-pont |
| **Force brute du carnet** | Moyenne | Validation par page + nouvelle observation exigée + cartes leurres |
| **Pratique insuffisante des glyphes rares** (la maîtrise par l’usage dépend de ce que le niveau exige) | Moyenne | Ordonnanceur espacé ; contenu tagué ; test de couverture : chaque glyphe exigé ≥ 1 fois par tranche de 90 min après son introduction |
| **Le joueur ne crée jamais** (il recycle les sorts nommés) | Moyenne | Situations N3 qui cassent les sorts nommés ; pas de bonus aux sorts connus ; indicateur « combinaisons nouvelles » |
| **Tracé = obstacle pour les plus jeunes** | Moyenne | Mode tampon, tolérance par mode d’entrée |
| **Revendication scolaire non tenue** | Faible-moyenne | Ne rien annoncer avant un test avec des classes ; correspondances revérifiées sur le texte officiel |
| **Dérive vers le manuel** (cours qui s’allongent) | Moyenne | Plafond dur de 8 min et dispense par démonstration |

## 11. Décisions à trancher par le porteur du projet

| # | Question | Options | Recommandation |
|---|---|---|---|
| D1 | **Âge cible** | (a) 8-11 ; (b) 10-13 noyau, jouable 9+ et adultes ; (c) adultes d’abord | **(b)** : aire/périmètre et symétrie y sont en cours d’apprentissage ; les adultes restent servis par l’estompage rapide et les secrets. (a) obligerait à simplifier le carnet jusqu’à le vider. |
| D2 | **Lecture avant lancement d’un glyphe jamais observé** | (a) effet complet affiché ; (b) cases affichées, effet « ? » jusqu’au premier lancer ; (c) effet masqué tant que le glyphe n’est pas confirmé au carnet | **(b)** : garde l’erreur explicable (on voit les cases, puis le résultat), et préserve la découverte. (c) frustre ; (a) tue les patrons muets. |
| D3 | **Unité de validation du carnet** | (a) glyphe par glyphe ; (b) par page de 3-4, à la *Chants of Sennaar*, + nouvelle observation exigée après échec | **(b)** : seule option qui rend la force brute plus chère que le raisonnement. |
| D4 | **Épreuves de prédiction à lecture voilée** (exception à la décision 3) | (a) non, jamais ; (b) oui, seulement pour confirmer des règles, facultatives | **(b)** : c’est le seul endroit où la démarche « prédire puis tester » est garantie ; l’erreur est expliquée par le lancer qui suit. |
| D5 | **Bac à sable** | (a) aucun ; (b) libre dès le début ; (c) après la 1re heure, gratuit, accessoires limités | **(c)** |
| D6 | **Lien scolaire** | (a) aucun ; (b) lexique-pont optionnel dans le carnet ; (c) mode classe + guide enseignant | **(b)** maintenant, **(c)** plus tard si un test en classe est concluant |
| D7 | **Glyphes de transformation** (Miroir, Pivot, Double) | (a) aucun, la géométrie passe par le contour seul ; (b) au moins deux | **(b)** : sans eux, G3-G6 disparaissent ; à arbitrer avec Magie pour l’équilibre des familles |
| D8 | **Dispense de cours** par démonstration | (a) cours obligatoires ; (b) dispensables | **(b)** : renversement d’expertise ; les sorts nommés restent accessibles |
| D9 | **Affichage des nombres** (encre, aire) | (a) chiffres partout ; (b) quantités visuelles, chiffres sur demande ; (c) jamais de chiffres | **(b)** : accessible, et la règle ×4 se *voit* avant de se calculer |
| D10 | **Nombre de cours** | (a) un par glyphe (~13) ; (b) un par notion de grammaire (~10) ; (c) 4-5 seulement | **(b)** : un cours par glyphe ferait étiqueter les glyphes et redeviendrait la v1 |
