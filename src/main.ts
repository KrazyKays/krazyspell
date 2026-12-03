/**
 * Entrée du prototype « Les Arpenteurs » (jalon P0).
 * Deux écrans : la feuille d'essai (#/) et l'écran de mesure (#/mesures).
 */
import './ui/style.css';
import { mountMeasures } from './ui/measuresScreen';
import { mountSheet } from './ui/sheetScreen';

const root = document.getElementById('app')!;
let unmount: (() => void) | null = null;

function route(): void {
  unmount?.();
  const hash = location.hash.replace(/^#/, '');
  unmount = hash === '/mesures' ? mountMeasures(root) : mountSheet(root);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
