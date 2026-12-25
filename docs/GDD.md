# KrazySpell — Game Design Document

Source de vérité du game design (cf. AGENTS.md §1). Écrit avec le propriétaire via `/grilling` le 2026-12-17. Les valeurs chiffrées sont des **ordres de grandeur** à valider dans le sandbox ; les régler ensuite dans `src/config.ts`. Les règles détaillées réellement en jeu (trous comblés, chiffres) sont dans l'**annexe « Règles en vigueur »**, tenue à jour à chaque tranche.

## 1. Pitch
Roguelite tactique au tour par tour où l'on **invente ses propres sorts** en enchaînant des maillons (forme, éléments, mouvements, effets, modificateurs), puis où on les lance sur une petite grille pour déclencher des **réactions élémentaires** avec les ennemis et le décor.

Sensation recherchée : la fierté de créer « son » sort unique et la satisfaction d'une réaction bien préparée. Contenu 100 % original : on retrouve un ressenti, on ne reprend ni concept, ni noms, ni règles d'autres jeux.

- Public : le propriétaire d'abord, puis amis et joueurs occasionnels. Prise en main sans tutoriel lourd.
- Plateforme : navigateur, **mobile portrait d'abord**, ordinateur aussi.
- Langue : français uniquement.
- Aucun argent réel.
- « Krazy » est la signature du propriétaire, pas une consigne de ton.

## 2. Boucle de jeu
- **Combat** (1 à 2 min) : lire les intentions ennemies, lancer ses sorts, déclencher des réactions.
- **Entre deux combats** : draft d'une récompense, réécriture du grimoire, choix du chemin à défendre sur le siège (§7).
- **Run** (15 à 25 min, environ 8 à 10 combats + boss) : sauvegarde automatique à chaque tour, on peut fermer l'appli et reprendre exactement au même endroit.
- **Méta** : les éclats gagnés débloquent de la variété (pas de puissance), ce qui donne envie de relancer.

## 3. Combat
### Terrain
- Grille **5 colonnes × 7 rangées**, vue du dessus.
- Le **mage** est hors grille, sous le bord bas, sans colonne fixe.
- Les ennemis descendent vers lui. Un ennemi qui atteint la dernière rangée frappe le mage, où qu'il soit ; certains attaquent à distance.
- Un ennemi bloqué par le décor (rocher, baril, ravin) **contourne** par le plus court chemin (pas de côté, jamais en arrière) ; bloqué par un autre ennemi, il attend qu'il avance ; sans aucun passage, il attend.
- Grilles = **gabarits faits main** (placement du décor), avec variations aléatoires d'ennemis.

### Déroulé d'un tour
1. **Tour du joueur** : il lance autant de sorts que son mana le permet, **chaque sort du grimoire une fois par tour** (jusqu'à 4 sorts différents). Pour chaque sort : choisir le sort, puis la case cible (ou la colonne de départ pour un *Trait*).
2. **Tour ennemi** : chaque ennemi exécute l'**intention affichée** (flèche de déplacement, case visée).
3. Les états s'usent d'un cran, puis les nouvelles intentions s'affichent.

Le combat est gagné quand la grille ne contient plus d'ennemis.

### Mage
- **PV persistants sur tout le run**, soins rares (sanctuaire, récompenses). À 0 PV, le run est perdu ; les déblocages méta sont conservés.
- **Mana** : recharge à chaque tour et s'accumule jusqu'à un plafond (ordre d'idée : +5/tour, plafond 12).

## 4. Sorts
### Grammaire
Un sort est une **chaîne de maillons lue de haut en bas**, qui déplace un **point d'effet** sur la grille.

| Type | Rôle | Exemples |
|---|---|---|
| Forme (toujours en tête) | D'où part le point | *Impact* (case choisie), *Trait* (part du mage dans la colonne choisie et la traverse jusqu'au premier obstacle, nuage de brume ou Dévoreuse ; la suite de la chaîne s'applique à chaque case traversée, chaque ennemi n'étant touché qu'une fois ; coûte 2) |
| Élément | Inflige des dégâts de l'élément et laisse son état sur la case et l'occupant ; un nouvel élément en cours de chaîne **change l'élément du sort** à partir de ce point | Flamme, Givre, Sève, Foudre |
| Mouvement du point | Déplace le point d'effet | *Rebond* (vers l'ennemi le plus proche pas encore touché), *Éclat* (cases adjacentes) |
| Effet | Agit sur la cible | *Repousser*, *Attirer* |
| Modificateur | S'applique au **maillon juste au-dessus** | *Amplifier*, *Élargir* |
| Piège | Coupe la chaîne : **ce qui est en dessous** est mis en attente sur la case | *Piège* |

- Certains maillons ont un **paramètre**, fixé quand on les place dans le sort (ex. direction de *Repousser* : haut, bas, gauche, droite ; « haut » = vers le haut de l'écran).
- Exemple : `Impact → Givre → Rebond → Flamme` gèle la cible, rebondit sur la plus proche et l'enflamme ; si elle était gelée, la réaction se déclenche. *Rebond* n'applique à la nouvelle cible que les maillons qui le suivent.
- Écartée pour l'instant : la Forme *Onde* (ligne ou colonne entière). Retiré : *Entraver* (les paliers de la Sève, §5, font ce travail).

### Maillons détaillés (grilling du 2026-12-21)
- **Rebond** : le point saute vers l'ennemi vivant le plus proche (en cases) que ce sort n'a pas encore touché, sans limite de portée ; à égalité, le plus bas (le plus proche du mage) ; s'il n'y en a aucun, la suite du sort s'arrête.
- **Éclat** : la suite de la chaîne s'applique aux 4 cases voisines du point (pas à la case elle-même) ; chaque ennemi n'est touché qu'une fois.
- **Attirer** : les ennemis sur la même ligne et la même colonne que le point glissent d'une case vers lui (collision s'ils sont bloqués).
- **Amplifier** : double le maillon du dessus (dégâts d'un élément, distance d'une poussée ou d'une attraction) ; sur Givre ou Sève, il compte aussi comme **deux applications** (palier 2 d'un coup, §5).
- **Élargir** : le maillon du dessus s'applique aussi aux 4 cases voisines ; la suite du sort reste sur le point.
- **Piège** : ce qui est au-dessus part tout de suite ; ce qui est en dessous devient un piège sur la case du point. Le piège reste **tout le combat**, sert **une fois**, se déclenche quand un ennemi **entre** sur la case (même poussé ou attiré), avec la puissance figée au lancement. Un seul Piège par sort ; en dernière position, le sort n'est pas lançable. **2 pièges actifs au plus** (un 3e remplace le plus ancien) ; les ennemis ne les évitent pas. La case affiche les éléments en attente. Bon usage : mettre tout le combo sous le Piège (`Impact → Piège → Givre → Flamme` déclenche toujours un Choc thermique), car un état posé sur la case avant le Piège s'efface au bout de 2 tours.

### Coût et puissance
- Coût d'un sort = somme du coût de ses maillons.
- Chaque maillon au-delà du premier ajoute un **multiplicateur** de puissance, sauf les modificateurs et le Piège (1 mana, sans bonus : leur effet est déjà leur gain).
- Arbitrage voulu : un **gros sort planifié** (cher, puissant, demande d'accumuler du mana, pari sur la suite du combat) ou **plusieurs petits sorts souples** lancés selon le besoin.

### Grimoire
- **4 emplacements** de sorts.
- Les maillons sont des **exemplaires** : un exemplaire ne sert que dans un seul sort à la fois.
- Le grimoire se réécrit **seulement entre les combats**, sauf pendant les répits de boss (§8).

### Éditeur de sorts
- Un onglet par emplacement, chaîne verticale, inventaire de maillons en bas.
- **Appui** sur un maillon de l'inventaire : il est ajouté à la chaîne (pas de glisser-déposer obligatoire).
- Appui sur un maillon de la chaîne : le régler (paramètre), le déplacer ou le retirer.
- Affichage en direct du coût, du multiplicateur et d'un **aperçu fantôme** du trajet sur une mini-grille.

### Kit de départ
3 *Impact*, 1 *Trait*, 1 *Flamme*, 1 *Givre*, 1 *Sève*, 1 *Repousser* (de quoi remplir les 4 sorts du grimoire).

## 5. Éléments, états et réactions
- 4 éléments jouables : **Flamme, Givre, Sève, Foudre**. *Mouillé* est un état venu du terrain (flaques).
- Un élément laisse un **état** sur l'ennemi touché, ou sur la case si elle est vide ; l'état d'une case passe au premier ennemi qui y entre.
- **Effets des états** (grilling du 2026-12-21) ; ils s'appliquent aussi à la Dévoreuse (sauf l'élément de sa variante) :
  - **Brûlé** (Flamme) : 1 dégât au début de chaque tour ennemi.
  - **Chargé** (Foudre) : +1 dégât sur chaque coup reçu (éléments, réactions, collisions).
  - **Givre, à paliers** : 1er Givre → **Givré** (pas d'effet propre, réagit comme le Givre) ; Givre sur Givré → **Gelé** : ni déplacement ni attaque pendant 1 tour, puis la cible **fond en Mouillé**. Pas de regel en boucle : un Givre ne prolonge pas un gel, et au tour qui suit la fonte le Givre ne pose que Givré.
  - **Sève, à paliers** : 1re Sève → **Enlacé** (pas d'effet propre, réagit comme la Sève) ; Sève sur Enlacé → **Entravé** pendant 2 tours : n'avance que tout droit d'une case (ni pas de côté ni charge), attend s'il est bloqué.
  - **Mouillé** : pas d'effet propre.
  - Pas de paliers pour Flamme et Foudre (leur état agit dès la première application). Le palier est montré par un pictogramme à crans, jamais par la couleur seule.
- Un autre élément frappant une cible qui porte déjà un état **déclenche une réaction**. Chaque paire a sa réaction ; le socle reste prévisible.
- **Enchaînement** : une réaction sur un état qu'un *autre* sort du même tour a posé sur l'ennemi lui inflige 2 dégâts de plus (« Enchaînement ! » à l'écran). Préparer avec un sort, déclencher avec un autre paie plus que répéter un seul combo.
- Le **terrain partage le même système d'états** que les ennemis.
- Les réactions découvertes sont notées dans un **carnet** (grilling du 2026-12-23) : gardé d'un run à l'autre, sandbox compris ; ouvert depuis l'écran titre, il montre le nom et l'effet des réactions découvertes, la seule paire des autres (« Flamme + Sève : ??? »). La première fois, « Nouvelle réaction ! » s'affiche sous son nom ; chaque découverte rapporte +1 éclat (10 en tout).

Ébauche des réactions (noms et chiffres à régler au sandbox) :

| Paire | Réaction |
|---|---|
| Givre + Flamme | *Choc thermique* : gros dégâts |
| Sève puis Flamme | *Embrasement* : le feu se propage aux voisins |
| Foudre + Flamme | *Surcharge* : explosion qui repousse |
| Sève + Givre | *Ronces gelées* : immobilise, blesse si l'ennemi force |
| Foudre + Givre | *Éclats* : la glace se brise sur les voisins |
| Sève + Foudre | *Prolifération* : les racines s'étendent autour |
| Mouillé + Foudre | *Conduction* dans toute la flaque |
| Mouillé + Givre | Gelé directement |
| Mouillé + Sève | Entravé directement |
| Mouillé + Flamme | Brume qui bloque les *Traits* |

## 6. Ennemis et décor (départ)
### Ennemis, par rôle
| Rôle | Comportement |
|---|---|
| Fonceur | Avance de 2 cases par tour |
| Tireur | Reste au fond, frappe le mage à distance ; si un obstacle ou la brume bloque son tir, il se décale d'une case par tour vers la colonne de tir la plus proche (sans tirer ce tour-là) |
| Volant | Ignore ravins et flaques (pas de chute) |
| Élémentaire | Insensible aux dégâts de son élément ; porte son état en permanence, au palier 1 pour Givre et Sève (une réaction le consomme, il revient au tour suivant) ; applique son élément aux cases qu'il traverse |

Plus tard : bouclier, invocateur. Visuels : monstres de fantasy (gobelins, slimes, champignons, chauves-souris…).

### Décor
| Élément | Effet |
|---|---|
| Flaque | Mouille ceux qui s'y trouvent |
| Ravin | Un ennemi poussé dedans tombe (mort) |
| Baril | Explose au contact du feu (zone 3×3) |
| Rocher | Bloque ; un ennemi poussé contre un rocher ou un autre ennemi subit des **dégâts de collision** |
| Hautes herbes | Prennent feu et propagent le feu ; la *Sève* les fait proliférer et entrave ceux qui s'y trouvent |

## 7. Run : le siège de la tour
- **Lore** : des **gemmes** poussent à flanc de rocher au pied de la tour, et le mage les protège. Tout ce qui atteint la tour en vole une pour l'apporter au boss, qui la mange : monstres, élites, et même le **marchand fourbe** (s'il repart bredouille, il revend la gemme au boss pour rentabiliser son voyage).
- **Écran** : la tour au centre, **4 chemins** (nord, est, sud, ouest) de **3 étapes**. Au pied de la tour, à chaque point cardinal, une gemme d'élément tiré au hasard (Flamme, Givre, Sève, Foudre), visible dès le départ. Le **butin du boss** (gemmes volées, par couleur) est affiché.
- Sur chaque chemin, un **groupe** qui avance : sa composition (silhouettes) et le nombre d'étapes avant la tour sont visibles.
- **Un tour du siège** :
  1. le joueur choisit un chemin à défendre : en touchant sa ligne, ou sur la carte (un toucher sélectionne le chemin, un second confirme) ;
  2. combat contre le groupe de ce chemin ; un compteur annonce « la menace avance dans X tours » ;
  3. les groupes des 3 autres chemins avancent d'**une étape tous les N tours de combat** (N = 3 au départ) : un combat expédié ne coûte rien, un combat qui traîne laisse la menace approcher. L'avancée est appliquée à la fin du combat ;
  4. un groupe qui atteint la tour **vole la gemme** exposée ; une nouvelle gemme d'élément tiré au hasard la remplace aussitôt ;
  5. victoire : le groupe défendu est repoussé, puis draft et Atelier ; défaite : run perdu.
- Un groupe repoussé ou qui a volé est remplacé par un nouveau groupe au bout de son chemin. Au départ, les groupes sont à des distances différentes.
- Aucun dégât quand la menace arrive : l'enjeu est le **boss** (§8). Un run sans aucun vol est possible, avec un build rapide.
- Après **8 défenses**, le boss.
- **Groupes spéciaux** (tranche 3c) : un groupe qui réapparaît au bout d'un chemin a 1 chance sur 4 d'être spécial (marchand, élite ou événement, à parts égales) ; jamais deux du même type à la fois, aucun au premier tour. Choisir un chemin spécial compte comme un des 8 tours du siège ; une visite sans combat fait avancer les 3 autres chemins d'une étape.
  - **Marchand** : son étal (3 offres tirées comme un draft : maillon 30 or, amélioration 40, relique 60 ; un soin +3 PV à 20 or) et l'or du joueur sont affichés sur la carte avant le choix, avec un avertissement si l'or ne suffit à rien. On achète ce qu'on veut, « Partir » mène à l'Atelier. S'il repart bredouille, ou s'il atteint la tour sans visite, il vole la gemme de son chemin.
  - **Élite** : un groupe dont le monstre le plus fort est un **champion** (PV ×2, +1 dégât, couronne). La battre rapporte le double d'or et le draft laisse choisir 2 récompenses parmi 3. Ignorée, elle vole 2 gemmes en arrivant à la tour.
  - **Événement** : un texte et 2 choix. *Source claire* : +3 PV ou +15 or. *Autel fêlé* : −2 PV contre un maillon au choix parmi 3, ou passer son chemin. *Éboulement* : repousser d'une étape le groupe le plus proche de la tour, ou +20 or. Ignoré, il se dissipe sans voler.
  - **Animations** : un groupe qui vole repart avec la gemme vers le bout de son chemin avant de laisser place au suivant ; un événement ignoré s'efface en fondu avec un court message.
- **Sanctuaire** (grilling du 2026-12-24) : 4e groupe spécial, tiré avec le marchand, l'élite et l'événement (à parts égales), **au plus un par run**. Un ermite y propose un choix parmi 2 :
  - *Se reposer* : +5 PV (plafonné aux PV max) ;
  - *Méditer* : une amélioration de maillon gratuite, au choix parmi 3 (parmi les améliorations possibles ; sans aucune, seul le repos est proposé).
  Gratuit : son prix est le tour sans combat (1 des 8 tours, les 3 autres chemins avancent d'une étape). Ignoré, il se dissipe sans voler ; l'Éboulement ne le repousse pas (ce n'est pas une menace). Écran : la clairière, l'ermite et ses 2 choix ; sur la carte, son jeton porte l'image du sanctuaire.
- **Draft** après chaque combat : 1 récompense parmi 3, entre :
  - un nouvel exemplaire de maillon ;
  - une **amélioration** de maillon (*Flamme+*, *Rebond+*…) ;
  - une **relique** passive qui oriente le build (gros sort ou petits sorts).
- **Tirage** (grilling du 2026-12-21) : les 3 offres viennent d'une réserve commune (chaque maillon, une amélioration par sorte de maillon possédée non améliorée, chaque relique pas encore possédée), avec **au plus 1 relique** ; même tirage pour l'élite, l'autel et l'étal du marchand.
- **Amélioration** : un exemplaire devient « + » (un seul niveau). Élément+ : 3 dégâts de base au lieu de 2 ; tout autre maillon+ coûte 1 mana de moins (*Trait+* 1, les autres 0).
- **Reliques** (une fois chacune par run) : *Réservoir* (8 mana au départ du combat, plafond 15), *Grand œuvre* (sorts de 5 maillons ou plus : puissance +0,5), *Écho* (le premier sort du tour coûte 1 de moins), *Concision* (sorts de 3 maillons ou moins : +1 dégât par élément), *Catalyseur* (réactions +2 dégâts), *Chausse-trappe* (3 pièges actifs). Listées dans l'Atelier (appui = fiche). Le sandbox n'en a pas.
- **Défis de combat** (grilling du 2026-12-23) : un combat ordinaire sur 2 en porte un, annoncé sur le siège (« ⚑ 3 réactions ») ; jamais une élite ni le boss. Rien à accepter : il est toujours actif. *Éclair* (gagner en 3 tours), *Alchimiste* (3 réactions), *Intact* (aucun PV perdu), *Virtuose* (1 Enchaînement). Réussi sur une victoire : +1 éclat et 2 choix au draft. Suivi sous les PV du mage (« ⚑ Alchimiste 1/3 », ✔ ou ✘), puis rappelé sur l'écran de victoire.
- À l'écran, un run s'appelle un « **siège** » ; ce document et le code gardent « run ».
- Monnaie du run : **or** (10 à 20 par victoire selon la force du groupe, le double pour une élite), dépensé chez le marchand, perdu en fin de run.
- **Niveaux de difficulté** (grilling du 2026-12-24) : le niveau de base (l'équilibrage d'origine), puis 5 niveaux. Chacun **ajoute une règle** à celles d'avant : la difficulté vient des situations, pas de PV gonflés.
  1. *Menace pressée* : la menace avance tous les 2 tours de combat au lieu de 3.
  2. *Champions* : une élite est sur un chemin dès le départ, l'élite compte double dans le tirage des groupes spéciaux, et son champion a +2 dégâts au lieu de +1.
  3. *Sources taries* : sanctuaire +3 PV ; source, soin du marchand et répit du boss +1 PV.
  4. *Bandes* : 2 ennemis de plus dans chaque groupe ordinaire (6 au maximum).
  5. *Boss éveillé* : la Dévoreuse descend à chaque tour et crache toujours un tour sur deux, à 2 dégâts au lieu de 1 (visée et flèche affichées ensemble) ; le Gardien relève ses gardes un tour plus tôt en phase 1 (2 tours au lieu de 3 ; la phase 2 reste à 2).
  Battre le boss au niveau N ouvre le niveau N+1, le même pour toutes les écoles ; l'écran « Ton école » montre le meilleur niveau gagné avec chacune et propose le dernier joué, ou celui qui vient de s'ouvrir. Le boss vaincu rapporte +2 éclats par niveau, aucun bonus de puissance. Au siège, « Niveau N › » rappelle les règles actives.

## 8. Boss
- **Pool de boss**, un par run. Un boss = un combat scénarisé à mécaniques : gros ennemi (plusieurs cases, ex. 2×2) et règles propres (gardes du corps à tuer pour le rendre vulnérable, rochers à placer sur des socles…). Pensé pour **récompenser un build optimisé**, pas pour le contrer.
- **Fiche consultable** (appui sur le boss) qui explique ses règles en 2-3 lignes ; **phases annoncées** à l'écran.
- 2 ou 3 phases, avec un **répit entre les phases** pour réécrire son grimoire.
- **Variantes** : chaque boss a une variante par élément (résistances, alliés…) donnée par les **gemmes volées** pendant le siège (§7) : l'élément le plus volé l'emporte, égalité tirée au hasard parmi les ex æquo ; aucun vol = forme de base. Le nombre de vols compte aussi en phase 2 (Élémentaires régurgités). La variante et ses particularités sont **affichées ouvertement** ; la **cause** reste implicite (le joueur peut la deviner avec l'expérience, le jeu ne la dit jamais).
- Pool (grilling du 2026-12-23) : **la Dévoreuse** et **le Gardien** (ci-dessous), tirés au hasard au départ du run ; le siège annonce lequel attend au sommet. Chacun rapporte +10 éclats.

### La Dévoreuse (jalon 4)
- Après les 8 défenses du siège, au pied de la tour ; PV du mage conservés ; la battre gagne le run, perdre le perd.
- **Avant le combat** : écran de présentation avec sa fiche (« Préparer mes sorts » → Atelier, « Affronter »). Indices **en clair** : la règle (« sa carapace de cristal ne cède que sous un état »), la variante (« elle a mangé du Givre : le givre glisse sur elle »), « elle cache autre chose dans son ventre ». Bandeau de rappel dans l'Atelier ; appui sur elle en combat = fiche. *(Redemander au propriétaire, après ses tests, si les indices sont trop flagrants.)*
- **Corps** : 2×2 cases, part en haut au centre ; descend d'une rangée tous les 2 tours ; arrivée en bas, frappe le mage chaque tour. Ne peut pas être poussée. Écrase le décor sur son passage (un baril écrasé explose sur elle) ; trop grosse pour tomber dans un ravin. Provisoire : 100 PV, 3 dégâts.
- **Crachat** : les tours où elle ne descend pas, elle crache sur le mage (intention de visée, comme le Tireur). Contres : la geler (palier 2), ou une brume sous elle sur l'une de ses colonnes. Il oblige à se défendre au lieu de seulement frapper.
- **La blesser** : seulement si elle porte déjà un état (Brûlé, Gelé, Entravé, Chargé, Mouillé). Le maillon qui pose l'état ne la blesse pas, les suivants oui ; réactions et explosions la blessent toujours.
- **Variante** : insensible à son élément (ni dégâts, ni état, ni réaction), et laisse cet élément sur les cases qu'elle quitte.
- **Répit à la moitié des PV** : fiche de la phase 2 en clair (« elle régurgite 2 Élémentaires : Flamme, Givre »), Atelier, puis grille remise à neuf (elle revient en haut ; PV gardés, mana de départ : un mana plein permettait de l'achever en un tour ; le mage récupère 3 PV). Achevée d'un coup en phase 1, elle a quand même son répit, avec 1 PV.
- **Phase 2** : un Élémentaire par gemme volée, de l'élément de cette gemme, 3 au plus en commençant par les plus volées (la variante d'abord en cas d'égalité), placés autour d'elle ; aucun vol = pas d'Élémentaire. Quand elle tombe, ses Élémentaires tombent avec elle : la battre suffit.

### Le Gardien (jalon 4, tranche c)
- **Corps** : 2×2 cases, en haut au centre, **immobile** ; ne peut pas être poussé ; arrête les Traits comme la Dévoreuse.
- **Ses 2 gardes** (devant lui) chargent comme des Fonceurs et frappent le mage arrivés en bas. Tant qu'un garde vit, sa **serrure** est fermée (cadenas sur la poitrine) : il est **Insensible** à tout, réactions et explosions comprises. Les états prennent quand même.
- Le dernier garde tombé, la serrure s'**ouvre 3 tours** ennemis ; puis il **relève 2 gardes** à ses côtés et elle se referme. Quand il tombe, ses gardes tombent avec lui.
- **Attaque** : tous les 3 tours ennemis, il frappe le sol (intention affichée) ; Gelé ou Entravé à ce moment-là, il ne frappe pas. Les Ronces gelées ne le blessent pas : elles ne mordent qu'un ennemi qui essaie d'avancer.
- **Fiche en combat** : l'état de sa serrure en tête (fermée, ou ouverte et le nombre de tours avant la relève).
- **Variante** : ses gardes (et ceux qu'il relève) sont insensibles à l'élément de la gemme la plus volée et n'en prennent pas l'état.
- **Répit à la moitié de ses PV**, comme la Dévoreuse (fiche de la phase 2, Atelier, grille neuve, +3 PV au mage, mana de départ).
- **Phase 2** (grilling du 2026-12-24) : 2 socles en (0, 2) et (4, 2), un rocher sous chacun. Un rocher poussé ou attiré sur un socle s'y **encastre** (le socle ne sert qu'une fois) et **assomme** le Gardien 2 tours : blessable même gardé, il ne frappe pas. Ses gardes sont relevés après 2 tours au lieu de 3. Les socles sont un bonus : une école sans Repousser ni Attirer le bat par ses gardes.
- **Rochers** (règle générale, tous combats) : Repousser fait glisser le rocher de sa case, Attirer ceux de sa ligne et de sa colonne, d'une case, si l'arrivée est libre (ni ennemi, ni décor, sauf un socle) ; sinon rien, sans choc.

## 9. Méta-progression
- Monnaie conservée : **éclats**.
- Ils débloquent dans le pool du draft de nouveaux maillons, reliques et kits de départ (« écoles » de mage). Ils achètent aussi des **skins** et des **options du sandbox**.
- **Aucun bonus de puissance permanent** (ni PV, ni mana).
- Gain (tranche 3d) : à la fin de chaque run, gagné ou perdu, 1 éclat par défense réussie, +2 par élite battue, +10 pour le boss vaincu.
- Au premier run, le tirage (draft, marchand) n'a que 9 maillons et 3 reliques ; Éclat, Attirer, Élargir, Piège (8 éclats chacun) et Grand œuvre, Concision, Chausse-trappe (12 chacune) s'achètent dans l'écran « Éclats » de l'écran titre. Le sandbox garde tous les maillons, pour essayer avant d'acheter.
- Achat en deux temps : toucher une ligne la choisit et montre son effet et le solde restant, « Débloquer » achète. Rien n'est choisi à l'ouverture. Le fond dit l'état, toujours écrit aussi : vert et « ✔ Débloqué », beige et son prix, estompé et « manque N » ; jaune pour la ligne choisie. Le marchand estompe de même ce qui est trop cher. Pas de fenêtre de confirmation, ni ici ni ailleurs.
- Écoles (tranche 3d-2) : un autre grimoire de départ, de même coût total, dont le kit est le contenu. **Apprenti** (gratuite, l'actuelle), **Tempête** (Foudre, Givre, *Rebond*) et **Ronces** (Sève, Flamme, *Attirer*) à 15 éclats chacune. Un écran « Ton école » suit « Nouveau siège » dès qu'une autre école est débloquée.
- Options du sandbox, 6 éclats chacune : **Adversaire au choix** (mélange, Fonceurs, Tireurs, Volants, Élémentaires, la Dévoreuse, le Gardien) et **Mana toujours plein** (remonte au plafond après chaque sort et chaque tour). Une option débloquée fait passer « Sandbox » par un écran de réglages.
- Skins (grilling du 2026-12-23) : 3 robes (orage, ronces, érudit) à 5 éclats chacune, l'apprenti reste gratuit. Choisis dans l'onglet « Apparence » de l'écran Éclats, indépendants de l'école, portés partout (run et sandbox).

## 10. Sandbox
Mode libre avec le kit de départ, des ennemis d'entraînement et l'éditeur de sorts. Il sert à la fois de **tutoriel**, de **banc d'essai** des mécaniques et de **premier jalon jouable**. Des options s'y débloquent avec les éclats.

## 11. Direction artistique
- **Cartoon fantasy**, coloré et lisible (choisi au prototype visuel du 2026-12-17).
- **Anti-critères** : aucun look générique « appli générée par IA » :
  - dégradés violet-bleu ;
  - cartes arrondies translucides ;
  - police Inter ;
  - icônes génériques ou emojis ;
  - mode sombre néon.
- **Lisibilité** : chaque élément et chaque état a une couleur **et** une forme ou icône (jamais la couleur seule). Contraste du texte vérifié automatiquement (`tests/contraste.test.ts`, WCAG AA 4,5:1).
- **Sorts animés et compréhensibles** :
  - chaque élément est reconnaissable à son mouvement et à ses particules ;
  - le changement d'élément en cours de sort est clairement marqué ;
  - le sort se déplace un peu au ralenti par défaut, avec une option de vitesse ×2 / ×4.
- **Filière graphique** :
  - images fixes (une par entité) générées par le propriétaire avec une IA d'image, selon la bible de style ci-dessous ;
  - animation (respiration, flash de coup, teintes d'état, mort, chute) et tous les effets de sorts faits dans le code ;
  - provenance et conditions d'usage notées dans `public/assets/CREDITS.md` ;
  - premier lot (2026-12-19) : mage, ennemis, Élémentaires, Dévoreuse, rocher, baril et herbes en images ; le reste (flaque, ravin, brume, états, tour du siège) reste en formes simples dessinées par le code ; le développement n'attend pas l'art ;
  - interface (2026-12-24) : peu d'images, grandes et vues partout. Ce sont le sol de la cour sous la grille du combat (cases translucides), l'illustration de l'écran titre (boutons sur le sol, sous la tour et le mage), la carte du siège (tour et 4 chemins, gemmes au pied de la tour) et un cadre de bois étiré sans déformer ses coins (9-slice) autour de chaque bouton et ligne du siège. Le centre du cadre reste transparent : la couleur d'état du bouton (choisi, inactif) reste visible. Icônes, états, intentions et PV restent dessinés par le code, pour rester nets.
- **Polices** (choisies en captures le 2026-12-24) : **Macondo** pour les titres, les boutons et les chiffres (PV, mana), **Alegreya** pour les textes longs (fiches, récits, lignes du siège, carnet). Libres (OFL), installées par npm et embarquées : le jeu les attend au plus 3 s avant de démarrer, sinon Georgia.
- **Son** (grilling du 2026-12-24) : effets **cartoon et organiques** (bois, cloches, bulles), synthétisés par le code, sans fichier. Chaque élément a son timbre ; dans un sort, chaque élément qui touche sonne **une note plus haut** que le précédent (la montée plafonne à l'octave), les réactions ont un accent et l'Enchaînement un accord. Tout est accordé sur la même gamme. Aucune information n'est donnée par le son seul. Pas de vibrations (absentes de Safari sur iPhone).
- **Musique** (grilling du 2026-12-24) : médiévale et malicieuse (luth, flûte, petites percussions), composée et jouée par le code, dans la gamme des sorts et nettement sous les effets. Trois thèmes en boucle : **calme** (tous les écrans hors combat, sans coupure de l'un à l'autre), **combat** (sandbox compris) et **boss**, avec une basse et des percussions en plus en phase 2. Fondu entre deux thèmes, chacun reprend où il s'était arrêté ; la musique baisse un instant à la victoire, au répit et à la défaite ; son tempo ne suit pas la vitesse ×2 / ×4.
- **Volumes** : le haut-parleur (écran titre et combat) ouvre un panneau, une ligne Musique et une ligne Effets (Fort, Moyen, Faible, Muet), sur Moyen au départ. Une croix sur l'icône seulement si tout est coupé.

### Bible de style v1 (à affiner avec le premier lot d'images)
- **Vue** : de dessus en 3/4 léger (on voit le dessus de la tête et un peu la face), toutes les entités sous le même angle et le même éclairage (lumière venant d'en haut à gauche).
- **Trait** : contour sombre épais et régulier (brun-noir, pas noir pur), formes rondes et lisibles en silhouette.
- **Couleurs** : aplats francs avec un seul niveau d'ombre et un reflet. Les couleurs des éléments (Flamme orange, Givre bleu glacier, Sève vert vif, Foudre jaune) sont réservées à la magie : les monstres et le décor utilisent des teintes plus terreuses pour que les sorts ressortent.
- **Format** : PNG à fond transparent, 512×512, entité centrée, occupant environ 80 % du cadre, sans ombre portée (ajoutée par le jeu).
- **Lisibilité** : l'entité doit rester reconnaissable réduite à 64×64 (taille d'une case sur téléphone).
- **Prompt type** (à adapter par entité) :
  > Cartoon fantasy game sprite of a [goblin with a rusty dagger], top-down three-quarter view, thick dark brown outline, flat colors with one shadow tone and one highlight, earthy palette, cute but mischievous, centered, transparent background, no text, no drop shadow, consistent mobile game asset style

## 12. Jalons
1. **Squelette technique** : Vite + Phaser, version affichée, `?debug=1`, CI et déploiement Pages, smoke test Playwright (cf. AUDIT).
2. **Sandbox** : grille, kit de départ, éditeur de sorts, réactions, ennemis d'entraînement. Tranches : (a) combat jouable avec un grimoire fixe ✔, (b) éditeur de sorts ✔, (c) autres éléments et réactions ✔, puis décor et états du terrain ✔, (d) ennemis variés ✔, puis animation des sorts ✔.
3. **Run complet** : siège, draft, méta-progression, sauvegarde. Tranches : (a) run linéaire avec draft et sauvegarde ✔, (b) siège de la tour et gemmes ✔, (jalon 4 fait entre les deux), (c) marchand, élite, événement et or ✔, (c-2) améliorations et reliques ✔, (d) méta-progression : éclats et déblocages du tirage ✔, (d-2) écoles de mage et options du sandbox ✔, skins ✔.
4. **Boss** : un premier boss à mécaniques et ses variantes par gemme, puis le pool. Tranches : (a) la Dévoreuse en phase 1, variante et indices ✔, (b) répit, phase 2 et Élémentaires régurgités ✔, (c) le Gardien en phase 1 et le pool ✔, (d) son répit et ses socles ✔.

5. **Grammaire des sorts** (grilling du 2026-12-21, passe avant 3c-2 et 3d) : (a) effets des états et paliers ✔, (b) *Rebond*, *Éclat*, *Attirer* ✔, (c) *Amplifier*, *Élargir*, *Piège* ✔. Puis rythme du tour (chaque sort une fois par tour) ✔ et Enchaînement ✔.

Fait hors jalon : les défis de combat (§7) ✔, le carnet des réactions (§5) ✔, le sanctuaire (§7) ✔, les effets sonores et la musique (§11) ✔, les niveaux de difficulté (§7) ✔. Plus rien de prévu au GDD hors jalon.

## 13. À revoir plus tard
- Chemins élémentaires : chaque chemin prend l'élément avec lequel on l'a défendu, ce qui change sa façon d'avancer (si le siège paraît trop plat).
- Musique qui réagit aux combats ordinaires (PV bas, menace proche), un thème par boss.
- Actes supplémentaires.
- Boss qui reprend les sorts du joueur.
- Forme *Onde*.
- Ennemis bouclier et invocateur.

## Annexe : règles en vigueur
État du jeu livré (tranches 2 à 4b, 3c). Chiffres dans `src/config.ts`, raisons dans `docs/DECISIONS.md`. À mettre à jour à chaque tranche qui change une règle.

### Combat
- Mage : 10 PV, persistants sur le run. Mana : 5 au départ, +5 par tour, plafond 12. Chaque sort du grimoire une fois par tour (bouton « Lancé » jusqu'à la fin du tour).
- Coût d'un sort : 1 par maillon, 2 pour un *Trait*. Puissance : ×(1 + 0,5 par maillon au-delà du premier, sans compter *Amplifier*, *Élargir* ni *Piège*), appliquée aux dégâts d'élément (2 de base, arrondis à l'entier inférieur).
- Maillons existants : *Impact*, *Trait*, Flamme, Givre, Sève, Foudre, *Repousser* (direction réglable), *Rebond*, *Éclat*, *Attirer*, *Amplifier*, *Élargir*, *Piège* (tous dans la réserve du draft et chez le marchand).
- *Trait* : part du bas de la colonne et monte ; s'arrête sur la case d'un rocher, d'un baril, d'une brume ou de la Dévoreuse (incluse). La suite de la chaîne s'applique à chaque case, chaque ennemi n'est touché qu'une fois.
- *Repousser* : pousse l'occupant d'une case ; le point d'effet le suit. Contre le bord, un obstacle ou un ennemi : collision, 1 dégât, pas de déplacement. La Dévoreuse et le Gardien ne bougent pas. Sans occupant, le rocher de la case glisse si l'arrivée est libre (ni ennemi, ni décor, sauf un socle, où il s'encastre) ; *Attirer* tire de même les rochers de sa ligne et de sa colonne.
- Un même sort ne touche jamais deux fois le même ennemi (cible de départ, voisins d'un *Éclat*, cibles de *Rebond*).
- *Rebond* : le point saute sur la case la plus proche (en cases, distance de Manhattan) d'un ennemi vivant pas encore touché, sans limite de portée ; à égalité, la plus basse, puis la plus à gauche. Aucun : la suite s'arrête.
- *Éclat* : la suite entière (y compris un *Rebond* ou un autre *Éclat*) part de chacune des 4 cases voisines, dans l'ordre haut, bas, gauche, droite ; chaque case ne la reçoit qu'une fois par sort, même avec plusieurs *Éclat* (le centre non plus) ; une case vide reçoit l'élément au sol, un baril peut exploser.
- *Attirer* : chaque ennemi qui a une case sur la ligne ou la colonne du point, à n'importe quelle distance, glisse d'une case vers lui, le plus proche d'abord ; bloqué : collision. Le point ne bouge pas ; un ennemi tiré sur une case vide du point reçoit la suite. Dans un ravin, il tombe.
- Modificateurs : agissent sur le premier maillon non modificateur au-dessus d'eux ; ils se cumulent. Sans effet sous une forme, *Rebond*, *Éclat* ou *Piège* (et *Élargir* sous *Attirer*).
  - *Amplifier* : ×2 par exemplaire sur les dégâts d'un élément, le nombre de cases d'une poussée ou d'une attraction ; Givre ou Sève amplifiés s'appliquent deux fois (palier 2 d'un coup sur un ennemi).
  - *Élargir* : l'élément frappe aussi les 4 cases voisines, *Repousser* pousse aussi leurs occupants dans la même direction ; les ennemis déjà touchés sont sautés, les autres comptent comme touchés ; les poussées partent du plus avancé dans la direction (le groupe glisse ensemble). La suite reste sur le point.
- *Piège* : un par sort, jamais en dernier. La suite est mise en attente sur la case du point (une par point : un *Trait* ou un *Éclat* peut en poser plusieurs), avec les dégâts du lancement. Se déclenche une fois quand un ennemi y entre (marche, poussée, attraction ; un ennemi déjà dessus ne le déclenche pas en restant), après la flaque et l'état au sol de la case ; l'ennemi qui le déclenche compte comme touché (un *Rebond* du piège part vers un autre). 2 pièges actifs au plus, le 3e remplace le plus ancien ; ils durent tout le combat. La case montre des coins et les éléments en attente ; un appui la décrit.
- Un élément frappe l'occupant de la case, sinon la case vide. L'état dure 2 tours ; celui d'une case passe au premier ennemi qui y entre (avec réaction s'il en porte un autre).
- Effets des états (aussi sur la Dévoreuse, sauf l'élément de sa variante) :
  - Brûlé : 1 dégât au début de chaque tour ennemi. Chargé : +1 dégât sur chaque coup reçu (éléments, réactions, collisions, Ronces).
  - Givre sur un ennemi Givré → **Gelé** 1 tour : ni déplacement ni attaque, puis il fond en Mouillé (2 tours). Il réagit encore comme le Givre. Un Givre ne prolonge pas le gel ; jusqu'à la fin du tour ennemi qui suit la fonte, il ne peut pas être regelé (Givre et Gel ne posent que Givré).
  - Sève sur un ennemi Enlacé → **Entravé** 2 tours : n'avance que tout droit d'une case (ni pas de côté, ni charge, ni décalage du Tireur), attend s'il est bloqué ; frappe encore depuis la dernière rangée.
  - Le palier 2 n'existe que sur un ennemi : une case touchée deux fois reste Givrée ou Enlacée. Un Élémentaire ne monte pas de palier avec son propre élément.
- Grimoire : on ne quitte l'Atelier que si au moins un sort est lançable (une forme en tête, coût ≤ 10).

### Réactions
Chaque paire réagit dans les deux ordres, consomme l'état, et ne déclenche pas d'autre réaction.
**Enchaînement** : +2 dégâts à l'ennemi qui réagit, si son état a été posé par un autre sort du même tour (pas par le même sort, ni au tour précédent, ni par le tour ennemi, le terrain, un piège déclenché au tour ennemi ou l'état permanent d'un Élémentaire) ; s'ajoute après la réaction, seulement si l'ennemi est encore en vie. Pas d'Enchaînement sur une case vide.

| Paire | Effet |
|---|---|
| Flamme + Givre — Choc thermique | 4 dégâts à la cible |
| Flamme + Sève — Embrasement | 2 dégâts + Brûlé aux 4 voisins |
| Flamme + Foudre — Surcharge | 2 dégâts aux voisins, repoussés loin de la cible (collision possible) |
| Givre + Sève — Ronces gelées | la cible ne peut plus avancer pendant 2 tours, 1 dégât à chaque tour où elle force ; elle frappe encore depuis la dernière rangée |
| Foudre + Givre — Éclats | 2 dégâts aux voisins |
| Foudre + Sève — Prolifération | Sève posée sur les voisins |
| Mouillé + Foudre — Conduction | 2 dégâts aux autres ennemis de la flaque |
| Mouillé + Givre — Gel | Gelé directement (palier 2) |
| Mouillé + Flamme — Brume | brume 2 tours sur la case : arrête Traits et tirs |
| Mouillé + Sève — Enlisement | Entravé directement (palier 2) |

### Décor
- Flaque : mouille qui y entre ou y reste (pas les Volants) ; une flaque vide compte comme Mouillée.
- Ravin : un ennemi au sol attend devant ; poussé dedans, il meurt. Le Volant peut s'y arrêter.
- Baril : bloque ; la Flamme le fait exploser (3 dégâts en 3×3, fait sauter les barils de la zone).
- Rocher : bloque marche, poussées, Traits et tirs.
- Hautes herbes : la Flamme embrase tout le massif (les herbes disparaissent ; 2 dégâts + Brûlé aux autres occupants du massif, la case touchée garde le feu au sol) ; la Sève les fait pousser sur les 4 cases voisines sans décor et pose Sève sur leurs occupants.

### Ennemis
| Rôle | PV | Dégâts | Comportement |
|---|---|---|---|
| Fonceur | 18 | 2 | 2 cases par tour, case par case ; une seule si la 2e est prise ou hors du plus court chemin |
| Tireur | 12 | 1 | ne bouge pas, tire chaque tour dans sa colonne (arrêté par rocher, baril, brume, pas par les ennemis) ; tir bloqué : se décale d'une case vers la colonne de tir la plus proche, sans tirer |
| Volant | 12 | 2 | ignore ravins et flaques |
| Élémentaire | 24 | 2 | insensible aux coups directs de son élément (pas aux réactions) ; son état revient en fin de tour ; laisse son élément sur les cases qu'il quitte |
| Mannequin (sandbox) | 6 | 2 | avance d'une case |

- Tour ennemi du bas vers le haut. Chacun suit le plus court chemin vers la dernière rangée (bas, gauche, droite ; jamais vers le haut) autour du décor ; les autres ennemis sont ignorés (on les attend), sauf le Tireur, contourné comme un rocher. À égalité : descendre, puis vers le centre, puis à gauche.
- En dernière rangée, un ennemi reste et frappe le mage à chaque tour. L'intention affichée est recalculée après chaque sort et c'est elle qui s'exécute.

### Run et siège
- 8 défenses, puis le boss du run (Dévoreuse ou Gardien, 1 chance sur 2, tiré au départ). Un groupe est acheté avec un budget de 5 + 1,5 × numéro de défense (Fonceur, Tireur, Volant : 2 ; Élémentaire : 3, élément au hasard ; 6 ennemis max), au moment où il apparaît.
- Combat : un des 4 gabarits faits main, ennemis placés au hasard dans les 3 premières rangées, hors décor.
- Siège : 4 chemins de 3 étapes, distances de départ 2, 2, 3, 3 mélangées. Les autres chemins avancent d'une étape tous les 3 tours de combat (une visite sans combat : 1 étape).
- Groupe qui réapparaît : spécial 1 fois sur 4 (élite, marchand, événement, sanctuaire, à parts égales ; jamais deux de même nature, au plus un sanctuaire par run). Sanctuaire : +5 PV ou un draft de 3 améliorations.
- Or d'une victoire : 5 + coût des ennemis du groupe, ×2 pour une élite. Champion d'élite : PV ×2, +1 dégât ; une élite qui atteint la tour vole 2 gemmes, battue elle donne 2 choix au draft.
- Marchand : 3 offres (maillon 30 or, amélioration 40, relique 60 ; une offre devenue inutile est grisée), soin +3 PV à 20 or (une fois). Événements : Source claire (+3 PV ou +15 or), Autel fêlé (−2 PV, minimum 1, contre un draft), Éboulement (le groupe menaçant le plus proche recule d'une étape, ou +20 or).
- Draft : 3 récompenses distinctes, au plus 1 relique (§7) : maillons, améliorations (élément+ : 3 dégâts de base ; autre maillon+ : 1 mana de moins), reliques (Réservoir, Grand œuvre, Écho, Concision, Catalyseur, Chausse-trappe).
- Éclats : 1 par défense gagnée, +2 pour une élite, +10 pour le boss, crédités à la fin du run. Verrouillés au départ (hors draft et marchand, pas hors sandbox) : Éclat, Attirer, Élargir, Piège (8 éclats), Grand œuvre, Concision, Chausse-trappe (12). Les verrous sont figés au départ du run : un déblocage vaut pour le run suivant.
- Écoles : Apprenti (Impact → Flamme, Trait → Givre, Impact → Repousser, Impact → Sève), Tempête (Impact → Foudre, Trait → Givre, Impact → Givre → Rebond → Foudre), Ronces (Impact → Sève, Trait → Flamme, Impact → Attirer → Sève → Flamme), 9 mana en tout chacune ; 15 éclats. Options du sandbox (adversaire au choix, mana toujours plein) : 6 éclats.
- Défis : un combat ordinaire sur 2 (tiré à l'apparition du groupe). Éclair : victoire avant la fin du 3e tour ennemi. Alchimiste : 3 réactions (celles du tour ennemi comptent, pas l'Enchaînement). Intact : PV du mage jamais sous ceux du début du combat. Virtuose : 1 Enchaînement. Réussi : +1 éclat, 2 choix au draft.
- Hasard à graine sauvegardé ; sauvegarde après chaque action dans `krazyspell.run` (version 2), options dans `krazyspell.options` (version 1), éclats, déblocages, carnet des réactions et skin porté dans `krazyspell.meta` (version 1). Carnet : +1 éclat par réaction déclenchée pour la première fois (run ou sandbox).
- Niveaux 1 à 5 (§7), cumulés : menace tous les 2 tours ; élite au départ et tirée 2 fois plus ; soins 3 / 1 / 1 / 1 (sanctuaire, source, marchand, répit) ; +1 ennemi par groupe ordinaire ; boss éveillé. +2 éclats par niveau au boss vaincu.

### La Dévoreuse
- 100 PV, 3 dégâts au contact, 2×2, part en (1, 0) ; descend d'une rangée tous les 2 tours ennemis, n'attend que pour un ennemi dessous ; écrase rochers et herbes, un baril explose sur elle.
- Crachat les autres tours (dès le premier tour ennemi) : 1 dégât au mage, quelle que soit sa rangée. Passe au-dessus du décor ; une brume sous elle, sur l'une de ses 2 colonnes, l'arrête ; Gelée, elle n'agit pas. En bas de la grille, elle frappe au contact au lieu de cracher.
- Répit dès qu'elle est à la moitié de ses PV ou moins (ou 1 PV si achevée d'un coup en phase 1). Phase 2 : PV gardés, mana de départ, +3 PV au mage (sans dépasser 10), jusqu'à 3 Élémentaires régurgités en (0, 1), (4, 1), (3, 0).

### Le Gardien
- 100 PV, 2×2, part en (1, 0), immobile ; frappe le sol tous les 3 tours ennemis (3e, 6e…) : 3 dégâts au mage, annulés s'il est Gelé, Entravé ou assommé.
- 2 gardes (8 PV, 2 dégâts, chargent comme des Fonceurs) en (1, 2) et (2, 2). Serrure fermée tant qu'un garde vit : aucun dégât, de rien. Dernier garde tombé : serrure ouverte, puis 3 tours ennemis plus tard, 2 gardes relevés (qui prennent ce qu'il y a sur leur case : état au sol, flaque, piège) sur les premières cases libres parmi (1, 2), (2, 2), (0, 2), (3, 2), (0, 1), (3, 1), (0, 0), (3, 0).
- Variante : gardes insensibles à l'élément, sans en prendre l'état ni en laisser derrière eux. Arène : rochers en (0, 3) et (4, 3), flaque en (2, 4) ; en phase 2, socles en plus en (0, 2) et (4, 2) (aussi au sandbox).
- Répit à 50 PV ou moins (1 PV s'il est achevé d'un coup en phase 1). Phase 2 : PV gardés, serrure ouverte 2 tours, assommé 2 tours par un rocher encastré.
