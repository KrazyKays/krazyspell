// Mode `?debug=1` : FPS, erreurs JS et bouton « Copier le rapport », affichés en DOM par-dessus le jeu.
// Importé en premier par main.ts pour capter aussi les erreurs de création du jeu Phaser.
import { DEBUG_MAX_ERREURS } from './config';
import { ajouterErreur, formaterRapport } from './systems/rapport';

const actif = new URLSearchParams(location.search).get('debug') === '1';
let erreurs: string[] = [];
let lireFps = (): number | undefined => undefined;

/** main.ts branche la mesure de FPS une fois le jeu créé. */
export function suivreFps(lecture: () => number): void {
  lireFps = lecture;
}

function rapport(): string {
  return formaterRapport({
    version: __APP_VERSION__,
    userAgent: navigator.userAgent,
    ecran: {
      largeur: window.innerWidth,
      hauteur: window.innerHeight,
      ratioPixels: window.devicePixelRatio,
    },
    erreurs,
  });
}

function installer(): void {
  const panneau = document.createElement('div');
  panneau.id = 'debug';
  const etat = document.createElement('pre');
  const bouton = document.createElement('button');
  bouton.textContent = 'Copier le rapport';
  const secours = document.createElement('textarea');
  secours.readOnly = true;
  secours.hidden = true;
  panneau.append(etat, bouton, secours);
  document.body.append(panneau);

  const noter = (message: string) => {
    erreurs = ajouterErreur(erreurs, message, DEBUG_MAX_ERREURS);
    afficher();
  };
  window.addEventListener('error', (e) => noter(`${e.message} (${e.filename}:${e.lineno})`));
  window.addEventListener('unhandledrejection', (e) =>
    noter(`Promesse rejetée : ${String(e.reason)}`),
  );

  function afficher(): void {
    const fps = lireFps();
    etat.textContent = [
      `v${__APP_VERSION__} · ${fps === undefined ? '–' : Math.round(fps)} FPS`,
      ...erreurs,
    ].join('\n');
  }

  bouton.addEventListener('click', () => {
    const texte = rapport();
    // Appel synchrone (Safari exige le geste) ; sans contexte sécurisé, navigator.clipboard est absent.
    const copie =
      navigator.clipboard?.writeText(texte) ?? Promise.reject(new Error('presse-papiers absent'));
    copie
      .then(() => {
        bouton.textContent = 'Copié !';
        setTimeout(() => (bouton.textContent = 'Copier le rapport'), 1500);
      })
      // Presse-papiers refusé (navigateur, iframe) : on montre le texte à copier à la main.
      .catch(() => {
        secours.value = texte;
        secours.hidden = false;
        secours.select();
      });
  });

  afficher();
  setInterval(afficher, 500);
}

if (actif) installer();
