import { type Page, expect, test } from '@playwright/test';
import type { Combat } from '../../src/systems/combat';
import { COMBAT, ENNEMIS, SON, SPECIAUX } from '../../src/config';
import { dureeTheme } from '../../src/systems/musique';

interface Fenetre {
  jeu?: {
    scene: {
      isActive(cle: string): boolean;
      getScene(cle: string): {
        run?: { numero: number; etape: string; chemin?: number };
        combat: Combat;
        grimoire: unknown;
        occupe: boolean;
        consigne: { text: string };
        options: { vitesse: number };
        children: { list: { text?: string }[] };
      };
    };
  };
}

async function attendreSandbox(page: Page): Promise<void> {
  await expect(page.locator('#jeu canvas')).toBeVisible();
  await page.waitForFunction(() => (window as Fenetre).jeu?.scene.isActive('Sandbox') === true);
}

async function attendreScene(page: Page, cle: string): Promise<void> {
  await expect(page.locator('#jeu canvas')).toBeVisible();
  await page.waitForFunction((k) => (window as Fenetre).jeu?.scene.isActive(k) === true, cle);
}

/** Ouvre le jeu (écran titre, sans run sauvegardé) puis le sandbox. */
async function ouvrirSandbox(page: Page, charger = true): Promise<void> {
  if (charger) await page.goto('./');
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 988); // Sandbox (2e bouton sans run en cours)
  await attendreSandbox(page);
}

/** Touche un point donné en coordonnées du jeu (720×1280), quelle que soit l'échelle. */
async function toucher(page: Page, x: number, y: number): Promise<void> {
  const boite = await page.locator('#jeu canvas').boundingBox();
  if (!boite) throw new Error('canvas absent');
  const echelle = boite.width / 720;
  await page.mouse.click(boite.x + x * echelle, boite.y + y * echelle);
  // Deux frames : Phaser applique un changement de scène (restart, start) à l'étape suivante.
  await page.evaluate(
    () => new Promise((fin) => requestAnimationFrame(() => requestAnimationFrame(fin))),
  );
}

/** Attend la fin de l'animation en cours (durée réelle variable : la CI est plus lente). */
async function attendreAnimation(page: Page): Promise<void> {
  await page.waitForFunction(
    () => (window as Fenetre).jeu?.scene.getScene('Sandbox').occupe === false,
  );
}

function lireCombat(page: Page): Promise<Combat> {
  return page.evaluate(() => (window as Fenetre).jeu?.scene.getScene('Sandbox').combat as Combat);
}

// Animations à ×4 : les tests attendent la fin de chaque animation, la CI est lente.
test.beforeEach(async ({ page }, testInfo) => {
  if (testInfo.title.includes('vitesse')) return;
  await page.addInitScript(() => {
    // Rejoué à chaque chargement : ne pas écraser ce que le test a réglé avant un rechargement.
    if (localStorage.getItem('krazyspell.options')) return;
    localStorage.setItem(
      'krazyspell.options',
      JSON.stringify({ version: 1, data: { vitesse: 4 } }),
    );
  });
});

test('le jeu se charge sans erreur console', async ({ page }, testInfo) => {
  const erreurs: string[] = [];
  page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
  page.on('pageerror', (e) => erreurs.push(e.message));

  await ouvrirSandbox(page);

  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}.png` });
  expect(erreurs).toEqual([]);
});

test('un tour : lancer Impact → Flamme sur un mannequin puis finir le tour', async ({
  page,
}, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await ouvrirSandbox(page);

  await toucher(page, 78, 1170); // 1er sort : Impact → Flamme
  await toucher(page, 232, 184); // case (1, 0) : le Fonceur (n° 1)
  let combat = await lireCombat(page);
  expect(combat.mage.mana).toBe(COMBAT.manaDepart - 2);
  expect(combat.ennemis[0]).toMatchObject({
    pv: ENNEMIS.fonceur.pv - 3,
    etat: { element: 'flamme' },
  });
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-sort.png` });

  await attendreAnimation(page);
  await toucher(page, 642, 1170); // Fin du tour
  combat = await lireCombat(page);
  expect(combat.mage.mana).toBe(COMBAT.manaDepart - 2 + COMBAT.manaParTour);
  // Le Fonceur avance de 2 cases ; le Tireur a tiré.
  expect(combat.ennemis[0]).toMatchObject({ colonne: 1, rangee: 2 });
  expect(combat.mage.pv).toBe(9);
  expect(erreurs).toEqual([]);
});

test('l’éditeur : déplacer Impact → Flamme du sort 1 au sort 4, puis le lancer', async ({
  page,
}, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await ouvrirSandbox(page);

  await toucher(page, 96, 60); // Grimoire
  await page.waitForFunction(() => (window as Fenetre).jeu?.scene.isActive('Atelier') === true);
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-atelier.png` });
  await toucher(page, 222, 402); // 2e maillon du sort 1 : Flamme
  await page.screenshot({
    path: `test-results/captures/${testInfo.project.name}-atelier-choix.png`,
  });
  await toucher(page, 624, 900); // Retirer
  await toucher(page, 222, 310); // 1er maillon : Impact
  await toucher(page, 624, 900); // Retirer
  await toucher(page, 624, 180); // onglet Sort 4 : Impact → Sève, vidé
  await toucher(page, 222, 310);
  await toucher(page, 624, 900);
  await toucher(page, 222, 310);
  await toucher(page, 624, 900);
  await toucher(page, 96, 1103); // inventaire : Impact
  await toucher(page, 96, 1103); // inventaire : Flamme (désormais en tête)
  const grimoire = await page.evaluate(
    () => (window as Fenetre).jeu?.scene.getScene('Atelier').grimoire,
  );
  expect(grimoire).toEqual([
    [],
    [{ type: 'trait' }, { type: 'element', element: 'givre' }],
    [{ type: 'impact' }, { type: 'repousser', direction: 'haut' }],
    [{ type: 'impact' }, { type: 'element', element: 'flamme' }],
  ]);
  await page.screenshot({
    path: `test-results/captures/${testInfo.project.name}-atelier-fin.png`,
  });

  await toucher(page, 610, 60); // Combattre
  await attendreSandbox(page);
  await toucher(page, 501, 1170); // sort 4
  await toucher(page, 232, 184); // le Fonceur
  const combat = await lireCombat(page);
  expect(combat.ennemis[0]).toMatchObject({
    pv: ENNEMIS.fonceur.pv - 3,
    etat: { element: 'flamme' },
  });
  await page.screenshot({
    path: `test-results/captures/${testInfo.project.name}-sandbox-grimoire.png`,
  });
  expect(erreurs).toEqual([]);
});

test('l’éditeur : sans sort lançable, on ne peut pas partir au combat', async ({
  page,
}, testInfo) => {
  await ouvrirSandbox(page);
  await toucher(page, 96, 60); // Grimoire
  await attendreScene(page, 'Atelier');
  // Retire la forme des 4 sorts : la forme est toujours le 1er maillon.
  for (const onglet of [96, 272, 448, 624]) {
    await toucher(page, onglet, 180);
    await toucher(page, 222, 310); // 1er maillon : la forme
    await toucher(page, 624, 900); // Retirer
  }
  await page.screenshot({
    path: `test-results/captures/${testInfo.project.name}-atelier-injouable.png`,
  });
  await toucher(page, 610, 60); // « Aucun sort lançable »
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as Fenetre).jeu?.scene.isActive('Sandbox'))).toBe(false);
  await attendreScene(page, 'Atelier');
});

test('Sève ajoutée dans l’éditeur : l’état est posé, puis Flamme achève la cible', async ({
  page,
}, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await ouvrirSandbox(page);

  await toucher(page, 96, 60); // Grimoire
  await toucher(page, 272, 180); // onglet Sort 2 : Trait → Givre
  await toucher(page, 222, 402); // Givre
  await toucher(page, 624, 900); // Retirer
  await toucher(page, 272, 1103); // inventaire : Sève (après Givre)
  await page.screenshot({
    path: `test-results/captures/${testInfo.project.name}-atelier-seve.png`,
  });
  await toucher(page, 610, 60); // Combattre
  await attendreSandbox(page);

  await toucher(page, 219, 1170); // sort 2 : Trait → Sève
  await toucher(page, 232, 700); // colonne 1 : le Fonceur en (1, 0)
  expect((await lireCombat(page)).ennemis[0]).toMatchObject({ id: 1, etat: { element: 'seve' } });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-trait.png` });
  await attendreAnimation(page);
  await toucher(page, 642, 1170); // Fin du tour : il fonce en (1, 2)
  await attendreAnimation(page);
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-etat-seve.png` });
  await toucher(page, 78, 1170); // sort 1 : Impact → Flamme
  await toucher(page, 232, 440); // case (1, 2)
  const combat = await lireCombat(page);
  // Sève 3 + Flamme 3, plus la réaction (testée en unitaire).
  expect(combat.ennemis.find((e) => e.id === 1)?.pv ?? 0).toBeLessThanOrEqual(
    ENNEMIS.fonceur.pv - 6,
  );
  expect(erreurs).toEqual([]);
});

test('le décor : un appui le décrit, le feu fait sauter le baril et brûle les herbes', async ({
  page,
}, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await ouvrirSandbox(page);

  await toucher(page, 104, 824); // case (0, 5) sans sort choisi : le baril
  const consigne = await page.evaluate(
    () => (window as Fenetre).jeu?.scene.getScene('Sandbox').consigne.text,
  );
  expect(consigne).toContain('Baril');
  await toucher(page, 104, 440); // hautes herbes : la description la plus longue
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-description.png` });

  await toucher(page, 78, 1170); // sort 1 : Impact → Flamme
  await toucher(page, 104, 824); // le baril
  let combat = await lireCombat(page);
  expect(combat.terrain[5]?.[0]?.decor).toBeUndefined();
  await attendreAnimation(page);
  await toucher(page, 642, 1170); // Fin du tour
  await attendreAnimation(page);
  await toucher(page, 78, 1170); // sort 1
  await toucher(page, 104, 440); // hautes herbes en (0, 2)
  combat = await lireCombat(page);
  expect(combat.terrain.flat().some((t) => t.decor === 'herbes')).toBe(false);
  expect(combat.terrain[3]?.[1]?.etat).toMatchObject({ element: 'flamme' });
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-incendie.png` });
  expect(erreurs).toEqual([]);
});

test('les ennemis : un appui décrit leur rôle', async ({ page }, testInfo) => {
  await ouvrirSandbox(page);
  await toucher(page, 488, 184); // case (3, 0) : le Tireur
  const consigne = await page.evaluate(
    () => (window as Fenetre).jeu?.scene.getScene('Sandbox').consigne.text,
  );
  expect(consigne).toContain('Tireur');
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-ennemis.png` });
});

test('la vitesse des animations se règle et reste après rechargement', async ({ page }) => {
  await ouvrirSandbox(page);
  await toucher(page, 242, 60); // bouton ×1 → ×2
  await toucher(page, 242, 60); // ×2 → ×4
  const sauve = await page.evaluate(() => localStorage.getItem('krazyspell.options'));
  expect(JSON.parse(sauve ?? 'null')).toEqual({
    version: 1,
    data: { vitesse: 4, volume: 2, musique: 2 },
  });
  await page.reload();
  await ouvrirSandbox(page, false);
  const vitesse = await page.evaluate(
    () => (window as Fenetre).jeu?.scene.getScene('Sandbox').options.vitesse,
  );
  expect(vitesse).toBe(4);
});

test('le son : un sort sonne, le volume se règle, se coupe et reste après rechargement', async ({
  page,
}) => {
  type Son = { volume: number; play(son: string, config?: object): boolean };
  // Avec attente, et seulement après un appui : avant, l'audio est suspendu et garde l'ancienne valeur.
  const volume = () =>
    expect.poll(() =>
      page.evaluate(() => (window as unknown as { jeu: { sound: Son } }).jeu.sound.volume),
    );
  await page.goto('./');
  await attendreScene(page, 'Titre');
  await toucher(page, 66, 54); // haut-parleur : panneau des volumes
  await toucher(page, 360, 640); // Effets : Moyen → Faible
  await toucher(page, 360, 780); // Fermer
  await volume().toBeCloseTo(SON.volumes[1]);
  await page.evaluate(() => {
    const w = window as unknown as { jeu: { sound: Son }; joues: string[] };
    w.joues = [];
    const jouer = w.jeu.sound.play.bind(w.jeu.sound);
    w.jeu.sound.play = (son, config) => {
      w.joues.push(son);
      return jouer(son, config);
    };
  });
  await ouvrirSandbox(page, false);
  await toucher(page, 78, 1170); // Impact → Flamme
  await toucher(page, 232, 184); // sur le Fonceur
  await attendreAnimation(page);
  await toucher(page, 642, 1170); // Fin du tour : le Tireur tire
  await attendreAnimation(page);
  const joues = await page.evaluate(() => (window as unknown as { joues: string[] }).joues);
  expect(joues.filter((s) => s !== 'bouton')).toEqual([
    'flamme',
    'degats',
    'degats',
    'tir',
    'coup',
  ]);

  await toucher(page, 66, 1062);
  await toucher(page, 360, 640); // Effets : Faible → Muet
  await toucher(page, 360, 780); // Fermer
  await volume().toBe(0);
  // Régler la vitesse ensuite ne remet pas le volume d'avant.
  await toucher(page, 242, 60);
  await page.reload();
  await ouvrirSandbox(page, false);
  await volume().toBe(0);
  await toucher(page, 66, 1062);
  await toucher(page, 360, 640); // Effets : Muet → Fort
  await volume().toBe(1);
});

test('la musique : thème calme, puis combat, retour au calme, et son propre volume', async ({
  page,
}) => {
  // Chaque thème a sa durée : elle dit lequel démarre.
  await page.addInitScript(() => {
    const w = window as unknown as { boucles: number[] };
    w.boucles = [];
    const demarrer = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop) w.boucles.push(this.buffer?.duration ?? 0);
      return demarrer.apply(this, args);
    };
  });
  const boucles = () =>
    expect.poll(() =>
      page.evaluate(() =>
        (window as unknown as { boucles: number[] }).boucles.map((d) => Math.round(d * 10)),
      ),
    );
  const [calme, combat] = [dureeTheme('calme'), dureeTheme('combat')].map((d) =>
    Math.round(d * 10),
  );
  await page.goto('./');
  await attendreScene(page, 'Titre');
  await boucles().toEqual([calme]);
  await toucher(page, 238, 1092); // Éclats
  await attendreScene(page, 'Eclats');
  await toucher(page, 360, 1200); // Retour : le thème calme continue
  await ouvrirSandbox(page, false);
  await boucles().toEqual([calme, combat]);
  await toucher(page, 96, 60); // Grimoire
  await boucles().toEqual([calme, combat, calme]);

  // Écran verrouillé (page cachée, sans perte de focus) : silence, puis reprise au retour.
  const cacher = (hidden: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { value: h, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  const etat = () =>
    expect.poll(() =>
      page.evaluate(
        () =>
          (window as unknown as { jeu: { sound: { context: AudioContext } } }).jeu.sound.context
            .state,
      ),
    );
  await etat().toBe('running');
  await cacher(true);
  await etat().toBe('suspended');
  await cacher(false);
  await etat().toBe('running');

  await page.reload();
  await ouvrirSandbox(page, false);
  await toucher(page, 66, 1062);
  await toucher(page, 360, 500); // Musique : Moyen → Faible
  await toucher(page, 360, 500); // Faible → Muet
  const sauve = await page.evaluate(() => localStorage.getItem('krazyspell.options'));
  expect(JSON.parse(sauve ?? 'null').data).toEqual({ vitesse: 4, volume: 2, musique: 0 });
  // Un appui hors du panneau le ferme, sans toucher au combat.
  await toucher(page, 642, 1184);
  expect((await lireCombat(page)).tour).toBe(0);
});

test('un run : siège, combat sauvegardé et repris, victoire, draft, atelier, siège, combat suivant', async ({
  page,
}, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.goto('./');
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 884); // Nouveau siège
  await attendreScene(page, 'Siege');
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-siege.png` });
  await toucher(page, 360, 996); // Défendre l'est
  await attendreSandbox(page);
  expect(
    await page.evaluate(() => (window as Fenetre).jeu?.scene.getScene('Sandbox').run?.chemin),
  ).toBe(1);
  const debut = await lireCombat(page);
  expect(debut.ennemis.length).toBeGreaterThan(0);
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-run.png` });

  // Fermer et rouvrir : « Continuer » reprend exactement le même combat.
  await page.reload();
  await attendreScene(page, 'Titre');
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-titre.png` });
  await toucher(page, 360, 884); // Continuer le siège
  await attendreSandbox(page);
  expect(await lireCombat(page)).toEqual(debut);

  // Victoire préparée : un seul mannequin à 1 PV en (2, 0), achevé par Impact → Flamme. Sans
  // défi : réussi au hasard, il donnerait un 2e choix au draft.
  await page.evaluate(() => {
    const scene = (window as Fenetre).jeu?.scene.getScene('Sandbox');
    if (scene) {
      scene.combat = {
        ...scene.combat,
        ennemis: [{ id: 99, type: 'mannequin', colonne: 2, rangee: 0, pv: 1, pvMax: 6 }],
        defi: undefined,
      };
    }
  });
  await toucher(page, 78, 1170); // sort 1
  await toucher(page, 360, 184); // case (2, 0)
  await attendreScene(page, 'Sandbox');
  // Le run est sauvé en draft dès le sort : attendre aussi la fin de l'animation (panneau affiché).
  await page.waitForFunction(() =>
    (window as Fenetre).jeu?.scene
      .getScene('Sandbox')
      .children.list.some((o) => o.text === 'Récompense'),
  );
  await toucher(page, 360, 560); // Récompense
  await attendreScene(page, 'Draft');
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-draft.png` });
  await toucher(page, 360, 460); // 1re récompense
  await attendreScene(page, 'Atelier');
  await toucher(page, 610, 60); // Au siège
  await attendreScene(page, 'Siege');
  // Sur la carte : 1er appui = sélection (rien ne se lance), 2e appui = défendre.
  await toucher(page, 360, 360); // chemin du nord
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => (window as Fenetre).jeu?.scene.isActive('Siege'))).toBe(true);
  await page.screenshot({
    path: `test-results/captures/${testInfo.project.name}-siege-choix.png`,
  });
  await toucher(page, 360, 360);
  await attendreSandbox(page);
  const run = await page.evaluate(() => (window as Fenetre).jeu?.scene.getScene('Sandbox').run);
  expect(run).toMatchObject({ numero: 1, etape: 'combat', chemin: 0 });
  expect(erreurs).toEqual([]);
});

test('le siège : marchand, événement puis élite sur les chemins', async ({ page }, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  const capture = (nom: string) =>
    page.screenshot({ path: `test-results/captures/${testInfo.project.name}-${nom}.png` });
  const lireRun = (cle: string) =>
    page.evaluate(
      (k) =>
        (window as Fenetre).jeu?.scene.getScene(k).run as unknown as {
          numero: number;
          or: number;
          etape: string;
          inventaire: unknown[];
        },
      cle,
    );
  await page.goto('./');
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 884); // Nouveau siège
  await attendreScene(page, 'Siege');
  // Siège préparé : marchand au nord, source à l'est, élite au sud ; un vol et une dissipation à animer.
  await page.evaluate(() => {
    const jeu = (window as Fenetre).jeu as unknown as {
      scene: {
        getScene(k: string): {
          run: Record<string, unknown> & { siege: object };
          scene: { restart(d: object): void };
        };
      };
    };
    const siege = jeu.scene.getScene('Siege');
    const run = {
      ...siege.run,
      or: 40,
      siege: {
        ...siege.run.siege,
        chemins: [
          {
            distance: 2,
            ennemis: [],
            nature: 'marchand',
            etal: [{ type: 'trait' }, { type: 'element', element: 'seve' }, { type: 'impact' }],
          },
          { distance: 3, ennemis: [], nature: 'evenement', evenement: 'source' },
          { distance: 3, ennemis: [['fonceur'], ['elementaire', 'givre']], nature: 'elite' },
          { distance: 3, ennemis: [['tireur']] },
        ],
        vols: [{ chemin: 3, element: 'foudre' }],
        dissipes: [1],
      },
    };
    siege.scene.restart({ run });
  });
  await page.waitForTimeout(400);
  await capture('siege-vol');
  await page.waitForTimeout(1500);
  await capture('siege-speciaux');

  await toucher(page, 360, 900); // Marchand au nord
  await attendreScene(page, 'Marchand');
  await capture('marchand');
  await toucher(page, 360, 500); // 2e maillon de l'étal : Sève
  expect((await lireRun('Marchand')).or).toBe(10);
  await toucher(page, 360, 1120); // Partir
  await attendreScene(page, 'Atelier');
  expect(await lireRun('Atelier')).toMatchObject({ numero: 1, or: 10 });

  await toucher(page, 610, 60); // Au siège
  await attendreScene(page, 'Siege');
  await toucher(page, 360, 996); // Événement à l'est
  await attendreScene(page, 'Evenement');
  await capture('evenement');
  await toucher(page, 360, 920); // +15 or
  await attendreScene(page, 'Atelier');
  expect(await lireRun('Atelier')).toMatchObject({ numero: 2, or: 25 });

  await toucher(page, 610, 60); // Au siège
  await attendreScene(page, 'Siege');
  await toucher(page, 360, 1092); // Élite au sud
  await attendreSandbox(page);
  const combat = await lireCombat(page);
  expect(combat.ennemis.find((e) => e.champion)).toMatchObject({
    type: 'elementaire',
    pv: SPECIAUX.champion.pv * ENNEMIS.elementaire.pv,
  });
  await capture('elite');
  expect(erreurs).toEqual([]);
});

test('le sanctuaire : annoncé sur le siège, repos puis méditation', async ({ page }, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  const capture = (nom: string) =>
    page.screenshot({ path: `test-results/captures/${testInfo.project.name}-${nom}.png` });
  // Sanctuaire au nord, mage blessé : le siège est préparé puis relancé.
  const preparer = () =>
    page.evaluate(() => {
      const jeu = (window as Fenetre).jeu as unknown as {
        scene: {
          getScene(k: string): {
            run: Record<string, unknown> & { siege: { chemins: unknown[] } };
            scene: { restart(d: object): void };
          };
        };
      };
      const siege = jeu.scene.getScene('Siege');
      const chemins = [...siege.run.siege.chemins];
      chemins[0] = { distance: 2, ennemis: [], nature: 'sanctuaire' };
      const run = {
        ...siege.run,
        pvMage: 3,
        siege: { ...siege.run.siege, chemins, sanctuaire: true },
      };
      siege.scene.restart({ run });
    });
  const lireRun = (cle: string) =>
    page.evaluate(
      (k) =>
        (window as Fenetre).jeu?.scene.getScene(k).run as unknown as {
          pvMage: number;
          draft?: { type: string }[];
        },
      cle,
    );
  await page.goto('./');
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 884); // Nouveau siège
  await attendreScene(page, 'Siege');
  await preparer();
  await page.waitForTimeout(400);
  await capture('siege-sanctuaire');
  await toucher(page, 360, 900); // Sanctuaire au nord
  await attendreScene(page, 'Sanctuaire');
  await capture('sanctuaire');
  await toucher(page, 360, 1050); // Se reposer
  await attendreScene(page, 'Atelier');
  expect((await lireRun('Atelier')).pvMage).toBe(3 + SPECIAUX.sanctuaire.pv);

  await toucher(page, 610, 60); // Au siège
  await attendreScene(page, 'Siege');
  await preparer();
  await page.waitForTimeout(400);
  await toucher(page, 360, 900);
  await attendreScene(page, 'Sanctuaire');
  await toucher(page, 360, 1185); // Méditer
  await attendreScene(page, 'Draft');
  const draft = (await lireRun('Draft')).draft ?? [];
  expect(draft.length).toBe(3);
  expect(draft.every((r) => r.type === 'amelioration')).toBe(true);
  await capture('meditation');
  expect(erreurs).toEqual([]);
});

test('remplacer un run arrive sur le siège, sans défendre le chemin sous le doigt', async ({
  page,
}) => {
  await page.goto('./');
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 884); // Nouveau siège
  await attendreScene(page, 'Siege');
  // Le run remplacé avait gagné 3 éclats : ils sont gardés.
  await page.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('krazyspell.run') ?? '{}');
    save.data.eclats = 3;
    localStorage.setItem('krazyspell.run', JSON.stringify(save));
  });
  await page.reload();
  await attendreScene(page, 'Titre');
  // « Nouveau siège (remplace le siège en cours) », à la hauteur d'une ligne du siège.
  const boite = await page.locator('#jeu canvas').boundingBox();
  if (!boite) throw new Error('canvas absent');
  const echelle = boite.width / 720;
  // Se raviser en glissant à côté du bouton ne remplace rien.
  await page.mouse.move(boite.x + 360 * echelle, boite.y + 1092 * echelle);
  await page.mouse.down();
  await page.mouse.move(boite.x + 40 * echelle, boite.y + 1092 * echelle, { steps: 5 });
  await page.mouse.up();
  // Un appui interrompu par le téléphone (geste système, notification) non plus.
  const cdp = await page.context().newCDPSession(page);
  const touche = (type: 'touchStart' | 'touchCancel', points: { x: number; y: number }[]) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  await touche('touchStart', [{ x: boite.x + 360 * echelle, y: boite.y + 1092 * echelle }]);
  await page.waitForTimeout(100);
  await touche('touchCancel', []);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as Fenetre).jeu?.scene.isActive('Titre'))).toBe(true);
  await toucher(page, 360, 1092);
  await attendreScene(page, 'Siege');
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as Fenetre).jeu?.scene.isActive('Siege'))).toBe(true);
  const meta = await page.evaluate(() => localStorage.getItem('krazyspell.meta'));
  expect(JSON.parse(meta ?? '{}').data.eclats).toBe(3);
});

test('après la 8e défense : la Dévoreuse, sa fiche, son combat, le répit et la phase 2', async ({
  page,
}, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.goto('./');
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 884); // Nouveau siège
  await attendreScene(page, 'Siege');
  // Run amené juste après la 8e défense, une gemme de Givre volée.
  await page.evaluate(() => {
    const jeu = (window as Fenetre).jeu as unknown as {
      scene: {
        getScene(k: string): {
          run: Record<string, unknown> & { siege: object; grimoire: unknown };
          scene: { start(k: string, d: object): void };
        };
      };
    };
    const siege = jeu.scene.getScene('Siege');
    const run = {
      ...siege.run,
      boss: undefined,
      numero: 8,
      etape: 'atelier',
      siege: { ...siege.run.siege, butin: ['givre'] },
    };
    siege.scene.start('Atelier', { run, grimoire: run.grimoire });
  });
  await attendreScene(page, 'Atelier');
  await page.screenshot({
    path: `test-results/captures/${testInfo.project.name}-atelier-boss.png`,
  });
  await toucher(page, 610, 60); // Le boss
  await attendreScene(page, 'Boss');
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-boss.png` });
  await toucher(page, 360, 1170); // Affronter
  await attendreSandbox(page);
  const combat = await lireCombat(page);
  expect(combat.ennemis).toMatchObject([
    { type: 'devoreuse', element: 'givre', colonne: 1, rangee: 0 },
  ]);
  await toucher(page, 232, 184); // la Dévoreuse, sans sort choisi : sa fiche
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-fiche.png` });
  await toucher(page, 360, 940); // Fermer

  // Juste au-dessus de la moitié de ses PV, sous Entravé : Impact → Flamme déclenche le répit.
  await page.evaluate(() => {
    const jeu = (window as Fenetre).jeu as unknown as {
      scene: { getScene(k: string): { combat: Combat } };
    };
    const boss = jeu.scene.getScene('Sandbox').combat.ennemis[0];
    if (boss) Object.assign(boss, { pv: 21, etat: { element: 'seve', tours: 2 } });
  });
  await toucher(page, 78, 1170); // 1er sort : Impact → Flamme
  await toucher(page, 232, 184);
  await page.waitForFunction(() =>
    (window as Fenetre).jeu?.scene
      .getScene('Sandbox')
      .children.list.some((o) => (o as { text?: string }).text === 'Répit !'),
  );
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-repit.png` });
  await toucher(page, 360, 560); // Elle recule…
  await attendreScene(page, 'Boss');
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-phase2.png` });
  await toucher(page, 360, 1170); // Affronter
  await attendreSandbox(page);
  const phase2 = await lireCombat(page);
  expect(phase2.mage.mana).toBe(COMBAT.manaDepart); // pas plein : sinon achevée en un tour
  expect(phase2.ennemis).toMatchObject([
    { type: 'devoreuse', colonne: 1, rangee: 0 },
    { type: 'elementaire', element: 'givre', colonne: 0, rangee: 1 },
  ]);
  expect(phase2.ennemis[0]?.pv).toBeLessThanOrEqual(20);
  expect(erreurs).toEqual([]);
});

test('le Gardien : annoncé au siège, ses gardes, puis sa serrure ouverte', async ({
  page,
}, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.goto('./');
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 884); // Nouveau siège
  await attendreScene(page, 'Siege');
  await page.evaluate(() => {
    const jeu = (window as Fenetre).jeu as unknown as {
      scene: {
        getScene(k: string): {
          run: Record<string, unknown> & { siege: object; grimoire: unknown };
          scene: { start(k: string, d: object): void };
        };
      };
    };
    const siege = jeu.scene.getScene('Siege');
    const run = { ...siege.run, boss: 'gardien' };
    siege.scene.start('Siege', { run });
  });
  await page.waitForTimeout(300);
  await page.screenshot({
    path: `test-results/captures/${testInfo.project.name}-siege-gardien.png`,
  });
  await page.evaluate(() => {
    const jeu = (window as Fenetre).jeu as unknown as {
      scene: {
        getScene(k: string): {
          run: Record<string, unknown> & { siege: object; grimoire: unknown };
          scene: { start(k: string, d: object): void };
        };
      };
    };
    const siege = jeu.scene.getScene('Siege');
    const run = {
      ...siege.run,
      numero: 8,
      etape: 'atelier',
      siege: { ...siege.run.siege, butin: ['seve'] },
    };
    siege.scene.start('Atelier', { run, grimoire: run.grimoire });
  });
  await attendreScene(page, 'Atelier');
  await toucher(page, 610, 60); // Le boss
  await attendreScene(page, 'Boss');
  await page.screenshot({
    path: `test-results/captures/${testInfo.project.name}-boss-gardien.png`,
  });
  await toucher(page, 360, 1170); // Affronter
  await attendreSandbox(page);
  expect((await lireCombat(page)).ennemis).toMatchObject([
    { type: 'gardien', escorte: 'seve', colonne: 1, rangee: 0 },
    { type: 'garde', element: 'seve', colonne: 1, rangee: 2 },
    { type: 'garde', element: 'seve', colonne: 2, rangee: 2 },
  ]);
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-gardien.png` });
  // Un seul garde, à 1 PV : Impact → Flamme l'abat et ouvre la serrure.
  await page.evaluate(() => {
    const jeu = (window as Fenetre).jeu as unknown as {
      scene: { getScene(k: string): { combat: Combat } };
    };
    const scene = jeu.scene.getScene('Sandbox');
    const [chef, garde] = scene.combat.ennemis;
    if (chef && garde) scene.combat = { ...scene.combat, ennemis: [chef, { ...garde, pv: 1 }] };
  });
  await toucher(page, 78, 1170); // 1er sort : Impact → Flamme
  await toucher(page, 232, 440); // case (1, 2) : le garde
  expect((await lireCombat(page)).ennemis).toMatchObject([{ type: 'gardien', serrure: 3 }]);
  await attendreAnimation(page);
  await page.screenshot({
    path: `test-results/captures/${testInfo.project.name}-gardien-ouvert.png`,
  });
  await toucher(page, 232, 184); // le Gardien, sans sort choisi : sa fiche, serrure comprise
  await page.waitForFunction(() =>
    (window as Fenetre).jeu?.scene
      .getScene('Sandbox')
      .children.list.some((o) => (o as { text?: string }).text?.includes('Serrure ouverte')),
  );
  await page.screenshot({
    path: `test-results/captures/${testInfo.project.name}-gardien-fiche.png`,
  });
  expect(erreurs).toEqual([]);
});

test('les éclats : débloquer le Piège depuis l’écran titre', async ({ page }, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.addInitScript(() =>
    localStorage.setItem(
      'krazyspell.meta',
      JSON.stringify({ version: 1, data: { eclats: 20, debloques: [] } }),
    ),
  );
  await page.goto('./');
  await attendreScene(page, 'Titre');
  const meta = async () =>
    JSON.parse((await page.evaluate(() => localStorage.getItem('krazyspell.meta'))) ?? '{}').data;
  const rienAchete = { eclats: 20, debloques: [] };
  await toucher(page, 238, 1092); // Éclats : 20
  await attendreScene(page, 'Eclats');
  await toucher(page, 238, 1092); // double appui : rien sous le doigt
  await toucher(page, 360, 580); // 4e ligne : Piège, 8 éclats
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-eclats.png` });
  expect(await meta()).toEqual(rienAchete);
  // Rouvert, l'écran a oublié la ligne choisie : toujours rien sous un double appui.
  await toucher(page, 360, 1200); // Retour
  await attendreScene(page, 'Titre');
  await toucher(page, 238, 1092);
  await attendreScene(page, 'Eclats');
  await toucher(page, 238, 1092);
  expect(await meta()).toEqual(rienAchete);
  await toucher(page, 360, 580);
  await toucher(page, 360, 1078); // Débloquer
  await toucher(page, 360, 1078); // le bouton a disparu
  const textes = await page.evaluate(() =>
    (window as Fenetre).jeu?.scene.getScene('Eclats').children.list.map((o) => o.text),
  );
  expect(textes).toEqual(expect.arrayContaining(['✔ Débloqué', '8 éclats', '12 éclats']));
  expect(await meta()).toEqual({ eclats: 12, debloques: ['piege'] });
  await toucher(page, 360, 1200); // Retour
  await attendreScene(page, 'Titre');
  expect(erreurs).toEqual([]);
});

test('apparence : acheter puis porter un skin, qui habille le mage en combat', async ({
  page,
}, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.addInitScript(() => {
    if (!localStorage.getItem('krazyspell.meta'))
      localStorage.setItem(
        'krazyspell.meta',
        JSON.stringify({ version: 1, data: { eclats: 7, debloques: [] } }),
      );
  });
  await page.goto('./');
  await attendreScene(page, 'Titre');
  await toucher(page, 238, 1092); // Éclats
  await attendreScene(page, 'Eclats');
  await toucher(page, 576, 215); // onglet Apparence
  await toucher(page, 420, 503); // 2e ligne : Robe d'orage, 5 éclats
  await toucher(page, 360, 1078); // Débloquer
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-apparence.png` });
  const meta = await page.evaluate(() => localStorage.getItem('krazyspell.meta'));
  expect(JSON.parse(meta ?? '{}').data).toEqual({
    eclats: 2,
    debloques: ['mageOrage'],
    skin: 'mageOrage',
  });
  await toucher(page, 360, 1200); // Retour
  await ouvrirSandbox(page, false);
  const portee = await page.evaluate(() =>
    (window as Fenetre).jeu?.scene
      .getScene('Sandbox')
      .children.list.some(
        (o) => (o as { texture?: { key: string } }).texture?.key === 'mage-orage',
      ),
  );
  expect(portee).toBe(true);
  expect(erreurs).toEqual([]);
});

test('une école débloquée : choisie au nouveau run, son grimoire part avec', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'krazyspell.meta',
      JSON.stringify({ version: 1, data: { eclats: 0, debloques: ['tempete'] } }),
    ),
  );
  await page.goto('./');
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 884); // Nouveau siège
  await attendreScene(page, 'Ecole');
  await toucher(page, 360, 580); // 2e école : Tempête
  await attendreScene(page, 'Siege');
  const run = await page.evaluate(() => localStorage.getItem('krazyspell.run'));
  expect(JSON.parse(run ?? '{}').data.grimoire[0]).toEqual([
    { type: 'impact' },
    { type: 'element', element: 'foudre' },
  ]);
  // Run en cours avec 3 éclats : Retour depuis le choix d'école ne les crédite pas ; le remplacer, une fois.
  await page.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('krazyspell.run') ?? '{}');
    save.data.eclats = 3;
    localStorage.setItem('krazyspell.run', JSON.stringify(save));
  });
  await page.reload();
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 1092); // Nouveau siège (remplace le siège en cours)
  await attendreScene(page, 'Ecole');
  await toucher(page, 360, 1200); // Retour
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 1092);
  await attendreScene(page, 'Ecole');
  await toucher(page, 360, 320); // Apprenti
  await attendreScene(page, 'Siege');
  const meta = await page.evaluate(() => localStorage.getItem('krazyspell.meta'));
  expect(JSON.parse(meta ?? '{}').data.eclats).toBe(3);
});

test('le Gardien au sandbox : un rocher poussé sur un socle l’assomme', async ({
  page,
}, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.addInitScript(() =>
    localStorage.setItem(
      'krazyspell.meta',
      JSON.stringify({ version: 1, data: { eclats: 0, debloques: ['adversaire'] } }),
    ),
  );
  await page.goto('./');
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 988); // Sandbox
  await attendreScene(page, 'Entrainement');
  await toucher(page, 360, 350 + 6 * 115); // Le Gardien
  await attendreScene(page, 'Sandbox');
  await toucher(page, 360, 1170); // 3e sort : Impact → Repousser ↑
  await toucher(page, 104, 568); // case (0, 3) : le rocher sous le socle
  const combat = await lireCombat(page);
  expect(combat.terrain[2]?.[0]?.decor).toBe('encastre');
  expect(combat.ennemis[0]).toMatchObject({ type: 'gardien', assomme: 2 });
  await attendreAnimation(page);
  await page.screenshot({
    path: `test-results/captures/${testInfo.project.name}-gardien-assomme.png`,
  });
  expect(erreurs).toEqual([]);
});

test('sandbox avec options : la Dévoreuse, mana toujours plein', async ({ page }, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.addInitScript(() =>
    localStorage.setItem(
      'krazyspell.meta',
      JSON.stringify({ version: 1, data: { eclats: 0, debloques: ['adversaire', 'manaPlein'] } }),
    ),
  );
  await page.goto('./');
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 988); // Sandbox
  await attendreScene(page, 'Entrainement');
  await toucher(page, 360, 210); // Mana toujours plein : oui
  await page.waitForTimeout(200);
  await toucher(page, 360, 350 + 5 * 115); // La Dévoreuse
  await attendreScene(page, 'Sandbox');
  expect((await lireCombat(page)).ennemis.map((e) => e.type)).toEqual(['devoreuse']);
  await toucher(page, 78, 1170); // 1er sort : Impact → Flamme
  await toucher(page, 232, 184); // case (1, 0) : la Dévoreuse
  expect((await lireCombat(page)).mage.mana).toBe(COMBAT.manaMax);
  await attendreAnimation(page);
  await page.screenshot({
    path: `test-results/captures/${testInfo.project.name}-sandbox-boss.png`,
  });
  expect(erreurs).toEqual([]);
});

test('un défi : annoncé sur le siège, suivi pendant le combat', async ({ page }, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.goto('./');
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 884); // Nouveau siège
  await attendreScene(page, 'Siege');
  await page.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('krazyspell.run') ?? '{}');
    for (const g of save.data.siege.chemins) g.defi = 'alchimiste';
    localStorage.setItem('krazyspell.run', JSON.stringify(save));
  });
  await page.reload();
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 884); // Continuer le siège
  await attendreScene(page, 'Siege');
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-siege-defi.png` });
  await toucher(page, 360, 900); // 1er chemin
  await attendreScene(page, 'Sandbox');
  expect((await lireCombat(page)).defi).toMatchObject({ nom: 'alchimiste', reactions: 0 });
  const ligne = await page.evaluate(
    () =>
      (
        (window as Fenetre).jeu?.scene.getScene('Sandbox') as unknown as {
          infosMage: { text: string };
        }
      ).infosMage.text,
  );
  expect(ligne).toContain('⚑ Alchimiste 0/3');
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-combat-defi.png` });
  expect(erreurs).toEqual([]);
});

test('carnet : une réaction découverte est notée, puis lisible depuis le titre', async ({
  page,
}, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await ouvrirSandbox(page);
  // Le Fonceur en (1, 0) est déjà gelé : Impact → Flamme déclenche un Choc thermique.
  await page.evaluate(() => {
    const scene = (window as Fenetre).jeu?.scene.getScene('Sandbox');
    if (scene) {
      const [fonceur, ...autres] = scene.combat.ennemis;
      if (fonceur) fonceur.etat = { element: 'givre', tours: 2 };
      scene.combat = { ...scene.combat, ennemis: fonceur ? [fonceur, ...autres] : autres };
    }
  });
  await toucher(page, 78, 1170); // 1er sort : Impact → Flamme
  await toucher(page, 232, 184); // case (1, 0)
  const meta = await page.evaluate(() => localStorage.getItem('krazyspell.meta'));
  expect(JSON.parse(meta ?? '{}').data).toMatchObject({ eclats: 1, reactions: ['Choc thermique'] });
  await attendreAnimation(page);
  await page.goto('./');
  await attendreScene(page, 'Titre');
  await toucher(page, 482, 1092); // Carnet
  await attendreScene(page, 'Carnet');
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-carnet.png` });
  await toucher(page, 360, 1210); // Retour
  await attendreScene(page, 'Titre');
  expect(erreurs).toEqual([]);
});

test('?debug=1 affiche la version, les FPS et le bouton de rapport', async ({ page }) => {
  await page.goto('./?debug=1');
  const panneau = page.locator('#debug');
  await expect(panneau).toContainText(/v\w+ · \d+ FPS/);
  await expect(panneau.getByRole('button', { name: 'Copier le rapport' })).toBeVisible();
});

test('niveaux : battre le boss ouvre le niveau 1, choisi au run suivant, rappelé au siège', async ({
  page,
}, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  const capture = (nom: string) =>
    page.screenshot({ path: `test-results/captures/${testInfo.project.name}-niveau-${nom}.png` });
  const textes = (cle: string) =>
    page.evaluate(
      (k) =>
        (window as Fenetre).jeu?.scene
          .getScene(k)
          .children.list.map((o) => o.text ?? '')
          .join('\n'),
      cle,
    );
  await page.goto('./');
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 884); // Nouveau siège : rien à choisir encore, le siège tout de suite
  await attendreScene(page, 'Siege');
  expect(await textes('Siege')).not.toContain('Niveau');
  await page.evaluate(() => {
    const jeu = (window as Fenetre).jeu as unknown as {
      scene: {
        getScene(k: string): {
          run: object;
          scene: { start(k: string, d: object): void };
        };
      };
    };
    const { run, scene } = jeu.scene.getScene('Siege');
    const boss = { numero: 8, variante: null, pvBoss: 1, etape: 'boss', boss: undefined };
    scene.start('Boss', { run: { ...run, ...boss } });
  });
  await attendreScene(page, 'Boss');
  await toucher(page, 360, 1170); // Affronter
  await attendreSandbox(page);
  await page.evaluate(() => {
    const jeu = (window as Fenetre).jeu as unknown as {
      scene: { getScene(k: string): { combat: Combat } };
    };
    const boss = jeu.scene.getScene('Sandbox').combat.ennemis[0];
    if (boss) Object.assign(boss, { etat: { element: 'seve', tours: 2 } });
  });
  await toucher(page, 78, 1170); // 1er sort : Impact → Flamme
  await toucher(page, 232, 184);
  // Sans limite courte : sur une machine de CI lente, l'animation du sort dure plus de 5 s.
  await page.waitForFunction(() =>
    (window as Fenetre).jeu?.scene
      .getScene('Sandbox')
      .children.list.some((o) => o.text?.includes('Niveau 1 ouvert !')),
  );
  await capture('ouvert');
  await toucher(page, 360, 620); // Menu
  await attendreScene(page, 'Titre');
  await toucher(page, 360, 884); // Nouveau siège
  await attendreScene(page, 'Ecole');
  expect(await textes('Ecole')).toContain('Menace pressée'); // le niveau ouvert est proposé
  await capture('choix');
  await toucher(page, 130, 180); // −
  expect(await textes('Ecole')).toContain('Niveau de base');
  await toucher(page, 590, 180); // +
  await toucher(page, 590, 180); // + : le niveau 2 n'est pas ouvert
  expect(await textes('Ecole')).toContain('Menace pressée');
  await toucher(page, 360, 460); // Apprenti
  await attendreScene(page, 'Siege');
  expect(await textes('Siege')).toContain('tous les 2 tours');
  await toucher(page, 360, 100); // en-tête : les règles du niveau
  expect(await textes('Siege')).toContain('1. Menace pressée');
  await capture('siege');
  const meta = await page.evaluate(() => localStorage.getItem('krazyspell.meta'));
  expect(JSON.parse(meta ?? '{}').data).toMatchObject({
    niveauOuvert: 1,
    niveau: 1,
    victoires: { apprenti: 0 },
  });
  const run = await page.evaluate(() => localStorage.getItem('krazyspell.run'));
  expect(JSON.parse(run ?? '{}').data.niveau).toBe(1);
  expect(erreurs).toEqual([]);
});
