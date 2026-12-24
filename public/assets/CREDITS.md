# Crédits des assets

## `sprites/` (2026-12-19)
- **Provenance** : images générées par le propriétaire du dépôt avec Gemini (Google), version gratuite, à partir des prompts de la bible de style (GDD §11) ; 3 planches (personnages et décor, Élémentaires, Dévoreuse).
- **Traitement** : découpe par case, fond blanc retiré par remplissage depuis les bords, recadrage carré, WebP 256 px (512 px pour la Dévoreuse).
- **Conditions d'usage** : selon les conditions d'utilisation de Google pour les contenus générés par Gemini, qui laissent l'usage du contenu généré à l'utilisateur ; à revérifier avant toute exploitation commerciale du jeu.
- Le cristal du ventre de la Dévoreuse, la flaque, le ravin, la brume, les états et tous les effets sont dessinés par le code.

## `sprites/` (2026-12-23) : skins du mage et le Gardien
- **Provenance** : même filière (Gemini, version gratuite, propriétaire du dépôt), 2 planches à partir des prompts de la bible de style, avec `mage.webp` joint comme référence de style.
- **Fichiers** : `mage-orage`, `mage-ronces`, `mage-erudit` (skins) ; `gardien` (512 px), `garde`, `socle`, `socle-rocher` (2e boss, pas encore utilisés en jeu).
- **Traitement** : comme le premier lot, plus le retrait des poches de fond blanc fermées de plus de 1 000 px (entre un bras et le corps), qui garde les petits reflets blancs (serrure du Gardien, yeux).
- **Conditions d'usage** : identiques au premier lot.

## `sprites/` (2026-12-24) : interface
- **Provenance** : même filière (Gemini, version gratuite, propriétaire du dépôt), 4 images à partir des prompts de la conversation, avec `mage.webp` joint comme référence de style.
- **Fichiers** : `sol` (640×896, sol du combat), `titre` (720×1280, écran titre), `carte` (600×600, carte du siège), `panneau` (260×134, cadre des boutons).
- **Traitement** : redimensionnement en WebP ; pour `panneau`, recadrage au cadre, fond blanc extérieur et centre en parchemin rendus transparents (remplissage depuis les bords et depuis le centre).
- **Conditions d'usage** : identiques au premier lot.

## Polices (2026-12-24)
- **Macondo** (John Vargas Beltrán) et **Alegreya** (Huerta Tipográfica) : SIL Open Font License 1.1, via les paquets npm `@fontsource/macondo` et `@fontsource/alegreya` (sous-ensemble latin), embarquées dans le build.

## `sprites/` (2026-12-24) : sanctuaire
- **Provenance** : même filière (Gemini, version gratuite, propriétaire du dépôt), 3 images à partir des prompts de la conversation, avec `mage.webp` joint comme référence de style.
- **Fichiers** : `sanctuaire` (512 px), `ermite` (256 px), `clairiere` (720×1280, fond d'écran) ; pas encore utilisés en jeu (règles du sanctuaire en cours de grilling).
- **Traitement** : comme le lot du Gardien (fond blanc retiré depuis les bords et dans les poches fermées, recadrage centré) ; `clairiere` seulement redimensionnée.
- **Conditions d'usage** : identiques au premier lot.
