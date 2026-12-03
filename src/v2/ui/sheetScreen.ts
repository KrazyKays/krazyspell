/**
 * Écran de la feuille (jalon P0) : tracer au doigt, à la souris ou au stylet sur la grille.
 *
 * Capture (PROTOTYPE § 3.2) : un doigt dessine ; deux doigts déplacent ou zooment la vue
 * (si le second doigt arrive moins de 150 ms après le premier, le trait commencé est
 * annulé) ; un toucher bref à deux doigts annule le dernier trait ; un appui long sur un
 * tracé l'efface entier ; dès qu'un stylet est vu, les touchers sont ignorés (rejet de paume).
 *
 * Rendu : Canvas 2D sur trois calques (feuille, encre lue, trait en cours) + une loupe
 * d'écriture facultative qui montre la zone sous le doigt agrandie deux fois.
 * À la levée du doigt, un contour fermé se cale sur la grille (R2) en 220 ms ; un trait qui
 * n'est pas lu reste pâle. Aucune case n'est jamais mise en surbrillance.
 */
import { Q, countCells } from '../core/grid';
import { elementAt, readSheet, type SheetView, type Stroke } from '../core/sheet';
import { smoothAndQuantize, type RawSample } from '../core/smooth';
import { SHEET_MARGIN, cellPx, sheetWidth } from './layout';
import { measures, recordContour, recordFrame, recordLift, saveSettings, settings } from './store';
import { S } from './strings';

export const INK_BUDGET = 60;
const SNAP_MS = 220;
const LONG_PRESS_MS = 500;
const MOVE_TOLERANCE_PX = 10;
const SECOND_FINGER_MS = 150;
const TWO_FINGER_TAP_MS = 300;
const LOUPE_CSS = 132;
const LOUPE_ZOOM = 2;
const MAX_ZOOM = 3;

interface Live {
  pointerId: number;
  type: Stroke['pointer'];
  samples: RawSample[];
  /** Positions locales (px CSS, avant transformation de vue) pour le rendu immédiat. */
  local: { x: number; y: number }[];
  t0: number;
  startClient: { x: number; y: number };
  moved: boolean;
}

interface Gesture {
  start: number;
  d0: number;
  c0: { x: number; y: number };
  view0: View;
  moved: boolean;
  ids: number[];
}

interface View {
  s: number;
  tx: number;
  ty: number;
}

/** L'état de la feuille survit à un passage par l'écran de mesure. */
const state = {
  n: settings.grid,
  strokes: [] as Stroke[],
  nextId: 1,
};

export function clearSheetState(n = settings.grid): void {
  state.n = n;
  state.strokes = [];
}

export function mountSheet(root: HTMLElement): () => void {
  if (state.n !== settings.grid) clearSheetState(settings.grid);
  root.innerHTML = '';
  const page = el('main', 'v2-page');
  page.innerHTML = `
    <header class="v2-head">
      <h1>${S.title}</h1>
      <p class="v2-sub">${S.subtitle}</p>
    </header>
    <div class="v2-sheet" data-testid="sheet">
      <canvas class="v2-layer" data-layer="base" aria-hidden="true"></canvas>
      <canvas class="v2-layer" data-layer="ink" aria-hidden="true"></canvas>
      <canvas class="v2-layer v2-input" data-layer="live" role="img"></canvas>
    </div>
    <div class="v2-ink" role="meter" aria-valuemin="0" aria-valuemax="${INK_BUDGET}">
      <div class="v2-ink-track"><div class="v2-ink-fill"></div></div>
      <span class="v2-ink-over" hidden>${S.inkOver}</span>
    </div>
    <nav class="v2-tools" aria-label="Outils">
      <button type="button" data-act="undo" aria-label="${S.undo}">${S.undoShort}</button>
      <button type="button" data-act="loupe" aria-pressed="false">${S.loupe}</button>
      <button type="button" data-act="view" aria-label="${S.resetViewLabel}">${S.resetView}</button>
      <button type="button" data-act="clear" aria-label="${S.clearLabel}">${S.clear}</button>
      <a class="v2-btn-link" href="#/mesures" aria-label="${S.measuresLabel}">${S.measures}</a>
    </nav>
    <p class="v2-hint">${S.hint}</p>
    <p class="v2-hint v2-hint-small">${S.hintGestures}</p>
    <p class="v2-status" role="status" aria-live="polite"></p>
  `;
  root.append(page);
  const loupeCanvas = el('canvas', 'v2-loupe') as HTMLCanvasElement;
  loupeCanvas.setAttribute('aria-hidden', 'true');
  loupeCanvas.hidden = true;
  document.body.append(loupeCanvas);

  const sheetEl = page.querySelector<HTMLDivElement>('.v2-sheet')!;
  const base = page.querySelector<HTMLCanvasElement>('[data-layer="base"]')!;
  const ink = page.querySelector<HTMLCanvasElement>('[data-layer="ink"]')!;
  const live = page.querySelector<HTMLCanvasElement>('[data-layer="live"]')!;
  const meter = page.querySelector<HTMLDivElement>('.v2-ink')!;
  const fill = page.querySelector<HTMLDivElement>('.v2-ink-fill')!;
  const over = page.querySelector<HTMLSpanElement>('.v2-ink-over')!;
  const status = page.querySelector<HTMLParagraphElement>('.v2-status')!;
  const loupeBtn = page.querySelector<HTMLButtonElement>('[data-act="loupe"]')!;
  const clearBtn = page.querySelector<HTMLButtonElement>('[data-act="clear"]')!;

  const n = state.n;
  let W = 0;
  let cell = 0;
  let dpr = 1;
  let view: View = { s: 1, tx: 0, ty: 0 };
  let sheet: SheetView = readSheet(state.strokes, n);
  const snapAnim = new Map<number, number>();
  const pointers = new Map<number, { x: number; y: number; type: string }>();
  const ignored = new Set<number>();
  let liveStroke: Live | null = null;
  let gesture: Gesture | null = null;
  let penSeen = false;
  let longPressTimer = 0;
  let frameReq = 0;
  let statusTimer = 0;
  let clearArmed = 0;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const colors = { paper: '', grid: '', gridStrong: '', label: '', ink: '', raw: '' };
  function readColors(): void {
    const cs = getComputedStyle(page);
    colors.paper = cs.getPropertyValue('--paper').trim();
    colors.grid = cs.getPropertyValue('--grid').trim();
    colors.gridStrong = cs.getPropertyValue('--grid-strong').trim();
    colors.label = cs.getPropertyValue('--label').trim();
    colors.ink = cs.getPropertyValue('--ink').trim();
    colors.raw = cs.getPropertyValue('--raw').trim();
  }

  // ───────── Mise à l'échelle ─────────
  function resize(): void {
    W = sheetWidth();
    cell = cellPx(n, W);
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    sheetEl.style.width = `${W}px`;
    sheetEl.style.height = `${W}px`;
    for (const c of [base, ink, live]) {
      c.width = Math.round(W * dpr);
      c.height = Math.round(W * dpr);
      c.style.width = `${W}px`;
      c.style.height = `${W}px`;
    }
    loupeCanvas.width = Math.round(LOUPE_CSS * dpr);
    loupeCanvas.height = Math.round(LOUPE_CSS * dpr);
    loupeCanvas.style.width = `${LOUPE_CSS}px`;
    loupeCanvas.style.height = `${LOUPE_CSS}px`;
    clampView();
    readColors();
    renderAll();
  }

  function clampView(): void {
    view.s = Math.min(MAX_ZOOM, Math.max(1, view.s));
    const min = W - W * view.s;
    view.tx = Math.min(0, Math.max(min, view.tx));
    view.ty = Math.min(0, Math.max(min, view.ty));
  }

  function applyView(ctx: CanvasRenderingContext2D): void {
    ctx.setTransform(dpr * view.s, 0, 0, dpr * view.s, dpr * view.tx, dpr * view.ty);
  }

  /** Position locale (px CSS dans la feuille) → unités de feuille. */
  function toUnits(lx: number, ly: number): { x: number; y: number } {
    const sx = (lx - view.tx) / view.s;
    const sy = (ly - view.ty) / view.s;
    return { x: ((sx - SHEET_MARGIN) / cell) * Q, y: ((sy - SHEET_MARGIN) / cell) * Q };
  }
  const ux = (u: number) => SHEET_MARGIN + (u / Q) * cell;

  function localOf(e: { clientX: number; clientY: number }): { x: number; y: number } {
    const r = live.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  // ───────── Rendu ─────────
  function renderBase(): void {
    const ctx = base.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = colors.paper;
    ctx.fillRect(0, 0, base.width, base.height);
    applyView(ctx);
    const g0 = SHEET_MARGIN;
    const g1 = SHEET_MARGIN + n * cell;
    ctx.lineWidth = 1 / view.s;
    for (let i = 0; i <= n; i++) {
      const p = g0 + i * cell;
      ctx.strokeStyle = i === 0 || i === n ? colors.gridStrong : colors.grid;
      ctx.beginPath();
      ctx.moveTo(p, g0);
      ctx.lineTo(p, g1);
      ctx.moveTo(g0, p);
      ctx.lineTo(g1, p);
      ctx.stroke();
    }
    // Carroyage : colonnes a…, lignes 1… (dans la marge, discret).
    ctx.fillStyle = colors.label;
    ctx.font = `${Math.max(8, Math.min(11, cell * 0.24))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < n; i++) {
      ctx.fillText(String.fromCharCode(97 + i), g0 + (i + 0.5) * cell, SHEET_MARGIN / 2);
      ctx.fillText(String(i + 1), SHEET_MARGIN / 2, g0 + (i + 0.5) * cell);
    }
  }

  function strokePath(ctx: CanvasRenderingContext2D, pts: readonly { x: number; y: number }[], close: boolean): void {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(ux(p.x), ux(p.y)) : ctx.moveTo(ux(p.x), ux(p.y))));
    if (close) ctx.closePath();
  }

  /** Dessine l'encre lue. Renvoie vrai si une animation de calage est en cours. */
  function renderInk(now: number): boolean {
    const ctx = ink.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ink.width, ink.height);
    applyView(ctx);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    let animating = false;
    sheet.elements.forEach((e, i) => {
      const stroke = state.strokes[i];
      if (e.kind === 'brut') {
        // Trait non lu : pâle, en pointillé, il ne compte pas.
        ctx.globalAlpha = 0.55;
        ctx.strokeStyle = colors.raw;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        strokePath(ctx, stroke.pts, false);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        return;
      }
      const start = snapAnim.get(stroke.id);
      let k = 1;
      if (start !== undefined) {
        k = reducedMotion ? 1 : Math.min(1, (now - start) / SNAP_MS);
        if (k >= 1) snapAnim.delete(stroke.id);
        else animating = true;
      }
      // Le trait brut se rétracte vers le contour calé : il s'efface, il reste en filigrane.
      const rawAlpha = settings.filigree ? 1 - 0.85 * k : 1 - k;
      if (rawAlpha > 0.01) {
        ctx.globalAlpha = rawAlpha;
        ctx.strokeStyle = colors.ink;
        ctx.lineWidth = 2.2;
        strokePath(ctx, stroke.pts, true);
        ctx.stroke();
      }
      ctx.globalAlpha = k;
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = 2.6;
      ctx.lineJoin = 'miter';
      for (const loop of e.loops) {
        strokePath(ctx, loop.map((v) => ({ x: v.x * Q, y: v.y * Q })), true);
        ctx.stroke();
      }
      ctx.lineJoin = 'round';
      ctx.globalAlpha = 1;
    });
    return animating;
  }

  function renderLive(): void {
    const ctx = live.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, live.width, live.height);
    if (!liveStroke || liveStroke.local.length < 1) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 2.2 * view.s;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    liveStroke.local.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.stroke();
  }

  function renderLoupe(): void {
    if (!settings.loupe || !liveStroke || liveStroke.type === 'mouse' || !liveStroke.local.length) {
      loupeCanvas.hidden = true;
      return;
    }
    const p = liveStroke.local[liveStroke.local.length - 1];
    const r = live.getBoundingClientRect();
    const cx = r.left + p.x;
    const cy = r.top + p.y;
    loupeCanvas.hidden = false;
    let top = cy - LOUPE_CSS - 70;
    if (top < 6) top = cy + 50;
    const left = Math.min(window.innerWidth - LOUPE_CSS - 6, Math.max(6, cx - LOUPE_CSS / 2));
    loupeCanvas.style.transform = `translate(${left}px, ${top}px)`;
    const ctx = loupeCanvas.getContext('2d')!;
    const size = loupeCanvas.width;
    const src = (LOUPE_CSS / LOUPE_ZOOM) * dpr;
    const sx = p.x * dpr - src / 2;
    const sy = p.y * dpr - src / 2;
    ctx.save();
    ctx.clearRect(0, 0, size, size);
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - dpr, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = colors.paper;
    ctx.fillRect(0, 0, size, size);
    for (const c of [base, ink, live]) ctx.drawImage(c, sx, sy, src, src, 0, 0, size, size);
    ctx.restore();
    ctx.strokeStyle = colors.gridStrong;
    ctx.lineWidth = 1.5 * dpr;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - dpr, 0, Math.PI * 2);
    ctx.stroke();
  }

  function renderAll(): void {
    renderBase();
    const animating = renderInk(performance.now());
    renderLive();
    updateMeter();
    if (animating) requestFrame();
  }

  function requestFrame(): void {
    if (frameReq) return;
    frameReq = requestAnimationFrame(onFrame);
  }

  function onFrame(now: number): void {
    frameReq = 0;
    // Coût réel du rendu d'une image pendant le tracé (l'intervalle entre images, lui,
    // est calé sur la fréquence de l'écran et ne dit rien de la marge restante).
    const t0 = performance.now();
    const animating = renderInk(now);
    renderLive();
    renderLoupe();
    if (liveStroke) recordFrame(performance.now() - t0);
    if (animating || liveStroke) requestFrame();
  }

  function updateMeter(): void {
    const used = sheet.ink;
    fill.style.width = `${Math.min(100, (used / INK_BUDGET) * 100)}%`;
    const isOver = used > INK_BUDGET;
    meter.classList.toggle('over', isOver);
    over.hidden = !isOver;
    meter.setAttribute('aria-valuenow', String(used));
    meter.setAttribute('aria-label', S.inkLabel(used, INK_BUDGET));
    let cells = 0;
    for (const e of sheet.elements) if (e.kind === 'contour') cells += countCells(e.cells);
    live.setAttribute('aria-label', S.sheetLabel(n, sheet.contours, cells, used, INK_BUDGET));
  }

  function announce(text: string): void {
    status.textContent = text;
    window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => (status.textContent = ''), 2000);
  }

  // ───────── Modèle ─────────
  function refresh(): void {
    sheet = readSheet(state.strokes, n);
    renderAll();
  }

  function undo(): void {
    if (liveStroke) {
      cancelLive();
      return;
    }
    if (!state.strokes.length) return;
    state.strokes.pop();
    refresh();
    announce(S.undone);
  }

  function eraseAt(lx: number, ly: number): boolean {
    const u = toUnits(lx, ly);
    const id = elementAt(sheet, state.strokes, u, 0.3 * Q);
    if (id === null) return false;
    state.strokes = state.strokes.filter((s) => s.id !== id);
    snapAnim.delete(id);
    refresh();
    announce(S.erased);
    return true;
  }

  // ───────── Capture ─────────
  function startLive(e: PointerEvent): void {
    const p = localOf(e);
    const u = toUnits(p.x, p.y);
    liveStroke = {
      pointerId: e.pointerId,
      type: e.pointerType === 'mouse' ? 'mouse' : e.pointerType === 'pen' ? 'pen' : 'touch',
      samples: [{ x: u.x, y: u.y, t: e.timeStamp }],
      local: [p],
      t0: performance.now(),
      startClient: { x: e.clientX, y: e.clientY },
      moved: false,
    };
    window.clearTimeout(longPressTimer);
    longPressTimer = window.setTimeout(() => {
      if (liveStroke && !liveStroke.moved && eraseAt(p.x, p.y)) cancelLive();
    }, LONG_PRESS_MS);
    requestFrame();
  }

  function extendLive(e: PointerEvent): void {
    if (!liveStroke) return;
    const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
    for (const ce of events.length ? events : [e]) {
      const p = localOf(ce);
      const u = toUnits(p.x, p.y);
      liveStroke.samples.push({ x: u.x, y: u.y, t: ce.timeStamp });
      liveStroke.local.push(p);
    }
    if (!liveStroke.moved) {
      const dx = e.clientX - liveStroke.startClient.x;
      const dy = e.clientY - liveStroke.startClient.y;
      if (dx * dx + dy * dy > MOVE_TOLERANCE_PX * MOVE_TOLERANCE_PX) {
        liveStroke.moved = true;
        window.clearTimeout(longPressTimer);
      }
    }
    requestFrame();
  }

  function cancelLive(): void {
    window.clearTimeout(longPressTimer);
    liveStroke = null;
    loupeCanvas.hidden = true;
    renderLive();
  }

  function finishLive(): void {
    const ls = liveStroke;
    if (!ls) return;
    window.clearTimeout(longPressTimer);
    liveStroke = null;
    loupeCanvas.hidden = true;
    if (!ls.moved || ls.samples.length < 2) {
      renderLive();
      return;
    }
    const t = performance.now();
    const pts = smoothAndQuantize(ls.samples);
    const stroke: Stroke = { id: state.nextId++, pts, pointer: ls.type, loupe: settings.loupe && ls.type !== 'mouse' };
    state.strokes.push(stroke);
    sheet = readSheet(state.strokes, n);
    recordLift(performance.now() - t);
    const read = sheet.elements[sheet.elements.length - 1];
    if (read.kind === 'contour') {
      snapAnim.set(stroke.id, performance.now());
      recordContour({ pointer: stroke.pointer, loupe: stroke.loupe, grid: n });
    }
    renderInk(performance.now());
    renderLive();
    updateMeter();
    requestFrame();
  }

  function startGesture(): void {
    const ids = [...pointers.keys()].filter((id) => !ignored.has(id)).slice(0, 2);
    if (ids.length < 2) return;
    const [a, b] = ids.map((id) => pointers.get(id)!);
    gesture = {
      start: performance.now(),
      d0: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
      c0: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      view0: { ...view },
      moved: false,
      ids,
    };
  }

  function updateGesture(): void {
    if (!gesture) return;
    const a = pointers.get(gesture.ids[0]);
    const b = pointers.get(gesture.ids[1]);
    if (!a || !b) return;
    const d = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
    const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    if (Math.abs(d - gesture.d0) > MOVE_TOLERANCE_PX || Math.hypot(c.x - gesture.c0.x, c.y - gesture.c0.y) > MOVE_TOLERANCE_PX) gesture.moved = true;
    const v0 = gesture.view0;
    const s = Math.min(MAX_ZOOM, Math.max(1, (v0.s * d) / gesture.d0));
    const sheetX = (gesture.c0.x - v0.tx) / v0.s;
    const sheetY = (gesture.c0.y - v0.ty) / v0.s;
    view = { s, tx: c.x - sheetX * s, ty: c.y - sheetY * s };
    clampView();
    renderAll();
  }

  function onDown(e: PointerEvent): void {
    if (e.pointerType === 'pen') penSeen = true;
    if (e.pointerType === 'touch' && penSeen) {
      ignored.add(e.pointerId); // rejet de paume : un stylet est utilisé
      return;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    const p = localOf(e);
    pointers.set(e.pointerId, { x: p.x, y: p.y, type: e.pointerType });
    try {
      live.setPointerCapture(e.pointerId);
    } catch {
      /* certains navigateurs refusent la capture d'un pointeur synthétique */
    }
    if (gesture) {
      ignored.add(e.pointerId);
      return;
    }
    if (!liveStroke && pointers.size === 1) {
      startLive(e);
      return;
    }
    if (liveStroke && pointers.size === 2 && e.pointerType === 'touch') {
      const early = performance.now() - liveStroke.t0 < SECOND_FINGER_MS || !liveStroke.moved;
      if (early) {
        cancelLive();
        startGesture();
      } else ignored.add(e.pointerId);
      return;
    }
    ignored.add(e.pointerId);
  }

  function onMove(e: PointerEvent): void {
    if (ignored.has(e.pointerId) || !pointers.has(e.pointerId)) return;
    const p = localOf(e);
    pointers.set(e.pointerId, { x: p.x, y: p.y, type: e.pointerType });
    if (gesture) updateGesture();
    else if (liveStroke && liveStroke.pointerId === e.pointerId) extendLive(e);
  }

  function onUp(e: PointerEvent): void {
    const wasIgnored = ignored.delete(e.pointerId);
    const had = pointers.delete(e.pointerId);
    if (wasIgnored || !had) return;
    if (gesture) {
      if (pointers.size === 0) {
        const quick = performance.now() - gesture.start < TWO_FINGER_TAP_MS;
        if (quick && !gesture.moved) undo();
        gesture = null;
      }
      return;
    }
    if (liveStroke && liveStroke.pointerId === e.pointerId) {
      if (e.type === 'pointercancel') cancelLive();
      else finishLive();
    }
  }

  function onWheel(e: WheelEvent): void {
    e.preventDefault();
    const p = localOf(e);
    const s = Math.min(MAX_ZOOM, Math.max(1, view.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
    const sx = (p.x - view.tx) / view.s;
    const sy = (p.y - view.ty) / view.s;
    view = { s, tx: p.x - sx * s, ty: p.y - sy * s };
    clampView();
    renderAll();
  }

  function onKey(e: KeyboardEvent): void {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      undo();
    }
  }

  live.addEventListener('pointerdown', onDown);
  live.addEventListener('pointermove', onMove);
  live.addEventListener('pointerup', onUp);
  live.addEventListener('pointercancel', onUp);
  live.addEventListener('wheel', onWheel, { passive: false });
  live.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', onKey);
  window.addEventListener('resize', resize);
  const darkQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
  const onScheme = () => {
    readColors();
    renderAll();
  };
  darkQuery?.addEventListener?.('change', onScheme);

  // ───────── Outils ─────────
  page.querySelector('[data-act="undo"]')!.addEventListener('click', undo);
  const syncLoupe = () => {
    loupeBtn.setAttribute('aria-pressed', String(settings.loupe));
    loupeBtn.title = settings.loupe ? S.loupeOn : S.loupeOff;
  };
  syncLoupe();
  loupeBtn.addEventListener('click', () => {
    settings.loupe = !settings.loupe;
    saveSettings();
    syncLoupe();
    announce(settings.loupe ? S.loupeOn : S.loupeOff);
  });
  page.querySelector('[data-act="view"]')!.addEventListener('click', () => {
    view = { s: 1, tx: 0, ty: 0 };
    renderAll();
  });
  clearBtn.addEventListener('click', () => {
    if (!state.strokes.length) return;
    if (!clearArmed) {
      clearBtn.textContent = S.confirm;
      clearArmed = window.setTimeout(() => {
        clearArmed = 0;
        clearBtn.textContent = S.clear;
      }, 3000);
      return;
    }
    window.clearTimeout(clearArmed);
    clearArmed = 0;
    clearBtn.textContent = S.clear;
    state.strokes = [];
    snapAnim.clear();
    refresh();
  });

  // Points d'accès pour les tests de bout en bout (lecture seule).
  (window as unknown as { __v2: unknown }).__v2 = {
    sheet: () => ({
      n,
      contours: sheet.contours,
      ink: sheet.ink,
      elements: sheet.elements.map((e) =>
        e.kind === 'contour' ? { kind: e.kind, cells: e.cellCount, loops: e.loops.length, ink: e.ink } : { kind: e.kind, reason: e.reason },
      ),
    }),
    geometry: () => {
      const r = live.getBoundingClientRect();
      return { left: r.left, top: r.top, margin: SHEET_MARGIN, cell, view: { ...view } };
    },
    measures: () => ({ frames: measures.frames.length, lift: measures.lift.length, contours: measures.contours.length }),
  };

  resize();

  return () => {
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', resize);
    darkQuery?.removeEventListener?.('change', onScheme);
    window.clearTimeout(longPressTimer);
    window.clearTimeout(statusTimer);
    window.clearTimeout(clearArmed);
    if (frameReq) cancelAnimationFrame(frameReq);
    loupeCanvas.remove();
  };
}

function el(tag: string, cls: string): HTMLElement {
  const e = document.createElement(tag);
  e.className = cls;
  return e;
}
