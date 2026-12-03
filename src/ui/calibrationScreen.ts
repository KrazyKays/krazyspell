/**
 * Écran d'étalonnage (#/calibration, jalon P1, PROTOTYPE § 5.2).
 *
 * Le joueur recopie un plan de 105 tracés (15 formes × 5, 10 contours, 10 flèches,
 * 10 gribouillis). L'écran mesure ensuite la reconnaissance sur sa main — top-1, paires
 * confondues, sens de la spirale, flèches, gribouillis, contours calés, vitesse — et peut
 * tirer de ses tracés des modèles personnels pour la feuille (INTERACTION § 3.7).
 *
 * C'est un outil de mesure : il montre les modèles et grise des cases à entourer, ce que le
 * jeu lui-même ne fait jamais (R1, R2).
 */
import { DIRS } from '../core/arrow';
import { calibrationPlan, choosePersonal, evaluate, toFlat, toStrokes, type Prompt, type Report } from '../core/evaluate';
import { GLYPHS } from '../core/glyphs';
import { Q } from '../core/grid';
import { Recognizer } from '../core/recognize';
import { smoothAndQuantize, type RawSample } from '../core/smooth';
import { loadCorpus, parseCorpus, personalData, resetCorpus, saveCorpus, savePersonal, type Corpus } from './corpus';
import { SHEET_MARGIN, cellPx, sheetWidth } from './layout';
import { resetRecognizer } from './recognition';
import { linesSvg, shapeSvg } from './shapes';
import { percentile, settings } from './store';
import { S } from './strings';

const MEMORY_MS = 2000;

export function mountCalibration(root: HTMLElement): () => void {
  let corpus: Corpus = loadCorpus(settings.grid);
  let plan: Prompt[] = calibrationPlan(corpus.n, corpus.seed);
  root.innerHTML = '';
  const page = document.createElement('main');
  page.className = 'ap-page ap-calib';
  page.innerHTML = `
    <header class="ap-head">
      <a class="ap-back" href="#/">${S.back}</a>
      <h1>${S.cTitle}</h1>
      <p class="ap-sub">${S.cIntro}</p>
    </header>
    <p class="ap-progress" data-testid="progress"></p>
    <section class="ap-prompt" aria-live="polite">
      <p class="ap-prompt-text"></p>
      <div class="ap-prompt-model"></div>
    </section>
    <div class="ap-sheet ap-pad"><canvas class="ap-layer ap-input" role="img" aria-label="${S.cTitle}"></canvas></div>
    <nav class="ap-tools">
      <button type="button" data-act="clear">${S.cClear}</button>
      <button type="button" data-act="skip">${S.cSkip}</button>
      <button type="button" data-act="save" class="ap-primary">${S.cSave}</button>
    </nav>
    <p class="ap-status" role="status" aria-live="polite"></p>
    <section class="ap-card">
      <h2>${S.cResults}</h2>
      <button type="button" data-act="compute">${S.cCompute}</button>
      <div class="ap-report" data-testid="report"></div>
    </section>
    <section class="ap-card">
      <h2>${S.cPersonalTitle}</h2>
      <p class="ap-personal"></p>
      <div class="ap-tools ap-tools-flat">
        <button type="button" data-act="use">${S.cPersonalUse}</button>
        <button type="button" data-act="drop">${S.cPersonalDrop}</button>
      </div>
    </section>
    <section class="ap-card">
      <h2>${S.cDataTitle}</h2>
      <div class="ap-tools ap-tools-flat">
        <button type="button" data-act="export">${S.cExport}</button>
        <button type="button" data-act="copy">${S.cCopy}</button>
        <label class="ap-file">${S.cImport}<input type="file" accept="application/json,.json" data-act="import" /></label>
        <button type="button" data-act="reset">${S.cReset}</button>
      </div>
    </section>
  `;
  root.append(page);

  const $ = <T extends Element>(sel: string) => page.querySelector<T>(sel)!;
  const canvas = $<HTMLCanvasElement>('canvas');
  const padEl = $<HTMLDivElement>('.ap-pad');
  const progress = $<HTMLParagraphElement>('.ap-progress');
  const promptText = $<HTMLParagraphElement>('.ap-prompt-text');
  const promptModel = $<HTMLDivElement>('.ap-prompt-model');
  const status = $<HTMLParagraphElement>('.ap-status');
  const report = $<HTMLDivElement>('.ap-report');
  const personal = $<HTMLParagraphElement>('.ap-personal');

  const n = corpus.n;
  let W = 0;
  let cell = 0;
  let dpr = 1;
  let strokes: { samples: RawSample[]; t0: number }[] = [];
  let live: { id: number; samples: RawSample[]; t0: number } | null = null;
  let memoryTimer = 0;
  let statusTimer = 0;
  let resetArmed = 0;
  const colors = { paper: '', grid: '', gridStrong: '', ink: '', target: '' };

  function say(text: string): void {
    status.textContent = text;
    window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => (status.textContent = ''), 3000);
  }

  // ───────── Feuille d'étalonnage ─────────
  function resize(): void {
    W = Math.min(sheetWidth(), 420);
    cell = cellPx(n, W);
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    padEl.style.width = `${W}px`;
    padEl.style.height = `${W}px`;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(W * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${W}px`;
    const cs = getComputedStyle(page);
    colors.paper = cs.getPropertyValue('--paper').trim();
    colors.grid = cs.getPropertyValue('--grid').trim();
    colors.gridStrong = cs.getPropertyValue('--grid-strong').trim();
    colors.ink = cs.getPropertyValue('--ink').trim();
    colors.target = cs.getPropertyValue('--target').trim();
    render();
  }

  const ux = (u: number) => SHEET_MARGIN + (u / Q) * cell;
  const toUnits = (lx: number, ly: number) => ({ x: ((lx - SHEET_MARGIN) / cell) * Q, y: ((ly - SHEET_MARGIN) / cell) * Q });

  function render(): void {
    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = colors.paper;
    ctx.fillRect(0, 0, W, W);
    const p = plan[corpus.next];
    if (p?.kind === 'contour') {
      ctx.fillStyle = colors.target;
      for (const c of p.cells) ctx.fillRect(ux((c % n) * Q), ux(Math.floor(c / n) * Q), cell, cell);
    }
    ctx.lineWidth = 1;
    for (let i = 0; i <= n; i++) {
      const v = SHEET_MARGIN + i * cell;
      ctx.strokeStyle = i === 0 || i === n ? colors.gridStrong : colors.grid;
      ctx.beginPath();
      ctx.moveTo(v, SHEET_MARGIN);
      ctx.lineTo(v, SHEET_MARGIN + n * cell);
      ctx.moveTo(SHEET_MARGIN, v);
      ctx.lineTo(SHEET_MARGIN + n * cell, v);
      ctx.stroke();
    }
    if (p?.kind === 'fleche') {
      ctx.fillStyle = colors.ink;
      ctx.beginPath();
      ctx.arc(ux(((p.cell % n) + 0.5) * Q), ux((Math.floor(p.cell / n) + 0.5) * Q), Math.max(3, cell * 0.12), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const s of live ? [...strokes, live] : strokes) {
      ctx.beginPath();
      s.samples.forEach((q, i) => (i ? ctx.lineTo(ux(q.x), ux(q.y)) : ctx.moveTo(ux(q.x), ux(q.y))));
      ctx.stroke();
    }
  }

  function local(e: PointerEvent): { x: number; y: number } {
    const r = canvas.getBoundingClientRect();
    return toUnits(e.clientX - r.left, e.clientY - r.top);
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (live || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* pointeur synthétique */
    }
    const u = local(e);
    live = { id: e.pointerId, samples: [{ x: u.x, y: u.y, t: e.timeStamp }], t0: performance.now() };
    render();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!live || live.id !== e.pointerId) return;
    const evs = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
    for (const ce of evs.length ? evs : [e]) {
      const u = local(ce);
      live.samples.push({ x: u.x, y: u.y, t: ce.timeStamp });
    }
    render();
  });
  const end = (e: PointerEvent) => {
    if (!live || live.id !== e.pointerId) return;
    if (e.type !== 'pointercancel' && live.samples.length > 1) strokes.push({ samples: live.samples, t0: live.t0 });
    live = null;
    render();
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // ───────── Consigne ─────────
  function showPrompt(): void {
    window.clearTimeout(memoryTimer);
    strokes = [];
    const saved = corpus.samples.length;
    progress.textContent = S.cProgress(corpus.next, plan.length, saved);
    const p = plan[corpus.next];
    promptModel.innerHTML = '';
    promptModel.style.transform = '';
    if (!p) {
      promptText.textContent = S.cDone;
      const again = document.createElement('button');
      again.type = 'button';
      again.textContent = S.cAgain;
      again.addEventListener('click', () => {
        corpus.next = 0;
        saveCorpus(corpus);
        showPrompt();
      });
      promptModel.append(again);
    } else if (p.kind === 'glyphe') {
      promptText.textContent = { modele: S.cModel, petit: S.cSmall, tourne: S.cRotated, memoire: S.cMemory }[p.mode];
      promptModel.innerHTML = shapeSvg(p.id, p.variant, 84);
      if (p.mode === 'tourne') promptModel.style.transform = `rotate(${p.angle}deg)`;
      if (p.mode === 'memoire')
        memoryTimer = window.setTimeout(() => {
          promptModel.innerHTML = '';
          promptText.textContent = S.cMemoryHidden;
        }, MEMORY_MS);
    } else if (p.kind === 'contour') {
      promptText.textContent = S.cContour;
    } else if (p.kind === 'fleche') {
      promptText.textContent = S.cArrow;
      const [dx, dy] = DIRS[p.dir];
      const tip = { x: 50 + dx * 40, y: 50 + dy * 40 };
      const back = (sx: number) => ({ x: tip.x - 16 * dx - sx * 10 * -dy, y: tip.y - 16 * dy - sx * 10 * dx });
      promptModel.innerHTML = linesSvg(
        [
          [{ x: 50 - dx * 30, y: 50 - dy * 30 }, tip],
          [back(1), tip, back(-1)],
        ],
        64,
      );
    } else {
      promptText.textContent = S.cScribble;
    }
    render();
  }

  function finished(): { strokes: number[][]; ms: number } | null {
    if (!strokes.length) return null;
    const pts = strokes.map((s) => smoothAndQuantize(s.samples));
    const last = strokes[strokes.length - 1].samples;
    return { strokes: toFlat(pts), ms: Math.round(last[last.length - 1].t - strokes[0].samples[0].t) };
  }

  $<HTMLButtonElement>('[data-act="clear"]').addEventListener('click', () => {
    strokes = [];
    render();
  });
  $<HTMLButtonElement>('[data-act="skip"]').addEventListener('click', () => {
    if (corpus.next >= plan.length) return;
    corpus.next++;
    saveCorpus(corpus);
    showPrompt();
  });
  $<HTMLButtonElement>('[data-act="save"]').addEventListener('click', () => {
    const p = plan[corpus.next];
    if (!p) return;
    const f = finished();
    if (!f) {
      say(S.cEmpty);
      return;
    }
    corpus.samples.push({ prompt: p, strokes: f.strokes, pointer: lastPointer, at: new Date().toISOString(), ms: f.ms });
    corpus.next++;
    if (!saveCorpus(corpus)) say(S.cSaveFail);
    showPrompt();
  });
  let lastPointer = 'touch';
  canvas.addEventListener('pointerdown', (e) => (lastPointer = e.pointerType || 'touch'), { capture: true });

  // ───────── Résultats ─────────
  function pct(x: number | null): string {
    return x === null ? '—' : `${Math.round(x * 1000) / 10} %`;
  }

  function renderReport(r: Report, recogMs: number[]): void {
    const finger = corpus.samples.every((s) => s.pointer !== 'mouse');
    const target = finger ? 85 : 90;
    const okTop = (x: number | null) => (x === null ? '' : x * 100 >= target ? ' ✓' : ' ✗');
    const pairs = r.riskyPairs.length
      ? r.riskyPairs.map((p) => `<span class="ap-pair">${shapeSvg(p.a, 0, 28)}${shapeSvg(p.b, 0, 28)} ${pct(p.rate)}</span>`).join(' ')
      : S.cPairsNone;
    const cellErr = r.contours.cells ? r.contours.cellErrors / r.contours.cells : null;
    const p95 = percentile(recogMs, 95);
    report.innerHTML = `
      <dl class="ap-results">
        <dt>${S.cTop1}, ${S.cTop1Ref}</dt><dd data-testid="top1-ref">${pct(r.top1Reference)}${okTop(r.top1Reference)} <small>${S.cTarget(target)}</small></dd>
        <dt>${S.cTop1}, ${S.cTop1Pers}</dt><dd>${pct(r.top1Personal)}${okTop(r.top1Personal)}</dd>
        <dt>${S.cPairs}</dt><dd>${pairs}</dd>
        <dt>${S.cChirality}</dt><dd>${r.chirality.total ? `${r.chirality.wrong} / ${r.chirality.total}` : '—'} <small>${S.cTarget(3).replace('objectif', 'objectif <')}</small></dd>
        <dt>${S.cArrows}</dt><dd>${r.arrows.total ? `${r.arrows.rightDir} / ${r.arrows.total}` : '—'}</dd>
        <dt>${S.cScribbles}</dt><dd>${r.scribbles.total ? `${r.scribbles.accepted} / ${r.scribbles.total}` : '—'} <small>${S.cTarget(2).replace('objectif', 'objectif <')}</small></dd>
        <dt>${S.cContours}</dt><dd>${pct(cellErr)} <small>${S.cTarget(2).replace('objectif', 'objectif <')}</small></dd>
        <dt>${S.cSpeed}</dt><dd>${p95 === null ? '—' : `${p95.toFixed(1)} ms`} <small>objectif < 30 ms</small></dd>
      </dl>
      <h3>${S.cPerGlyph}</h3>
      <table class="ap-table">
        <thead><tr><th>${S.cColShape}</th><th>${S.cColN}</th><th>${S.cColRef}</th><th>${S.cColPers}</th></tr></thead>
        <tbody>${r.glyphs
          .filter((g) => g.total)
          .map((g) => `<tr><td>${shapeSvg(g.id, 0, 28)}</td><td>${g.total}</td><td>${pct(g.reference / g.total)}</td><td>${pct(g.personal / g.total)}</td></tr>`)
          .join('')}</tbody>
      </table>`;
  }

  $<HTMLButtonElement>('[data-act="compute"]').addEventListener('click', () => {
    const glyphs = corpus.samples.filter((s) => s.prompt.kind === 'glyphe');
    if (!corpus.samples.length) {
      report.textContent = S.cNoGlyph;
      return;
    }
    report.textContent = S.cComputing;
    window.setTimeout(() => {
      const r = evaluate(corpus.samples);
      const rec = new Recognizer();
      const ms: number[] = [];
      for (const s of glyphs) {
        const t = performance.now();
        rec.recognize(toStrokes(s.strokes));
        ms.push(performance.now() - t);
      }
      renderReport(r, ms);
    }, 30);
  });

  // ───────── Modèles personnels ─────────
  function showPersonal(): void {
    const p = personalData();
    personal.textContent = p ? S.cPersonalOn(p.templates.length) : S.cPersonalOff;
  }
  $<HTMLButtonElement>('[data-act="use"]').addEventListener('click', () => {
    const p = choosePersonal(corpus.samples);
    if (!p.templates.length) {
      say(S.cPersonalNone);
      return;
    }
    savePersonal(p);
    resetRecognizer();
    showPersonal();
  });
  $<HTMLButtonElement>('[data-act="drop"]').addEventListener('click', () => {
    savePersonal(null);
    resetRecognizer();
    showPersonal();
  });

  // ───────── Données ─────────
  const exportText = () => JSON.stringify(corpus);
  $<HTMLButtonElement>('[data-act="export"]').addEventListener('click', () => {
    const blob = new Blob([exportText()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `arpenteurs-etalonnage-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $<HTMLButtonElement>('[data-act="copy"]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(exportText());
      say(S.mExported);
    } catch {
      say(S.mExportFallback);
    }
  });
  $<HTMLInputElement>('[data-act="import"]').addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const c = parseCorpus(await file.text());
    if (!c) {
      say(S.cImportBad);
      return;
    }
    corpus = c;
    plan = calibrationPlan(corpus.n, corpus.seed);
    saveCorpus(corpus);
    say(S.cImported(c.samples.length));
    showPrompt();
  });
  const resetBtn = $<HTMLButtonElement>('[data-act="reset"]');
  resetBtn.addEventListener('click', () => {
    if (!resetArmed) {
      resetBtn.textContent = S.confirm;
      resetArmed = window.setTimeout(() => {
        resetArmed = 0;
        resetBtn.textContent = S.cReset;
      }, 3000);
      return;
    }
    window.clearTimeout(resetArmed);
    resetArmed = 0;
    resetBtn.textContent = S.cReset;
    resetCorpus();
    corpus = loadCorpus(settings.grid);
    plan = calibrationPlan(corpus.n, corpus.seed);
    report.innerHTML = '';
    say(S.cResetDone);
    showPrompt();
  });

  // Points d'accès pour les tests de bout en bout.
  (window as unknown as { __apCalib: unknown }).__apCalib = {
    prompt: () => plan[corpus.next] ?? null,
    geometry: () => {
      const r = canvas.getBoundingClientRect();
      return { left: r.left, top: r.top, margin: SHEET_MARGIN, cell };
    },
    count: () => corpus.samples.length,
    glyphCount: () => GLYPHS.length,
  };

  window.addEventListener('resize', resize);
  resize();
  showPrompt();
  showPersonal();
  return () => {
    window.removeEventListener('resize', resize);
    window.clearTimeout(memoryTimer);
    window.clearTimeout(statusTimer);
    window.clearTimeout(resetArmed);
  };
}
