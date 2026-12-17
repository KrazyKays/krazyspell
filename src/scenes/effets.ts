// Effets des sorts faits en code (GDD §11) : chaque élément a son mouvement et ses particules.
import Phaser from 'phaser';
import { COULEURS } from '../config';
import type { Element } from '../systems/combat';

export type Point = { x: number; y: number };
type Effet = Element | 'neutre';

const v = (p: Point) => new Phaser.Math.Vector2(p.x, p.y);

// Couleur cuite dans la texture : la teinte des particules n'existe pas en rendu Canvas.
const COULEUR_EFFET: Record<Effet, number> = {
  flamme: COULEURS.flamme,
  givre: COULEURS.givre,
  seve: COULEURS.seve,
  foudre: COULEURS.foudre,
  neutre: COULEURS.etincelle,
};

const CONFIGS: Record<Effet, Phaser.Types.GameObjects.Particles.ParticleEmitterConfig> = {
  // La flamme monte et s'éteint.
  flamme: {
    speed: { min: 60, max: 180 },
    angle: { min: 230, max: 310 },
    gravityY: -160,
    lifespan: { min: 350, max: 650 },
    scale: { start: 1, end: 0 },
  },
  // Le givre éclate en éclats qui tournent et retombent.
  givre: {
    speed: { min: 120, max: 240 },
    gravityY: 320,
    lifespan: 600,
    rotate: { min: 0, max: 360 },
    scale: { start: 1, end: 0.3 },
  },
  // La sève pousse : des spores lentes qui grossissent.
  seve: {
    speed: { min: 25, max: 90 },
    gravityY: -40,
    lifespan: 900,
    scale: { start: 0.3, end: 1.1 },
    alpha: { start: 1, end: 0 },
  },
  // La foudre crépite : étincelles très rapides et brèves.
  foudre: {
    speed: { min: 300, max: 520 },
    lifespan: { min: 120, max: 260 },
    scale: { start: 0.9, end: 0 },
  },
  neutre: {
    speed: { min: 150, max: 320 },
    lifespan: 500,
    scale: { start: 1.2, end: 0 },
  },
};

const NOMBRE: Record<Effet, number> = { flamme: 24, givre: 16, seve: 14, foudre: 22, neutre: 30 };

/** Un émetteur au repos par effet, en (0, 0) : explode() reçoit alors des positions du monde. */
export function creerEmetteurs(
  scene: Phaser.Scene,
): Record<Effet, Phaser.GameObjects.Particles.ParticleEmitter> {
  const emetteurs = {} as Record<Effet, Phaser.GameObjects.Particles.ParticleEmitter>;
  for (const effet of Object.keys(CONFIGS) as Effet[]) {
    const cle = `particule-${effet}`;
    if (!scene.textures.exists(cle)) {
      const g = scene.make.graphics({}, false);
      g.fillStyle(COULEUR_EFFET[effet]).lineStyle(2, COULEURS.trait);
      if (effet === 'givre') {
        const losange = [
          v({ x: 8, y: 1 }),
          v({ x: 15, y: 8 }),
          v({ x: 8, y: 15 }),
          v({ x: 1, y: 8 }),
        ];
        g.fillPoints(losange, true).strokePoints(losange, true);
      } else {
        g.fillCircle(8, 8, 7).strokeCircle(8, 8, 7);
      }
      g.generateTexture(cle, 16, 16);
      g.destroy();
    }
    emetteurs[effet] = scene.add
      .particles(0, 0, cle, { ...CONFIGS[effet], emitting: false })
      .setDepth(9);
  }
  return emetteurs;
}

export function eclater(
  emetteurs: Record<Effet, Phaser.GameObjects.Particles.ParticleEmitter>,
  effet: Effet,
  p: Point,
): void {
  emetteurs[effet].explode(NOMBRE[effet], p.x, p.y);
}

/** Éclair en zigzag de a à b, qui s'efface. */
function eclair(scene: Phaser.Scene, a: Point, b: Point, duree: number): void {
  const segments = 6;
  const points = Array.from({ length: segments + 1 }, (_, i) => {
    const t = i / segments;
    const decalage = i === 0 || i === segments ? 0 : (i % 2 === 0 ? 1 : -1) * 18;
    // Décalage perpendiculaire au trajet.
    const long = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return v({
      x: a.x + (b.x - a.x) * t + (-(b.y - a.y) / long) * decalage,
      y: a.y + (b.y - a.y) * t + ((b.x - a.x) / long) * decalage,
    });
  });
  const g = scene.add.graphics().setDepth(8);
  g.lineStyle(10, COULEURS.trait).strokePoints(points);
  g.lineStyle(5, COULEURS.foudre).strokePoints(points);
  scene.tweens.add({ targets: g, alpha: 0, duration: duree, onComplete: () => g.destroy() });
}

/**
 * Déplace le projectile du sort de a à b avec le mouvement de son élément : la foudre saute en
 * zigzag, la sève ondule, le givre glisse en douceur, la flamme file en vacillant.
 * `lob` : tir en cloche (Impact), sinon en ligne droite (Trait, trajet du point d'effet).
 */
export function deplacerProjectile(
  scene: Phaser.Scene,
  projectile: Phaser.GameObjects.Arc,
  a: Point,
  b: Point,
  effet: Effet,
  duree: number,
  lob: boolean,
): void {
  if (effet === 'foudre') {
    projectile.setPosition(b.x, b.y);
    eclair(scene, a, b, duree);
    return;
  }
  const ease = effet === 'givre' ? 'Sine.easeInOut' : 'Quad.easeIn';
  const milieu = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  let controle: Point | undefined;
  if (lob) controle = { x: milieu.x, y: Math.min(a.y, b.y) - 260 };
  else if (effet === 'seve') controle = { x: milieu.x + 90, y: milieu.y + 40 };
  if (controle) {
    const courbe = new Phaser.Curves.QuadraticBezier(v(a), v(controle), v(b));
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: duree,
      ease,
      onUpdate: (tween) => {
        const p = courbe.getPoint(tween.getValue() ?? 0);
        projectile.setPosition(p.x, p.y);
      },
    });
  } else {
    scene.tweens.add({ targets: projectile, x: b.x, y: b.y, duration: duree, ease });
  }
  if (effet === 'flamme') {
    const battements = Math.max(1, Math.floor(duree / 160));
    scene.tweens.add({
      targets: projectile,
      scale: 1.4,
      duration: 80,
      yoyo: true,
      repeat: battements,
    });
  }
}

/** Anneau de la couleur du nouvel élément : le changement d'élément en cours de sort se voit. */
export function anneau(scene: Phaser.Scene, p: Point, element: Element, duree: number): void {
  const cercle = scene.add.circle(p.x, p.y, 24).setStrokeStyle(8, COULEURS[element]).setDepth(9);
  scene.tweens.add({
    targets: cercle,
    scale: 3,
    alpha: 0,
    duration: duree,
    onComplete: () => cercle.destroy(),
  });
}
