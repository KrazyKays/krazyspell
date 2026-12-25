// Éléments d'interface partagés par les scènes.
import Phaser from 'phaser';
import {
  COMBAT,
  COULEURS,
  type Ecole,
  ENNEMIS as ENNEMIS_STATS,
  GARDIEN,
  MISE_EN_PAGE as M,
  NIVEAUX,
  RELIQUES as EFFETS,
  SPECIAUX,
} from '../config';
import type {
  CaseTerrain,
  Decor,
  Defi,
  Direction,
  Element,
  Ennemi,
  Etat,
  EtatPose,
  Maillon,
  Piege,
  Relique,
  Sort,
  TypeEnnemi,
} from '../systems/combat';
import type { Skin } from '../systems/meta';
import { regles } from '../systems/niveaux';
import type { Recompense } from '../systems/recompenses';
import type { NomEvenement } from '../systems/siege';
import { jouerSon } from './sons';

const NOMS_ELEMENTS: Record<Element, string> = {
  flamme: 'Flamme',
  givre: 'Givre',
  seve: 'Sève',
  foudre: 'Foudre',
};

const DECORS: Record<Decor, string> = {
  flaque: 'Flaque : mouille qui y entre',
  ravin: 'Ravin : un ennemi poussé dedans tombe',
  baril: 'Baril : explose au feu (3×3)',
  rocher: 'Rocher : bloque, choc si on y est poussé ; Repousser et Attirer le font glisser',
  herbes: 'Herbes : brûlent en bloc, la Sève les fait pousser',
  socle: 'Socle : un rocher poussé dessus s’y encastre et assomme le Gardien',
  encastre: 'Socle encastré : bloque, déjà utilisé',
};

// Nom et effet de chaque état, au palier 1 puis au palier 2 (GDD §5).
const ETATS: Record<Etat, [string, string][]> = {
  flamme: [['Brûlé', 'perd 1 PV à chaque tour']],
  givre: [
    ['Givré', 'un 2e Givre le gèle'],
    ['Gelé', 'ne bouge ni n’attaque, puis fond'],
  ],
  seve: [
    ['Enlacé', 'une 2e Sève l’entrave'],
    ['Entravé', 'n’avance que tout droit, d’une case'],
  ],
  foudre: [['Chargé', '+1 dégât sur chaque coup reçu']],
  mouille: [['Mouillé', 'réagit à Givre, Sève, Foudre, Flamme']],
};

function etat(e: Pick<EtatPose, 'element' | 'fort'>): [string, string] {
  const paliers = ETATS[e.element];
  return (e.fort ? paliers[1] : paliers[0]) ?? paliers[0] ?? ['', ''];
}

/** Ce qu'il y a sur une case, une ligne par élément ; vide si rien à dire. */
export function descriptionCase(t: CaseTerrain, piege?: Piege): string {
  return [
    t.decor && DECORS[t.decor],
    t.etat && `Sol ${etat(t.etat)[0]}`,
    t.brume && 'Brume : arrête les Traits',
    piege && `Piège : ${piege.chaine.map(nomMaillon).join(' → ')}`,
  ]
    .filter(Boolean)
    .join('\n');
}

const ENNEMIS: Record<TypeEnnemi, string> = {
  mannequin: 'Mannequin : avance d’une case',
  fonceur: 'Fonceur : avance de 2 cases',
  tireur: 'Tireur : reste au fond, tire sur le mage ; se décale si un obstacle bloque son tir',
  volant: 'Volant : survole ravins et flaques',
  elementaire: 'Élémentaire',
  devoreuse: 'La Dévoreuse : touche-la pour sa fiche',
  gardien: 'Le Gardien : touche-le pour sa fiche',
  garde: 'Garde : charge comme un Fonceur ; tant qu’il vit, le Gardien est Insensible',
};

const AVEC_ARTICLE: Record<Element, string> = {
  flamme: 'la flamme',
  givre: 'le givre',
  seve: 'la sève',
  foudre: 'la foudre',
};
const PARTITIF: Record<Element, string> = {
  flamme: 'de la Flamme',
  givre: 'du Givre',
  seve: 'de la Sève',
  foudre: 'de la Foudre',
};

/** Bandeau de rappel (Atelier) : l'essentiel de la fiche en une ligne. */
export function resumeDevoreuse(
  variante: Element | null | undefined,
  regurgites?: readonly Element[],
): string {
  const glisse = variante ? `, ${AVEC_ARTICLE[variante]} glisse sur elle` : '';
  const phase = regurgites ? `, phase 2 (${regurgites.length} Élémentaires)` : '';
  return `La Dévoreuse${phase} : un état avant de frapper${glisse}. Fiche ›`;
}

/** Phase 2 en clair (GDD §8) : ce qu'elle régurgite. */
function ventre(regurgites: readonly Element[]): string {
  if (regurgites.length === 0)
    return 'Phase 2 : son ventre est vide, elle n’a aucune gemme à régurgiter.';
  const n = regurgites.length;
  const noms = regurgites.map((e) => NOMS_ELEMENTS[e]).join(', ');
  return `Phase 2 : elle régurgite ${n} Élémentaire${n > 1 ? 's' : ''} (${noms}), un par gemme volée ; quand elle tombe, ${n > 1 ? 'ils tombent' : 'il tombe'} avec elle.`;
}

/**
 * Fiche de la Dévoreuse (GDD §8) : indices en clair, une ligne par règle ; `regurgites` est donné
 * à partir du répit et remplace le mystère du ventre.
 */
export function ficheDevoreuse(
  variante: Element | null | undefined,
  regurgites?: readonly Element[],
  niveau?: number,
): string[] {
  const { toursParRangee, crachat } = regles(niveau);
  return [
    'Sa carapace de cristal ne cède que sous un état : pose-lui d’abord Brûlé, Givré, Enlacé, Chargé ou Mouillé, puis frappe.',
    variante
      ? `Elle a mangé ${PARTITIF[variante]} : ${AVEC_ARTICLE[variante]} glisse sur elle, et elle en laisse derrière elle.`
      : 'Elle n’a mangé aucune gemme : rien ne lui résiste.',
    toursParRangee === 1
      ? 'Éveillée : elle descend d’une rangée à chaque tour, écrase le décor, et rien ne la pousse.'
      : `Lente mais lourde : elle descend d’une rangée tous les ${toursParRangee} tours, écrase le décor, et rien ne la pousse.`,
    `${toursParRangee === 1 ? 'En plus, un tour sur deux' : 'Entre deux pas'}, elle crache sur toi (${crachat} PV) : ${variante === 'givre' ? 'fais monter une brume sous elle' : 'gèle-la, ou fais monter une brume sous elle'}.`,
    regurgites ? ventre(regurgites) : 'Elle cache autre chose dans son ventre…',
  ];
}

/** Bandeau de rappel (Atelier) du Gardien. */
export function resumeGardien(variante: Element | null | undefined, phase2 = false): string {
  const glisse = variante ? `, ${AVEC_ARTICLE[variante]} glisse sur ses gardes` : '';
  const socles = phase2 ? ', ou un rocher sur un socle' : '';
  return `Le Gardien${phase2 ? ', phase 2' : ''} : abats ses 2 gardes${socles}, puis frappe${glisse}. Fiche ›`;
}

/** État de la serrure, en tête de la fiche ouverte en combat : le temps qu'il reste pour frapper. */
export function serrureGardien(e: Ennemi): string {
  if (e.assomme)
    return `Assommé : frappe ! Il se reprend dans ${e.assomme} tour${e.assomme > 1 ? 's' : ''}.`;
  if (e.serrure === undefined) return 'Serrure fermée : il est Insensible.';
  return `Serrure ouverte : frappe ! Ses gardes reviennent dans ${e.serrure} tour${e.serrure > 1 ? 's' : ''}.`;
}

/** Fiche du Gardien (GDD §8), en clair comme celle de la Dévoreuse. */
export function ficheGardien(
  variante: Element | null | undefined,
  phase2 = false,
  niveau?: number,
): string[] {
  const ouverte = phase2 ? GARDIEN.toursOuvertePhase2 : regles(niveau).toursOuverte;
  return [
    'Tant qu’un de ses 2 gardes vit, sa serrure reste fermée : rien ne l’entame, pas même une réaction.',
    `Ses gardes tombés, la serrure s’ouvre ${ouverte} tour${ouverte > 1 ? 's' : ''} ; puis il les relève à ses côtés.`,
    variante
      ? `Il a pris ${PARTITIF[variante]} : ses gardes y sont insensibles, prends un autre élément pour eux.`
      : 'Il n’a pris aucune gemme : ses gardes n’ont aucune protection.',
    `Immobile, il frappe le sol tous les ${GARDIEN.cadence} tours (${ENNEMIS_STATS.gardien.degats} PV) : gèle-le ou entrave-le juste avant pour l’en empêcher.`,
    phase2
      ? `Phase 2 : pousse ou attire un rocher sur un socle, il l’assomme ${GARDIEN.toursAssomme} tours (blessable même gardé, il ne frappe pas). Chaque socle ne sert qu’une fois.`
      : 'Il garde autre chose en réserve…',
  ];
}

export function descriptionEnnemi(e: Ennemi, niveau?: number): string {
  const { degatsChampion } = regles(niveau);
  const champion = e.champion
    ? `\nChampion : PV ×${SPECIAUX.champion.pv}, +${degatsChampion} dégât${degatsChampion > 1 ? 's' : ''}`
    : '';
  // Pas d'info au survol sur téléphone : l'effet de l'état s'affiche à l'appui.
  // L'Élémentaire porte son propre état sans en souffrir : déjà dit par sa ligne, on ne le répète pas.
  const [nomEtat, effet] = e.etat && e.etat.element !== e.element ? etat(e.etat) : [];
  const ligneEtat = nomEtat ? `\n${nomEtat} : ${effet}` : '';
  if (e.type === 'garde' && e.element)
    return `${ENNEMIS.garde}\nInsensible à ${NOMS_ELEMENTS[e.element]}${ligneEtat}`;
  if (e.type === 'devoreuse' || !e.element) return ENNEMIS[e.type] + champion + ligneEtat;
  const nom = NOMS_ELEMENTS[e.element];
  return `Élémentaire de ${nom} : insensible à ${nom}, en laisse sur son passage${champion}${ligneEtat}`;
}

/** Événements du siège (GDD §7) : titre, récit, résumé pour la carte, les 2 choix. */
export const TEXTES_EVENEMENTS: Record<
  NomEvenement,
  /** `choix` reçoit les PV rendus par la source, qui dépendent du niveau. */
  { titre: string; recit: string; resume: string; choix: (pvSource: number) => [string, string] }
> = {
  source: {
    titre: 'Source claire',
    recit: 'Une eau limpide jaillit entre les rochers du chemin.',
    resume: 'des PV ou de l’or',
    choix: (pv) => [`Boire : +${pv} PV`, `Y pêcher des pièces : +${SPECIAUX.source.or} or`],
  },
  autel: {
    titre: 'Autel fêlé',
    recit: 'Un autel fendu murmure : un peu de ton sang contre un don.',
    resume: 'des PV contre un maillon',
    choix: () => [
      `Offrir ${SPECIAUX.autel.pv} PV : un maillon au choix parmi 3`,
      'Passer son chemin',
    ],
  },
  eboulement: {
    titre: 'Éboulement',
    recit: 'La falaise au-dessus du chemin menace de s’effondrer.',
    resume: 'freiner la menace ou de l’or',
    choix: () => [
      'Le provoquer : le groupe le plus proche de la tour recule d’une étape',
      `Fouiller les gravats : +${SPECIAUX.eboulement.or} or`,
    ],
  },
};

/** Règle ajoutée par chaque niveau de difficulté (GDD §7), à partir du niveau 1. */
export const REGLES_NIVEAUX: readonly string[] = [
  `Menace pressée : elle avance tous les ${NIVEAUX.toursParEtape} tours de combat.`,
  `Champions : +${NIVEAUX.degatsChampion} dégâts par coup, une élite dès le départ et plus souvent ensuite.`,
  `Sources taries : sanctuaire +${NIVEAUX.soins.sanctuaire} PV ; source, marchand et répit +${NIVEAUX.soins.source} PV.`,
  `Bandes : ${NIVEAUX.ennemisEnPlus} ennemis de plus dans chaque groupe ordinaire.`,
  'Boss éveillé : Dévoreuse plus rapide et plus violente, gardes du Gardien relevés plus tôt.',
];

const FLECHES: Record<Direction, string> = { haut: '↑', droite: '→', bas: '↓', gauche: '←' };

export function nomMaillon(m: Maillon): string {
  return nomBase(m) + (m.plus ? '+' : '');
}

function nomBase(m: Maillon): string {
  switch (m.type) {
    case 'impact':
      return 'Impact';
    case 'trait':
      return 'Trait';
    case 'element':
      return NOMS_ELEMENTS[m.element];
    case 'repousser':
      return `Repousser ${FLECHES[m.direction]}`;
    case 'rebond':
      return 'Rebond';
    case 'eclat':
      return 'Éclat';
    case 'attirer':
      return 'Attirer';
    case 'amplifier':
      return 'Amplifier';
    case 'elargir':
      return 'Élargir';
    case 'piege':
      return 'Piège';
  }
}

/** Ce que fait un maillon, en une ligne (draft) ; un « + » ajoute son bonus. */
export function descriptionMaillon(m: Maillon): string {
  return descriptionBase(m) + (m.plus ? ` (+ : ${bonusPlus(m)})` : '');
}

const bonusPlus = (m: Maillon) =>
  m.type === 'element' ? '1 dégât de base en plus' : 'coûte 1 mana de moins';

function descriptionBase(m: Maillon): string {
  switch (m.type) {
    case 'impact':
      return 'Forme : frappe la case choisie';
    case 'trait':
      return 'Forme : traverse la colonne jusqu’à un obstacle, la suite touche chaque case';
    case 'element':
      return `Élément : dégâts et état ${etat(m)[0]}`;
    case 'repousser':
      return 'Effet : pousse la cible d’une case';
    case 'rebond':
      return 'Effet : la suite saute vers l’ennemi le plus proche pas encore touché';
    case 'eclat':
      return 'Effet : la suite touche les 4 cases voisines, pas le centre';
    case 'attirer':
      return 'Effet : les ennemis de la ligne et de la colonne glissent d’une case vers le point';
    case 'amplifier':
      return 'Modificateur : double le maillon du dessus (dégâts, poussée ; Givre et Sève : 2 fois)';
    case 'elargir':
      return 'Modificateur : le maillon du dessus touche aussi les 4 cases voisines';
    case 'piege':
      return 'Piège : la suite attend sur la case le premier ennemi qui y entre (2 pièges au plus)';
  }
}

export interface Bouton {
  fond: Phaser.GameObjects.Rectangle;
  /** Cadre de bois par-dessus le fond, dont la couleur (état du bouton) reste visible au centre. */
  cadre: Phaser.GameObjects.NineSlice;
  texte: Phaser.GameObjects.Text;
  taillePolice: number;
}

/** Indisponible (trop cher, déjà pris) : fond et cadre estompés, le texte dit pourquoi. */
export function estomper({ fond, cadre }: Bouton): void {
  fond.setAlpha(0.5);
  cadre.setAlpha(0.5);
}

/** Change le libellé ; trop long (sort de 4 maillons), il rapetisse plutôt que de déborder du cadre. */
export function libeller(bouton: Bouton, libelle: string): void {
  const { fond, texte } = bouton;
  texte.setText(libelle).setFontSize(bouton.taillePolice);
  for (let t = bouton.taillePolice; texte.height > fond.height - 2 * M.bordPanneau && t > 14;)
    texte.setFontSize(--t);
}

/**
 * Bouton rectangulaire centré en (x, y) (Pointer Events : doigt ou souris). L'action part au
 * relâchement, si l'appui a commencé sur ce bouton et ne l'a pas quitté : glisser à côté annule, et
 * l'appui qui a ouvert un écran n'y déclenche rien.
 */
export function creerBouton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  largeur: number,
  hauteur: number,
  libelle: string,
  action: () => void,
  taillePolice = 24,
): Bouton {
  const fond = scene.add
    .rectangle(x, y, largeur, hauteur, COULEURS.bouton)
    .setStrokeStyle(4, COULEURS.trait)
    .setInteractive();
  const coin = M.coinPanneau;
  const cadre = scene.add.nineslice(
    x,
    y,
    'panneau',
    undefined,
    largeur,
    hauteur,
    coin,
    coin,
    coin,
    coin,
  );
  fond.once(Phaser.GameObjects.Events.DESTROY, () => cadre.destroy());
  const texte = scene.add
    .text(x, y, libelle, {
      fontFamily: M.police,
      fontSize: taillePolice,
      color: COULEURS.texte,
      align: 'center',
      wordWrap: { width: largeur - 2 * M.bordPanneau },
    })
    .setOrigin(0.5);
  let appuye = false;
  fond.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => (appuye = true));
  fond.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => (appuye = false));
  fond.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, (p: Phaser.Input.Pointer) => {
    // Appui interrompu par le téléphone (geste système, notification) : Phaser le dit relâché.
    const valide = appuye && !p.wasCanceled;
    appuye = false;
    if (!valide) return;
    jouerSon(scene, 'bouton');
    action();
  });
  const bouton = { fond, cadre, texte, taillePolice };
  libeller(bouton, libelle);
  return bouton;
}

/**
 * Panneau par-dessus la scène (fiche du boss) : titre, une ligne par règle, « Fermer ».
 * Un appui sur le fond le ferme aussi ; il bloque les appuis vers la scène en dessous.
 */
export function afficherFiche(scene: Phaser.Scene, titre: string, lignes: string[]): void {
  const { width, height } = scene.scale.gameSize;
  const objets: Phaser.GameObjects.GameObject[] = [];
  const fermer = () => objets.forEach((o) => o.destroy());
  const voile = scene.add
    .rectangle(width / 2, height / 2, width, height, COULEURS.trait, 0.5)
    .setDepth(30)
    .setInteractive();
  voile.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, fermer);
  const panneau = scene.add
    .rectangle(width / 2, height / 2, width - 60, 760, COULEURS.fond)
    .setStrokeStyle(6, COULEURS.trait)
    .setDepth(31)
    .setInteractive();
  const texte = scene.add
    .text(width / 2, height / 2 - 340, [titre, '', ...lignes.flatMap((l) => [l, ''])].join('\n'), {
      fontFamily: M.policeTexte,
      fontSize: 28,
      color: COULEURS.texte,
      align: 'center',
      wordWrap: { width: width - 120 },
    })
    .setOrigin(0.5, 0)
    .setDepth(32);
  for (let t = 28; texte.height > 580 && t > 20;) texte.setFontSize(--t); // au-dessus de « Fermer »
  const bouton = creerBouton(scene, width / 2, height / 2 + 300, 300, 100, 'Fermer', fermer, 34);
  bouton.fond.setDepth(32);
  bouton.cadre.setDepth(32);
  bouton.texte.setDepth(33);
  objets.push(voile, panneau, texte, bouton.fond, bouton.texte);
}

const RELIQUES: Record<Relique, [string, string]> = {
  reservoir: [
    'Réservoir',
    `Chaque combat commence à ${EFFETS.reservoir.manaDepart} mana (au lieu de ${COMBAT.manaDepart}), plafond ${EFFETS.reservoir.manaMax}`,
  ],
  grandOeuvre: ['Grand œuvre', 'Sorts de 5 maillons ou plus : puissance +0,5'],
  echo: ['Écho', 'Le premier sort de chaque tour coûte 1 mana de moins'],
  concision: ['Concision', 'Sorts de 3 maillons ou moins : +1 dégât par élément'],
  catalyseur: ['Catalyseur', 'Les réactions font 2 dégâts de plus'],
  chaussetrappe: ['Chausse-trappe', '3 pièges actifs au lieu de 2'],
};

export const nomRelique = (r: Relique) => RELIQUES[r][0];
export const descriptionRelique = (r: Relique) => RELIQUES[r][1];

export function nomRecompense(r: Recompense): string {
  if (r.type === 'amelioration') return `${nomMaillon(r.maillon)}+`;
  if (r.type === 'relique') return `Relique : ${nomRelique(r.relique)}`;
  return nomMaillon(r);
}

export function descriptionRecompense(r: Recompense): string {
  if (r.type === 'amelioration') return `Amélioration : ${bonusPlus(r.maillon)}`;
  if (r.type === 'relique') return descriptionRelique(r.relique);
  return descriptionMaillon(r);
}

export const NOMS_ECOLES: Record<Ecole, string> = {
  apprenti: 'Apprenti',
  tempete: 'Tempête',
  ronces: 'Ronces',
};

/** Un sort en une ligne : « Impact → Givre → Rebond → Foudre ». */
export function texteSort(sort: Sort): string {
  return sort.map(nomMaillon).join(' → ');
}

/** Options du sandbox débloquables (GDD §10) : nom et effet. */
export const OPTIONS_SANDBOX: Record<'adversaire' | 'manaPlein', [string, string]> = {
  adversaire: [
    'Adversaire au choix',
    'Sandbox : Fonceurs, Tireurs, Volants, Élémentaires, la Dévoreuse ou le Gardien',
  ],
  manaPlein: ['Mana toujours plein', 'Sandbox : le mana remonte au plafond après chaque sort'],
};

/** Défis de combat (GDD §7) : nom, et objectif court (il tient à côté de la gemme, sur le siège). */
export const DEFIS_TEXTE: Record<Defi, [string, string]> = {
  eclair: ['Éclair', `en ${SPECIAUX.defis.toursEclair} tours`],
  alchimiste: ['Alchimiste', `${SPECIAUX.defis.reactionsAlchimiste} réactions`],
  intact: ['Intact', '0 PV perdu'],
  virtuose: ['Virtuose', 'Enchaînement'],
};

/** Effet de chaque réaction, pour le carnet (GDD §5, tableau des règles en vigueur). */
export const EFFETS_REACTIONS: Record<string, string> = {
  'Choc thermique': '4 dégâts à la cible',
  Embrasement: '2 dégâts, Brûlé aux 4 voisins',
  Surcharge: '2 dégâts aux voisins, repoussés',
  'Ronces gelées': 'la cible ne peut plus avancer 2 tours',
  Éclats: '2 dégâts aux voisins',
  Prolifération: 'Sève posée sur les voisins',
  Brume: 'brume 2 tours : arrête Traits et tirs',
  Conduction: '2 dégâts aux autres ennemis de la flaque',
  Gel: 'Gelé directement',
  Enlisement: 'Entravé directement',
};

/** Un état dans une paire du carnet : l'élément, ou « Mouillé » (la flaque). */
export function nomEtat(etat: Etat): string {
  return etat === 'mouille' ? 'Mouillé' : NOMS_ELEMENTS[etat];
}

/** Skins du mage (GDD §11) : nom, et clé de l'image (`undefined` = le mage de base). */
export const SKINS: readonly { skin: Skin | undefined; nom: string; image: string }[] = [
  { skin: undefined, nom: 'Apprenti', image: 'mage' },
  { skin: 'mageOrage', nom: 'Robe d’orage', image: 'mage-orage' },
  { skin: 'mageRonces', nom: 'Robe de ronces', image: 'mage-ronces' },
  { skin: 'mageErudit', nom: 'Robe d’érudit', image: 'mage-erudit' },
];

/** L'image du mage selon le skin porté. */
export function imageMage(skin: Skin | undefined): string {
  return SKINS.find((s) => s.skin === skin)?.image ?? 'mage';
}

/** Nom du boss du run, avec son article (siège, titre, présentation). */
export function nomBoss(run: { boss?: 'gardien' }): string {
  return run.boss === 'gardien' ? 'Le Gardien' : 'La Dévoreuse';
}
