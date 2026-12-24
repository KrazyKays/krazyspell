// debug en premier : il doit écouter les erreurs avant la création du jeu.
import { suivreFps } from './debug';
import Phaser from 'phaser';
import { COULEURS, HAUTEUR_JEU, LARGEUR_JEU } from './config';
import { Atelier } from './scenes/Atelier';
import { Carnet } from './scenes/Carnet';
import { Boss } from './scenes/Boss';
import { Draft } from './scenes/Draft';
import { Eclats } from './scenes/Eclats';
import { Ecole } from './scenes/Ecole';
import { Entrainement } from './scenes/Entrainement';
import { Evenement } from './scenes/Evenement';
import { Marchand } from './scenes/Marchand';
import { Sandbox } from './scenes/Sandbox';
import { Sanctuaire } from './scenes/Sanctuaire';
import { Siege } from './scenes/Siege';
import { Titre } from './scenes/Titre';
import { preparerSons } from './scenes/sons';

import '@fontsource/macondo/latin-400.css';
import '@fontsource/alegreya/latin-400.css';
import '@fontsource/alegreya/latin-700.css';

const TEMPS_MAX_POLICES = 3000;
// Phaser dessine un texte une fois, avec la police alors disponible : on attend les polices
// (au plus 3 s, sinon repli sur Georgia) avant de créer le jeu.
await Promise.race([
  Promise.all(
    ['32px Macondo', '32px Alegreya', 'bold 32px Alegreya'].map((p) => document.fonts.load(p)),
  ),
  new Promise((fin) => setTimeout(fin, TEMPS_MAX_POLICES)),
]).catch(() => undefined);

// Phaser met lui-même la boucle en pause quand la page est cachée (visibilitychange).
const jeu = new Phaser.Game({
  type: Phaser.AUTO,
  backgroundColor: COULEURS.fond,
  banner: false,
  disableContextMenu: true,
  // Images réduites (siège, cases) sans crénelage ; textures en 256/512 px pour WebGL 1.
  render: { mipmapFilter: 'LINEAR_MIPMAP_LINEAR' },
  scale: {
    parent: 'jeu',
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: LARGEUR_JEU,
    height: HAUTEUR_JEU,
  },
  // La première scène de la liste démarre : l'écran titre.
  scene: [
    Titre,
    Sandbox,
    Atelier,
    Draft,
    Siege,
    Boss,
    Marchand,
    Evenement,
    Sanctuaire,
    Eclats,
    Ecole,
    Entrainement,
    Carnet,
  ],
});

jeu.events.once(Phaser.Core.Events.READY, () => preparerSons(jeu));
suivreFps(() => jeu.loop.actualFps);
// Accès pour les tests Playwright (vérifier que la scène tourne).
(window as unknown as { jeu: Phaser.Game }).jeu = jeu;
