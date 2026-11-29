/**
 * Défis (jalon 0.4) : défi du jour commun, énigmes générées, énigmes faites main.
 */
import type { App, Screen } from '../app';
import { h, clear, put } from '../dom';
import { screenHeader, section } from '../common';
import { localDate, frenchDate } from '../../core/generator';
import { DAILY_TIERS } from '../../data/archetypes';
import { decodePuzzle, encodePuzzle } from '../../core/share';

const copy = (app: App, text: string, what: string) => {
  navigator.clipboard?.writeText(text).then(
    () => app.toast('info', `${what} copié.`),
    () => app.modal(what, h('textarea', { class: 'code', rows: 3, readonly: true }, text)),
  );
  if (!navigator.clipboard) app.modal(what, h('textarea', { class: 'code', rows: 3, readonly: true }, text));
};

export const defisScreen: Screen = {
  live: true,
  render(app: App) {
    const g = app.game;
    const s = g.state;
    const today = localDate();
    const tier = g.dailyTier();
    const tierName = DAILY_TIERS.find((t) => t.id === tier)?.name;

    // ─── Défi du jour (généré hors du rendu pour ne pas figer l’écran) ───
    const dailyHost = h('div', { class: 'daily' });
    if (!tier) {
      put(dailyHost, h('p', { class: 'muted' }, 'Le défi du jour s’ouvre quand tu connais tous les glyphes du palier « Apprenti·e » (leçons des rangs 0 et 1).'));
    } else {
      put(dailyHost, h('p', { class: 'muted' }, 'Le Val prépare le défi du jour…'));
      setTimeout(() => {
        const p = g.dailyPuzzle(today, tier);
        clear(dailyHost);
        if (!p) {
          put(dailyHost, h('p', { class: 'muted' }, 'Aucun défi n’a pu être tracé aujourd’hui.'));
          return;
        }
        const rec = s.dailyRecords[today];
        put(
          dailyHost,
          h('h3', null, p.title),
          h('p', { class: 'small muted' }, `Palier ${tierName} · identique pour tous les joueurs de ce palier aujourd’hui · élégance : ${p.parInk} encres`),
          h('ul', { class: 'goals' }, ...p.goals.map((goal) => h('li', null, '○ ', goal.text))),
          rec
            ? h('p', { class: 'reward' }, `Relevé : ${'★'.repeat(rec.stars)}${'☆'.repeat(3 - rec.stars)} — ${rec.ink} encres en ${rec.casts} lancers (élégance ${Math.round((rec.par / Math.max(1, rec.ink)) * 100)} %).`)
            : h('p', { class: 'reward' }, 'Première réussite du jour : 15 savoir et 6 encres.'),
          h('a', { class: 'btn primary', href: `#/enigme/${p.id}` }, rec ? 'Améliorer mon score' : 'Relever le défi'),
          h('p', { class: 'small muted' }, `Série en cours : ${g.dailyStreak(today)} jour(s).`),
        );
      }, 30);
    }

    // ─── Classement personnel ───
    const records = Object.entries(s.dailyRecords).sort((a, b) => b[0].localeCompare(a[0]));
    const board = records.length
      ? h(
          'table',
          { class: 'records' },
          h('thead', null, h('tr', null, h('th', null, 'Jour'), h('th', null, 'Palier'), h('th', null, 'Étoiles'), h('th', null, 'Encre'), h('th', null, 'Élégance'))),
          h(
            'tbody',
            null,
            ...records.slice(0, 30).map(([date, r]) =>
              h(
                'tr',
                { class: date === today ? 'today' : '' },
                h('td', null, frenchDate(date)),
                h('td', null, DAILY_TIERS.find((t) => t.id === r.tier)?.name ?? '?'),
                h('td', null, '★'.repeat(r.stars)),
                h('td', null, `${r.ink} (par ${r.par})`),
                h('td', null, `${Math.round((r.par / Math.max(1, r.ink)) * 100)} %`),
              ),
            ),
          ),
        )
      : h('p', { class: 'muted' }, 'Aucun défi relevé pour l’instant.');

    // ─── Énigmes générées ───
    const seedInput = h('input', { type: 'text', maxlength: 24, placeholder: 'Graine (ex. « héron »)', 'aria-label': 'Graine d’énigme' }) as HTMLInputElement;
    const random = section(
      'Énigmes du Val (générées)',
      h('p', { class: 'muted small' }, 'Le générateur assemble des objets du Val et ne garde que les énigmes dont le solveur a prouvé la faisabilité. Une même graine donne toujours la même énigme : partage-la avec d’autres joueurs.'),
      tier
        ? h(
            'div',
            { class: 'row' },
            seedInput,
            h('button', { class: 'btn', type: 'button', onclick: () => app.go('enigme', `aleatoire-${(seedInput.value.trim() || 'val').toLowerCase().replace(/[^a-z0-9àâçéèêëîïôûùüÿœ-]/gi, '')}`) }, 'Générer'),
            h('button', { class: 'btn primary', type: 'button', onclick: () => app.go('enigme', `aleatoire-${Math.floor(Math.random() * 1e6).toString(36)}`) }, 'Au hasard'),
          )
        : h('p', { class: 'muted' }, 'Accessible au palier Apprenti·e.'),
    );

    // ─── Énigmes faites main ───
    const importArea = h('textarea', { class: 'code', rows: 2, placeholder: 'Colle un code ENIGME-…', 'aria-label': 'Importer une énigme' }) as HTMLTextAreaElement;
    const custom = section(
      'Énigmes faites main',
      h('p', { class: 'muted small' }, 'Crée tes propres scènes dans l’éditeur, vérifie-les avec le solveur, puis partage-les par code.'),
      h('a', { class: 'btn primary', href: '#/editeur' }, 'Ouvrir l’éditeur de scènes'),
      s.customPuzzles.length
        ? h(
            'div',
            { class: 'cards' },
            ...s.customPuzzles.map((cp) =>
              h(
                'article',
                { class: 'card' },
                h('header', null, h('strong', null, cp.title), cp.author ? h('span', { class: 'muted small' }, `par ${cp.author}`) : null),
                h('p', { class: 'small' }, `${cp.items.length} objet(s), ${cp.items.filter((i) => i.goal !== null).length} objectif(s)${cp.par ? ` · élégance ${cp.par} encres` : ' · non vérifiée'}`),
                h(
                  'div',
                  { class: 'row' },
                  h('a', { class: 'btn small primary', href: `#/enigme/${cp.id}` }, 'Jouer'),
                  h('a', { class: 'btn small', href: `#/editeur/${cp.id}` }, 'Modifier'),
                  h('button', { class: 'btn small ghost', type: 'button', onclick: () => copy(app, encodePuzzle(cp), 'Code de l’énigme') }, 'Copier le code'),
                  h('button', { class: 'btn small ghost', type: 'button', onclick: () => app.modal('Supprimer cette énigme ?', h('p', null, cp.title), [{ label: 'Annuler', primary: true }, { label: 'Supprimer', onClick: () => g.deleteCustomPuzzle(cp.id) }]) }, 'Supprimer'),
                ),
              ),
            ),
          )
        : null,
      h('h3', null, 'Importer une énigme'),
      importArea,
      h(
        'button',
        {
          class: 'btn',
          type: 'button',
          onclick: () => {
            try {
              const p = decodePuzzle(importArea.value);
              g.saveCustomPuzzle(p);
              app.toast('quete', `Énigme « ${p.title} » ajoutée.`);
            } catch (e) {
              app.toast('erreur', (e as Error).message);
            }
          },
        },
        'Importer',
      ),
    );

    return h(
      'div',
      { class: 'defis' },
      screenHeader('Défis', 'Chaque jour une nouvelle énigme, commune à tous ; des énigmes générées à l’infini ; et les tiennes.'),
      h('div', { class: 'grid-2' }, section('Défi du jour', dailyHost), section('Ton classement d’élégance', board)),
      random,
      custom,
    );
  },
};
