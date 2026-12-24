// Niveaux de difficulté d'un run (GDD §7) : chacun ajoute une règle à celles d'avant.
import { BOSS, GARDIEN, NIVEAUX, SIEGE, SPECIAUX } from '../config';

/** Règles en vigueur à ce niveau ; absent (sandbox, run d'avant les niveaux) = le niveau de base. */
export function regles(niveau = 0) {
  return {
    toursParEtape: niveau >= 1 ? NIVEAUX.toursParEtape : SIEGE.toursParEtape,
    champions: niveau >= 2,
    soins:
      niveau >= 3
        ? NIVEAUX.soins
        : {
            sanctuaire: SPECIAUX.sanctuaire.pv,
            source: SPECIAUX.source.pv,
            marchand: SPECIAUX.soin,
            repit: BOSS.soinRepit,
          },
    ennemisEnPlus: niveau >= 4 ? NIVEAUX.ennemisEnPlus : 0,
    toursParRangee: niveau >= 5 ? NIVEAUX.boss.toursParRangee : BOSS.toursParRangee,
    toursOuverte: niveau >= 5 ? NIVEAUX.boss.toursOuverte : GARDIEN.toursOuverte,
    toursOuvertePhase2: niveau >= 5 ? NIVEAUX.boss.toursOuvertePhase2 : GARDIEN.toursOuvertePhase2,
  };
}
