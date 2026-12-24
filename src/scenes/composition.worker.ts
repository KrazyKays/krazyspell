// Compose les thèmes hors du fil principal : environ 0,2 s chacun, plus sur téléphone, sans saccade.
import { MUSIQUE } from '../config';
import { THEMES, composer } from '../systems/musique';

for (const theme of THEMES) {
  const echantillons = composer(theme, MUSIQUE.frequence);
  postMessage({ theme, echantillons }, { transfer: [echantillons.buffer] });
}
