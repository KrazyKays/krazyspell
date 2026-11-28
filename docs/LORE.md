# L’Atelier des Sceaux — Bible de l’univers

Document de référence du siège **Lore & Narration**. Les identifiants contractuels (personnages, lieux, quêtes, drapeaux) sont ceux de `docs/COUNCIL.md` ; le contenu jouable vit dans `src/data/characters.ts`, `lore.ts` et `story.ts`.

## Ton

Chaleureux, artisanal, lucide. On écrit comme on parlerait dans un atelier : des odeurs de papier et de suie, des blagues de pupitre, des gestes précis. L’humour vient des personnages (Tibo surtout), jamais d’un clin d’œil au joueur. La tension vient de ce qu’on ne dit pas : silences d’Ysaline, signature d’une plume grise, lignes raturées. Pas de méchant de foire : chaque camp a ses raisons, et ses torts.

Le joueur est tutoyé, sans genre imposé : tournures épicènes en priorité, point médian (« apprenti·e ») quand c’est inévitable.

## Thèmes

- **La magie comme artisanat et responsabilité.** Un sort est un dessin lisible ; il fait ce qu’on a écrit, pas ce qu’on voulait. Signer un sceau, c’est en répondre.
- **La transmission.** De maître à apprenti, d’aîné à cadet (Oriane → joueur → Tibo). Ce qu’on transmet, ce qu’on tait, et ce que le silence coûte (Ysaline et Basile, cinquante ans sans se parler).
- **L’erreur comme apprentissage.** « Ici, on rate. Puis on comprend. » Sauf trois choses, qu’on ne peut pas réparer : les Interdits.
- **La mémoire et l’effacement.** Les Ratureurs effacent les sceaux ; l’Ordre, lui, a raturé sa propre histoire. La question de l’acte 1 : qui a raturé le premier ?

## Géographie

Le **Val de Vélin** suit la Vélise, de la **Cime des Vents** (source, nord-est) jusqu’au **confluent** avec la Morne (sud-est), où se dresse le **Vieux Phare**. **Brumeval** est au centre, au pied de la colline de la **Plume Haute**. À l’ouest, la **Lisière des Saules** et la forêt de Vel ; au sud, l’**Étang aux Hérons**, sous lequel dorment les **Archives**. À l’est, la **Carrière de Tharn** et la **Digue**, qui retient la rivière depuis l’an 619. Le **Moulin de la Vélise** est en aval du village. Au-delà du Val : l’Archipel (marais, sud) et les ateliers de la Cime (nord), évoqués seulement.

## Chronologie (années de l’Ordre)

| An | Événement |
|---|---|
| 1 | Sept voyageurs trouvent la première Source sous la Cime. « Pacte » et fondation de l’Ordre (version raturée dans le registre). |
| 212 | La Saignée : trois cents Marqués. **Premier Interdit** (ne pas ancrer dans le vivant). |
| 288 | Querelle des Ateliers, effondrement d’un pont. **Deuxième Interdit** (ne pas effacer le sceau d’autrui). |
| 340 | Un sceau copié sans être compris fait monter la mer dans l’Archipel. **Troisième Interdit** (ne pas tracer ce qu’on ne sait pas lire). |
| ~450 | Fondation de la Plume Haute autour de la Source de Brumeval. |
| 611–618 | L’**Hiver Long**. Codification de Hiems. Les greniers de l’Ordre sauvent le Val — et vendent cher. |
| 619 | Dégel, crue menaçante : quarante scribes tracent la **Digue** en une nuit. |
| 799 | Ysaline Corvel, archiviste, prend sa seule apprentie. |
| 803 | **Grande Crue** (9–10 brumaire) : le sceau de dérivation du vieux bras est effacé, les Archives sont englouties. L’apprentie d’Ysaline est crue morte. Basile perd la vue. Premières rumeurs de Ratureurs. |
| 823 | Ysaline devient maîtresse de la Plume Haute. |
| 853 | **Acte 1.** La Source de Brumeval se tarit. |

## Factions

- **L’Ordre des Scribes** : confrérie d’ateliers, gardienne des Sources, des registres et des Interdits. Affaiblie depuis la crue, rigide, sincère — et dépositaire d’un secret qu’elle a elle-même raturé.
- **Les Ratureurs** : scribes renégats. Ils effacent les sceaux pour en récupérer une **encre grise**, lavée, qui n’a plus besoin de Source ; ils ancrent dans le vivant. Leur thèse : les Interdits protègent le monopole de l’Ordre et un mensonge fondateur. Leur méthode trahit ce qu’ils prétendent défendre.
- **Les gens du Val** : meuniers, herboristes, bateliers. Dépendants des scribes, reconnaissants et méfiants à la fois (mémoire de l’Hiver Long). Jessamine en est la voix.

## Personnages

- **Ysaline Corvel** (77 ans) — mentore. Ancienne archiviste, survivante de la crue. Elle sait depuis cinquante ans qui a effacé le sceau de dérivation et s’est tue. Arc : du silence à la transmission complète.
- **Oriane Vasselot** (14 ans) — rivale et protectrice. Hantée par une grange brûlée par un sceau mal lu. Arc : apprendre que tout ne se vérifie pas, et faire confiance.
- **Tibo** (10 ans) — le cœur et les questions. Rêve de voler jusqu’à la Cime avec Sural. Sa question (« pourquoi ? ») est celle que le joueur pose à la Plume Grise.
- **Mère Galoche** — meunière, mémoire vivante du village, a recueilli Ysaline en 803.
- **Jessamine Drouet** — herboriste, gardienne des « vieux chanteurs » (sceaux d’écorce antérieurs aux Interdits). Critique lucide de l’Ordre.
- **Basile Fanal** — ancien archiviste, à demi aveugle, garde du phare et des portes de Seuil. Il a toujours dit la vérité sur la crue ; personne ne l’a cru.
- **La Plume Grise** (~65 ans) — l’apprentie d’Ysaline, crue morte en 803. Elle a effacé le sceau de dérivation pour forcer l’accès aux Archives — et noyé ce qu’elle voulait révéler. Elle signe d’une plume en trois traits. Son nom n’est pas prononcé dans l’acte 1.

## Acte 1 — Le Premier Trait (contenu actuel)

1. **Le Premier Trait** : arrivée, premiers glyphes, commandes du village. Fin : la Source baisse, le sceau gris apparaît sur la margelle (`source-tarit`, `sceau-gris-trouve`, `chapitre-2`).
2. **Les Sceaux du Val** : moulin, carrière, ronces. La vallée est « récitée » par des sceaux gris qui mènent à l’Étang. Les Ratureurs sont nommés (`ratureurs-nommes`, `chapitre-3`).
3. **Les Archives englouties** : réconciliation Ysaline/Basile, descente aux Archives, registre de fondation raturé par l’Ordre (`archives-ouvertes`). Confrontation : la Plume Grise défait elle-même son sceau, rend « un an, peut-être deux » à la Source et fuit vers la Cime (`plume-grise-rencontree`, `fin-acte-1`).

## Roadmap narrative

### Acte 2 — La Cime des Vents (rang 4, Cercle étoilé)
- Montée à la Cime avec Ysaline et Tibo ; Oriane reste garder la Plume Haute (premier atelier qu’elle dirige seule).
- Révélation : les Sources ne sont pas minérales. Elles sont la sève d’un être immense endormi sous la montagne — **le Dormeur** —, dans lequel les sept fondateurs ont **ancré** le premier sceau. L’Ordre est né d’une violation du Premier Interdit, puis l’a écrit pour que personne ne recommence.
- Les Sources tarissent parce que le premier sceau s’use : le Dormeur s’éveille, ou meurt.
- Nom et visage de la Plume Grise ; son arc : elle voulait libérer le Dormeur, au risque de libérer aussi la crue de huit siècles de magie.
- Thème : peut-on garder une règle juste fondée sur une faute ?

### Acte 3 — Le Nouveau Pacte
- Le Val se divise : villages ralliés aux Ratureurs (encre grise sans Source), Ordre tenté de tracer un second ancrage pour gagner un siècle.
- Le joueur, devenu maître·sse d’encre, doit écrire un sceau inédit, ni ancrage ni effacement : un **pacte consenti** avec le Dormeur (rôle clé de Seuil, Miroir et Équilibre, et du Deuxième Interdit — le consentement).
- Fins multiples selon les choix et les sceaux du joueur : réconciliation Ysaline/apprentie, Tibo à la Cime, Oriane maîtresse de la Plume Haute. Aucune fin ne restaure le monde d’avant ; toutes le transmettent.

## Règles d’écriture

- Une scène ne cite un glyphe que si le joueur l’a plausiblement appris (ordre des leçons de la bible).
- Les noms runiques (Ignar, Strah, Venn…) sont des noms, jamais des incantations : un sceau se lit, il ne se prononce pas.
- Toute nouvelle entrée de codex : 60 à 160 mots, id `lore-…` en kebab-case, une information nouvelle et un détail sensible (odeur, geste, objet).
