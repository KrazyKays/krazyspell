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
import { mainsScreen, pacteScreen } from './ui/screens/acte3';
import { journalScreen } from './ui/screens/journal';
import { reglagesScreen } from './ui/screens/reglages';
import { glyphIcon } from './ui/glyph';
import type { GameState } from './core/types';
import { audio } from './ui/audio';
import { applySettings } from './ui/settings';
import { applyLanguage, t, lang } from './i18n';

const root = document.getElementById('app')!;

function launch(state: GameState) {
  applySettings(state.settings);
  applyLanguage(state.settings.lang ?? 'fr');
  document.addEventListener('pointerdown', () => audio.unlock(), { once: true });
  document.addEventListener('keydown', () => audio.unlock(), { once: true });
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
  app.register('mains', mainsScreen);
  app.register('pacte', pacteScreen);
  app.register('journal', journalScreen);
  app.register('reglages', reglagesScreen);
  app.start();
  saveState(state);
  // Accès de débogage / tests e2e
  (window as unknown as { __atelier: App }).__atelier = app;
}

function storedLang(): 'fr' | 'en' {
  try {
    return localStorage.getItem('atelier-des-sceaux/lang') === 'en' ? 'en' : 'fr';
  } catch {
    return 'fr';
  }
}

function title() {
  clear(root);
  const saved = loadState();
  applyLanguage(saved?.settings.lang ?? storedLang());
  const name = h('input', { type: 'text', maxlength: 24, placeholder: t('Ton prénom'), 'aria-label': t('Ton prénom'), id: 'player-name' }) as HTMLInputElement;
  const start = () => {
    const st = newState(name.value);
    st.settings.lang = lang();
    location.hash = '#/atelier';
    launch(st);
  };
  name.addEventListener('keydown', (e) => e.key === 'Enter' && start());
  root.append(
    h(
      'div',
      { class: 'title-screen' },
      h('div', { class: 'title-glyphs', 'aria-hidden': 'true' }, ...['flamme', 'onde', 'souffle', 'seve', 'lueur', 'givre', 'roche'].map((g) => glyphIcon(g, 44))),
      h('h1', null, t('L’Atelier des Sceaux')),
      h('p', { class: 'tagline' }, t('Dans le Val de Vélin, la magie ne se reçoit pas : elle se dessine. Apprends les glyphes, comprends leurs lois, et trace des sorts que personne n’a encore imaginés.')),
      saved
        ? h('div', { class: 'title-actions' }, h('button', { class: 'btn primary big', type: 'button', id: 'continue', onclick: () => launch(saved) }, t('Reprendre — {name}, jour {day}', { name: saved.playerName, day: saved.day })), h('p', { class: 'muted small' }, t('ou commencer une nouvelle partie :')))
        : null,
      h('div', { class: 'title-new' }, name, h('button', { class: `btn${saved ? '' : ' primary'} big`, type: 'button', id: 'new-game', onclick: () => (saved ? confirm(t('Une partie existe déjà. La remplacer ?')) && start() : start()) }, t('Entrer à l’atelier'))),
      h(
        'p',
        { class: 'lang-switch small' },
        ...(['fr', 'en'] as const).map((l) =>
          h('button', { class: `btn ghost small${lang() === l ? ' active' : ''}`, type: 'button', 'aria-pressed': lang() === l ? 'true' : 'false', onclick: () => { try { localStorage.setItem('atelier-des-sceaux/lang', l); } catch { /* */ } if (saved) { saved.settings.lang = l; saveState(saved); } location.reload(); } }, l === 'fr' ? 'Français' : 'English'),
        ),
      ),
      h('p', { class: 'muted small credits' }, t('Un RPG éducatif sur la magie dessinée. Sauvegarde automatique dans ce navigateur.')),
    ),
  );
  name.focus();
}

title();
