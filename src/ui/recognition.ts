/**
 * Le reconnaisseur de la session : gabarits de référence, plus les gabarits personnels et les
 * seuils tirés des tracés d'étalonnage du joueur (INTERACTION § 3.7), s'il les a activés.
 */
import { Recognizer } from '../core/recognize';
import { personalData } from './corpus';

let cached: Recognizer | null = null;

export function recognizer(): Recognizer {
  if (!cached) {
    const p = personalData();
    cached = p ? new Recognizer({ personal: p.templates, d95: p.d95 }) : new Recognizer();
  }
  return cached;
}

/** À appeler quand les données personnelles changent. */
export function resetRecognizer(): void {
  cached = null;
}
