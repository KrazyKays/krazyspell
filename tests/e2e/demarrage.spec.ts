import { type Page, expect, test } from '@playwright/test';
import type { Combat } from '../../src/systems/combat';

interface Fenetre {
  jeu?: {
    scene: {
      isActive(cle: string): boolean;
      getScene(cle: string): {
        combat: Combat;
        grimoire: unknown;
        occupe: boolean;
        consigne: { text: string };
      };
    };
  };
}

async function attendreSandbox(page: Page): Promise<void> {
  await expect(page.locator('#jeu canvas')).toBeVisible();
  await page.waitForFunction(() => (window as Fenetre).jeu?.scene.isActive('Sandbox') === true);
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

test('le jeu se charge sans erreur console', async ({ page }, testInfo) => {
  const erreurs: string[] = [];
  page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
  page.on('pageerror', (e) => erreurs.push(e.message));

  await page.goto('./');
  await attendreSandbox(page);

  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}.png` });
  expect(erreurs).toEqual([]);
});

test('un tour : lancer Impact → Flamme sur un mannequin puis finir le tour', async ({
  page,
}, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.goto('./');
  await attendreSandbox(page);

  await toucher(page, 78, 1170); // 1er sort : Impact → Flamme
  await toucher(page, 232, 184); // case (1, 0) : mannequin n° 1
  let combat = await lireCombat(page);
  expect(combat.mage.mana).toBe(1);
  expect(combat.ennemis[0]).toMatchObject({ pv: 3, etat: { element: 'flamme' } });
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-sort.png` });

  await attendreAnimation(page);
  await toucher(page, 642, 1170); // Fin du tour
  combat = await lireCombat(page);
  expect(combat.mage.mana).toBe(4);
  expect(combat.ennemis[0]).toMatchObject({ colonne: 1, rangee: 1 });
  expect(erreurs).toEqual([]);
});

test('l’éditeur : déplacer Impact → Flamme du sort 1 au sort 4, puis le lancer', async ({
  page,
}, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.goto('./');
  await attendreSandbox(page);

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
  await toucher(page, 624, 180); // onglet Sort 4
  await toucher(page, 96, 1103); // inventaire : Impact
  await toucher(page, 96, 1103); // inventaire : Flamme (seul restant)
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
  await toucher(page, 232, 184); // mannequin n° 1
  const combat = await lireCombat(page);
  expect(combat.ennemis[0]).toMatchObject({ pv: 3, etat: { element: 'flamme' } });
  await page.screenshot({
    path: `test-results/captures/${testInfo.project.name}-sandbox-grimoire.png`,
  });
  expect(erreurs).toEqual([]);
});

test('Sève ajoutée dans l’éditeur : l’état est posé, puis Flamme achève la cible', async ({
  page,
}, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.goto('./');
  await attendreSandbox(page);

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
  await toucher(page, 360, 700); // colonne 2 : mannequin n° 3 en (2, 2)
  expect((await lireCombat(page)).ennemis[2]).toMatchObject({ id: 3, etat: { element: 'seve' } });
  await attendreAnimation(page);
  await toucher(page, 642, 1170); // Fin du tour : il avance en (2, 3)
  await attendreAnimation(page);
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-etat-seve.png` });
  await toucher(page, 78, 1170); // sort 1 : Impact → Flamme
  await toucher(page, 360, 568); // case (2, 3)
  const combat = await lireCombat(page);
  // Sève 3 + Flamme 3 = 6 : mannequin n° 3 détruit (la réaction elle-même est testée en unitaire).
  expect(combat.ennemis.map((e) => e.id)).toEqual([1, 2]);
  expect(erreurs).toEqual([]);
});

test('le décor : un appui le décrit, le feu fait sauter le baril et brûle les herbes', async ({
  page,
}, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.goto('./');
  await attendreSandbox(page);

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

test('?debug=1 affiche la version, les FPS et le bouton de rapport', async ({ page }) => {
  await page.goto('./?debug=1');
  const panneau = page.locator('#debug');
  await expect(panneau).toContainText(/v\w+ · \d+ FPS/);
  await expect(panneau.getByRole('button', { name: 'Copier le rapport' })).toBeVisible();
});
