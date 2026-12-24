import Phaser from 'phaser';
import { COULEURS, HAUTEUR_JEU, LARGEUR_JEU, MISE_EN_PAGE as M, SON } from '../config';
import { ecrireOptions, lireOptions, volumeSuivant } from '../systems/options';
import { SONS, type Son, synthetiser } from '../systems/sons';
import { jouerMusique, preparerMusique, reglerMusique } from './musique';
import { stockage } from './stockage';
import { type Bouton, creerBouton, libeller } from './ui';

// En mémoire : si le stockage est refusé, le réglage vaut quand même pour la session.
const { volume, musique } = lireOptions(stockage());
const volumes = { volume, musique };

/** Synthétise les sons dans le cache de Phaser et applique les volumes choisis, puis lance la musique. */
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
  sound.setVolume(SON.volumes[volumes.volume]);
  // Phaser ne suspend l'audio qu'à la perte du focus : écran verrouillé, la musique continuerait.
  // Sans `gameLostFocus`, il le relancerait dès l'image suivante ; au retour, il le reprend lui-même.
  jeu.events.on(Phaser.Core.Events.HIDDEN, () => {
    sound.gameLostFocus = true;
    void sound.context.suspend();
  });
  jeu.events.on(Phaser.Core.Events.VISIBLE, () => (sound.gameLostFocus = false));
  preparerMusique(sound.context, limiteur, volumes.musique);
  jouerMusique('calme');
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

/** Bouton haut-parleur, qui ouvre les réglages : 1 à 3 ondes, une croix si tout est coupé. */
export function creerBoutonVolume(scene: Phaser.Scene, x: number, y: number): void {
  const { largeur, hauteur } = M.boutonVolume;
  const icone = scene.add.graphics({ x, y });
  const dessiner = () => {
    const ondes = Math.max(volumes.volume, volumes.musique);
    icone
      .clear()
      .fillStyle(COULEURS.trait)
      .fillRect(-32, -8, 12, 16)
      .fillTriangle(-26, 0, -6, -20, -6, 20)
      .lineStyle(5, COULEURS.trait);
    if (ondes === 0) icone.lineBetween(6, -10, 26, 10).lineBetween(6, 10, 26, -10);
    for (let k = 0; k < ondes; k++)
      icone
        .beginPath()
        .arc(-4, 0, 12 + k * 10, -0.7, 0.7)
        .strokePath();
  };
  creerBouton(scene, x, y, largeur, hauteur, '', () => ouvrirVolumes(scene, dessiner));
  icone.setDepth(1);
  dessiner();
}

const NOMS_VOLUMES = ['Muet', 'Faible', 'Moyen', 'Fort'] as const;

/** Panneau des volumes : un appui sur une ligne passe au réglage suivant ; hors du panneau, il ferme. */
function ouvrirVolumes(scene: Phaser.Scene, apres: () => void): void {
  const [x, y] = [LARGEUR_JEU / 2, HAUTEUR_JEU / 2];
  const objets: Phaser.GameObjects.GameObject[] = [];
  const fermer = () => objets.forEach((o) => o.destroy());
  // Au-dessus de tout, fiche du boss et fin de combat comprises.
  const voile = scene.add
    .rectangle(x, y, LARGEUR_JEU, HAUTEUR_JEU, COULEURS.trait, 0.5)
    .setDepth(40)
    .setInteractive();
  voile.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, fermer);
  const panneau = scene.add
    .rectangle(x, y, 560, 460, COULEURS.fond)
    .setStrokeStyle(6, COULEURS.trait)
    .setDepth(41)
    .setInteractive();
  const ligne = (dy: number, action: () => void): Bouton => {
    const bouton = creerBouton(scene, x, y + dy, 460, 110, '', action, 36);
    bouton.fond.setDepth(42);
    bouton.cadre.setDepth(42);
    bouton.texte.setDepth(43);
    objets.push(bouton.fond, bouton.texte);
    return bouton;
  };
  const reglage = (dy: number, nom: string, cle: keyof typeof volumes) => {
    const ecrire = () => libeller(bouton, `${nom} : ${NOMS_VOLUMES[volumes[cle]]}`);
    const bouton = ligne(dy, () => {
      volumes[cle] = volumeSuivant(volumes[cle]);
      ecrireOptions(stockage(), { ...lireOptions(stockage()), ...volumes });
      if (cle === 'musique') reglerMusique(volumes.musique);
      else scene.sound.setVolume(SON.volumes[volumes.volume]);
      ecrire();
      apres();
    });
    ecrire();
  };
  objets.push(voile, panneau);
  reglage(-140, 'Musique', 'musique');
  reglage(0, 'Effets', 'volume');
  libeller(ligne(140, fermer), 'Fermer');
}
