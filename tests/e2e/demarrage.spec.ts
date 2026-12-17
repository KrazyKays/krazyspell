import { expect, test } from '@playwright/test';

test('le jeu se charge sans erreur console', async ({ page }, testInfo) => {
  const erreurs: string[] = [];
  page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
  page.on('pageerror', (e) => erreurs.push(e.message));

  await page.goto('./');
  await expect(page.locator('#jeu canvas')).toBeVisible();
  await page.waitForFunction(() => {
    const w = window as unknown as { jeu?: { scene: { isActive(cle: string): boolean } } };
    return w.jeu?.scene.isActive('Accueil') === true;
  });

  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}.png` });
  expect(erreurs).toEqual([]);
});

test('?debug=1 affiche la version, les FPS et le bouton de rapport', async ({ page }) => {
  await page.goto('./?debug=1');
  const panneau = page.locator('#debug');
  await expect(panneau).toContainText(/v\w+ · \d+ FPS/);
  await expect(panneau.getByRole('button', { name: 'Copier le rapport' })).toBeVisible();
});
