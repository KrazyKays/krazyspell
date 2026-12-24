import Phaser from 'phaser';
import { COULEURS, MISE_EN_PAGE as M, SON } from '../config';
import { type Volume, ecrireOptions, lireOptions, volumeSuivant } from '../systems/options';
import { SONS, type Son, synthetiser } from '../systems/sons';
import { stockage } from './stockage';
import { creerBouton } from './ui';

// En mémoire : si le stockage est refusé, le réglage vaut quand même pour la session.
let volume: Volume = lireOptions(stockage()).volume;

/** Synthétise les sons dans le cache de Phaser et applique le volume choisi. */
export function preparerSons(jeu: Phaser.Game): void {
  const { sound } = jeu;
  // Sans Web Audio, le jeu reste muet.
  if (!(sound instanceof Phaser.Sound.WebAudioSoundManager)) return;
  for (const son of SONS) {
    const echantillons = synthetiser(son, SON.frequence);
    const tampon = sound.context.createBuffer(1, echantillons.length, SON.frequence);
    tampon.copyToChannel(echantillons, 0);
    jeu.cache.audio.add(son, tampon);
  }
  // Un compresseur en sortie : plusieurs sons superposés ne saturent pas.
  const limiteur = sound.context.createDynamicsCompressor();
  sound.masterVolumeNode.disconnect();
  sound.masterVolumeNode.connect(limiteur).connect(sound.context.destination);
  sound.setVolume(SON.volumes[volume]);
}

const derniers = new Map<Son, number>();

/** Joue un son ; le même, redemandé presque aussitôt (grand groupe touché, ×4), est ignoré. */
export function jouerSon(
  scene: Phaser.Scene,
  son: Son,
  config?: Phaser.Types.Sound.SoundConfig,
): void {
  const maintenant = performance.now();
  if (maintenant - (derniers.get(son) ?? -Infinity) < SON.ecartMin) return;
  if (!scene.cache.audio.exists(son)) return;
  derniers.set(son, maintenant);
  scene.sound.play(son, config);
}

/** Bouton haut-parleur : 3, 2 ou 1 onde selon le volume, une croix en muet. */
export function creerBoutonVolume(scene: Phaser.Scene, x: number, y: number): void {
  const { largeur, hauteur } = M.boutonVolume;
  const icone = scene.add.graphics({ x, y });
  const dessiner = () => {
    icone
      .clear()
      .fillStyle(COULEURS.trait)
      .fillRect(-32, -8, 12, 16)
      .fillTriangle(-26, 0, -6, -20, -6, 20)
      .lineStyle(5, COULEURS.trait);
    if (volume === 0) icone.lineBetween(6, -10, 26, 10).lineBetween(6, 10, 26, -10);
    for (let k = 0; k < volume; k++)
      icone
        .beginPath()
        .arc(-4, 0, 12 + k * 10, -0.7, 0.7)
        .strokePath();
  };
  creerBouton(scene, x, y, largeur, hauteur, '', () => {
    volume = volumeSuivant(volume);
    ecrireOptions(stockage(), { ...lireOptions(stockage()), volume });
    scene.sound.setVolume(SON.volumes[volume]);
    dessiner();
  });
  icone.setDepth(1);
  dessiner();
}
