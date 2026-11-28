// Test de fumée de bout en bout : lance le build via `vite preview` et joue le début du jeu.
// Usage : npm run build && npm run test:e2e
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
// Playwright peut être installé globalement (CI/conteneur) ou localement.
const { chromium } = require('playwright');
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const PORT = 4179;
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((r) => setTimeout(r, 2500));
mkdirSync('tests/e2e/screenshots', { recursive: true });
const errors = [];
const browser = await chromium.launch();
let failed = false;
try {
  const context = await browser.newContext({ viewport: { width: 1360, height: 900 } });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`http://localhost:${PORT}/`);
  await page.fill('#player-name', 'Lune');
  await page.click('#new-game');
  // Prologue
  for (let i = 0; i < 40 && (await page.locator('.scene-overlay').count()); i++) {
    await page.locator('.scene-overlay .btn.primary').click();
  }
  await page.screenshot({ path: 'tests/e2e/screenshots/01-atelier.png' });
  // Première leçon : parcourir en passant les tracés et en répondant aux quiz
  await page.goto(`http://localhost:${PORT}/#/lecon/l-premier-trait`);
  for (let step = 0; step < 40; step++) {
    if (await page.locator('text=Leçon terminée').count()) break;
    const skip = page.locator('button:has-text("Passer le tracé")');
    if (await skip.count()) { await skip.click(); continue; }
    const choices = page.locator('.choice');
    if (await choices.count()) {
      const n = await choices.count();
      for (let k = 0; k < n; k++) {
        await choices.nth(k).click();
        if (await page.locator('.choice.right').count()) break;
      }
    }
    const next = page.locator('.lesson-step .btn.primary:not([disabled])').first();
    if (await next.count()) await next.click();
    else break;
  }
  if (!(await page.locator('text=Leçon terminée').count())) throw new Error('La première leçon ne se termine pas');
  await page.screenshot({ path: 'tests/e2e/screenshots/02-lecon.png' });
  // Scènes éventuelles
  for (let i = 0; i < 40 && (await page.locator('.scene-overlay').count()); i++) await page.locator('.scene-overlay .btn.primary').click();
  // Table à dessin : poser la Flamme et lancer sur la bougie
  await page.goto(`http://localhost:${PORT}/#/table`);
  await page.click('.palette-glyph:has-text("Flamme")');
  await page.click('.entity:has-text("Bougie")');
  await page.click('.reading-actions .btn.primary');
  await page.waitForTimeout(400);
  const trail = await page.locator('.trail').innerText();
  if (!/embrase/.test(trail)) throw new Error('La bougie ne s’est pas allumée : ' + trail);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'tests/e2e/screenshots/03-table.png' });
  for (const r of ['grimoire', 'grimoire/regles', 'carte', 'journal', 'lecons', 'lieu/brumeval']) {
    await page.goto(`http://localhost:${PORT}/#/${r}`);
    for (let i = 0; i < 40 && (await page.locator('.scene-overlay').count()); i++) await page.locator('.scene-overlay .btn.primary').click();
    await page.waitForTimeout(150);
    await page.screenshot({ path: `tests/e2e/screenshots/04-${r.replace('/', '-')}.png`, fullPage: true });
  }
  // Mobile
  const m = await context.newPage();
  await m.setViewportSize({ width: 390, height: 844 });
  m.on('pageerror', (e) => errors.push(String(e)));
  await m.goto(`http://localhost:${PORT}/`);
  await m.click('#continue');
  for (let i = 0; i < 40 && (await m.locator('.scene-overlay').count()); i++) await m.locator('.scene-overlay .btn.primary').click();
  await m.goto(`http://localhost:${PORT}/#/table`);
  await m.screenshot({ path: 'tests/e2e/screenshots/05-mobile-table.png', fullPage: true });
  if (errors.length) throw new Error('Erreurs console :\n' + errors.join('\n'));
  console.log('✔ Test de fumée réussi');
} catch (e) {
  failed = true;
  console.error('✘', e.message);
} finally {
  await browser.close();
  server.kill();
}
process.exit(failed ? 1 : 0);
