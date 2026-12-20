# KrazySpell — Game Design Document

Source de vérité du game design (cf. AGENTS.md §1). Écrit avec le propriétaire via `/grilling` le 2026-12-17. Les valeurs chiffrées sont des **ordres de grandeur** à valider dans le sandbox ; les régler ensuite dans `src/config.ts`.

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
1. **Tour du joueur** : il lance autant de sorts que son mana le permet. Pour chaque sort : choisir le sort, puis la case cible (ou la colonne de départ pour un *Trait*).
2. **Tour ennemi** : chaque ennemi exécute l'**intention affichée** (flèche de déplacement, case visée).
3. Les états s'usent d'un cran, puis les nouvelles intentions s'affichent.

Le combat est gagné quand la grille ne contient plus d'ennemis.

### Mage
- **PV persistants sur tout le run**, soins rares (sanctuaire, récompenses). À 0 PV, le run est perdu ; les déblocages méta sont conservés.
- **Mana** : recharge à chaque tour et s'accumule jusqu'à un plafond (ordre d'idée : +3/tour, plafond 10).

## 4. Sorts
### Grammaire
Un sort est une **chaîne de maillons lue de haut en bas**, qui déplace un **point d'effet** sur la grille.

| Type | Rôle | Exemples |
|---|---|---|
| Forme (toujours en tête) | D'où part le point | *Impact* (case choisie), *Trait* (part du mage dans la colonne choisie et la traverse jusqu'au premier obstacle, nuage de brume ou Dévoreuse ; la suite de la chaîne s'applique à chaque case traversée, chaque ennemi n'étant touché qu'une fois ; coûte 2) |
| Élément | Inflige des dégâts de l'élément et laisse son état sur la case et l'occupant ; un nouvel élément en cours de chaîne **change l'élément du sort** à partir de ce point | Flamme, Givre, Sève, Foudre |
| Mouvement du point | Déplace le point d'effet | *Rebond* (vers l'ennemi le plus proche pas encore touché), *Éclat* (cases adjacentes) |
| Effet | Agit sur la cible | *Repousser*, *Attirer*, *Entraver* |
| Modificateur | S'applique au **maillon juste au-dessus** | *Amplifier*, *Élargir*, *Retarder* |

- Certains maillons ont un **paramètre**, fixé quand on les place dans le sort (ex. direction de *Repousser* : haut, bas, gauche, droite ; « haut » = vers le haut de l'écran).
- Exemple : `Impact → Givre → Rebond → Flamme` gèle la cible, rebondit sur la plus proche et l'enflamme ; si elle était gelée, la réaction se déclenche. *Rebond* n'applique à la nouvelle cible que les maillons qui le suivent.
- Écartée pour l'instant : la Forme *Onde* (ligne ou colonne entière).

### Coût et puissance
- Coût d'un sort = somme du coût de ses maillons.
- Chaque maillon au-delà du premier ajoute un **multiplicateur** de puissance.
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
2 *Impact*, 1 *Trait*, 1 *Flamme*, 1 *Givre*, 1 *Repousser*.

## 5. Éléments, états et réactions
- 4 éléments jouables : **Flamme, Givre, Sève, Foudre**. *Mouillé* est un état venu du terrain (flaques).
- Un élément laisse un **état** (Brûlé, Gelé, Entravé, Chargé) sur l'ennemi touché, ou sur la case si elle est vide ; l'état d'une case passe au premier ennemi qui y entre.
- Un autre élément frappant une cible qui porte déjà un état **déclenche une réaction**. Chaque paire a sa réaction ; le socle reste prévisible.
- Le **terrain partage le même système d'états** que les ennemis.
- Les réactions découvertes sont notées dans un **carnet**.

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
| Mouillé + Givre | Gel prolongé |
| Mouillé + Flamme | Brume qui bloque les *Traits* |

## 6. Ennemis et décor (départ)
### Ennemis, par rôle
| Rôle | Comportement |
|---|---|
| Fonceur | Avance de 2 cases par tour |
| Tireur | Reste au fond, frappe le mage à distance ; si un obstacle ou la brume bloque son tir, il se décale d'une case par tour vers la colonne de tir la plus proche (sans tirer ce tour-là) |
| Volant | Ignore ravins et flaques (pas de chute) |
| Élémentaire | Insensible aux dégâts de son élément ; porte son état en permanence (une réaction le consomme, il revient au tour suivant) ; applique son élément aux cases qu'il traverse |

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
  - **Marchand** : son étal (3 maillons à 30 or, un soin +3 PV à 20 or) et l'or du joueur sont affichés sur la carte avant le choix, avec un avertissement si l'or ne suffit à rien. On achète ce qu'on veut, « Partir » mène à l'Atelier. S'il repart bredouille, ou s'il atteint la tour sans visite, il vole la gemme de son chemin.
  - **Élite** : un groupe dont le monstre le plus fort est un **champion** (PV ×2, +1 dégât, couronne). La battre rapporte le double d'or et le draft laisse choisir 2 maillons parmi 3. Ignorée, elle vole 2 gemmes en arrivant à la tour.
  - **Événement** : un texte et 2 choix. *Source claire* : +3 PV ou +15 or. *Autel fêlé* : −2 PV contre un maillon au choix parmi 3, ou passer son chemin. *Éboulement* : repousser d'une étape le groupe le plus proche de la tour, ou +20 or. Ignoré, il se dissipe sans voler.
  - **Animations** : un groupe qui vole repart avec la gemme vers le bout de son chemin avant de laisser place au suivant ; un événement ignoré s'efface en fondu avec un court message.
- Sanctuaire : plus tard (sans règle pour l'instant).
- **Draft** après chaque combat : 1 récompense parmi 3, entre :
  - un nouvel exemplaire de maillon ;
  - une **amélioration** de maillon (*Flamme+*, *Rebond+*…) ;
  - une **relique** passive qui oriente le build (gros sort ou petits sorts).
- **Défis de combat** optionnels avant un combat (« gagne en 3 tours », « déclenche 2 réactions »…), contre une meilleure récompense.
- Monnaie du run : **or** (10 à 20 par victoire selon la force du groupe, le double pour une élite), dépensé chez le marchand, perdu en fin de run.

## 8. Boss
- **Pool de boss**, un par run. Un boss = un combat scénarisé à mécaniques : gros ennemi (plusieurs cases, ex. 2×2) et règles propres (gardes du corps à tuer pour le rendre vulnérable, rochers à placer sur des socles…). Pensé pour **récompenser un build optimisé**, pas pour le contrer.
- **Fiche consultable** (appui sur le boss) qui explique ses règles en 2-3 lignes ; **phases annoncées** à l'écran.
- 2 ou 3 phases, avec un **répit entre les phases** pour réécrire son grimoire.
- **Variantes** : chaque boss a une variante par élément (résistances, alliés…) donnée par les **gemmes volées** pendant le siège (§7) : l'élément le plus volé l'emporte, égalité tirée au hasard parmi les ex æquo ; aucun vol = forme de base. Le nombre de vols compte aussi en phase 2 (Élémentaires régurgités). La variante et ses particularités sont **affichées ouvertement** ; la **cause** reste implicite (le joueur peut la deviner avec l'expérience, le jeu ne la dit jamais).
- Premier jalon boss : un seul boss, **la Dévoreuse** (ci-dessous).

### La Dévoreuse (jalon 4)
- Après les 8 défenses du siège, au pied de la tour ; PV du mage conservés ; la battre gagne le run, perdre le perd.
- **Avant le combat** : écran de présentation avec sa fiche (« Préparer mes sorts » → Atelier, « Affronter »). Indices **en clair** : la règle (« sa carapace de cristal ne cède que sous un état »), la variante (« elle a mangé du Givre : le givre glisse sur elle »), « elle cache autre chose dans son ventre ». Bandeau de rappel dans l'Atelier ; appui sur elle en combat = fiche. *(Redemander au propriétaire, après ses tests, si les indices sont trop flagrants.)*
- **Corps** : 2×2 cases, part en haut au centre ; descend d'une rangée tous les 2 tours ; arrivée en bas, frappe le mage chaque tour. Ne peut pas être poussée. Écrase le décor sur son passage (un baril écrasé explose sur elle) ; trop grosse pour tomber dans un ravin. Provisoire : 40 PV, 3 dégâts.
- **La blesser** : seulement si elle porte déjà un état (Brûlé, Gelé, Enraciné, Chargé, Mouillé). Le maillon qui pose l'état ne la blesse pas, les suivants oui ; réactions et explosions la blessent toujours.
- **Variante** : insensible à son élément (ni dégâts, ni état, ni réaction), et laisse cet élément sur les cases qu'elle quitte.
- **Répit à la moitié des PV** : fiche de la phase 2 en clair (« elle régurgite 2 Élémentaires : Flamme, Givre »), Atelier, puis grille remise à neuf (elle revient en haut ; PV gardés, mana plein). Achevée d'un coup en phase 1, elle a quand même son répit, avec 1 PV.
- **Phase 2** : un Élémentaire par gemme volée, de l'élément de cette gemme, 3 au plus en commençant par les plus volées (la variante d'abord en cas d'égalité), placés autour d'elle ; aucun vol = pas d'Élémentaire. Quand elle tombe, ses Élémentaires tombent avec elle : la battre suffit.

## 9. Méta-progression
- Monnaie conservée : **éclats**.
- Ils débloquent dans le pool du draft de nouveaux maillons, reliques et kits de départ (« écoles » de mage). Ils achètent aussi des **skins** et des **options du sandbox**.
- **Aucun bonus de puissance permanent** (ni PV, ni mana).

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
- **Lisibilité** : chaque élément et chaque état a une couleur **et** une forme ou icône (jamais la couleur seule). Contraste du texte vérifié automatiquement (test Playwright).
- **Sorts animés et compréhensibles** :
  - chaque élément est reconnaissable à son mouvement et à ses particules ;
  - le changement d'élément en cours de sort est clairement marqué ;
  - le sort se déplace un peu au ralenti par défaut, avec une option de vitesse ×2 / ×4.
- **Filière graphique** :
  - images fixes (une par entité) générées par le propriétaire avec une IA d'image, selon la bible de style ci-dessous ;
  - animation (respiration, flash de coup, teintes d'état, mort, chute) et tous les effets de sorts faits dans le code ;
  - provenance et conditions d'usage notées dans `public/assets/CREDITS.md` ;
  - premier lot (2026-12-19) : mage, ennemis, Élémentaires, Dévoreuse, rocher, baril et herbes en images ; le reste (flaque, ravin, brume, états, tour du siège) reste en formes simples dessinées par le code ; le développement n'attend pas l'art.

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
3. **Run complet** : siège, draft, méta-progression, sauvegarde. Tranches : (a) run linéaire avec draft et sauvegarde ✔, (b) siège de la tour et gemmes ✔, puis le **jalon 4** (sans boss, les gemmes volées n'ont pas d'effet), puis (c) marchand, élite, événement et or, (c-2) améliorations et reliques, (d) méta-progression.
4. **Boss** : un premier boss à mécaniques et ses variantes par gemme, puis le pool. Tranches : (a) la Dévoreuse en phase 1, variante et indices ✔, (b) répit, phase 2 et Élémentaires régurgités ✔.

## 13. À revoir plus tard
- Chemins élémentaires : chaque chemin prend l'élément avec lequel on l'a défendu, ce qui change sa façon d'avancer (si le siège paraît trop plat).
- Actes supplémentaires.
- Boss qui reprend les sorts du joueur.
- Forme *Onde*.
- Ennemis bouclier et invocateur.
