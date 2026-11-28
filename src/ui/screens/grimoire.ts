import type { App, Screen } from '../app';
import { h, rich } from '../dom';
import { screenHeader, section } from '../common';
import { glyphIcon, FAMILY_NAMES } from '../glyph';
import { openInTable } from './table';
import { GLYPHS, CIRCLES, INKS } from '../../data/glyphs';
import { ELEMENTS, FUSIONS, INVERSIONS } from '../../data/elements';
import { LORE } from '../../data/lore';
import { REACTIONS } from '../../data/reactions';
import { PUZZLES } from '../../data/puzzles';
import { LEVEL_THRESHOLDS } from '../../core/game';
import { describeEffect, STABLE_THRESHOLD, FAIL_THRESHOLD, HARMONY_BONUS, CONFLICT_PENALTY, CORE_HARMONY_BONUS, CORE_TENSION_PENALTY } from '../../core/spell';
import type { Element } from '../../core/types';

const TABS = [
  { id: 'glyphes', label: 'Glyphes' },
  { id: 'sorts', label: 'Mes sorts' },
  { id: 'carnet', label: 'Carnet d’expériences' },
  { id: 'regles', label: 'Lire un sceau' },
  { id: 'codex', label: 'Codex' },
];

const LEVEL_NAMES = ['inconnu', 'appris', 'étudié', 'maîtrisé'];

export const grimoireScreen: Screen = {
  live: true,
  render(app: App, tab = 'glyphes') {
    const nav = h(
      'div',
      { class: 'tabs', role: 'tablist' },
      ...TABS.map((t) => h('a', { href: `#/grimoire/${t.id}`, role: 'tab', class: `tab${t.id === tab ? ' active' : ''}`, 'aria-selected': t.id === tab ? 'true' : 'false' }, t.label)),
    );
    const body =
      tab === 'sorts' ? spells(app) : tab === 'carnet' ? carnet(app) : tab === 'regles' ? rules(app) : tab === 'codex' ? codex(app) : glyphs(app);
    return h('div', { class: 'grimoire' }, screenHeader('Grimoire', 'Tout ce que tu as appris, compris et inventé.'), nav, body);
  },
};

function glyphs(app: App) {
  const g = app.game;
  return h(
    'div',
    null,
    ...(['coeur', 'forme', 'vecteur', 'modulateur'] as const).map((fam) =>
      section(
        FAMILY_NAMES[fam],
        h(
          'div',
          { class: 'glyph-cards' },
          ...GLYPHS.filter((x) => x.family === fam).map((gl) => {
            const lvl = g.state.glyphs[gl.id] ?? 0;
            if (!lvl)
              return h('article', { class: 'glyph-card unknown' }, h('div', { class: 'gc-icon' }, glyphIcon(gl.id, 56, 'var(--line-soft)')), h('div', { class: 'gc-body' }, h('strong', null, '???'), h('p', { class: 'small muted' }, `Rang ${gl.rank}. Un glyphe que tu n’as pas encore appris.`)));
            const uses = g.state.glyphUses[gl.id] ?? 0;
            const next = LEVEL_THRESHOLDS[lvl + 1];
            return h(
              'article',
              { class: `glyph-card lvl-${lvl}` },
              h('div', { class: 'gc-icon' }, glyphIcon(gl.id, 56)),
              h('div', { class: 'gc-body' },
                h('h3', null, gl.name, ' ', h('span', { class: 'rune' }, gl.runeName)),
                h('p', { class: 'small muted' }, `${LEVEL_NAMES[lvl]} · ${uses} lancer${uses > 1 ? 's' : ''}${next ? ` (prochain niveau à ${next})` : ''}`),
                h('p', null, gl.summary),
                h('p', { class: 'small' }, `Encre ${gl.ink} · Stabilité ${gl.stability >= 0 ? '+' : ''}${gl.stability}${gl.power ? ` · Puissance ${gl.power > 0 ? '+' : ''}${gl.power}` : ''}`),
                h('ol', { class: 'props' }, ...gl.properties.map((p, i) => h('li', { class: i < lvl ? '' : 'veiled' }, i < lvl ? p : `??? (se révèle au niveau « ${LEVEL_NAMES[i + 1]} »)`))),
                gl.harmonies?.length ? h('p', { class: 'small' }, h('span', { class: 'harm' }, 'Harmonies : '), gl.harmonies.map((x) => (g.knows(x) ? GLYPHS.find((y) => y.id === x)?.name : '?')).join(', ')) : null,
                gl.conflicts?.length ? h('p', { class: 'small' }, h('span', { class: 'conf' }, 'Conflits : '), gl.conflicts.map((x) => (g.knows(x) ? GLYPHS.find((y) => y.id === x)?.name : '?')).join(', ')) : null,
                h('p', { class: 'lore small' }, rich(gl.lore)),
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
  if (!g.state.spells.length)
    return section('Mes sorts', h('p', { class: 'muted' }, 'Aucun sort consigné. À la table à dessin, « Consigner au grimoire » garde un sceau pour plus tard.'));
  return section(
    'Mes sorts',
    h(
      'div',
      { class: 'cards' },
      ...g.state.spells.map((sp) => {
        const eff = g.read(sp.draft);
        return h(
          'article',
          { class: 'card spell' },
          h('header', null, h('strong', null, sp.name), h('span', { class: 'muted small' }, `jour ${sp.createdDay}`)),
          h('div', { class: 'spell-glyphs' }, ...[sp.draft.core, ...sp.draft.ring].filter(Boolean).map((id) => glyphIcon(id!, 26))),
          h('p', { class: 'small' }, describeEffect(eff)),
          h('p', { class: 'small muted' }, `Stabilité ${eff.stability} · Encre ${eff.inkCost}`),
          h(
            'div',
            { class: 'row' },
            h('button', { class: 'btn small primary', type: 'button', onclick: () => openInTable(app, sp.draft) }, 'Ouvrir à la table'),
            h('button', { class: 'btn small ghost', type: 'button', onclick: () => { const n = prompt('Nouveau nom :', sp.name); if (n) g.renameSpell(sp.id, n); } }, 'Renommer'),
            h('button', { class: 'btn small ghost', type: 'button', onclick: () => app.modal('Effacer ce sort ?', h('p', null, sp.name), [{ label: 'Annuler', primary: true }, { label: 'Effacer', onClick: () => g.deleteSpell(sp.id) }]) }, 'Effacer'),
          ),
        );
      }),
    ),
  );
}

function carnet(app: App) {
  const g = app.game;
  const all = new Set<string>();
  for (const r of REACTIONS) if (r.discovery) all.add(r.discovery);
  for (const p of PUZZLES) for (const r of p.rules ?? []) if (r.discovery) all.add(r.discovery);
  all.add('Le Premier Interdit');
  const found = g.state.discoveries;
  const knownElements = new Set(g.state.signatures.map((sig) => sig.split('|')[0]));
  const fusions = Object.entries(FUSIONS);
  return h(
    'div',
    null,
    section(
      `Réactions découvertes (${found.length} / ${all.size})`,
      h('p', { class: 'muted small' }, 'Chaque réaction observée pour la première fois rapporte du savoir. Le banc d’essai de la table à dessin est fait pour ça.'),
      h('ul', { class: 'discoveries' }, ...[...all].map((d) => h('li', { class: found.includes(d) ? 'found' : 'veiled' }, found.includes(d) ? d : '· · ·'))),
    ),
    section(
      `Sorts distincts lancés : ${g.state.signatures.length}`,
      h('p', { class: 'muted small' }, 'Un sort est « distinct » par sa nature (élément, forme, vecteurs, durée, ancrage…), pas par sa puissance.'),
    ),
    section(
      'Fusions',
      h(
        'table',
        { class: 'fusions' },
        h('tbody', null, ...fusions.map(([k, res]) => {
          const [a, b] = k.split('+') as Element[];
          const seen = knownElements.has(res);
          return h('tr', null, h('td', null, ELEMENTS[a].name), h('td', null, '+'), h('td', null, ELEMENTS[b].name), h('td', null, '→'), h('td', { class: seen ? '' : 'veiled' }, seen ? ELEMENTS[res].name : '? (à découvrir)'));
        })),
      ),
      h('p', { class: 'small muted' }, 'Particularité : Eau + Vent sous Spirale donne une Tempête plutôt qu’une Brume.'),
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
      'Anatomie d’un sceau',
      h('p', null, rich('Un sceau est un **cercle fermé**. Au **centre**, un glyphe-cœur donne l’élément. Dans l’**anneau**, dans l’ordre des aiguilles d’une montre, les autres glyphes : une **forme** (au plus une), des **vecteurs**, des **modulateurs**. Sans forme, le sceau n’agit qu’au **contact**.')),
    ),
    section(
      'Stabilité',
      h('ul', null,
        h('li', null, `On part de la stabilité du cercle (${CIRCLES.map((c) => `${c.name.toLowerCase()} ${c.baseStability}`).join(', ')}), on ajoute celle de l’encre et de chaque glyphe.`),
        h('li', null, `Deux glyphes voisins dans l’anneau en harmonie : +${HARMONY_BONUS}. En conflit : −${CONFLICT_PENALTY}. Un emplacement vide rompt le voisinage.`),
        h('li', null, `Le cœur « voit » tout l’anneau : harmonie avec le cœur +${CORE_HARMONY_BONUS}, tension −${CORE_TENSION_PENALTY}.`),
        h('li', null, 'Contradictions : Amplification + Atténuation (−10), Persistance + Éphémère (−10), Élan + Attraction (−10, les deux s’annulent).'),
        h('li', null, 'Amplifications empilées : −10 par Amplification supplémentaire. Autre modulateur ou vecteur en double : −5.'),
        h('li', null, 'L’Équilibre divise par deux toutes les pénalités de conflit et de tension.'),
        h('li', null, `Résultat : stable à ${STABLE_THRESHOLD} et plus ; instable de ${FAIL_THRESHOLD} à ${STABLE_THRESHOLD - 1} (−1 de puissance) ; rupture en dessous de ${FAIL_THRESHOLD} (l’encre est perdue).`),
      ),
    ),
    section(
      'Erreurs fatales',
      h('ul', null,
        h('li', null, 'Deux formes dans un même sceau : formes rivales.'),
        h('li', null, 'Un second cœur dans l’anneau sans Liaison ; ou plus de deux cœurs.'),
      ),
    ),
    section(
      'Puissance, durée, encre',
      h('ul', null,
        h('li', null, 'Puissance = cœur + cercle + encre + modulateurs (Amplification +2, Atténuation −1, Spirale +1, Liaison +1, Sphère et Courant −1). Minimum 1.'),
        h('li', null, 'Durée brève par défaut ; Éphémère → instantanée ; Persistance ou Ancrage → durable ; Persistance + Ancrage → permanente ; le Courant est au moins durable.'),
        h('li', null, `Encre = somme des coûts des glyphes × multiplicateur du cercle (${CIRCLES.map((c) => `×${c.inkMultiplier}`).join(', ')}), arrondi au-dessus. Un glyphe maîtrisé coûte 1 de moins.`),
        h('li', null, `Encres : ${INKS.map((i) => `${i.name} (${i.power ? `puissance ${i.power > 0 ? '+' : ''}${i.power}, ` : ''}stabilité ${i.stability >= 0 ? '+' : ''}${i.stability})`).join(' ; ')}.`),
      ),
    ),
    g.knows('inversion')
      ? section('Inversions', h('ul', null, ...inv.map(([a, b]) => h('li', null, `${ELEMENTS[a as Element].name} ↔ ${ELEMENTS[b as Element].name}`))), h('p', { class: 'small muted' }, 'L’inversion agit sur le cœur central avant toute fusion.'))
      : null,
    section('Cibles', h('ul', null,
      h('li', null, 'Contact : une cible à portée de main.'),
      h('li', null, 'Rayon, Rempart, Courant : une cible, proche ou lointaine.'),
      h('li', null, 'Sphère : toutes les cibles à portée de main, en même temps.'),
      h('li', null, 'Miroir : toi-même.'),
      h('li', null, 'Les vecteurs déplacent une cible si la puissance égale ou dépasse son poids.'),
    )),
  );
}

function codex(app: App) {
  const g = app.game;
  const cats = ['monde', 'histoire', 'magie', 'personnages', 'lieux', 'interdits'] as const;
  const names: Record<string, string> = { monde: 'Le monde', histoire: 'Histoire', magie: 'Magie', personnages: 'Personnages', lieux: 'Lieux', interdits: 'Les Interdits' };
  const known = LORE.filter((l) => g.state.lore.includes(l.id));
  return h(
    'div',
    null,
    h('p', { class: 'muted' }, `${known.length} / ${LORE.length} pages découvertes.`),
    ...cats.map((c) => {
      const list = known.filter((l) => l.category === c);
      if (!list.length) return null;
      return section(names[c], ...list.map((l) => h('details', { class: 'lore-entry' }, h('summary', null, l.title), h('div', null, rich(app.fill(l.text))))));
    }),
  );
}
