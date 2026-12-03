// Test de fumée du prototype v2 « Les Arpenteurs » (jalon P0).
// Usage : npm run build && npm run test:e2e:v2
// Téléphone 390×844 avec toucher réel (CDP) puis bureau à la souris.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createServer } from 'node:net';

const PORT = await new Promise((resolve) => {
  const srv = createServer().listen(0, () => {
    const p = srv.address().port;
    srv.close(() => resolve(p));
  });
});
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
for (let i = 0; i < 50; i++) {
  try {
    if ((await fetch(`http://localhost:${PORT}/v2.html`)).ok) break;
  } catch {
    /* pas encore prêt */
  }
  await new Promise((r) => setTimeout(r, 200));
}
mkdirSync('tests/e2e/screenshots', { recursive: true });
const URL = `http://localhost:${PORT}/v2.html`;
const errors = [];
const browser = await chromium.launch();
let failed = false;

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

/** Points (px client) d'un cercle autour du centre de la case (cx, cy), rayon r en cases. */
async function circle(page, cx, cy, r, steps = 48) {
  const g = await page.evaluate(() => window.__v2.geometry());
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    pts.push({
      x: g.left + g.margin + (cx + 0.5 + r * Math.cos(a)) * g.cell,
      y: g.top + g.margin + (cy + 0.5 + r * Math.sin(a)) * g.cell,
    });
  }
  return pts;
}

async function touchPath(cdp, pts, stepMs = 8) {
  const tp = (p) => [{ x: p.x, y: p.y, id: 1, radiusX: 4, radiusY: 4, force: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(pts[0]) });
  for (const p of pts.slice(1)) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(p) });
    await new Promise((r) => setTimeout(r, stepMs));
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

async function twoFingerTap(cdp, x, y) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }, { x: x + 60, y, id: 2 }] });
  await new Promise((r) => setTimeout(r, 60));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

const sheet = (page) => page.evaluate(() => window.__v2.sheet());

try {
  // ───── Téléphone, au doigt ─────
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const page = await phone.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(URL);
  await page.waitForFunction(() => window.__v2);
  const cdp = await phone.newCDPSession(page);

  let s = await sheet(page);
  assert(s.n === 9 && s.elements.length === 0, `feuille initiale inattendue : ${JSON.stringify(s)}`);

  // Contour fermé : cercle de rayon 1,47 case autour de e5 → 9 cases (annexe A de MAGIE).
  await touchPath(cdp, await circle(page, 4, 4, 1.47));
  await page.waitForTimeout(300);
  s = await sheet(page);
  assert(s.elements.length === 1 && s.elements[0].kind === 'contour', `contour non lu : ${JSON.stringify(s)}`);
  assert(s.elements[0].cells >= 5 && s.elements[0].cells <= 13, `nombre de cases hors plage : ${s.elements[0].cells}`);
  assert(s.ink > 0, 'encre nulle');

  // Trait ouvert : reste brut.
  const g = await page.evaluate(() => window.__v2.geometry());
  const line = Array.from({ length: 20 }, (_, i) => ({ x: g.left + g.margin + (1 + i * 0.25) * g.cell, y: g.top + g.margin + 8.2 * g.cell }));
  await touchPath(cdp, line);
  await page.waitForTimeout(250);
  s = await sheet(page);
  assert(s.elements.length === 2 && s.elements[1].kind === 'brut', `trait ouvert mal lu : ${JSON.stringify(s)}`);

  // Aucun mot d'effet n'apparaît dans l'interface (R1 : jamais d'aperçu).
  const text = (await page.locator('body').innerText()).toLowerCase();
  for (const w of ['feu', 'eau', 'effet', 'dégât', 'soin']) assert(!new RegExp(`\\b${w}\\b`).test(text), `mot d'effet affiché : ${w}`);
  await page.screenshot({ path: 'tests/e2e/screenshots/v2-01-telephone.png' });

  // Toucher à deux doigts : annule le dernier trait.
  await twoFingerTap(cdp, g.left + 100, g.top + 100);
  await page.waitForTimeout(100);
  s = await sheet(page);
  assert(s.elements.length === 1, `le toucher à deux doigts n'a pas annulé : ${s.elements.length}`);

  // Appui long sur le contour : l'efface.
  const c = { x: g.left + g.margin + 4.5 * g.cell, y: g.top + g.margin + 4.5 * g.cell };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c.x, y: c.y, id: 1 }] });
  await page.waitForTimeout(650);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  s = await sheet(page);
  assert(s.elements.length === 0, `l'appui long n'a pas effacé : ${JSON.stringify(s)}`);

  // Mesures enregistrées et écran de mesure.
  const m = await page.evaluate(() => window.__v2.measures());
  assert(m.lift >= 2 && m.contours >= 1, `mesures absentes : ${JSON.stringify(m)}`);
  await page.click('a[href="#/mesures"]');
  await page.waitForSelector('[data-testid="verdict"]');
  await page.screenshot({ path: 'tests/e2e/screenshots/v2-02-mesures.png', fullPage: true });
  await page.locator('input[name="grid"][value="7"]').check();
  await page.click('.v2-back');
  await page.waitForFunction(() => window.__v2 && window.__v2.sheet().n === 7);
  await phone.close();

  // ───── Bureau, à la souris ─────
  const desk = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const dp = await desk.newPage();
  dp.on('pageerror', (e) => errors.push(String(e)));
  dp.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await dp.goto(URL);
  await dp.evaluate(() => localStorage.clear());
  await dp.reload();
  await dp.waitForFunction(() => window.__v2);
  const pts = await circle(dp, 2, 2, 1.05);
  await dp.mouse.move(pts[0].x, pts[0].y);
  await dp.mouse.down();
  for (const p of pts.slice(1)) await dp.mouse.move(p.x, p.y, { steps: 2 });
  await dp.mouse.up();
  await dp.waitForTimeout(300);
  s = await sheet(dp);
  assert(s.n === 9 && s.elements.length === 1 && s.elements[0].kind === 'contour', `contour souris non lu : ${JSON.stringify(s)}`);
  await dp.keyboard.press('Control+z');
  s = await sheet(dp);
  assert(s.elements.length === 0, 'Ctrl+Z n’a pas annulé');
  await dp.screenshot({ path: 'tests/e2e/screenshots/v2-03-bureau.png' });
  await desk.close();

  assert(errors.length === 0, `erreurs dans la page :\n${errors.join('\n')}`);
  console.log('v2 P0 : test de fumée réussi');
} catch (e) {
  failed = true;
  console.error(e);
} finally {
  await browser.close();
  server.kill();
}
process.exit(failed ? 1 : 0);
