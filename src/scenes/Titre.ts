import Phaser from 'phaser';
import { COULEURS, type Ecole, HAUTEUR_JEU, LARGEUR_JEU, MISE_EN_PAGE as M, RUN } from '../config';
import { type Run, enRouteVersBoss, nouveauRun } from '../systems/run';
import { crediter, ecoles, ecrireMeta, lireMeta, verrous } from '../systems/meta';
import { ecrireRun, lireRun } from '../systems/sauvegarde';
import { SPRITES } from './ennemis';
import { creerBoutonVolume } from './sons';
import { stockage } from './stockage';
import { creerBouton, nomBoss } from './ui';

/** Illustrations : sol du combat, écran titre, carte du siège, cadre des boutons, sanctuaire. */
const IMAGES_UI = ['sol', 'titre', 'carte', 'panneau', 'clairiere', 'sanctuaire', 'ermite'];

/** Reprend un run là où il a été sauvegardé. */
export function reprendre(scene: Phaser.Scene, run: Run): void {
  if (run.etape === 'siege') scene.scene.start('Siege', { run });
  else if (run.etape === 'boss') scene.scene.start('Boss', { run });
  else if (run.etape === 'marchand') scene.scene.start('Marchand', { run });
  else if (run.etape === 'evenement') scene.scene.start('Evenement', { run });
  else if (run.etape === 'sanctuaire') scene.scene.start('Sanctuaire', { run });
  else if (run.etape === 'draft') scene.scene.start('Draft', { run });
  else if (run.etape === 'atelier') scene.scene.start('Atelier', { run, grimoire: run.grimoire });
  else scene.scene.start('Sandbox', { run });
}

/**
 * Commence un run. Le run remplacé garde ses éclats (GDD §9 : gagnés à chaque run) : crédités ici,
 * au moment où il est vraiment écrasé, pour ne jamais les compter deux fois.
 */
export function lancerRun(
  scene: Phaser.Scene,
  ecole: Ecole,
  remplace?: Run,
  niveau?: number,
): void {
  const avant = lireMeta(stockage());
  const meta = {
    ...(remplace ? crediter(avant, remplace) : avant),
    ...(niveau !== undefined && { niveau }),
  };
  ecrireMeta(stockage(), meta);
  const run = nouveauRun(Date.now(), verrous(meta), ecole, niveau);
  ecrireRun(stockage(), run);
  reprendre(scene, run);
}

/** Écran titre : reprendre le run sauvegardé, en commencer un, s'entraîner au sandbox, ou dépenser ses éclats. */
export class Titre extends Phaser.Scene {
  constructor() {
    super('Titre');
  }

  /** Première scène lancée : charge les images pour toutes les autres (déjà en cache au retour). */
  preload(): void {
    this.load.setPath(`${import.meta.env.BASE_URL}assets/sprites/`);
    for (const nom of [...SPRITES, ...IMAGES_UI]) this.load.image(nom, `${nom}.webp`);
  }

  create(): void {
    const x = LARGEUR_JEU / 2;
    const style = { fontFamily: M.police, color: COULEURS.texte, align: 'center' };
    this.add.image(x, HAUTEUR_JEU / 2, 'titre').setDisplaySize(LARGEUR_JEU, HAUTEUR_JEU);
    this.add
      .text(x, 200, 'KrazySpell', {
        ...style,
        fontSize: 96,
        stroke: COULEURS.texteClair,
        strokeThickness: 10,
      })
      .setOrigin(0.5);
    // Les boutons sur le sol, en bas de l'illustration : la tour et le mage restent visibles.
    const [y1, y2, y3, y4] = M.titre.lignes;

    const enCours = lireRun(stockage());
    const reprenable = enCours && enCours.etape !== 'gagne' && enCours.etape !== 'perdu';
    // Sandbox toujours au même endroit, « Nouveau siège » en dessous quand il remplacerait un run :
    // un tap par habitude ne doit jamais effacer la sauvegarde.
    if (reprenable) {
      const continuer = creerBouton(
        this,
        x,
        y1,
        480,
        M.titre.hauteur,
        `Continuer le siège\n${enRouteVersBoss(enCours) ? nomBoss(enCours) : `Défense ${enCours.numero + 1}/${RUN.combats}`} · PV ${enCours.combat?.mage.pv ?? enCours.pvMage}`,
        () => reprendre(this, enCours),
        30,
      );
      continuer.fond.setFillStyle(COULEURS.boutonChoisi);
    }
    creerBouton(
      this,
      x,
      reprenable ? y3 : y1,
      480,
      M.titre.hauteur,
      reprenable ? 'Nouveau siège\n(remplace le siège en cours)' : 'Nouveau siège',
      () => {
        const remplace = reprenable ? enCours : undefined;
        const meta = lireMeta(stockage());
        if (ecoles(meta).length > 1 || meta.niveauOuvert) {
          return this.scene.start('Ecole', { remplace });
        }
        lancerRun(this, 'apprenti', remplace);
      },
      reprenable ? 30 : 34,
    );
    // Données explicites : sans elles, Phaser reprendrait celles du dernier start (un run fini).
    const { eclats, debloques } = lireMeta(stockage());
    // Une option débloquée passe par ses réglages ; sinon, le sandbox tout de suite.
    const options = debloques.some((d) => d === 'adversaire' || d === 'manaPlein');
    creerBouton(
      this,
      x,
      y2,
      480,
      M.titre.hauteur,
      'Sandbox',
      () => (options ? this.scene.start('Entrainement') : this.scene.start('Sandbox', {})),
      34,
    );
    // Éclats et carnet côte à côte, sur la dernière ligne.
    const yMeta = reprenable ? y4 : y3;
    creerBouton(
      this,
      x - 122,
      yMeta,
      236,
      M.titre.hauteur,
      `Éclats : ${eclats}`,
      () => this.scene.start('Eclats', {}),
      30,
    );
    creerBouton(
      this,
      x + 122,
      yMeta,
      236,
      M.titre.hauteur,
      'Carnet',
      () => this.scene.start('Carnet'),
      30,
    );

    const { largeur, hauteur } = M.boutonVolume;
    creerBoutonVolume(this, M.marge + largeur / 2, M.marge + hauteur / 2);

    // Version visible sans mode debug (AGENTS.md §7) : à donner avec un retour de test.
    this.add
      .text(LARGEUR_JEU - M.marge, M.marge, `v${__APP_VERSION__}`, { ...style, fontSize: 24 })
      .setOrigin(1, 0);
  }
}
