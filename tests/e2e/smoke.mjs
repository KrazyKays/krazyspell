// Test de fumée : sert le build, suit le cours I, réussit le premier exercice.
// Usage : npm run build && npm run test:e2e   (SHOTS=dossier pour garder des captures)
import { preview } from 'vite';
import { createRequire } from 'node:module';

// Playwright est résolu comme en CommonJS (installé globalement ou en --no-save).
const { chromium } = createRequire(import.meta.url)('playwright');

const server = await preview({ preview: { port: 4173, strictPort: true } });
const base = 'http://localhost:4173/';
const shots = process.env.SHOTS;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 1000 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const fail = async (msg) => {
  console.error('ÉCHEC :', msg);
  await browser.close();
  await server.close();
  process.exit(1);
};

try {
  await page.goto(base);
  await page.getByText('Cours I', { exact: true }).click();
  if (shots) await page.waitForTimeout(3500), await page.screenshot({ path: `${shots}/demo.png` });
  // La démonstration dure environ 15 s.
  await page.getByText('Les trois torches', { exact: true }).waitFor({ timeout: 30000 });
  await page.getByText('Les trois torches', { exact: true }).click();

  await page.locator('.incantation').waitFor();
  const canvas = page.locator('canvas.sandbox');
  const box = await canvas.boundingBox();
  const aim = async (x, y) => page.mouse.click(box.x + ((x + 0.5) / 100) * box.width, box.y + ((y + 0.5) / 60) * box.height);
  const say = async (words) => {
    await page.locator('.incantation').fill(words);
    await page.keyboard.press('Enter');
  };
  await aim(18, 38);
  await say('dori vora pila');
  await aim(41, 38);
  await say('dori vora pila pila');
  await page.getByText('Réussi !').waitFor({ timeout: 10000 });
  if (shots) await page.screenshot({ path: `${shots}/exercise.png` });

  // Un mot jamais enseigné, trouvé par verlan.
  await page.goto(base + '#/labo');
  await page.locator('.incantation').fill('dori ravo pila');
  await page.keyboard.press('Enter');
  await page.getByText('Nouveau mot découvert').first().waitFor({ timeout: 5000 });
  if (shots) await page.waitForTimeout(600), await page.screenshot({ path: `${shots}/labo.png` });

  // Créer un sort : le nommer depuis le journal, puis le relancer par son nom.
  await page.getByText('Donner un nom à ce sort').first().click();
  await page.locator('.name-input').fill('gelix');
  await page.keyboard.press('Enter');
  await page.getByText('Sort « gelix » ajouté').waitFor();
  await page.locator('.incantation').fill('gelix');
  await page.keyboard.press('Enter');
  await page.locator('.journal li').first().getByText('ravo').waitFor();

  await page.goto(base + '#/grimoire');
  await page.getByText('Mes mots').waitFor();
  await page.getByText('✦ gelix').waitFor();
  // Une note prise dans le grimoire s'affiche au survol du mot, ailleurs dans le jeu.
  await page.locator('.word-card', { hasText: 'vora' }).locator('textarea').fill('ça brûle ! du feu ?');
  await page.goto(base + '#/labo');
  await page.locator('.tile[data-word="vora"]').hover();
  await page.locator('.word-tip', { hasText: 'ça brûle ! du feu ?' }).waitFor();
  if (shots) await page.screenshot({ path: `${shots}/infobulle.png` });
  await page.goto(base + '#/grimoire');
  await page.getByText('Mes mots').waitFor();
  if (shots) await page.screenshot({ path: `${shots}/grimoire.png`, fullPage: true });

  // Un lien partagé ouvert par un autre joueur (navigateur vierge).
  const link = await page.locator('.share-field').first().inputValue();
  const other = await browser.newPage({ viewport: { width: 900, height: 1000 } });
  await other.goto(link.replace(/^https?:\/\/[^/]+\//, base));
  await other.getByText('Sort partagé').waitFor();
  await other.getByText('L’ajouter à mes sorts').click();
  await other.locator('.tile.custom').getByText('gelix').waitFor();
  if (shots) await other.screenshot({ path: `${shots}/partage.png` });

  // L'examen : un mot scellé éteint le sort.
  await page.evaluate(() => {
    const p = JSON.parse(localStorage.getItem('krazyspell.v1'));
    for (const id of ['c1e1', 'c1e2', 'c1e3', 'c2e1', 'c2e2', 'c2e3', 'c3e1', 'c3e2', 'c3e3']) p.done[id] = { star: false, syllables: 99 };
    localStorage.setItem('krazyspell.v1', JSON.stringify(p));
  });
  await page.goto(base + '#/ex/exam1');
  await page.reload();
  await page.getByText('Mots scellés').waitFor();
  await page.locator('.incantation').fill('dori sélu pila');
  await page.keyboard.press('Enter');
  await page.getByText('est scellé pour cette épreuve').waitFor();
  if (shots) await page.screenshot({ path: `${shots}/examen.png` });
} catch (e) {
  await fail(e.message);
}
if (errors.length) await fail(errors.join('\n'));
console.log('Test de fumée : OK');
await browser.close();
await server.close();
