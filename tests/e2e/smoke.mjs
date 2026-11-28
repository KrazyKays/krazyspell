// Test de fumée de bout en bout : lance le build via `vite preview` et joue le début du jeu.
// Usage : npm run build && npm run test:e2e
// Voir docs/QA.md pour la stratégie de test complète.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
// Playwright peut être installé globalement (CI/conteneur) ou localement.
const { chromium } = require('playwright');
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createServer } from 'node:net';

// Port libre choisi à chaque exécution : un serveur resté ouvert par une exécution
// précédente ne peut pas fausser le test (on testerait sinon un ancien build).
const PORT = await new Promise((resolve) => {
  const srv = createServer().listen(0, () => {
    const p = srv.address().port;
    srv.close(() => resolve(p));
  });
});
// On lance Vite directement avec Node (et non via `npx`) : `server.kill()` arrête alors
// réellement le serveur au lieu de laisser un processus orphelin.
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
for (let i = 0; i < 50; i++) {
  try {
    if ((await fetch(`http://localhost:${PORT}/`)).ok) break;
  } catch {
    /* pas encore prêt */
  }
  await new Promise((r) => setTimeout(r, 200));
}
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
    if (await page.locator('.lesson-step h2:has-text("Leçon terminée")').count()) break;
    if (await page.locator('.trace-canvas').count()) {
      // Un gribouillis doit échouer, puis un vrai tracé le long du modèle doit réussir.
      await scribble(page);
      await page.click('button:has-text("Vérifier le tracé")');
      if (await page.locator('.trace-feedback.ok').count()) throw new Error('Un gribouillis a été accepté comme tracé');
      await page.click('.tracer button:has-text("Effacer")');
      await traceModel(page);
      await page.click('button:has-text("Vérifier le tracé")');
      if (!(await page.locator('.trace-feedback.ok').count())) throw new Error('Un tracé fidèle a été refusé : ' + (await page.locator('.trace-feedback').innerText()));
      // Les répétitions suivantes sont passées (le bouton reste pour qui ne peut pas tracer).
      await page.click('button:has-text("Passer le tracé")');
      continue;
    }
    const choices = page.locator('.choice');
    if (await choices.count()) {
      const n = await choices.count();
      for (let k = 0; k < n; k++) {
        await choices.nth(k).click();
        if (await page.locator('.choice.right').count()) break;
      }
    }
    const next = page.locator('.lesson-step .row.end .btn.primary:not([disabled])').first();
    if (await next.count()) await next.click();
    else break;
  }
  if (!(await page.locator('.lesson-step h2:has-text("Leçon terminée")').count())) throw new Error('La première leçon ne se termine pas');
  await page.screenshot({ path: 'tests/e2e/screenshots/02-lecon.png' });
  // Scènes éventuelles
  for (let i = 0; i < 40 && (await page.locator('.scene-overlay').count()); i++) await page.locator('.scene-overlay .btn.primary').click();
  // Table à dessin : poser la Flamme et lancer sur la bougie
  await page.goto(`http://localhost:${PORT}/#/table`);
  await page.click('.palette-glyph:has-text("Flamme")');
  // Un sceau de contact sur une cible lointaine est refusé avant de dépenser de l’encre.
  const inkBefore = await page.evaluate(() => window.__atelier.game.state.ink);
  await page.click('.entity:has-text("Lanterne")');
  await page.click('.reading-actions .btn.primary');
  await page.waitForTimeout(950);
  if ((await page.evaluate(() => window.__atelier.game.state.ink)) !== inkBefore) throw new Error('Un lancer hors de portée a consommé de l’encre');
  await page.click('.entity:has-text("Lanterne")');
  await page.click('.entity:has-text("Bougie")');
  await page.click('.reading-actions .btn.primary');
  await page.waitForTimeout(400);
  const trail = await page.locator('.trail').innerText();
  if (!/embrase/.test(trail)) throw new Error('La bougie ne s’est pas allumée : ' + trail);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'tests/e2e/screenshots/03-table.png' });
  // Déplacement au clic : prendre le glyphe de l'anneau puis le poser ailleurs
  await page.click('.seal-toolbar button:has-text("Effacer")');
  await page.click('.palette-glyph:has-text("Flamme")');
  await page.click('.palette-glyph:has-text("Flamme")'); // le centre est pris : va dans l'anneau
  const ring = page.locator('.seal-svg .slot:not(.core)');
  await ring.nth(0).click();
  if (!(await page.locator('.slot.picked').count())) throw new Error('Le glyphe n’est pas pris en main');
  await ring.nth(2).click();
  const filled = await ring.evaluateAll((els) => els.map((e) => e.classList.contains('filled')));
  if (filled[0] || !filled[2]) throw new Error('Le déplacement au clic a échoué : ' + JSON.stringify(filled));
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

async function traceModel(page) {
  const strokes = await page.evaluate(() => {
    const d = document.querySelector('.trace-model').getAttribute('d');
    return d.match(/[Mm][^Mm]*/g).map((sub) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', sub);
      svg.append(p);
      document.body.append(svg);
      const pts = [];
      for (let t = 0; t <= p.getTotalLength(); t += 3) {
        const q = p.getPointAtLength(t);
        pts.push([q.x, q.y]);
      }
      svg.remove();
      return pts;
    });
  });
  const box = await page.locator('.trace-canvas').boundingBox();
  for (const st of strokes) {
    await page.mouse.move(box.x + (st[0][0] / 100) * box.width, box.y + (st[0][1] / 100) * box.height);
    await page.mouse.down();
    for (const [x, y] of st.slice(1)) await page.mouse.move(box.x + (x / 100) * box.width, box.y + (y / 100) * box.height);
    await page.mouse.up();
  }
}

async function scribble(page) {
  const box = await page.locator('.trace-canvas').boundingBox();
  await page.mouse.move(box.x + 5, box.y + 5);
  await page.mouse.down();
  for (let y = 5; y <= 95; y += 6) {
    await page.mouse.move(box.x + box.width * 0.95, box.y + (box.height * y) / 100, { steps: 4 });
    await page.mouse.move(box.x + box.width * 0.05, box.y + (box.height * (y + 3)) / 100, { steps: 4 });
  }
  await page.mouse.up();
}
