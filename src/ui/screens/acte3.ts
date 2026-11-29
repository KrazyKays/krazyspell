/**
 * Acte 3 (jalon 0.5) : le choix des sept mains et le tracé du sceau final.
 */
import type { App, Screen } from '../app';
import { h, clear, put, rich } from '../dom';
import { screenHeader, section } from '../common';
import { SealEditor } from '../sealEditor';
import { CHARACTERS } from '../../data/characters';
import { HAND_CANDIDATES, HANDS_COUNT, PACT_REQUIREMENT, readPact } from '../../core/pact';

const charById = new Map(CHARACTERS.map((c) => [c.id, c]));
let picked: string[] | null = null;

export const mainsScreen: Screen = {
  render(app: App) {
    const g = app.game;
    if (!g.hasFlag('chapitre-8'))
      return h('div', { class: 'panel' }, 'Il n’est pas encore temps de choisir les sept mains. ', h('a', { href: '#/journal' }, 'Retour au journal'));
    const locked = g.hasFlag('sceau-final-trace');
    picked ??= g.state.hands.length ? [...g.state.hands] : [];
    const host = h('div', { class: 'hands' });
    const status = h('p', { class: 'small', 'aria-live': 'polite' });
    const confirmBtn = h('button', { class: 'btn primary', type: 'button' }, 'Confirmer les sept mains') as HTMLButtonElement;
    const render = () => {
      clear(host);
      for (const id of HAND_CANDIDATES) {
        const c = charById.get(id);
        const on = picked!.includes(id);
        host.append(
          h(
            'button',
            {
              class: 'hand',
              type: 'button',
              'aria-pressed': on ? 'true' : 'false',
              disabled: locked,
              onclick: () => {
                picked = on ? picked!.filter((x) => x !== id) : picked!.length < HANDS_COUNT ? [...picked!, id] : picked!;
                if (!on && picked!.length >= HANDS_COUNT && !picked!.includes(id)) app.toast('erreur', `Sept mains, pas une de plus : retire d’abord quelqu’un.`);
                render();
              },
            },
            h('strong', { style: c ? `color:${c.color}` : '' }, c?.name ?? id),
            h('span', { class: 'small muted' }, c?.title ?? ''),
            h('span', { class: 'small' }, on ? '✔ Tracera avec toi' : 'Restera en arrière'),
          ),
        );
      }
      const left = HAND_CANDIDATES.filter((x) => !picked!.includes(x));
      status.textContent =
        picked!.length === HANDS_COUNT
          ? `${charById.get(left[0])?.name ?? left[0]} restera en arrière. Ce choix comptera.`
          : `${picked!.length} / ${HANDS_COUNT} mains choisies.`;
      confirmBtn.disabled = locked || picked!.length !== HANDS_COUNT;
    };
    confirmBtn.onclick = () => {
      const err = g.setHands(picked!);
      if (err) app.toast('erreur', err);
      else app.toast('quete', 'Les sept mains sont choisies.');
    };
    render();
    return h(
      'div',
      null,
      screenHeader('Les sept mains', 'Défaire le premier sceau, trait par trait, demande sept scribes. Ils sont huit à vouloir venir.'),
      section(
        locked ? 'Les sept mains ont tracé' : 'Qui tracera avec toi ?',
        h('p', null, rich('Choisis **sept** personnes. Celle que tu laisses ne sera pas oubliée : elle aura, elle aussi, sa place dans ce qui suivra.')),
        host,
        status,
        locked ? null : h('div', { class: 'row' }, confirmBtn),
      ),
    );
  },
};

export const pacteScreen: Screen = {
  render(app: App) {
    const g = app.game;
    const ready = g.hasFlag('sept-mains') && g.state.lessonsDone.includes('l-pacte');
    if (!ready)
      return h(
        'div',
        { class: 'panel' },
        'Le sceau final ne se trace qu’à la Source, une fois les sept mains réunies et la leçon du pacte suivie. ',
        h('a', { href: '#/journal' }, 'Retour au journal'),
      );
    if (g.hasFlag('sceau-final-trace'))
      return h(
        'div',
        { class: 'panel' },
        h('p', null, 'Le sceau final est tracé. Ce qui est fait est fait.'),
        g.state.ending ? h('button', { class: 'btn', type: 'button', onclick: () => app.playEpilogue() }, 'Relire l’épilogue') : null,
      );
    const reading = h('div', { class: 'pact-reading', 'aria-live': 'polite' });
    let editor: SealEditor;
    const renderReading = () => {
      clear(reading);
      const r = readPact(editor.draft, editor.effect());
      reading.className = `pact-reading ${r.kind ?? ''}`;
      if (r.kind === 'pacte') put(reading, h('strong', null, 'Un pacte consenti. '), 'Le Dormeur pourra répondre — ou refuser. C’est tout le sens du Seuil.');
      else if (r.kind === 'ancrage') put(reading, h('strong', null, 'Ce n’est pas un pacte : c’est un second ancrage. '), 'Tu referais la faute des sept fondateurs pour gagner un siècle.');
      else if (r.kind === 'effacement') put(reading, h('strong', null, 'Ce n’est pas un pacte : c’est un effacement. '), 'Tu retournerais le premier sceau sans rien proposer à la place, comme les Ratureurs.');
      else put(reading, h('strong', null, 'Pas encore un pacte : '), h('ul', null, ...r.missing.map((m) => h('li', null, m))));
    };
    editor = new SealEditor({
      app,
      draft: { circle: 'etoile', core: null, ring: Array(7).fill(null), ink: 'commune' },
      requirement: PACT_REQUIREMENT,
      castLabel: 'Tracer le sceau final',
      onCast: (draft) => {
        const r = readPact(draft, g.read(draft, true));
        if (!r.kind) {
          app.toast('erreur', 'Ce sceau n’est ni un pacte, ni un ancrage, ni un effacement : il ne fera rien du premier sceau.');
          return;
        }
        const label = r.kind === 'pacte' ? 'un pacte consenti' : r.kind === 'ancrage' ? 'un second ancrage' : 'un effacement';
        app.modal(
          'Tracer le sceau final ?',
          h('p', null, rich(`Tu t’apprêtes à tracer **${label}**. Ce geste est définitif : il décidera de la fin de l’histoire.`)),
          [
            { label: 'Pas encore', primary: true },
            {
              label: 'Tracer',
              onClick: () => {
                const res = g.traceFinalSeal(draft);
                if (res.error) app.toast('erreur', res.error);
              },
            },
          ],
        );
      },
    });
    for (const ev of ['click', 'change', 'drop', 'keyup']) editor.el.addEventListener(ev, () => setTimeout(renderReading, 0));
    renderReading();
    return h(
      'div',
      null,
      screenHeader('Le sceau final', 'À la Source, devant le premier sceau usé jusqu’à la trame. Sept mains attendent ton tracé.'),
      section(
        'Ce que tu traces',
        h('p', null, rich('Le pacte consenti demande à être **lu par celui à qui on le propose** : un Écho pour demander, un Seuil pour qu’il puisse refuser, un Miroir pour répondre plutôt qu’ordonner, l’Équilibre, et le Temps d’un réveil plutôt que d’une crue. Mais rien ne t’empêche de tracer autre chose.')),
        reading,
      ),
      editor.el,
    );
  },
};
