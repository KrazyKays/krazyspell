/**
 * Écran de mesure du jalon P0 (PROTOTYPE § 6, CONSEIL A1 bis).
 * Taille réelle d'une case (étalonnage par une carte de 85,6 mm), part des contours tracés
 * à la loupe au doigt, fluidité (images pendant le tracé, traitement à la levée), choix de
 * la grille et export manuel des mesures.
 */
import { DEFAULT_GRID, FALLBACK_GRID } from '../core/grid';
import { cellPx, sheetWidth } from './layout';
import { clearSheetState } from './sheetScreen';
import { measures, percentile, resetMeasures, saveSettings, settings } from './store';
import { S } from './strings';

const CARD_MM = 85.6;
const CELL_MIN_MM = 5.5;
const LOUPE_MAX_SHARE = 0.5;
const LOUPE_MIN_CONTOURS = 10;
const FRAME_BUDGET_MS = 16.7;
const LIFT_BUDGET_MS = 12;

export type Verdict = 'keep' | 'fallback' | 'pending';

/** Verdict A1 bis à partir des mesures. Exporté pour les tests. */
export function verdict(cellMm: number | null, loupeShare: number | null): Verdict {
  if (cellMm !== null && cellMm < CELL_MIN_MM) return 'fallback';
  if (loupeShare !== null && loupeShare > LOUPE_MAX_SHARE) return 'fallback';
  if (cellMm === null || loupeShare === null) return 'pending';
  return 'keep';
}

export function mountMeasures(root: HTMLElement): () => void {
  root.innerHTML = '';
  const page = document.createElement('main');
  page.className = 'ap-page ap-measures';
  root.append(page);

  const defaultCard = Math.round(Math.min(sheetWidth() - 32, 330));
  const fmt = (v: number | null) => (v === null ? '—' : `${v.toFixed(1)} ms`);
  let statusTimer = 0;

  function render(): void {
    const W = sheetWidth();
    const cell9 = cellPx(settings.grid, W);
    const cardPx = settings.cardPx ?? defaultCard;
    const cellMm = settings.cardPx ? (cell9 * CARD_MM) / settings.cardPx : null;

    const finger = measures.contours.filter((c) => c.pointer === 'touch' && c.grid === settings.grid);
    const withLoupe = finger.filter((c) => c.loupe).length;
    const loupeShare = finger.length >= LOUPE_MIN_CONTOURS ? withLoupe / finger.length : null;

    const f95 = percentile(measures.frames, 95);
    const f50 = percentile(measures.frames, 50);
    const l95 = percentile(measures.lift, 95);
    const l50 = percentile(measures.lift, 50);
    const v = verdict(cellMm, loupeShare);
    const verdictText = v === 'keep' ? S.mVerdictKeep : v === 'fallback' ? S.mVerdictFallback : S.mVerdictPending;

    page.innerHTML = `
      <header class="ap-head">
        <a class="ap-back" href="#/">${S.back}</a>
        <h1>${S.mTitle}</h1>
        <p class="ap-sub">${S.mIntro}</p>
      </header>

      <section class="ap-card ap-verdict" data-verdict="${v}" aria-live="polite">
        <h2>${S.mVerdictTitle}</h2>
        <p data-testid="verdict"><strong>${verdictText}</strong></p>
      </section>

      <section class="ap-card">
        <h2>${S.mCellTitle}</h2>
        <p>${S.mCellHelp}</p>
        <div class="ap-cardbar" style="width:${cardPx}px" aria-hidden="true"></div>
        <label class="ap-row">
          <span>${S.mCardBar}</span>
          <input type="range" data-k="card" min="120" max="${Math.max(400, Math.round(W))}" step="1" value="${cardPx}" />
          <output>${cardPx} px</output>
        </label>
        <p data-testid="cell-mm">${cellMm === null ? S.mCellPending : `${S.mCellResult(cellMm.toFixed(2).replace('.', ','))} ${cellMm >= CELL_MIN_MM ? S.mCellOk : S.mCellKo}`}</p>
      </section>

      <section class="ap-card">
        <h2>${S.mLoupeTitle}</h2>
        <p>${S.mLoupeResult(withLoupe, finger.length)}</p>
        <p>${loupeShare === null ? S.mLoupeFew : loupeShare > LOUPE_MAX_SHARE ? S.mLoupeKo : S.mLoupeOk}</p>
      </section>

      <section class="ap-card">
        <h2>${S.mPerfTitle}</h2>
        ${
          f95 === null && l95 === null
            ? `<p>${S.mNoData}</p>`
            : `<table class="ap-table">
                <thead><tr><th></th><th>médiane</th><th>p95</th><th>budget</th><th></th></tr></thead>
                <tbody>
                  <tr><th scope="row">${S.mFrames}</th><td>${fmt(f50)}</td><td>${fmt(f95)}</td><td>${FRAME_BUDGET_MS} ms</td>
                    <td>${f95 === null ? '' : f95 <= FRAME_BUDGET_MS ? S.mPerfOk : S.mPerfKo}</td></tr>
                  <tr><th scope="row">${S.mLift}</th><td>${fmt(l50)}</td><td>${fmt(l95)}</td><td>${LIFT_BUDGET_MS} ms</td>
                    <td>${l95 === null ? '' : l95 <= LIFT_BUDGET_MS ? S.mPerfOk : S.mPerfKo}</td></tr>
                </tbody>
              </table>
              <p class="ap-small">${measures.frames.length} images, ${measures.lift.length} levées.</p>`
        }
      </section>

      <section class="ap-card">
        <h2>${S.mGridTitle}</h2>
        <p>${S.mGridHelp}</p>
        <div class="ap-choice" role="radiogroup" aria-label="${S.mGridTitle}">
          <label><input type="radio" name="grid" value="${DEFAULT_GRID}" ${settings.grid === DEFAULT_GRID ? 'checked' : ''}/> ${S.mGrid9}</label>
          <label><input type="radio" name="grid" value="${FALLBACK_GRID}" ${settings.grid === FALLBACK_GRID ? 'checked' : ''}/> ${S.mGrid7}</label>
        </div>
        <label class="ap-check"><input type="checkbox" data-k="filigree" ${settings.filigree ? 'checked' : ''}/> ${S.mFiligree}</label>
      </section>

      <section class="ap-card">
        <h2>${S.mDataTitle}</h2>
        <div class="ap-tools">
          <button type="button" data-act="export">${S.mExport}</button>
          <button type="button" data-act="reset">${S.mReset}</button>
        </div>
        <textarea class="ap-export" readonly hidden aria-label="${S.mExport}"></textarea>
        <p class="ap-status" role="status" aria-live="polite"></p>
      </section>
    `;
    wire(cellMm, loupeShare, v);
  }

  function say(text: string): void {
    const st = page.querySelector<HTMLParagraphElement>('.ap-status');
    if (!st) return;
    st.textContent = text;
    window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => (st.textContent = ''), 3000);
  }

  function wire(cellMm: number | null, loupeShare: number | null, v: Verdict): void {
    const range = page.querySelector<HTMLInputElement>('[data-k="card"]')!;
    const bar = page.querySelector<HTMLDivElement>('.ap-cardbar')!;
    const out = range.nextElementSibling as HTMLOutputElement;
    range.addEventListener('input', () => {
      bar.style.width = `${range.value}px`;
      out.textContent = `${range.value} px`;
    });
    range.addEventListener('change', () => {
      settings.cardPx = Number(range.value);
      saveSettings();
      render();
    });
    page.querySelectorAll<HTMLInputElement>('input[name="grid"]').forEach((r) =>
      r.addEventListener('change', () => {
        settings.grid = Number(r.value);
        saveSettings();
        clearSheetState(settings.grid);
        render();
      }),
    );
    page.querySelector<HTMLInputElement>('[data-k="filigree"]')!.addEventListener('change', (e) => {
      settings.filigree = (e.target as HTMLInputElement).checked;
      saveSettings();
    });
    page.querySelector('[data-act="export"]')!.addEventListener('click', async () => {
      const data = JSON.stringify(
        {
          version: 'p0',
          date: new Date().toISOString(),
          ecran: { largeurCss: window.innerWidth, hauteurCss: window.innerHeight, dpr: window.devicePixelRatio },
          reglages: { ...settings },
          caseMm: cellMm,
          partLoupe: loupeShare,
          verdict: v,
          images: { n: measures.frames.length, p50: percentile(measures.frames, 50), p95: percentile(measures.frames, 95) },
          levees: { n: measures.lift.length, p50: percentile(measures.lift, 50), p95: percentile(measures.lift, 95) },
          contours: measures.contours,
        },
        null,
        1,
      );
      try {
        await navigator.clipboard.writeText(data);
        say(S.mExported);
      } catch {
        const ta = page.querySelector<HTMLTextAreaElement>('.ap-export')!;
        ta.hidden = false;
        ta.value = data;
        ta.select();
        say(S.mExportFallback);
      }
    });
    const resetBtn = page.querySelector<HTMLButtonElement>('[data-act="reset"]')!;
    let armed = 0;
    resetBtn.addEventListener('click', () => {
      if (!armed) {
        resetBtn.textContent = S.confirm;
        armed = window.setTimeout(() => {
          armed = 0;
          resetBtn.textContent = S.mReset;
        }, 3000);
        return;
      }
      window.clearTimeout(armed);
      resetMeasures();
      render();
      say(S.mResetDone);
    });
  }

  render();
  return () => window.clearTimeout(statusTimer);
}
