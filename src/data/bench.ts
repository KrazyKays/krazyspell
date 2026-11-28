import type { EntityDef } from '../core/types';

/**
 * Banc d'essai de la table à dessin : un bac à sable permanent où l'on peut
 * expérimenter librement les réactions (et remplir le carnet d'expériences).
 */
export const BENCH_ENTITIES: EntityDef[] = [
  { id: 'soi', name: 'Toi', description: 'Toi-même, plume à la main.', zone: 'proche', tags: ['joueur'], icon: '☺' },
  { id: 'bougie', name: 'Bougie de suif', description: 'Une bougie neuve à la mèche bien droite.', zone: 'proche', tags: ['combustible', 'eteint'], icon: '🕯' },
  { id: 'bassine', name: 'Bassine d’eau', description: 'De l’eau claire tirée du puits.', zone: 'proche', tags: ['eau'], icon: '◒' },
  { id: 'pot', name: 'Pot de terre', description: 'Une graine de lumen dans un terreau sec.', zone: 'proche', tags: ['graine'], icon: '⚱' },
  { id: 'fougere', name: 'Fougère fanée', description: 'Oubliée sur le rebord de la fenêtre depuis trop longtemps.', zone: 'proche', tags: ['vegetal', 'fane'], icon: '❦' },
  { id: 'pave', name: 'Pavé d’exercice', description: 'Un bloc de grès, mobile, qui a déjà beaucoup volé.', zone: 'proche', tags: ['lourd', 'mobile', 'roche'], weight: 2, icon: '▪' },
  { id: 'lanterne', name: 'Lanterne de cuivre', description: 'Une lanterne sans mèche, faite pour porter un sceau.', zone: 'loin', tags: ['lanterne', 'eteint', 'sombre'], icon: '🏮' },
  { id: 'malle', name: 'Vieille malle', description: 'Une malle cerclée de fer, lourde, au fond de la salle.', zone: 'loin', tags: ['lourd', 'mobile'], weight: 4, icon: '▣' },
  { id: 'muret', name: 'Muret fissuré', description: 'Le muret d’essai, criblé de fissures par des générations d’apprentis.', zone: 'loin', tags: ['fissure'], icon: '▤' },
  { id: 'brume', name: 'Nappe de brume', description: 'La brume du matin s’est glissée par la fenêtre.', zone: 'loin', tags: ['brume'], icon: '≋' },
  { id: 'chat', name: 'Gribouille, le chat', description: 'Le chat de l’atelier dort sur une pile de parchemins. Il est vivant, et tient à le rester.', zone: 'proche', tags: ['vivant'], icon: '🐈' },
];
