import { type Page, expect, test } from '@playwright/test';
import type { Combat } from '../../src/systems/combat';

interface Fenetre {
  jeu?: {
    scene: { isActive(cle: string): boolean; getScene(cle: string): { combat: Combat } };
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

  await toucher(page, 96, 1170); // 1er sort : Impact → Flamme
  await toucher(page, 232, 184); // case (1, 0) : mannequin n° 1
  let combat = await lireCombat(page);
  expect(combat.mage.mana).toBe(1);
  expect(combat.ennemis[0]).toMatchObject({ pv: 3, etat: { element: 'flamme' } });
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-sort.png` });

  await page.waitForTimeout(300); // fin de l'animation
  await toucher(page, 624, 1170); // Fin du tour
  combat = await lireCombat(page);
  expect(combat.mage.mana).toBe(4);
  expect(combat.ennemis[0]).toMatchObject({ colonne: 1, rangee: 1 });
  expect(erreurs).toEqual([]);
});

test('?debug=1 affiche la version, les FPS et le bouton de rapport', async ({ page }) => {
  await page.goto('./?debug=1');
  const panneau = page.locator('#debug');
  await expect(panneau).toContainText(/v\w+ · \d+ FPS/);
  await expect(panneau.getByRole('button', { name: 'Copier le rapport' })).toBeVisible();
});
