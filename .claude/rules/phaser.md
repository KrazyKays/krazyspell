---
paths:
  - "src/**"
  - "tests/**"
---

# Phaser 4 : ne pas coder de mémoire

Le jeu utilise **Phaser 4**, dont une partie de l'API Phaser 3 a été supprimée ou renommée. Ta mémoire est surtout Phaser 3.
- Avant d'écrire du code Phaser, lis `node_modules/phaser/skills/phaser4-core/SKILL.md`, puis le skill du sujet traité qu'il indique (scènes, input, scale, tweens, audio…). Ces skills officiels correspondent à la version installée.
- En cas de doute sur une signature : `node_modules/phaser/types/phaser.d.ts`, pas un exemple trouvé en ligne (souvent Phaser 3).
- Le compilateur fait foi : `npm run build` doit passer sans `any` ni `@ts-ignore` pour contourner l'API.
