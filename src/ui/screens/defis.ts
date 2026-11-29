/**
 * Défis (jalon 0.4) : défi du jour commun, énigmes générées, énigmes faites main.
 */
import type { App, Screen } from '../app';
import { h, clear, put } from '../dom';
import { screenHeader, section } from '../common';
import { localDate, frenchDate } from '../../core/generator';
import { DAILY_TIERS } from '../../data/archetypes';
import { decodePuzzle, encodePuzzle } from '../../core/share';
import { t } from '../../i18n';

const copy = (app: App, text: string, what: string) => {
  navigator.clipboard?.writeText(text).then(
    () => app.toast('info', t('{what} copié.', { what })),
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
    const tierName = DAILY_TIERS.find((d) => d.id === tier)?.name;

    // ─── Défi du jour (généré hors du rendu pour ne pas figer l’écran) ───
    const dailyHost = h('div', { class: 'daily' });
    if (!tier) {
      put(dailyHost, h('p', { class: 'muted' }, t('Le défi du jour s’ouvre quand tu connais tous les glyphes du palier « Apprenti·e » (leçons des rangs 0 et 1).')));
    } else {
      put(dailyHost, h('p', { class: 'muted' }, t('Le Val prépare le défi du jour…')));
      setTimeout(() => {
        const p = g.dailyPuzzle(today, tier);
        clear(dailyHost);
        if (!p) {
          put(dailyHost, h('p', { class: 'muted' }, t('Aucun défi n’a pu être tracé aujourd’hui.')));
          return;
        }
        const rec = s.dailyRecords[today];
        put(
          dailyHost,
          h('h3', null, p.title),
          h('p', { class: 'small muted' }, t('Palier {tier} · identique pour tous les joueurs de ce palier aujourd’hui · élégance : {n} encres', { tier: tierName ?? '', n: p.parInk })),
          h('ul', { class: 'goals' }, ...p.goals.map((goal) => h('li', null, '○ ', goal.text))),
          rec
            ? h('p', { class: 'reward' }, t('Relevé : {stars} — {ink} encres en {casts} lancers (élégance {pct} %).', { stars: '★'.repeat(rec.stars) + '☆'.repeat(3 - rec.stars), ink: rec.ink, casts: rec.casts, pct: Math.round((rec.par / Math.max(1, rec.ink)) * 100) }))
            : h('p', { class: 'reward' }, t('Première réussite du jour : 15 savoir et 6 encres.')),
          h('a', { class: 'btn primary', href: `#/enigme/${p.id}` }, rec ? t('Améliorer mon score') : t('Relever le défi')),
          h('p', { class: 'small muted' }, t('Série en cours : {n} jour(s).', { n: g.dailyStreak(today) })),
        );
      }, 30);
    }

    // ─── Classement personnel ───
    const records = Object.entries(s.dailyRecords).sort((a, b) => b[0].localeCompare(a[0]));
    const board = records.length
      ? h(
          'table',
          { class: 'records' },
          h('thead', null, h('tr', null, h('th', null, t('Jour')), h('th', null, t('Palier')), h('th', null, t('Étoiles')), h('th', null, t('Encre')), h('th', null, t('Élégance')))),
          h(
            'tbody',
            null,
            ...records.slice(0, 30).map(([date, r]) =>
              h(
                'tr',
                { class: date === today ? 'today' : '' },
                h('td', null, frenchDate(date)),
                h('td', null, DAILY_TIERS.find((d) => d.id === r.tier)?.name ?? '?'),
                h('td', null, '★'.repeat(r.stars)),
                h('td', null, t('{ink} (par {par})', { ink: r.ink, par: r.par })),
                h('td', null, `${Math.round((r.par / Math.max(1, r.ink)) * 100)} %`),
              ),
            ),
          ),
        )
      : h('p', { class: 'muted' }, t('Aucun défi relevé pour l’instant.'));

    // ─── Énigmes générées ───
    const seedInput = h('input', { type: 'text', maxlength: 24, placeholder: t('Graine (ex. « héron »)'), 'aria-label': t('Graine d’énigme') }) as HTMLInputElement;
    const random = section(
      t('Énigmes du Val (générées)'),
      h('p', { class: 'muted small' }, t('Le générateur assemble des objets du Val et ne garde que les énigmes dont le solveur a prouvé la faisabilité. Une même graine donne toujours la même énigme : partage-la avec d’autres joueurs.')),
      tier
        ? h(
            'div',
            { class: 'row' },
            seedInput,
            h('button', { class: 'btn', type: 'button', onclick: () => app.go('enigme', `aleatoire-${(seedInput.value.trim() || 'val').toLowerCase().replace(/[^a-z0-9àâçéèêëîïôûùüÿœ-]/gi, '')}`) }, t('Générer')),
            h('button', { class: 'btn primary', type: 'button', onclick: () => app.go('enigme', `aleatoire-${Math.floor(Math.random() * 1e6).toString(36)}`) }, t('Au hasard')),
          )
        : h('p', { class: 'muted' }, t('Accessible au palier Apprenti·e.')),
    );

    // ─── Énigmes faites main ───
    const importArea = h('textarea', { class: 'code', rows: 2, placeholder: t('Colle un code ENIGME-…'), 'aria-label': t('Importer une énigme') }) as HTMLTextAreaElement;
    const custom = section(
      t('Énigmes faites main'),
      h('p', { class: 'muted small' }, t('Crée tes propres scènes dans l’éditeur, vérifie-les avec le solveur, puis partage-les par code.')),
      h('a', { class: 'btn primary', href: '#/editeur' }, t('Ouvrir l’éditeur de scènes')),
      s.customPuzzles.length
        ? h(
            'div',
            { class: 'cards' },
            ...s.customPuzzles.map((cp) =>
              h(
                'article',
                { class: 'card' },
                h('header', null, h('strong', null, cp.title), cp.author ? h('span', { class: 'muted small' }, t('par {author}', { author: cp.author })) : null),
                h('p', { class: 'small' }, `${t('{n} objet(s), {goals} objectif(s)', { n: cp.items.length, goals: cp.items.filter((i) => i.goal !== null).length })}${cp.par ? t(' · élégance {n} encres', { n: cp.par }) : t(' · non vérifiée')}`),
                h(
                  'div',
                  { class: 'row' },
                  h('a', { class: 'btn small primary', href: `#/enigme/${cp.id}` }, t('Jouer')),
                  h('a', { class: 'btn small', href: `#/editeur/${cp.id}` }, t('Modifier')),
                  h('button', { class: 'btn small ghost', type: 'button', onclick: () => copy(app, encodePuzzle(cp), t('Code de l’énigme')) }, t('Copier le code')),
                  h('button', { class: 'btn small ghost', type: 'button', onclick: () => app.modal(t('Supprimer cette énigme ?'), h('p', null, cp.title), [{ label: t('Annuler'), primary: true }, { label: t('Supprimer'), onClick: () => g.deleteCustomPuzzle(cp.id) }]) }, t('Supprimer')),
                ),
              ),
            ),
          )
        : null,
      h('h3', null, t('Importer une énigme')),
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
              app.toast('quete', t('Énigme « {title} » ajoutée.', { title: p.title }));
            } catch (e) {
              app.toast('erreur', (e as Error).message);
            }
          },
        },
        t('Importer'),
      ),
    );

    return h(
      'div',
      { class: 'defis' },
      screenHeader(t('Défis'), t('Chaque jour une nouvelle énigme, commune à tous ; des énigmes générées à l’infini ; et les tiennes.')),
      h('div', { class: 'grid-2' }, section(t('Défi du jour'), dailyHost), section(t('Ton classement d’élégance'), board)),
      random,
      custom,
    );
  },
};
