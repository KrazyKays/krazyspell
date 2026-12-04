import './ui/style.css';
import { COURSES, findExercise } from './game/content';
import { h } from './ui/dom';
import { grimoireScreen } from './ui/grimoire';
import { courseScreen, courseUnlocked, exerciseScreen, homeScreen, labScreen } from './ui/screens';
import { resetProgress } from './ui/store';
import { installWordTips } from './ui/wordTip';

const app = document.getElementById('app')!;

const nav = h(
  'nav',
  { class: 'tabs' },
  h('a', { href: '#/', 'data-tab': 'cours', text: 'Cours' }),
  h('a', { href: '#/labo', 'data-tab': 'labo', text: 'Laboratoire' }),
  h('a', { href: '#/grimoire', 'data-tab': 'grimoire', text: 'Grimoire' }),
);
const main = h('main');
app.append(
  h('header', {}, h('h1', {}, h('span', { class: 'star', text: '✦' }), ' Krazyspell'), nav),
  main,
  h(
    'footer',
    {},
    h('span', { text: 'Jalon 2 · v0.2.1' }),
    h('button', {
      class: 'linklike',
      text: 'Effacer ma progression',
      onclick: () => {
        if (confirm('Effacer toute ta progression ?')) {
          resetProgress();
          route();
        }
      },
    }),
  ),
);

function route(): void {
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?');
  const parts = (path ?? '').split('/');
  const params = new URLSearchParams(query ?? '');
  let screen: HTMLElement;
  let tab = 'cours';
  if (parts[0] === 'labo') {
    const s = params.get('s');
    screen = labScreen(s ? { name: params.get('n') ?? 'sort', incantation: s } : undefined);
    tab = 'labo';
  } else if (parts[0] === 'grimoire') {
    screen = grimoireScreen();
    tab = 'grimoire';
  } else if (parts[0] === 'cours' && parts[1]) {
    const i = COURSES.findIndex((c) => c.id === parts[1]);
    screen = i >= 0 && courseUnlocked(i) ? courseScreen(COURSES[i]!) : homeScreen();
  } else if (parts[0] === 'ex' && parts[1]) {
    const found = findExercise(parts[1]);
    const ci = found ? COURSES.indexOf(found.course) : -1;
    screen = found && courseUnlocked(ci) ? exerciseScreen(found.course, found.exercise, found.index) : homeScreen();
  } else {
    screen = homeScreen();
  }
  main.replaceChildren(screen);
  for (const a of nav.querySelectorAll('a')) a.classList.toggle('active', a.dataset.tab === tab);
  window.scrollTo(0, 0);
}

installWordTips();
window.addEventListener('hashchange', route);
route();
