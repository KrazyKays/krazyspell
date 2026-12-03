/**
 * Entrée du prototype « Les Arpenteurs » (jalons P0 et P1).
 * Trois écrans : la feuille d'essai (#/), l'écran de mesure (#/mesures) et l'étalonnage du
 * tracé (#/calibration).
 */
import './ui/style.css';
import { mountCalibration } from './ui/calibrationScreen';
import { mountMeasures } from './ui/measuresScreen';
import { mountSheet } from './ui/sheetScreen';

const root = document.getElementById('app')!;
let unmount: (() => void) | null = null;

function route(): void {
  unmount?.();
  const hash = location.hash.replace(/^#/, '');
  unmount = hash === '/mesures' ? mountMeasures(root) : hash === '/calibration' ? mountCalibration(root) : mountSheet(root);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
