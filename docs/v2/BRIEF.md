# Refonte v2 — Bible du conseil (brief commun)

Ce document fixe ce qui est **déjà décidé** avec le porteur du projet. Les sièges du conseil ne le
remettent pas en cause ; ils peuvent signaler un risque, mais ils construisent dessus.
Tout le reste est ouvert : chaque siège propose, argumente, et signale les décisions qui reviennent
au porteur du projet dans une section « Décisions à trancher ».

## Contexte

Le dépôt contient un jeu jouable (jalon 0.6, « L’Atelier des Sceaux ») : TypeScript + Vite, sans
framework, moteur pur dans `src/core/`, contenu dans `src/data/`, docs dans `docs/`. Les sorts y sont
des **compositions symboliques** (glyphes posés dans les emplacements d’un cercle, voisinages,
harmonies/conflits) et le monde est un ensemble d’**entités à étiquettes** sans espace.
Le lore actuel (Val de Vélin, Ordre des Scribes, atelier, maîtresse au passé secret, Ratureurs,
interdit d’ancrer dans le vivant) est **jugé trop proche de *Witch Hat Atelier*** : il est abandonné
dans sa structure.

**Tout peut bouger.** Le code et le contenu existants sont une ressource (on récupère ce qui sert),
pas une contrainte.

## Décisions prises

1. **Le sort se dessine de A à Z.** La position, la forme et la taille du dessin agissent sur un
   espace : une **grille** (taille grossière, ordre de grandeur 8×8 à 10×10, à préciser).
2. Orientation retenue (à détailler, pas à rejouer) : **« le sceau, c’est la carte »**. On dessine
   directement sur la grille de la scène : le contour tracé délimite la zone d’effet (position, taille,
   forme), les glyphes tracés à l’intérieur disent *quoi*, un trait orienté dit *vers où*. Piste forte à
   instruire : **le budget d’encre est la longueur réelle du trait**.
3. **Déterminisme et lecture avant lancement.** Avant de lancer, le jeu montre la lecture du sort
   (cases touchées, effet prévu). L’erreur est toujours explicable.
4. **Deux types d’erreur séparés.** *Quel* glyphe : reconnaissance tolérante, confirmée visuellement
   pendant le tracé, jamais punitive. *Comment* il est tracé (proportions, fermeture, régularité) :
   qualité continue, qui joue sur la stabilité/l’efficacité.
5. **Dimension éducative conservée.** Inspiration *Harry Potter* pour l’apprentissage par la pratique
   (cours, répétition, ratés, sorts connus et nommés) **mais** une **grammaire** compositionnelle pour
   que le joueur crée ses propres sorts avec ses seules connaissances (modèle : apprendre une langue —
   phrases toutes faites → décomposition → variation → expression libre).
6. **Boucle d’apprentissage par estompage** (exemples résolus puis retrait de l’aide) :
   copier (patron complet) → compléter (patron partiel) → rappeler (de mémoire) → varier → créer.
7. **Le savoir est dans la tête du joueur, pas dans l’interface** (famille *Outer Wilds*, *Tunic*,
   *Chants of Sennaar*). Les **patrons** (formes à suivre) ne disent **pas** ce qu’ils font. Ils se
   trouvent dans le monde (pages, murs, gestes de personnages) ; leur contexte est un indice.
   Le patron donne la **forme** ; le joueur choisit **position et taille**.
8. **Carnet d’hypothèses** façon *Chants of Sennaar* : le jeu consigne les observations, le joueur
   formule des hypothèses, le jeu les valide quand les preuves suffisent.
9. **La pratique compte sans corvée** : la maîtrise vient de l’usage en situation (patron qui
   s’estompe, tracé plus fluide, moins d’encre), pas de répétitions à vide.
10. **Tactile et souris**, tolérance adaptée au mode d’entrée, redimensionnement (pincer / molette /
    poignées), annulation instantanée et gratuite avant lancement.
11. **Mode tampon** (nom de travail, pas « facile ») : on pose des formes toutes faites au lieu de les
    tracer. Il **retire la difficulté du geste, jamais celle du savoir** : tampons sans étiquette, le
    joueur choisit forme, position, taille, combinaison ; qualité de tracé « honnête moyenne », jamais
    meilleure que le tracé manuel.
12. Pistes proposées (non tranchées) : **vocabulaire réduit, 12 à 15 glyphes** ; matière enseignée
    **géométrie intuitive + démarche expérimentale** ; aucun bonus intrinsèque des sorts connus sur les
    créations, mais le joueur peut nommer ses créations.
13. Pistes de lore proposées (non tranchées) : *Les Arpenteurs* (le monde est une carte inachevée, ce
    qu’on trace sur la carte arrive au terrain), *La Craie* (magie à la craie sur les pavés d’une ville,
    la pluie efface), *Les Constellations*, *Le Métier à tisser*. Le lore doit **sortir de la mécanique**
    et dire **d’où viennent les patrons**. Thèmes actuels réutilisables : artisanat, transmission,
    consentement, l’erreur comme apprentissage.

## Organisation du conseil

Chaque siège écrit **un document** dans `docs/v2/`, en français, structuré, chiffré quand c’est
pertinent, avec à la fin : **Dépendances** (ce qu’il attend des autres sièges), **Risques**, **Décisions
à trancher par le porteur du projet** (options + recommandation argumentée).

| Siège | Document |
|---|---|
| Magie & systèmes (game design) | `docs/v2/MAGIE.md` |
| Pédagogie & progression | `docs/v2/PEDAGOGIE.md` |
| Univers & narration | `docs/v2/UNIVERS.md` |
| Interaction, reconnaissance & accessibilité | `docs/v2/INTERACTION.md` |
| Technique, prototype & production | `docs/v2/PROTOTYPE.md` |

La synthèse et les arbitrages entre sièges sont dans `docs/v2/CONSEIL.md`.

Règles d’écriture : pas de remplissage ; chaque affirmation sert une décision ; on préfère un exemple
concret (une case, un trait, une énigme) à une généralité. Les sièges peuvent débattre entre eux et
contredire le brief en signalant le désaccord explicitement.

## Révision du porteur du projet (après le premier conseil) — fait autorité sur tout ce qui précède

Ces décisions remplacent celles du brief qui les contredisent (notamment 3, 6, 7 et 8) et tous les
arbitrages du conseil qui en dépendaient.

- **R1. Aucun aperçu de l'effet, jamais.** Avant le lancement, l'interface ne dit rien de ce que fera le
  sort : ni effet, ni nom, ni couleur, ni « ? », ni conséquences, à aucun moment du jeu.
- **R2. Pas de surbrillance des cases.** Le *où* se lit sur le dessin lui-même : à la levée du doigt, le
  contour **se cale sur les lignes de la grille**, ce qui montre exactement les cases incluses. La flèche
  se redresse sur l'une des 8 directions de la même façon.
- **R3. Nettoyage du glyphe autorisé.** À la levée du doigt, le glyphe reconnu est redessiné proprement
  (forme seule, sans nom, couleur ni effet). C'est la confirmation de *ce que le jeu a lu*, jamais de *ce
  que ça fait*. Il sépare l'erreur de tracé de l'erreur de compréhension.
- **R4. Le carnet est un bloc-notes libre.** Le joueur y dessine et écrit ce qu'il veut. Pas de
  validation, pas d'hypothèses vérifiées, pas d'observations automatiques : le jeu ne lit ni ne juge le
  carnet. Un seul outil factuel : **coller une copie d'un de ses tracés** (son dessin tel quel, sans
  interprétation).
- **R5. Un sort lancé est irréversible.** Pas de rembobinage. On peut en revanche **recommencer une scène
  depuis le début** (feuille vierge, budget d'encre rendu), pour ne jamais rester bloqué.
- **R6. Les cours enseignent.** Comme à Poudlard : les cours montrent des sorts nommés **et** disent ce
  que font les glyphes enseignés. Un **terrain d'entraînement** permet de tester librement, sans
  conséquence. Le monde cache des glyphes que personne n'enseigne (répartition actuelle : 7 enseignés,
  7 trouvés).
- **R7. Public adulte**, joueurs occasionnels à réguliers. **Appareil principal : téléphone.**
  **Univers : *Les Arpenteurs*.**
