/** Mini-utilitaire de construction DOM, sans dépendance. */
type Child = Node | string | number | null | undefined | false | Child[];
type Attrs = Record<string, unknown> & { class?: string; style?: string };

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs | null = null,
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  applyAttrs(el, attrs);
  append(el, children);
  return el;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
export function s<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, unknown> | null = null,
  ...children: Child[]
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  applyAttrs(el, attrs);
  append(el, children);
  return el;
}

function applyAttrs(el: Element, attrs: Record<string, unknown> | null) {
  if (!attrs) return;
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') {
      el.addEventListener(k.slice(2).toLowerCase(), v as EventListener);
    } else if (k === 'dataset' && typeof v === 'object') {
      for (const [dk, dv] of Object.entries(v as Record<string, string>)) (el as HTMLElement).dataset[dk] = dv;
    } else if (v === true) {
      el.setAttribute(k, '');
    } else {
      el.setAttribute(k, String(v));
    }
  }
}

function append(el: Element, children: Child[]) {
  for (const c of children.flat(Infinity as 1) as Child[]) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export function clear(el: Element) {
  while (el.firstChild) el.firstChild.remove();
}

/** Texte enrichi minimal : *italique*, **gras**, retours à la ligne. Échappe le HTML. */
export function rich(text: string): DocumentFragment {
  const frag = document.createDocumentFragment();
  const paragraphs = text.split(/\n{2,}/);
  paragraphs.forEach((para, pi) => {
    const p = document.createElement('span');
    p.className = 'para';
    const tokens = para.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\n)/);
    for (const t of tokens) {
      if (!t) continue;
      if (t === '\n') p.append(document.createElement('br'));
      else if (t.startsWith('**')) p.append(h('strong', null, t.slice(2, -2)));
      else if (t.startsWith('*')) p.append(h('em', null, t.slice(1, -1)));
      else p.append(document.createTextNode(t));
    }
    frag.append(p);
    if (pi < paragraphs.length - 1) frag.append(document.createElement('br'), document.createElement('br'));
  });
  return frag;
}

/** `append` tolérant (ignore null/false), comme les enfants de `h`. */
export function put(el: Element, ...children: Child[]) {
  append(el, children);
}

/** Piège à focus : Tab et Maj+Tab restent dans la boîte de dialogue. */
export function trapFocus(container: HTMLElement) {
  container.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const items = [...container.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )].filter((el) => el.offsetParent !== null || el instanceof SVGElement);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !container.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !container.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  });
}
