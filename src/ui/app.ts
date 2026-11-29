/**
 * Coquille de l’application : en-tête, navigation, routage, notifications, scènes.
 */
import { Game, type Notice } from '../core/game';
import { saveState } from '../core/save';
import { h, clear, rich, put, trapFocus } from './dom';
import { audio, speak } from './audio';
import { t } from '../i18n';
import { CHARACTERS } from '../data/characters';
import type { StoryScene } from '../core/types';

export interface Screen {
  render(app: App, param?: string): HTMLElement;
  /** Re-rendu automatique à chaque changement d’état (écrans sans état local). */
  live?: boolean;
}

export type Route =
  | 'atelier'
  | 'table'
  | 'grimoire'
  | 'lecons'
  | 'carte'
  | 'journal'
  | 'reglages'
  | 'lecon'
  | 'lieu'
  | 'enigme'
  | 'duel'
  | 'defis'
  | 'editeur'
  | 'mains'
  | 'pacte';

/** Libellés évalués au rendu (la langue est choisie après le chargement des modules). */
const NAV: { route: Route; label: () => string; icon: string }[] = [
  { route: 'atelier', label: () => t('Atelier'), icon: '⌂' },
  { route: 'lecons', label: () => t('Leçons'), icon: '✎' },
  { route: 'table', label: () => t('Table à dessin'), icon: '◎' },
  { route: 'grimoire', label: () => t('Grimoire'), icon: '❦' },
  { route: 'carte', label: () => t('Carte'), icon: '✧' },
  { route: 'defis', label: () => t('Défis'), icon: '✦' },
  { route: 'journal', label: () => t('Journal'), icon: '☰' },
];

const charById = new Map(CHARACTERS.map((c) => [c.id, c]));

export class App {
  game: Game;
  root: HTMLElement;
  route: Route = 'atelier';
  param?: string;
  private screens: Partial<Record<Route, Screen>> = {};
  private header = h('header', { class: 'topbar' });
  private nav = h('nav', { class: 'mainnav', 'aria-label': t('Navigation principale') });
  private main = h('main', { class: 'screen', id: 'screen', tabindex: -1 });
  private toasts = h('div', { class: 'toasts', 'aria-live': 'polite' });
  private overlay: HTMLElement | null = null;
  private saveTimer = 0;

  constructor(root: HTMLElement, game: Game) {
    this.root = root;
    this.game = game;
    clear(root);
    root.append(this.header, this.nav, this.main, this.toasts);
    game.subscribe(() => {
      this.renderHeader();
      this.renderNav();
      if (this.screens[this.route]?.live) this.renderScreen();
      this.scheduleSave();
      this.playPendingScene();
    });
    game.onNotice((n) => this.toast(n.kind, n.text));
    window.addEventListener('hashchange', () => this.fromHash());
  }

  register(route: Route, screen: Screen) {
    this.screens[route] = screen;
  }

  start() {
    this.game.boot();
    this.fromHash();
    this.playPendingScene();
  }

  private fromHash() {
    const [r, p] = location.hash.replace(/^#\/?/, '').split('/');
    const route = (r || 'atelier') as Route;
    this.route = this.screens[route] ? route : 'atelier';
    this.param = p ? decodeURIComponent(p) : undefined;
    this.renderAll();
  }

  go(route: Route, param?: string) {
    const hash = `#/${route}${param ? '/' + encodeURIComponent(param) : ''}`;
    if (location.hash === hash) this.renderAll();
    else location.hash = hash;
  }

  renderAll() {
    this.renderHeader();
    this.renderNav();
    this.renderScreen();
  }

  renderScreen() {
    const screen = this.screens[this.route];
    if (!screen) return;
    const y = window.scrollY;
    clear(this.main);
    this.main.append(screen.render(this, this.param));
    this.main.dataset.route = this.route;
    if (screen.live) window.scrollTo(0, y);
  }

  private renderHeader() {
    const s = this.game.state;
    const rank = this.game.rankDef();
    const next = this.game.nextRank();
    const pct = next ? Math.min(100, ((s.savoir - rank.savoir) / (next.savoir - rank.savoir)) * 100) : 100;
    const specials = Object.entries(s.specialInks).filter(([, n]) => n > 0);
    clear(this.header);
    this.header.append(
      h('a', { class: 'brand', href: '#/atelier' }, h('span', { class: 'brand-mark' }, '✒'), h('span', null, t('L’Atelier des Sceaux'))),
      h(
        'div',
        { class: 'player' },
        h('span', { class: 'pname' }, s.playerName),
        h('span', { class: 'prank' }, (s.cycle ?? 1) > 1 ? `${rank.title} · ${t('Cycle {n}', { n: s.cycle ?? 1 })}` : rank.title),
        h(
          'div',
          { class: 'xp', title: next ? t('{a} / {b} savoir pour devenir {rank}', { a: s.savoir, b: next.savoir, rank: next.title }) : t('{a} savoir', { a: s.savoir }) },
          h('div', { class: 'xp-fill', style: `width:${pct}%` }),
          h('span', { class: 'xp-label' }, next ? t('{a} / {b} savoir', { a: s.savoir, b: next.savoir }) : t('{a} savoir', { a: s.savoir })),
        ),
      ),
      h(
        'div',
        { class: 'resources' },
        h('span', { class: 'res', title: t('Jour') }, `☼ ${t('Jour {n}', { n: s.day })}`),
        (() => {
          const w = this.game.weather();
          return h('span', { class: 'res weather', title: `${w.name} — ${w.text}` }, `${w.icon} ${w.name}`);
        })(),
        h('span', { class: 'res ink', title: t('Encre commune en réserve') }, `✒ ${s.ink}`),
        ...specials.map(([id, n]) => h('span', { class: `res ink-${id}`, title: t('Flacons d’encre {id}', { id }) }, `⚱ ${n}`)),
        h('a', { class: 'res settings', href: '#/reglages', title: t('Réglages'), 'aria-label': t('Réglages') }, '⚙'),
      ),
    );
  }

  private renderNav() {
    clear(this.nav);
    const active = this.route === 'lecon' ? 'lecons' : this.route === 'editeur' || (this.route === 'enigme' && /^(jour|aleatoire|perso)-/.test(this.param ?? '')) ? 'defis' : this.route === 'lieu' || this.route === 'enigme' || this.route === 'duel' ? 'carte' : this.route;
    const s = this.game.state;
    const badges: Partial<Record<Route, number>> = {
      lecons: this.game.state.lessonsDone.length < 14 ? countAvailableLessons(this) : 0,
      journal: s.questsActive.length,
    };
    for (const n of NAV) {
      this.nav.append(
        h(
          'a',
          { href: `#/${n.route}`, class: `navlink${active === n.route ? ' active' : ''}`, 'aria-current': active === n.route ? 'page' : null },
          h('span', { class: 'nav-icon', 'aria-hidden': 'true' }, n.icon),
          h('span', { class: 'nav-label' }, n.label()),
          badges[n.route] ? h('span', { class: 'badge' }, String(badges[n.route])) : null,
        ),
      );
    }
  }

  private lastToast: { el: HTMLElement; at: number; lines: number } | null = null;

  /** Notifications : celles qui arrivent en rafale (un lancer, une quête…) sont regroupées en une seule. */
  toast(kind: Notice['kind'] | string, text: string) {
    if (kind === 'erreur') audio.error();
    else if (kind === 'decouverte' || kind === 'rang') audio.discover();
    const now = Date.now();
    const last = this.lastToast;
    if (last && now - last.at < 700 && last.el.isConnected && last.lines < 5 && kind !== 'erreur') {
      last.el.append(h('div', { class: 'toast-line' }, text));
      last.lines++;
      last.at = now;
      return;
    }
    const t = h('div', { class: `toast toast-${kind}`, role: 'status' }, h('div', { class: 'toast-line' }, text));
    this.toasts.append(t);
    this.lastToast = { el: t, at: now, lines: 1 };
    setTimeout(() => t.classList.add('out'), 4200);
    setTimeout(() => t.remove(), 4800);
    while (this.toasts.children.length > 4) this.toasts.firstElementChild?.remove();
  }

  private scheduleSave() {
    clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => saveState(this.game.state), 300);
  }

  // ─────────── Scènes narratives ───────────
  playPendingScene() {
    if (this.overlay) return;
    const sc = this.game.nextScene();
    if (sc) return this.playScene(sc);
    // Fin du jeu : l’épilogue composé se joue une fois, après la dernière scène.
    if (this.game.hasFlag('fin-acte-3') && !this.game.state.ending) this.playEpilogue();
  }

  /** Joue l’épilogue composé (fragments retenus selon les choix, les mains et les Interdits). */
  playEpilogue() {
    const frags = this.game.computeEnding();
    const lines = frags.flatMap((f) => [
      ...(f.title ? [{ speaker: 'narrateur', text: `**${f.title}**` }] : []),
      ...f.lines,
    ]);
    if (!lines.length) return;
    this.playScene({ id: 'epilogue', title: t('Épilogue — Le Nouveau Pacte'), trigger: { type: 'start' }, lines }, undefined, false);
  }

  playScene(sc: StoryScene, onEnd?: () => void, persist = true) {
    let i = 0;
    const lines = [...sc.lines];
    const box = h('div', { class: 'dialogue', role: 'dialog', 'aria-modal': 'true', 'aria-label': sc.title });
    const overlay = h('div', { class: 'overlay scene-overlay' }, box);
    this.overlay = overlay;
    trapFocus(box);
    document.body.append(overlay);
    const choicePending = () => !!sc.choice && !this.game.state.choices[sc.id];
    let choosing = false;
    const finish = () => {
      if (choicePending()) return showChoice();
      overlay.remove();
      this.overlay = null;
      audio.page();
      speak('');
      if (persist) this.game.finishScene(sc.id);
      onEnd?.();
      this.playPendingScene();
    };
    const showChoice = () => {
      if (choosing) return;
      choosing = true;
      clear(box);
      put(
        box,
        h('p', { class: 'scene-title' }, sc.title),
        h('p', { class: 'line choice-prompt' }, rich(this.fill(sc.choice!.prompt))),
        h(
          'div',
          { class: 'choices scene-choices' },
          ...sc.choice!.options.map((o) =>
            h(
              'button',
              {
                class: 'choice',
                type: 'button',
                onclick: () => {
                  this.game.choose(sc.id, o.id);
                  audio.seal(true);
                  lines.push(...(o.reply ?? []));
                  choosing = false;
                  show();
                },
              },
              rich(this.fill(o.text)),
            ),
          ),
        ),
        h('p', { class: 'small muted' }, t('Ce choix est définitif. Il comptera.')),
      );
      speak(this.fill(sc.choice!.prompt));
      (box.querySelector('.choice') as HTMLElement | null)?.focus();
    };
    const show = () => {
      const line = lines[i];
      if (!line) return finish();
      clear(box);
      const ch = charById.get(line.speaker);
      const name = line.speaker === 'joueur' ? this.game.state.playerName : ch?.name ?? '';
      const narr = line.speaker === 'narrateur';
      const last = i + 1 >= lines.length;
      put(
        box,
        h('p', { class: 'scene-title' }, sc.title),
        !narr ? h('p', { class: 'speaker', style: ch ? `--who:${ch.color}` : '' }, name) : null,
        h('p', { class: `line${narr ? ' narration' : ''}` }, rich(this.fill(line.text))),
        h(
          'div',
          { class: 'dialogue-actions' },
          h('button', { class: 'btn ghost small', type: 'button', onclick: finish }, choicePending() ? t('Aller au choix') : t('Passer')),
          h('span', { class: 'muted' }, `${i + 1} / ${lines.length}`),
          h(
            'button',
            { class: 'btn primary', type: 'button', autofocus: true, onclick: () => { i++; audio.page(); show(); } },
            !last ? t('Continuer') : choicePending() ? t('Choisir…') : t('Fermer'),
          ),
        ),
      );
      speak(`${narr ? '' : name + '. '}${this.fill(line.text).replace(/\*/g, '')}`);
      (box.querySelector('.btn.primary') as HTMLElement | null)?.focus();
    };
    overlay.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') finish();
    });
    show();
  }

  fill(text: string) {
    return text.replaceAll('{player}', this.game.state.playerName);
  }

  /** Boîte modale générique. */
  modal(title: string, content: Node, actions: { label: string; primary?: boolean; onClick?: () => void }[] = [{ label: t('Fermer'), primary: true }]) {
    const opener = document.activeElement as HTMLElement | null;
    const close = () => {
      overlay.remove();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
    const overlay = h(
      'div',
      { class: 'overlay', onclick: (e: Event) => e.target === overlay && close() },
      h(
        'div',
        { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
        h('h2', null, title),
        h('div', { class: 'modal-body' }, content),
        h(
          'div',
          { class: 'modal-actions' },
          ...actions.map((a) =>
            h('button', { class: `btn${a.primary ? ' primary' : ''}`, type: 'button', onclick: () => { close(); a.onClick?.(); } }, a.label),
          ),
        ),
      ),
    );
    overlay.addEventListener('keydown', (e) => e.key === 'Escape' && close());
    trapFocus(overlay.querySelector('.modal')!);
    document.body.append(overlay);
    (overlay.querySelector('.btn.primary') as HTMLElement | null)?.focus();
  }
}

function countAvailableLessons(app: App): number {
  return app.game.lessonCount();
}
