/**
 * Son (jalon 0.5) — tout est synthétisé avec Web Audio, sans fichier :
 *  - bruitages : grattement de plume, sceau qui se ferme (accord juste ou dissonant), page tournée,
 *    découverte (arpège), erreur ;
 *  - musique d’ambiance générative : un bourdon doux et des notes pentatoniques espacées,
 *    passées dans un écho ;
 *  - lecture à voix haute des dialogues (synthèse vocale du navigateur), pour l’accessibilité.
 * Le contexte audio n’est créé qu’après une interaction (exigence des navigateurs).
 */
import type { GameState } from '../core/types';

type Settings = GameState['settings'];

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicBus: GainNode | null = null;
let settings: Settings = { reducedMotion: false, textSpeed: 1, sound: true, music: false, volume: 0.5, voice: false };
let musicTimer = 0;
let drone: OscillatorNode[] = [];

function ensure(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = settings.volume ?? 0.5;
    master.connect(ctx.destination);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0.35;
    // Écho doux pour la musique
    const delay = ctx.createDelay(1.5);
    delay.delayTime.value = 0.42;
    const fb = ctx.createGain();
    fb.gain.value = 0.35;
    musicBus.connect(master);
    musicBus.connect(delay);
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(master);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

const sfxOn = () => settings.sound !== false && (settings.volume ?? 0.5) > 0;

function tone(freq: number, start: number, dur: number, type: OscillatorType, gain: number, dest?: AudioNode) {
  const c = ctx!;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g);
  g.connect(dest ?? master!);
  o.start(start);
  o.stop(start + dur + 0.05);
}

function noise(dur: number, freq: number, q: number, gain: number) {
  const c = ctx!;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(f);
  f.connect(g);
  g.connect(master!);
  src.start();
}

// Ré dorien pentatonique, sur deux octaves
const SCALE = [293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

function scheduleMusic() {
  if (!ctx || !settings.music) return;
  const now = ctx.currentTime;
  const n = SCALE[Math.floor(Math.random() * SCALE.length)];
  tone(n, now, 3.5, 'triangle', 0.06, musicBus!);
  if (Math.random() < 0.35) tone(n * 1.5, now + 0.6, 3, 'sine', 0.03, musicBus!);
  musicTimer = window.setTimeout(scheduleMusic, 1800 + Math.random() * 3200);
}

function startMusic() {
  const c = ensure();
  if (!c || drone.length) return;
  for (const f of [73.42, 110.0]) {
    const o = c.createOscillator();
    const g = c.createGain();
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 400;
    o.type = 'sawtooth';
    o.frequency.value = f;
    o.detune.value = (Math.random() - 0.5) * 12;
    g.gain.value = 0.018;
    o.connect(lp);
    lp.connect(g);
    g.connect(musicBus!);
    o.start();
    drone.push(o);
  }
  scheduleMusic();
}

function stopMusic() {
  clearTimeout(musicTimer);
  for (const o of drone) o.stop();
  drone = [];
}

export const audio = {
  configure(s: Settings) {
    settings = s;
    if (master) master.gain.value = s.volume ?? 0.5;
    if (s.music && ctx) startMusic();
    if (!s.music) stopMusic();
  },
  /** À appeler sur la première interaction : crée le contexte et lance la musique si demandée. */
  unlock() {
    if (!settings.sound && !settings.music) return;
    ensure();
    if (settings.music) startMusic();
  },
  quill() {
    if (!sfxOn() || !ensure()) return;
    noise(0.09, 2800 + Math.random() * 1200, 2.5, 0.25);
  },
  seal(ok: boolean) {
    if (!sfxOn() || !ensure()) return;
    const t = ctx!.currentTime;
    if (ok) {
      tone(587.33, t, 1.4, 'sine', 0.12);
      tone(880, t + 0.05, 1.2, 'sine', 0.07);
      tone(1174.66, t + 0.1, 1.0, 'sine', 0.04);
    } else {
      tone(311.13, t, 0.9, 'triangle', 0.1);
      tone(329.63, t, 0.9, 'triangle', 0.1);
    }
  },
  page() {
    if (!sfxOn() || !ensure()) return;
    noise(0.18, 1200, 0.8, 0.12);
  },
  discover() {
    if (!sfxOn() || !ensure()) return;
    const t = ctx!.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + i * 0.09, 0.8, 'sine', 0.06));
  },
  error() {
    if (!sfxOn() || !ensure()) return;
    tone(110, ctx!.currentTime, 0.35, 'triangle', 0.15);
  },
};

/** Lecture à voix haute (si activée). Une chaîne vide interrompt la lecture en cours. */
export function speak(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  if (!settings.voice || !text) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = settings.lang === 'en' ? 'en-GB' : 'fr-FR';
  u.rate = 0.95 + (settings.textSpeed ?? 1) * 0.05;
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith(u.lang.slice(0, 2)));
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}
