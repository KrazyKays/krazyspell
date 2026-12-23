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
import { Siege } from './scenes/Siege';
import { Titre } from './scenes/Titre';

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
    Eclats,
    Ecole,
    Entrainement,
    Carnet,
  ],
});

suivreFps(() => jeu.loop.actualFps);
// Accès pour les tests Playwright (vérifier que la scène tourne).
(window as unknown as { jeu: Phaser.Game }).jeu = jeu;
