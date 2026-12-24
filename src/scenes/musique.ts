import { MUSIQUE } from '../config';
import type { Volume } from '../systems/options';
import type { Theme } from '../systems/musique';

// Web Audio directement plutôt que le gestionnaire de Phaser : la musique a son propre volume, et ses
// fondus survivent aux changements de scène. Phaser suspend et reprend le contexte partagé.
interface Lecteur {
  contexte: AudioContext;
  /** Baisse passagère sous un son important, puis volume réglé par le joueur. */
  baisse: GainNode;
  volume: GainNode;
}
let lecteur: Lecteur | undefined;

const tampons = new Map<Theme, AudioBuffer>();
/** Où reprendre chaque thème (s) : sans cela, on réentendrait toujours ses premières mesures. */
const reprises = new Map<Theme, number>();
/** Thème demandé, peut-être pas encore composé. */
let voulu: Theme | undefined;
let enCours:
  { theme: Theme; source: AudioBufferSourceNode; fondu: GainNode; debut: number } | undefined;

export function preparerMusique(contexte: AudioContext, sortie: AudioNode, volume: Volume): void {
  const baisse = contexte.createGain();
  const noeud = contexte.createGain();
  baisse.connect(noeud).connect(sortie);
  lecteur = { contexte, baisse, volume: noeud };
  reglerMusique(volume);
  const compositeur = new Worker(new URL('./composition.worker.ts', import.meta.url), {
    type: 'module',
  });
  compositeur.onmessage = (
    e: MessageEvent<{ theme: Theme; echantillons: Float32Array<ArrayBuffer> }>,
  ) => {
    const { theme, echantillons } = e.data;
    const tampon = contexte.createBuffer(1, echantillons.length, MUSIQUE.frequence);
    tampon.copyToChannel(echantillons, 0);
    tampons.set(theme, tampon);
    if (voulu === theme) demarrer(theme, tampon);
  };
}

export function reglerMusique(volume: Volume): void {
  lecteur?.volume.gain.setValueAtTime(MUSIQUE.volumes[volume], lecteur.contexte.currentTime);
}

/** Passe à un thème en fondu ; rien à faire s'il joue déjà. */
export function jouerMusique(theme: Theme): void {
  if (!lecteur || voulu === theme) return;
  voulu = theme;
  if (enCours) {
    const t = lecteur.contexte.currentTime;
    const { fondu, source, debut } = enCours;
    fondu.gain.cancelScheduledValues(t);
    fondu.gain.setTargetAtTime(0, t, MUSIQUE.fondu / 4);
    source.stop(t + MUSIQUE.fondu * 2);
    reprises.set(enCours.theme, (t - debut) % (source.buffer?.duration ?? 1));
    enCours = undefined;
  }
  const tampon = tampons.get(theme);
  // Sinon, il démarrera dès qu'il sera composé.
  if (tampon) demarrer(theme, tampon);
}

function demarrer(theme: Theme, tampon: AudioBuffer): void {
  if (!lecteur) return;
  const { contexte, baisse } = lecteur;
  const t = contexte.currentTime;
  const source = contexte.createBufferSource();
  source.buffer = tampon;
  source.loop = true;
  const fondu = contexte.createGain();
  fondu.gain.setValueAtTime(0, t);
  fondu.gain.setTargetAtTime(1, t, MUSIQUE.fondu / 4);
  source.connect(fondu).connect(baisse);
  const position = reprises.get(theme) ?? 0;
  source.start(t, position);
  enCours = { theme, source, fondu, debut: t - position };
}

/** Baisse un instant la musique pour laisser passer un son important. */
export function baisserMusique(): void {
  if (!lecteur) return;
  const { gain } = lecteur.baisse;
  const t = lecteur.contexte.currentTime;
  gain.cancelScheduledValues(t);
  gain.setTargetAtTime(MUSIQUE.baisse.niveau, t, 0.05);
  gain.setTargetAtTime(1, t + MUSIQUE.baisse.duree, 0.4);
}
