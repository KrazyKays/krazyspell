/**
 * Éditeur de scènes (jalon 0.4) : composer une énigme avec les objets du Val,
 * la faire vérifier par le solveur, la jouer et la partager.
 */
import type { App, Screen } from '../app';
import { h, clear, put } from '../dom';
import { screenHeader, section } from '../common';
import { ARCHETYPES, archetypeById } from '../../data/archetypes';
import { buildCustomPuzzle, encodePuzzle, type CustomPuzzle } from '../../core/share';
import { solvePuzzle } from '../../core/solver';
import { glyphById } from '../../data/glyphs';
import { tagLabel } from '../sceneView';
import { t } from '../../i18n';

let draft: CustomPuzzle | null = null;

const newDraft = (author: string): CustomPuzzle => ({ id: `perso-${Date.now().toString(36)}`, title: t('Mon énigme'), author, items: [] });

export const editeurScreen: Screen = {
  render(app: App, id?: string) {
    const g = app.game;
    if (id) {
      const existing = g.state.customPuzzles.find((c) => c.id === id);
      if (existing && draft?.id !== id) draft = structuredClone(existing);
    }
    if (!draft || (!id && g.state.customPuzzles.some((c) => c.id === draft!.id))) draft = newDraft(g.state.playerName);
    const d = draft;
    const listHost = h('div', { class: 'editor-items' });
    const verdict = h('div', { class: 'explanation', 'aria-live': 'polite' });

    const title = h('input', { type: 'text', value: d.title, maxlength: 60, 'aria-label': t('Titre de l’énigme'), oninput: (e: Event) => { d.title = (e.target as HTMLInputElement).value; } });
    const archSel = h('select', { 'aria-label': t('Objet à ajouter') }, ...ARCHETYPES.map((a) => h('option', { value: a.id }, `${a.icon} ${a.name}${a.decoy ? t(' (fausse piste)') : ''}`))) as HTMLSelectElement;

    const invalidate = () => {
      d.par = undefined;
      d.budget = undefined;
    };
    const renderItems = () => {
      clear(listHost);
      if (!d.items.length) listHost.append(h('p', { class: 'muted' }, t('Ajoute des objets à la scène, puis choisis pour chacun un objectif (ou aucun : fausse piste).')));
      d.items.forEach((it, i) => {
        const a = archetypeById.get(it.arch)!;
        listHost.append(
          h(
            'div',
            { class: 'editor-item' },
            h('span', { class: 'entity-icon', 'aria-hidden': 'true' }, a.icon),
            h('div', null, h('strong', null, a.name), h('p', { class: 'small muted' }, `${a.tags.map(tagLabel).join(', ')}${a.weight ? ` · ${t('poids {n}', { n: a.weight })}` : ''}`)),
            h(
              'select',
              { 'aria-label': t('Place'), onchange: (e: Event) => { it.zone = (e.target as HTMLSelectElement).value as 'proche' | 'loin'; invalidate(); } },
              h('option', { value: 'proche', selected: it.zone === 'proche' }, t('À portée')),
              h('option', { value: 'loin', selected: it.zone === 'loin' }, t('Au loin')),
            ),
            h(
              'select',
              { 'aria-label': t('Objectif'), onchange: (e: Event) => { const v = (e.target as HTMLSelectElement).value; it.goal = v === '' ? null : Number(v); invalidate(); } },
              h('option', { value: '', selected: it.goal === null }, t('— aucun objectif —')),
              ...a.goals.map((goal, gi) => h('option', { value: String(gi), selected: it.goal === gi }, goal.text)),
            ),
            h('button', { class: 'btn small ghost', type: 'button', 'aria-label': t('Retirer {name}', { name: a.name }), onclick: () => { d.items.splice(i, 1); invalidate(); renderItems(); } }, '✕'),
          ),
        );
      });
    };

    const known = g.knownGlyphs().map((x) => x.id);
    const verify = () => {
      clear(verdict);
      const p = buildCustomPuzzle({ ...d, par: undefined, budget: undefined });
      if (!p.goals.length) {
        put(verdict, h('strong', null, t('Il faut au moins un objectif.')));
        verdict.className = 'explanation ko';
        return false;
      }
      const t0 = performance.now();
      const sol = solvePuzzle(p, known, { maxInk: 40, maxStates: 3000, maxSteps: 6 });
      if (!sol) {
        put(verdict, h('strong', null, t('Le solveur n’a pas trouvé de solution ')), t('avec les glyphes que tu connais (dans ses limites : cercle simple, 6 lancers, 40 encres). Elle est peut-être impossible — ou demande un sceau très inventif.'));
        verdict.className = 'explanation ko';
        return false;
      }
      d.par = sol.ink;
      d.budget = sol.ink + Math.max(4, Math.ceil(sol.ink * 0.5));
      put(
        verdict,
        h('strong', null, t('Faisable : solution optimale en {n} lancer(s) pour {ink} encres. ', { n: sol.steps.length, ink: sol.ink })),
        t('Budget fixé à {budget}. ({states} états explorés en {ms} ms.)', { budget: d.budget, states: sol.explored, ms: Math.round(performance.now() - t0) }),
        h(
          'details',
          null,
          h('summary', null, t('Voir la solution du solveur')),
          h('ol', { class: 'small' }, ...sol.steps.map((st) => ('draft' in st && st.draft ? h('li', null, [st.draft.core, ...st.draft.ring].filter(Boolean).map((x) => x!.split('+').map((y) => glyphById.get(y)?.name).join('‿')).join(' · '), st.target ? ` → ${st.target}` : '') : h('li', null, '…')))),
        ),
      );
      verdict.className = 'explanation ok';
      return true;
    };

    renderItems();
    return h(
      'div',
      { class: 'editor' },
      screenHeader(t('Éditeur de scènes'), t('Compose une énigme avec les objets du Val. Le solveur vérifie qu’elle est faisable et calcule sa solution la plus élégante.')),
      section(
        t('La scène'),
        h('label', { class: 'field grow' }, h('span', null, t('Titre')), title),
        h('div', { class: 'row' }, archSel, h('button', { class: 'btn', type: 'button', onclick: () => { const a = archetypeById.get(archSel.value)!; if (d.items.length >= 8) return app.toast('erreur', t('Huit objets au plus.')); d.items.push({ arch: a.id, zone: a.zones[0], goal: a.goals.length ? 0 : null }); invalidate(); renderItems(); } }, t('Ajouter l’objet'))),
        listHost,
      ),
      section(
        t('Vérifier, enregistrer, partager'),
        h(
          'div',
          { class: 'row' },
          h('button', { class: 'btn', type: 'button', onclick: verify }, t('Vérifier avec le solveur')),
          h('button', { class: 'btn primary', type: 'button', onclick: () => { if (!d.par && !verify()) { app.toast('erreur', t('Enregistrée sans preuve de faisabilité.')); } g.saveCustomPuzzle(structuredClone(d)); app.toast('quete', t('Énigme enregistrée.')); } }, t('Enregistrer')),
          h('button', { class: 'btn', type: 'button', onclick: () => { g.saveCustomPuzzle(structuredClone(d)); app.go('enigme', d.id); } }, t('Enregistrer et jouer')),
          h('button', { class: 'btn ghost', type: 'button', onclick: () => { const code = encodePuzzle(d); navigator.clipboard?.writeText(code); app.modal(t('Code de l’énigme'), h('textarea', { class: 'code', rows: 3, readonly: true }, code)); } }, t('Code de partage')),
          h('a', { class: 'btn ghost', href: '#/defis' }, t('Retour aux défis')),
        ),
        verdict,
      ),
    );
  },
};
