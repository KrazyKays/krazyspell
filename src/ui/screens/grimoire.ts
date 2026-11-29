import type { App, Screen } from '../app';
import { h, rich, trapFocus } from '../dom';
import { SealEditor } from '../sealEditor';
import { sealPreview } from '../sealPreview';
import { encodeSeal, decodeSeal } from '../../core/share';
import { tagLabel } from '../sceneView';
import { masteryByGlyph } from '../../data/mastery';
import { glyphById } from '../../data/glyphs';
import { LIGATURE_FORGE_INK, LIGATURE_RANK, RANKS } from '../../core/game';
import type { ReactionRule, SealDraft } from '../../core/types';
import { screenHeader, section } from '../common';
import { glyphIcon, familyName } from '../glyph';
import { t } from '../../i18n';
import { openInTable } from './table';
import { GLYPHS, CIRCLES, INKS } from '../../data/glyphs';
import { ELEMENTS, FUSIONS, INVERSIONS } from '../../data/elements';
import { LORE } from '../../data/lore';
import { REACTIONS } from '../../data/reactions';
import { PUZZLES } from '../../data/puzzles';
import { LEVEL_THRESHOLDS } from '../../core/game';
import { describeRequirement, draftGlyphIds, describeEffect, STABLE_THRESHOLD, FAIL_THRESHOLD, HARMONY_BONUS, CONFLICT_PENALTY, CORE_HARMONY_BONUS, CORE_TENSION_PENALTY } from '../../core/spell';
import type { Element } from '../../core/types';

// Libellés évalués au rendu : la langue est choisie après le chargement des modules.
const TABS = () => [
  { id: 'glyphes', label: t('Glyphes') },
  { id: 'sorts', label: t('Ex-libris') },
  { id: 'carnet', label: t('Carnet d’expériences') },
  { id: 'ligatures', label: t('Ligatures') },
  { id: 'regles', label: t('Lire un sceau') },
  { id: 'codex', label: t('Codex') },
];

const levelName = (lvl: number) => [t('inconnu'), t('appris'), t('étudié'), t('maîtrisé'), t('virtuose')][lvl] ?? '';

export const grimoireScreen: Screen = {
  live: true,
  render(app: App, tab = 'glyphes') {
    const nav = h(
      'div',
      { class: 'tabs', role: 'tablist' },
      ...TABS().map((tb) => h('a', { href: `#/grimoire/${tb.id}`, role: 'tab', class: `tab${tb.id === tab ? ' active' : ''}`, 'aria-selected': tb.id === tab ? 'true' : 'false' }, tb.label)),
    );
    const body =
      tab === 'sorts' ? spells(app) : tab === 'ligatures' ? ligatures(app) : tab === 'carnet' ? carnet(app) : tab === 'regles' ? rules(app) : tab === 'codex' ? codex(app) : glyphs(app);
    return h('div', { class: 'grimoire' }, screenHeader(t('Grimoire'), t('Tout ce que tu as appris, compris et inventé.')), nav, body);
  },
};

function glyphs(app: App) {
  const g = app.game;
  return h(
    'div',
    null,
    ...(['coeur', 'forme', 'vecteur', 'modulateur'] as const).map((fam) =>
      section(
        familyName(fam),
        h(
          'div',
          { class: 'glyph-cards' },
          ...GLYPHS.filter((x) => x.family === fam).map((gl) => {
            const lvl = g.state.glyphs[gl.id] ?? 0;
            if (!lvl)
              return h('article', { class: 'glyph-card unknown' }, h('div', { class: 'gc-icon' }, glyphIcon(gl.id, 56, 'var(--line-soft)')), h('div', { class: 'gc-body' }, h('strong', null, '???'), h('p', { class: 'small muted' }, t('Rang {n}. Un glyphe que tu n’as pas encore appris.', { n: gl.rank }))));
            const uses = g.state.glyphUses[gl.id] ?? 0;
            const next = LEVEL_THRESHOLDS[lvl + 1];
            return h(
              'article',
              { class: `glyph-card lvl-${lvl}` },
              h('div', { class: 'gc-icon' }, glyphIcon(gl.id, 56)),
              h('div', { class: 'gc-body' },
                h('h3', null, gl.name, ' ', h('span', { class: 'rune' }, gl.runeName)),
                h('p', { class: 'small muted' }, `${levelName(lvl)} · ${uses > 1 ? t('{n} lancers', { n: uses }) : t('{n} lancer', { n: uses })}${next ? t(' (prochain niveau à {n})', { n: next }) : ''}`),
                h('p', null, gl.summary),
                h('p', { class: 'small' }, `${t('Encre {n}', { n: gl.ink })} · ${t('Stabilité {n}', { n: `${gl.stability >= 0 ? '+' : ''}${gl.stability}` })}${gl.power ? ` · ${t('Puissance {n}', { n: `${gl.power > 0 ? '+' : ''}${gl.power}` })}` : ''}`),
                h('ol', { class: 'props' }, ...gl.properties.map((p, i) => h('li', { class: i < lvl ? '' : 'veiled' }, i < lvl ? p : t('??? (se révèle au niveau « {level} »)', { level: levelName(i + 1) })))),
                gl.harmonies?.length ? h('p', { class: 'small' }, h('span', { class: 'harm' }, t('Harmonies : ')), gl.harmonies.map((x) => (g.knows(x) ? GLYPHS.find((y) => y.id === x)?.name : '?')).join(', ')) : null,
                gl.conflicts?.length ? h('p', { class: 'small' }, h('span', { class: 'conf' }, t('Conflits : ')), gl.conflicts.map((x) => (g.knows(x) ? GLYPHS.find((y) => y.id === x)?.name : '?')).join(', ')) : null,
                h('p', { class: 'lore small' }, rich(gl.lore)),
                masteryBlock(app, gl.id, lvl),
              ),
            );
          }),
        ),
      ),
    ),
  );
}

function spells(app: App) {
  const g = app.game;
  const importArea = h('textarea', { class: 'code', rows: 2, placeholder: t('Colle un code SCEAU-…'), 'aria-label': t('Importer un sceau') }) as HTMLTextAreaElement;
  const importer = section(
    t('Recevoir un sceau'),
    h('p', { class: 'muted small' }, t('Un autre scribe t’a confié un code ? Le sceau rejoindra ton grimoire. Tu pourras le lire tout de suite, et le tracer dès que tu en connaîtras les glyphes.')),
    importArea,
    h(
      'button',
      {
        class: 'btn',
        type: 'button',
        onclick: () => {
          try {
            const sh = decodeSeal(importArea.value);
            g.saveSpell(sh.author ? t('{name} (de {author})', { name: sh.name, author: sh.author }) : sh.name, sh.draft);
            const unknown = draftGlyphIds(sh.draft).filter((x) => !g.knows(x));
            if (unknown.length) app.toast('info', t('Ce sceau contient des glyphes que tu ne sais pas encore tracer : {list}.', { list: unknown.map((x) => glyphById.get(x)?.name).join(', ') }));
            importArea.value = '';
          } catch (e) {
            app.toast('erreur', (e as Error).message);
          }
        },
      },
      t('Ajouter au grimoire'),
    ),
  );
  if (!g.state.spells.length)
    return h('div', null, section(t('Mes ex-libris'), h('p', { class: 'muted' }, t('Aucun sort consigné. À la table à dessin, « Consigner au grimoire » garde un sceau pour plus tard.'))), importer);
  return h(
    'div',
    null,
    section(
      t('Mes ex-libris'),
      h('p', { class: 'muted small' }, t('Chaque sceau consigné devient un ex-libris : on peut le partager par code, ou l’imprimer comme une image.')),
      h(
        'div',
        { class: 'cards exlibris-grid' },
        ...g.state.spells.map((sp) => {
          const eff = g.read(sp.draft);
          const code = encodeSeal({ name: sp.name, draft: sp.draft, author: g.state.playerName });
          return h(
            'article',
            { class: 'card spell exlibris' },
            h('div', { class: 'exlibris-frame' }, sealPreview(sp.draft, 150, sp.name)),
            h('header', null, h('strong', null, sp.name), h('span', { class: 'muted small' }, t('jour {n}', { n: sp.createdDay }))),
            h('p', { class: 'small' }, describeEffect(eff)),
            h('p', { class: 'small muted' }, `${t('Stabilité {n}', { n: eff.stability })} · ${t('Encre {n}', { n: eff.inkCost })}`),
            h(
              'div',
              { class: 'row' },
              h('button', { class: 'btn small primary', type: 'button', onclick: () => openInTable(app, sp.draft) }, t('Ouvrir à la table')),
              h('button', { class: 'btn small', type: 'button', onclick: () => { navigator.clipboard?.writeText(code).then(() => app.toast('info', t('Code du sceau copié.')), () => app.modal(t('Code du sceau'), h('textarea', { class: 'code', rows: 3, readonly: true }, code))); if (!navigator.clipboard) app.modal(t('Code du sceau'), h('textarea', { class: 'code', rows: 3, readonly: true }, code)); } }, t('Copier le code')),
              h('button', { class: 'btn small ghost', type: 'button', onclick: () => downloadExLibris(sp.name, g.state.playerName, sp.draft, describeEffect(eff)) }, t('Image')),
              h('button', { class: 'btn small ghost', type: 'button', onclick: () => { const n = prompt(t('Nouveau nom :'), sp.name); if (n) g.renameSpell(sp.id, n); } }, t('Renommer')),
              h('button', { class: 'btn small ghost', type: 'button', onclick: () => app.modal(t('Effacer ce sort ?'), h('p', null, sp.name), [{ label: t('Annuler'), primary: true }, { label: t('Effacer'), onClick: () => g.deleteSpell(sp.id) }]) }, t('Effacer')),
            ),
          );
        }),
      ),
    ),
    importer,
  );
}

/** Télécharge un ex-libris en SVG autonome (fond parchemin, sceau, nom, effet). */
function downloadExLibris(name: string, owner: string, draft: SealDraft, effect: string) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('xmlns', NS);
  svg.setAttribute('viewBox', '0 0 400 520');
  svg.setAttribute('width', '400');
  svg.setAttribute('height', '520');
  const esc = (str: string) => str.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);
  svg.innerHTML = `<rect width="400" height="520" rx="18" fill="#f4ead5" stroke="#8c3b2a" stroke-width="3"/><rect x="12" y="12" width="376" height="496" rx="12" fill="none" stroke="#c9b48d" stroke-width="1.5"/>
<text x="200" y="44" text-anchor="middle" font-family="Georgia, serif" font-size="15" fill="#7a6f63" letter-spacing="3">${esc(t('EX-LIBRIS'))}</text>
<text x="200" y="430" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#2b2440">${esc(name)}</text>
<text x="200" y="458" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="12" fill="#4d4560">${esc(effect.slice(0, 70))}</text>
<text x="200" y="490" text-anchor="middle" font-family="Georgia, serif" font-size="12" fill="#7a6f63">${esc(t('L’Atelier des Sceaux'))} — ${esc(owner)}</text>`;
  const seal = sealPreview(draft, 340, name);
  seal.setAttribute('x', '30');
  seal.setAttribute('y', '58');
  svg.append(seal);
  const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `ex-libris-${name.toLowerCase().replace(/[^a-z0-9àâçéèêëîïôûùüÿœ]+/gi, '-')}.svg`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function carnet(app: App) {
  const g = app.game;
  const all = new Set<string>();
  for (const r of REACTIONS) if (r.discovery) all.add(r.discovery);
  for (const p of PUZZLES) for (const r of p.rules ?? []) if (r.discovery) all.add(r.discovery);
  all.add('Le Premier Interdit');
  const found = g.state.discoveries;
  const hints = g.toolEffects().discoveryHints ? hintMap() : null;
  const knownElements = new Set(g.state.signatures.map((sig) => sig.split('|')[0]));
  const fusions = Object.entries(FUSIONS);
  return h(
    'div',
    null,
    section(
      t('Réactions découvertes ({n} / {total})', { n: found.length, total: all.size }),
      h('p', { class: 'muted small' }, t('Chaque réaction observée pour la première fois rapporte du savoir. Le banc d’essai de la table à dessin est fait pour ça.')),
      h('ul', { class: 'discoveries' }, ...[...all].map((d) => h('li', { class: found.includes(d) ? 'found' : 'veiled' }, found.includes(d) ? t(d) : hints?.get(d) ? h('span', { class: 'hint' }, '🔍 ', hints.get(d)!) : '· · ·'))),
      hints ? h('p', { class: 'small muted' }, t('Indices fournis par la loupe à graines de lumen.')) : null,
    ),
    section(
      t('Sorts distincts lancés : {n}', { n: g.state.signatures.length }),
      h('p', { class: 'muted small' }, t('Un sort est « distinct » par sa nature (élément, forme, vecteurs, durée, ancrage…), pas par sa puissance.')),
    ),
    section(
      t('Fusions'),
      h(
        'table',
        { class: 'fusions' },
        h('tbody', null, ...fusions.map(([k, res]) => {
          const [a, b] = k.split('+') as Element[];
          const seen = knownElements.has(res);
          return h('tr', null, h('td', null, ELEMENTS[a].name), h('td', null, '+'), h('td', null, ELEMENTS[b].name), h('td', null, '→'), h('td', { class: seen ? '' : 'veiled' }, seen ? ELEMENTS[res].name : t('? (à découvrir)')));
        })),
      ),
      h('p', { class: 'small muted' }, t('Particularité : Eau + Vent sous Spirale donne une Tempête plutôt qu’une Brume.')),
    ),
  );
}

function rules(app: App) {
  const g = app.game;
  const inv = Object.entries(INVERSIONS).filter(([a]) => ['feu', 'lumiere', 'eau', 'seve', 'vent', 'pierre'].includes(a));
  return h(
    'div',
    { class: 'rules' },
    section(
      t('Anatomie d’un sceau'),
      h('p', null, rich(t('Un sceau est un **cercle fermé**. Au **centre**, un glyphe-cœur donne l’élément. Dans l’**anneau**, dans l’ordre des aiguilles d’une montre, les autres glyphes : une **forme** (au plus une), des **vecteurs**, des **modulateurs**. Sans forme, le sceau n’agit qu’au **contact**.'))),
    ),
    section(
      t('Stabilité'),
      h('ul', null,
        h('li', null, t('On part de la stabilité du cercle ({list}), on ajoute celle de l’encre et de chaque glyphe.', { list: CIRCLES.map((c) => `${c.name.toLowerCase()} ${c.baseStability}`).join(', ') })),
        h('li', null, t('Deux glyphes voisins dans l’anneau en harmonie : +{bonus}. En conflit : −{penalty}. Un emplacement vide rompt le voisinage.', { bonus: HARMONY_BONUS, penalty: CONFLICT_PENALTY })),
        h('li', null, t('Le cœur « voit » tout l’anneau : harmonie avec le cœur +{bonus}, tension −{penalty}.', { bonus: CORE_HARMONY_BONUS, penalty: CORE_TENSION_PENALTY })),
        h('li', null, t('Contradictions : Amplification + Atténuation (−10), Persistance + Éphémère (−10), Élan + Attraction (−10, les deux s’annulent).')),
        h('li', null, t('Amplifications empilées : −10 par Amplification supplémentaire. Autre modulateur ou vecteur en double : −5.')),
        h('li', null, t('L’Équilibre divise par deux toutes les pénalités de conflit et de tension.')),
        h('li', null, t('Résultat : stable à {stable} et plus ; instable de {fail} à {below} (−1 de puissance) ; rupture en dessous de {fail} (l’encre est perdue).', { stable: STABLE_THRESHOLD, fail: FAIL_THRESHOLD, below: STABLE_THRESHOLD - 1 })),
      ),
    ),
    section(
      t('Erreurs fatales'),
      h('ul', null,
        h('li', null, t('Deux formes dans un même sceau : formes rivales.')),
        h('li', null, t('Un second cœur dans l’anneau sans Liaison ; ou plus de deux cœurs.')),
      ),
    ),
    section(
      t('Puissance, durée, encre'),
      h('ul', null,
        h('li', null, t('Puissance = cœur + cercle + encre + modulateurs (Amplification +2, Atténuation −1, Spirale +1, Liaison +1, Sphère et Courant −1). Minimum 1.')),
        h('li', null, t('Durée brève par défaut ; Éphémère → instantanée ; Persistance ou Ancrage → durable ; Persistance + Ancrage → permanente ; le Courant est au moins durable.')),
        h('li', null, t('Encre = somme des coûts des glyphes × multiplicateur du cercle ({list}), arrondi au-dessus. Un glyphe maîtrisé coûte 1 de moins.', { list: CIRCLES.map((c) => `×${c.inkMultiplier}`).join(', ') })),
        h('li', null, t('Encres : {list}.', { list: INKS.map((i) => `${i.name} (${i.power ? `${t('puissance {n}', { n: `${i.power > 0 ? '+' : ''}${i.power}` })}, ` : ''}${t('stabilité {n}', { n: `${i.stability >= 0 ? '+' : ''}${i.stability}` })})`).join(' ; ') })),
      ),
    ),
    g.knows('inversion')
      ? section(t('Inversions'), h('ul', null, ...inv.map(([a, b]) => h('li', null, `${ELEMENTS[a as Element].name} ↔ ${ELEMENTS[b as Element].name}`))), h('p', { class: 'small muted' }, t('L’inversion agit sur le cœur central avant toute fusion.')))
      : null,
    section(
      t('Artisanat du sceau'),
      h('ul', null,
        h('li', null, rich(t('**Tête du sceau** : l’emplacement nord (marqué ▾) est tracé en premier. La pénalité de stabilité propre du glyphe qui s’y trouve est divisée par deux, et un vecteur en tête l’emporte sur son contraire (Élan contre Attraction) au lieu de s’annuler.'))),
        h('li', null, rich(t('**Ligatures** (rang Compagnon·ne) : deux glyphes serrés dans un seul emplacement. Ils restent voisins entre eux ; +1 encre et −5 de stabilité par ligature. Un cœur ne se ligature pas.'))),
        h('li', null, rich(t('**Humeur de l’encre** : selon la météo du jour, certains cœurs sont favorisés (+10 stabilité, −1 encre). Les leçons se déroulent à l’abri : la météo n’y compte pas.'))),
        h('li', null, rich(t('**Outils du pupitre** : calame, compas, diapason… chacun oriente ta manière de tracer.'))),
        h('li', null, rich(t('**Virtuosité** : un glyphe maîtrisé propose un défi ; réussi, il apporte +3 de stabilité à tout sceau qui le porte.'))),
      ),
    ),
    section(
      t('Acte 2 : le son, l’illusion, la mémoire, le temps'),
      h('ul', null,
        h('li', null, rich(t('**Écho** (cœur de son) : fait sonner, sonde les creux en Sphère, détourne l’attention. Écho + Roche = **Résonance** ; Écho + Souffle = **Chant** ; Écho inversé = **Silence**.'))),
        h('li', null, rich(t('**Voile** : l’effet devient une illusion. Il ne transforme rien, mais trompe ce qui regarde (guetteurs, bêtes, esprits crédules).'))),
        h('li', null, rich(t('**Mémoire** : l’effet est gardé et peut être **rappelé** une fois, sans encre, sur une nouvelle cible.'))),
        h('li', null, rich(t('**Temps** : l’effet est **différé** ; il se produit juste après ton lancer suivant, ou quand tu laisses passer le temps.'))),
        h('li', null, rich(t('**Encres qui vieillissent** : l’ambrée mûrit (4 jours : +5 stabilité), l’argentée se ternit (5 jours : −1 puissance), la nocturne s’apaise (3 jours : +10 stabilité). Le flacon le plus ancien sert en premier.'))),
        h('li', null, rich(t('**Duels de sceaux** : lis le sceau adverse et réponds par un contre (élément qui dissipe le sien, puissance ≥), un renvoi (Miroir), une parade (Rempart) ou un leurre (Voile). On désarme : on ne blesse jamais.'))),
      ),
    ),
    section(t('Cibles'), h('ul', null,
      h('li', null, t('Contact : une cible à portée de main.')),
      h('li', null, t('Rayon, Rempart, Courant : une cible, proche ou lointaine.')),
      h('li', null, t('Sphère : toutes les cibles à portée de main, en même temps.')),
      h('li', null, t('Miroir : toi-même.')),
      h('li', null, t('Les vecteurs déplacent une cible si la puissance égale ou dépasse son poids.')),
    )),
  );
}

function codex(app: App) {
  const g = app.game;
  const cats = ['monde', 'histoire', 'magie', 'personnages', 'lieux', 'interdits'] as const;
  const names: Record<string, string> = { monde: t('Le monde'), histoire: t('Histoire'), magie: t('Magie'), personnages: t('Personnages'), lieux: t('Lieux'), interdits: t('Les Interdits') };
  const known = LORE.filter((l) => g.state.lore.includes(l.id));
  return h(
    'div',
    null,
    h('p', { class: 'muted' }, t('{n} / {total} pages découvertes.', { n: known.length, total: LORE.length })),
    ...cats.map((c) => {
      const list = known.filter((l) => l.category === c);
      if (!list.length) return null;
      return section(names[c], ...list.map((l) => h('details', { class: 'lore-entry' }, h('summary', null, l.title), h('div', null, rich(app.fill(l.text))))));
    }),
  );
}


// ─────────── Virtuosité ───────────
function masteryBlock(app: App, glyph: string, lvl: number) {
  const m = masteryByGlyph.get(glyph);
  if (!m) return null;
  if (lvl >= 4) return h('p', { class: 'mastery done small' }, t('✦ Virtuose — « {title} » réussi : +3 de stabilité à tout sceau qui porte ce glyphe.', { title: m.title }));
  if (lvl < 3) return h('p', { class: 'mastery small muted' }, t('Défi de virtuosité : accessible quand le glyphe sera maîtrisé.'));
  return h(
    'div',
    { class: 'mastery small' },
    h('strong', null, t('Défi de virtuosité : « {title} »', { title: m.title })),
    h('p', null, m.text, ' ', h('em', null, `(${describeRequirement(m.requirement)})`)),
    h('button', { class: 'btn small primary', type: 'button', onclick: () => openMastery(app, glyph) }, t('Relever le défi')),
  );
}

function openMastery(app: App, glyph: string) {
  const m = masteryByGlyph.get(glyph)!;
  const name = glyphById.get(glyph)!.name;
  const opener = document.activeElement as HTMLElement | null;
  const close = () => {
    overlay.remove();
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  };
  const editor = new SealEditor({
    app,
    requirement: m.requirement,
    castLabel: t('Tenter le défi'),
    blocker: (_e, draft) => (draftGlyphIds(draft).includes(glyph) ? null : t('Le sceau doit contenir {name}.', { name })),
    onCast: (draft) => {
      const res = app.game.attemptMastery(glyph, draft);
      editor.showResult([res.message], res.ok);
      if (res.ok) setTimeout(close, 1400);
    },
  });
  const overlay = h(
    'div',
    { class: 'overlay' },
    h(
      'div',
      { class: 'modal wide', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('Défi de virtuosité : {title}', { title: m.title }) },
      h('h2', null, `${name} — « ${m.title} »`),
      h('p', null, m.text, ' ', t('Le sceau doit contenir {name}.', { name }), ' ', t('Réussir coûte l’encre du lancer.')),
      editor.el,
      h('div', { class: 'modal-actions' }, h('button', { class: 'btn', type: 'button', onclick: close }, t('Fermer'))),
    ),
  );
  overlay.addEventListener('keydown', (e) => e.key === 'Escape' && close());
  trapFocus(overlay.querySelector('.modal')!);
  document.body.append(overlay);
  overlay.querySelector<HTMLElement>('.palette-glyph')?.focus();
}

// ─────────── Ligatures ───────────
function ligatures(app: App) {
  const g = app.game;
  const s = g.state;
  const candidates = GLYPHS.filter((x) => x.family !== 'coeur' && (s.glyphs[x.id] ?? 0) >= 2);
  let a = candidates[0]?.id ?? '';
  let b = candidates[1]?.id ?? '';
  const status = h('p', { class: 'small', 'aria-live': 'polite' });
  const refresh = () => {
    const err = a && b ? g.ligatureBlocker(a, b) : t('Choisis deux glyphes.');
    status.textContent = err ?? t('Prêt : {a}‿{b} (essais : {n} encres).', { a: glyphById.get(a)!.name, b: glyphById.get(b)!.name, n: LIGATURE_FORGE_INK });
    status.className = `small ${err ? 'muted' : 'ok-text'}`;
    forge.disabled = !!err;
  };
  const select = (val: string, set: (v: string) => void, label: string) =>
    h(
      'label',
      { class: 'field' },
      h('span', null, label),
      h(
        'select',
        { onchange: (e: Event) => { set((e.target as HTMLSelectElement).value); refresh(); } },
        ...candidates.map((x) => h('option', { value: x.id, selected: x.id === val }, x.name)),
      ),
    );
  const forge = h('button', { class: 'btn primary', type: 'button', onclick: () => { const err = g.forgeLigature(a, b); if (err) app.toast('erreur', err); } }, t('Forger la ligature')) as HTMLButtonElement;
  const body =
    s.rank < LIGATURE_RANK
      ? h('p', { class: 'muted' }, t('Les ligatures s’apprennent au rang {rank}.', { rank: RANKS[LIGATURE_RANK].title }))
      : candidates.length < 2
        ? h('p', { class: 'muted' }, t('Il te faut au moins deux glyphes « étudiés » (hors cœurs) pour les lier.'))
        : h('div', null, h('div', { class: 'row' }, select(a, (v) => (a = v), t('Premier glyphe')), h('span', { 'aria-hidden': 'true' }, '‿'), select(b, (v) => (b = v), t('Second glyphe')), forge), status);
  if (s.rank >= LIGATURE_RANK && candidates.length >= 2) queueMicrotask(refresh);
  return h(
    'div',
    null,
    section(
      t('Forger une ligature'),
      h('p', null, rich(t('Une **ligature** serre deux glyphes dans un seul emplacement de l’anneau. Ils restent voisins l’un de l’autre (leurs harmonies comptent), le premier touche le voisin de gauche et le second celui de droite. Le tracé serré coûte **+1 encre** et **−5 de stabilité** à chaque usage. C’est ainsi qu’un cercle simple peut porter jusqu’à six glyphes.'))),
      body,
    ),
    section(
      t('Tes ligatures ({n})', { n: s.ligatures.length }),
      s.ligatures.length
        ? h('div', { class: 'cards' }, ...s.ligatures.map((l) => {
            const parts = l.split('+');
            return h('article', { class: 'card' }, h('div', { class: 'spell-glyphs' }, ...parts.map((id) => glyphIcon(id, 30))), h('strong', null, parts.map((id) => glyphById.get(id)?.name).join(' ‿ ')), h('p', { class: 'small muted' }, t('Disponible dans la palette de la table à dessin.')));
          }))
        : h('p', { class: 'muted' }, t('Aucune ligature pour le moment.')),
    ),
  );
}

// ─────────── Indices du carnet ───────────
function hintMap(): Map<string, string> {
  const map = new Map<string, string>();
  const rules: ReactionRule[] = [...REACTIONS, ...PUZZLES.flatMap((p) => p.rules ?? [])];
  for (const r of rules) {
    if (!r.discovery || map.has(r.discovery)) continue;
    const els = r.element === '*' ? t('N’importe quel élément') : (Array.isArray(r.element) ? r.element : [r.element]).map((e) => ELEMENTS[e].name).join(t(' ou '));
    const tags = r.requires.map(tagLabel).join(', ');
    const extra = [r.vector ? t('avec {v}', { v: r.vector }) : '', r.form ? t('en {f}', { f: r.form.join('/') }) : '', r.minPower ? t('puissance {n}+', { n: r.minPower }) : ''].filter(Boolean).join(', ');
    map.set(r.discovery, t('{els}{extra} sur quelque chose de {tags}…', { els, extra: extra ? ` (${extra})` : '', tags: tags || t('quelconque') }));
  }
  map.set('Le Premier Interdit', t('Ce qu’il ne faut jamais ancrer…'));
  return map;
}
