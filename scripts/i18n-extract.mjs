// Extraction des textes à traduire (jalon 0.5).
// Usage : npm run i18n:extract  → écrit docs/i18n/catalogue.json et affiche la couverture.
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : p.endsWith('.ts') ? [p] : [];
});

// 1. Interface : chaînes littérales passées à t('…')
const ui = new Map();
for (const file of walk('src')) {
  if (file.includes('src/i18n')) continue;
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(/\bt\(\s*'((?:[^'\\]|\\.)*)'/g)) {
    const key = m[1].replace(/\\'/g, "'");
    ui.set(key, [...(ui.get(key) ?? []), file]);
  }
}
// Noms de découvertes : identifiants de sauvegarde en français, traduits à l’affichage par t(nom).
const discoveries = new Set(['Le Premier Interdit']);
for (const file of walk('src/data')) {
  for (const m of readFileSync(file, 'utf8').matchAll(/\bdiscovery\s*:\s*'((?:[^'\\]|\\.)*)'/g)) discoveries.add(m[1].replace(/\\'/g, "'"));
}
// Dictionnaires d’interface : src/i18n/en/ui.ts et ses compléments ui-*.ts.
const translated = new Set();
for (const f of readdirSync('src/i18n/en').filter((f) => /^ui(-[\w-]+)?\.ts$/.test(f))) {
  const en = readFileSync(join('src/i18n/en', f), 'utf8');
  for (const m of en.matchAll(/^\s*'((?:[^'\\]|\\.)*)'\s*:/gm)) translated.add(m[1].replace(/\\'/g, "'"));
}
const missing = [...ui.keys()].filter((k) => !translated.has(k));
const missingDisc = [...discoveries].filter((k) => !translated.has(k));

// 2. Données : champs textuels des fichiers de contenu (estimation par motif)
const FIELDS = /\b(name|title|text|summary|description|intro|conclusion|hint|lore|epilogue|prompt|question|explanation|outro|defeat|line|effectText)\s*:\s*['`]/g;
const data = {};
for (const file of walk('src/data')) data[file.replace('src/data/', '')] = [...readFileSync(file, 'utf8').matchAll(FIELDS)].length;

mkdirSync('docs/i18n', { recursive: true });
writeFileSync(
  'docs/i18n/catalogue.json',
  JSON.stringify(
    {
      ui: Object.fromEntries([...ui.keys()].sort().map((k) => [k, translated.has(k)])),
      discoveries: Object.fromEntries([...discoveries].sort().map((k) => [k, translated.has(k)])),
      data,
    },
    null,
    2,
  ) + '\n',
);
const totalData = Object.values(data).reduce((a, b) => a + b, 0);
const pct = (a, b) => (b ? Math.floor((1000 * a) / b) / 10 : 100);
console.log(`Interface : ${ui.size - missing.length} / ${ui.size} chaînes traduites en anglais (${pct(ui.size - missing.length, ui.size)} %), dont src/core.`);
console.log(`Découvertes : ${discoveries.size - missingDisc.length} / ${discoveries.size} noms traduits (${pct(discoveries.size - missingDisc.length, discoveries.size)} %).`);
console.log(`Données : ${totalData} champs textuels dans src/data (traduits par surcouche src/i18n/en/data.ts).`);
const all = [...missing, ...missingDisc];
if (all.length) console.log(`Manquantes :\n  - ${all.slice(0, 40).join('\n  - ')}${all.length > 40 ? '\n  …' : ''}`);
