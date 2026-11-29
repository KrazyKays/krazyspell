import './styles/main.css';
import { App } from './ui/app';
import { Game, newState } from './core/game';
import { loadState, saveState } from './core/save';
import { h, clear } from './ui/dom';
import { atelierScreen } from './ui/screens/atelier';
import { tableScreen } from './ui/screens/table';
import { grimoireScreen } from './ui/screens/grimoire';
import { leconsScreen, leconScreen } from './ui/screens/lecons';
import { carteScreen, lieuScreen } from './ui/screens/carte';
import { enigmeScreen } from './ui/screens/enigme';
import { duelScreen } from './ui/screens/duel';
import { defisScreen } from './ui/screens/defis';
import { editeurScreen } from './ui/screens/editeur';
import { journalScreen } from './ui/screens/journal';
import { reglagesScreen } from './ui/screens/reglages';
import { glyphIcon } from './ui/glyph';
import type { GameState } from './core/types';

const root = document.getElementById('app')!;

function launch(state: GameState) {
  document.documentElement.classList.toggle('reduced-motion', state.settings.reducedMotion);
  const app = new App(root, new Game(state));
  app.register('atelier', atelierScreen);
  app.register('table', tableScreen);
  app.register('grimoire', grimoireScreen);
  app.register('lecons', leconsScreen);
  app.register('lecon', leconScreen);
  app.register('carte', carteScreen);
  app.register('lieu', lieuScreen);
  app.register('enigme', enigmeScreen);
  app.register('duel', duelScreen);
  app.register('defis', defisScreen);
  app.register('editeur', editeurScreen);
  app.register('journal', journalScreen);
  app.register('reglages', reglagesScreen);
  app.start();
  saveState(state);
  // Accès de débogage / tests e2e
  (window as unknown as { __atelier: App }).__atelier = app;
}

function title() {
  clear(root);
  const saved = loadState();
  const name = h('input', { type: 'text', maxlength: 24, placeholder: 'Ton prénom', 'aria-label': 'Ton prénom', id: 'player-name' }) as HTMLInputElement;
  const start = () => {
    const st = newState(name.value);
    location.hash = '#/atelier';
    launch(st);
  };
  name.addEventListener('keydown', (e) => e.key === 'Enter' && start());
  root.append(
    h(
      'div',
      { class: 'title-screen' },
      h('div', { class: 'title-glyphs', 'aria-hidden': 'true' }, ...['flamme', 'onde', 'souffle', 'seve', 'lueur', 'givre', 'roche'].map((g) => glyphIcon(g, 44))),
      h('h1', null, 'L’Atelier des Sceaux'),
      h('p', { class: 'tagline' }, 'Dans le Val de Vélin, la magie ne se reçoit pas : elle se dessine. Apprends les glyphes, comprends leurs lois, et trace des sorts que personne n’a encore imaginés.'),
      saved
        ? h('div', { class: 'title-actions' }, h('button', { class: 'btn primary big', type: 'button', id: 'continue', onclick: () => launch(saved) }, `Reprendre — ${saved.playerName}, jour ${saved.day}`), h('p', { class: 'muted small' }, 'ou commencer une nouvelle partie :'))
        : null,
      h('div', { class: 'title-new' }, name, h('button', { class: `btn${saved ? '' : ' primary'} big`, type: 'button', id: 'new-game', onclick: () => (saved ? confirm('Une partie existe déjà. La remplacer ?') && start() : start()) }, 'Entrer à l’atelier')),
      h('p', { class: 'muted small credits' }, 'Un RPG éducatif sur la magie dessinée. Sauvegarde automatique dans ce navigateur.'),
    ),
  );
  name.focus();
}

title();
