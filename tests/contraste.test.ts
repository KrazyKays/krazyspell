// GDD §11 : contraste du texte vérifié automatiquement (WCAG AA, 4,5:1 pour le texte courant).
import { describe, expect, it } from 'vitest';
import { COULEURS } from '../src/config';

function luminance(couleur: number | string): number {
  const rgb = typeof couleur === 'string' ? Number.parseInt(couleur.slice(1), 16) : couleur;
  const [r, g, b] = [16, 8, 0].map((decalage) => {
    const v = ((rgb >> decalage) & 0xff) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a: number | string, b: number | string): number {
  const [clair, sombre] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (clair + 0.05) / (sombre + 0.05);
}

// Chaque couleur de texte, sur chaque fond où le jeu l'écrit.
const PAIRES: [string, string | number, number][] = [
  ...(['fond', 'case', 'caseCiblable', 'bouton', 'boutonChoisi', 'boutonInactif'] as const).map(
    (fond): [string, string | number, number] => [
      `texte sur ${fond}`,
      COULEURS.texte,
      COULEURS[fond],
    ],
  ),
  ['alerte du marchand sur fond', COULEURS.texteAlerte, COULEURS.fond],
  ['chiffre des jetons du siège', COULEURS.texteClair, COULEURS.jeton],
];

describe('contraste du texte', () => {
  it.each(PAIRES)('%s : au moins 4,5:1', (_, texte, fond) => {
    expect(contraste(texte, fond)).toBeGreaterThanOrEqual(4.5);
  });
});
