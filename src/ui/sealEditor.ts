/**
 * Table à dessin : composant réutilisable d’édition de sceau.
 * Utilisé en mode libre (atelier), dans les défis de leçon, les énigmes et les commissions.
 *
 * Interactions :
 *  - clic sur un glyphe de la palette → placé au premier emplacement pertinent ;
 *  - glisser-déposer depuis la palette vers un emplacement précis ;
 *  - glisser un glyphe posé vers un autre emplacement → échange ;
 *  - clic sur un glyphe posé → retiré.
 * La lecture du sceau (stabilité, puissance, notes) est recalculée à chaque modification.
 */
import type { App } from './app';
import type { SealDraft, SpellEffect, SpellRequirement } from '../core/types';
import { h, s, clear, put } from './dom';
import { audio } from './audio';
import { glyphIcon, FAMILY_COLORS, familyName } from './glyph';
import { t } from '../i18n';
import { GLYPHS, circleById, glyphById, inkById } from '../data/glyphs';
import { ELEMENTS } from '../data/elements';
import {
  describeEffect,
  durationName,
  emptyDraft,
  formName,
  related,
  unmetRequirements,
  vectorName,
  STABLE_THRESHOLD,
  FAIL_THRESHOLD,
  parseEntry,
} from '../core/spell';

export interface SealEditorOptions {
  app: App;
  draft?: SealDraft;
  requirement?: SpellRequirement;
  castLabel?: string;
  /** Appelé quand le joueur lance le sceau. Renvoyer false pour ne pas animer. */
  onCast?: (draft: SealDraft, effect: SpellEffect) => void;
  allowSave?: boolean;
  /** Afficher le bouton de lancer (sinon esquisse seule). */
  castable?: boolean;
  compact?: boolean;
  /** Le lancer ne coûte rien (défis de leçon : on présente le sceau au mentor). */
  free?: boolean;
  /** Lecture « à l’abri » : ignore la météo du jour (leçons à l’atelier). */
  indoors?: boolean;
  /** Raison supplémentaire d’empêcher le lancer (encre de l’énigme, exigence d’une commande…). */
  blocker?: (effect: SpellEffect, draft: SealDraft) => string | null;
}

type Slot = { kind: 'core' } | { kind: 'ring'; index: number };

const VB = 400;
const C = VB / 2;
const RING_R = 118;

export class SealEditor {
  el: HTMLElement;
  draft: SealDraft;
  private o: SealEditorOptions;
  private sealHost = h('div', { class: 'seal-host' });
  private reading = h('div', { class: 'reading' });
  private paletteEl = h('div', { class: 'palette' });
  private toolbar = h('div', { class: 'seal-toolbar' });
  /** Annonce pour les lecteurs d’écran : la lecture du sceau après chaque modification. */
  private live = h('div', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
  private dragFrom: Slot | null = null;
  /** Dernier résultat de lancer, affiché juste sous le bouton (lisible sur mobile). */
  private lastResult: { lines: string[]; ok: boolean } | null = null;
  /** Glyphe posé « pris en main » (clic, toucher ou clavier) en attente d’un emplacement. */
  private picked: Slot | null = null;

  constructor(o: SealEditorOptions) {
    this.o = o;
    const circles = o.app.game.availableCircles();
    this.draft = o.draft ? structuredClone(o.draft) : emptyDraft(circles[circles.length - 1]?.id ?? 'simple');
    if (!o.app.game.availableCircles().some((c) => c.id === this.draft.circle)) this.setCircle('simple');
    if (!o.app.game.availableInks().some((i) => i.id === this.draft.ink)) this.draft.ink = 'commune';
    this.el = h(
      'div',
      { class: `seal-editor${o.compact ? ' compact' : ''}` },
      this.toolbar,
      h('div', { class: 'seal-main' }, this.paletteEl, h('div', { class: 'seal-center' }, this.sealHost), this.reading),
      this.live,
    );
    this.renderAll();
  }

  load(draft: SealDraft) {
    this.draft = structuredClone(draft);
    if (!this.o.app.game.availableCircles().some((c) => c.id === this.draft.circle)) this.setCircle('simple');
    if (!this.o.app.game.availableInks().some((i) => i.id === this.draft.ink)) this.draft.ink = 'commune';
    this.renderAll();
  }

  effect(): SpellEffect {
    return this.o.app.game.read(this.draft, this.o.indoors);
  }

  private setCircle(id: string) {
    const c = circleById.get(id)!;
    const kept = this.draft.ring.filter(Boolean) as string[];
    const ring: (string | null)[] = Array(c.slots).fill(null);
    kept.slice(0, c.slots).forEach((g, i) => (ring[i] = g));
    this.draft = { ...this.draft, circle: id, ring };
  }

  renderAll() {
    this.renderToolbar();
    this.renderPalette();
    this.renderSeal();
    this.renderReading();
  }

  private update() {
    this.lastResult = null;
    this.renderSeal();
    this.renderReading();
  }

  // ─────────── Barre d’outils ───────────
  private renderToolbar() {
    const game = this.o.app.game;
    clear(this.toolbar);
    const circleSel = h(
      'select',
      {
        'aria-label': t('Cercle'),
        onchange: (e: Event) => {
          this.setCircle((e.target as HTMLSelectElement).value);
          this.update();
        },
      },
      ...game.availableCircles().map((c) =>
        h('option', { value: c.id, selected: c.id === this.draft.circle }, `${c.name} (${c.slots})`),
      ),
    );
    const inkSel = h(
      'select',
      {
        'aria-label': t('Encre'),
        onchange: (e: Event) => {
          this.draft.ink = (e.target as HTMLSelectElement).value;
          this.update();
        },
      },
      ...game.availableInks().map((i) =>
        h(
          'option',
          { value: i.id, selected: i.id === this.draft.ink },
          i.id === 'commune' ? i.name : t('{name} ({n} flacons)', { name: i.name, n: game.state.specialInks[i.id] ?? 0 }),
        ),
      ),
    );
    const savedSel =
      game.state.spells.length > 0
        ? h(
            'select',
            {
              'aria-label': t('Charger un sort du grimoire'),
              onchange: (e: Event) => {
                const sp = game.state.spells.find((x) => x.id === (e.target as HTMLSelectElement).value);
                if (sp) this.load(sp.draft);
              },
            },
            h('option', { value: '' }, t('— Charger un sort du grimoire —')),
            ...game.state.spells.map((sp) => h('option', { value: sp.id }, sp.name)),
          )
        : null;
    put(
      this.toolbar,
      h('label', { class: 'field' }, h('span', null, t('Cercle')), circleSel),
      h('label', { class: 'field' }, h('span', null, t('Encre')), inkSel),
      savedSel ? h('label', { class: 'field grow' }, h('span', null, t('Grimoire')), savedSel) : null,
      h(
        'button',
        {
          class: 'btn ghost',
          type: 'button',
          title: t('Effacer le sceau'),
          onclick: () => {
            this.draft = emptyDraft(this.draft.circle, this.draft.ink);
            this.update();
          },
        },
        t('Effacer'),
      ),
    );
  }

  // ─────────── Palette ───────────
  private renderPalette() {
    const game = this.o.app.game;
    clear(this.paletteEl);
    const known = GLYPHS.filter((g) => game.knows(g.id));
    if (!known.length) {
      this.paletteEl.append(h('p', { class: 'muted' }, t('Tu ne connais encore aucun glyphe. Commence par la première leçon.')));
      return;
    }
    for (const fam of ['coeur', 'forme', 'vecteur', 'modulateur'] as const) {
      const list = known.filter((g) => g.family === fam);
      if (!list.length) continue;
      this.paletteEl.append(
        h('div', { class: 'palette-group' }, h('h4', { style: `color:${FAMILY_COLORS[fam]}` }, familyName(fam)),
          h(
            'div',
            { class: 'palette-items' },
            ...list.map((g) => {
              const lvl = game.state.glyphs[g.id] ?? 1;
              const btn = h(
                'button',
                {
                  type: 'button',
                  class: 'palette-glyph',
                  draggable: 'true',
                  title: `${g.name} (${g.runeName}) — ${g.summary}\n${t('Encre {n}', { n: g.ink })} · ${t('Stabilité {n}', { n: signed(g.stability) })}${g.power ? ` · ${t('Puissance {n}', { n: signed(g.power) })}` : ''}`,
                  'aria-label': t('Placer {name}', { name: g.name }),
                  onclick: () => this.autoPlace(g.id),
                  ondragstart: (e: DragEvent) => {
                    this.dragFrom = null;
                    e.dataTransfer?.setData('text/glyph', g.id);
                    e.dataTransfer!.effectAllowed = 'copyMove';
                  },
                },
                glyphIcon(g.id, 34),
                h('span', { class: 'pg-name' }, g.name),
                h('span', { class: `pg-level lvl-${lvl}`, title: ['', t('appris'), t('étudié'), t('maîtrisé'), t('virtuose')][lvl] }, lvl >= 4 ? '✦' : '•'.repeat(lvl)),
              );
              return btn;
            }),
          ),
        ),
      );
    }
    const ligs = game.state.ligatures.filter((l) => game.canTrace(l));
    if (ligs.length) {
      this.paletteEl.append(
        h(
          'div',
          { class: 'palette-group' },
          h('h4', { style: 'color:var(--accent)' }, t('Ligatures')),
          h(
            'div',
            { class: 'palette-items' },
            ...ligs.map((l) => {
              const parts = parseEntry(l);
              return h(
                'button',
                {
                  type: 'button',
                  class: 'palette-glyph ligature',
                  draggable: 'true',
                  title: t('Ligature {names} : deux glyphes dans un seul emplacement (+1 encre, −5 stabilité).', { names: parts.map((g) => g.name).join(' ‿ ') }),
                  'aria-label': t('Placer la ligature {a} et {b}', { a: parts[0]?.name ?? '', b: parts.slice(1).map((g) => g.name).join(', ') }),
                  onclick: () => this.autoPlace(l),
                  ondragstart: (e: DragEvent) => {
                    this.dragFrom = null;
                    e.dataTransfer?.setData('text/glyph', l);
                  },
                },
                h('span', { class: 'lig-icons' }, ...parts.map((g) => glyphIcon(g.id, 22))),
                h('span', { class: 'pg-name' }, parts.map((g) => g.name).join('‿')),
              );
            }),
          ),
        ),
      );
    }
  }

  /** Affiche le résultat d’un lancer sous le bouton. */
  showResult(lines: string[], ok = true) {
    this.lastResult = { lines, ok };
    this.renderReading();
  }

  private autoPlace(id: string) {
    audio.quill();
    const g = glyphById.get(id);
    if (g?.family === 'coeur' && !this.draft.core) this.draft.core = id;
    else {
      const idx = this.draft.ring.indexOf(null);
      if (idx === -1) {
        this.o.app.toast('erreur', t('L’anneau est plein : retire un glyphe ou choisis un cercle plus grand.'));
        return;
      }
      this.draft.ring[idx] = id;
    }
    this.update();
  }

  private place(slot: Slot, id: string | null) {
    if (slot.kind === 'core') {
      if (id && glyphById.get(id)?.family !== 'coeur') {
        this.o.app.toast('erreur', t('Seul un glyphe-cœur peut occuper le centre du sceau.'));
        return false;
      }
      this.draft.core = id;
    } else this.draft.ring[slot.index] = id;
    return true;
  }

  /** Échange le contenu de deux emplacements (le centre n’accepte qu’un cœur). */
  private swap(from: Slot, to: Slot) {
    const a = this.getSlot(from);
    const b = this.getSlot(to);
    const prev = structuredClone(this.draft);
    if (!this.place(to, a) || !this.place(from, b)) this.draft = prev;
    this.update();
  }

  private getSlot(slot: Slot): string | null {
    return slot.kind === 'core' ? this.draft.core : this.draft.ring[slot.index];
  }

  // ─────────── Sceau (SVG) ───────────
  private renderSeal(animate = false) {
    clear(this.sealHost);
    const circle = circleById.get(this.draft.circle)!;
    const ink = inkById.get(this.draft.ink)!;
    const eff = this.effect();
    const n = circle.slots;
    const pos = (i: number) => {
      const a = (-90 + (i * 360) / n) * (Math.PI / 180);
      return { x: C + RING_R * Math.cos(a), y: C + RING_R * Math.sin(a) };
    };
    const statusClass = `st-${eff.status}`;
    const svg = s('svg', {
      viewBox: `0 0 ${VB} ${VB}`,
      class: `seal-svg ${statusClass}${animate ? ' casting' : ''}`,
      role: 'img',
      'aria-label': t('Sceau : {effect}', { effect: describeEffect(eff) }),
    });

    // Cadre
    const inkStroke = `var(--seal-ink-${ink.id}, ${ink.color})`;
    const frame = s('g', { class: 'frame', style: `stroke:${inkStroke}` });
    frame.append(s('circle', { cx: C, cy: C, r: 178, class: 'frame-line' }));
    if (circle.id === 'double' || circle.id === 'etoile') frame.append(s('circle', { cx: C, cy: C, r: 166, class: 'frame-line thin' }));
    if (circle.id === 'etoile') {
      const pts = Array.from({ length: 7 }, (_, i) => {
        const a = (-90 + ((i * 3) % 7) * (360 / 7)) * (Math.PI / 180);
        return `${C + 166 * Math.cos(a)},${C + 166 * Math.sin(a)}`;
      }).join(' ');
      frame.append(s('polygon', { points: pts, class: 'frame-line thin star' }));
    }
    frame.append(s('circle', { cx: C, cy: C, r: RING_R, class: 'frame-line guide' }));
    svg.append(frame);

    // Relations d’adjacence
    const rel = s('g', { class: 'relations' });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      if (n === 2 && i === 1) break;
      // Pour une ligature, c’est son dernier glyphe qui touche le voisin suivant, et le premier le précédent.
      const a = this.draft.ring[i] ? parseEntry(this.draft.ring[i]!).at(-1) : undefined;
      const b = this.draft.ring[j] ? parseEntry(this.draft.ring[j]!)[0] : undefined;
      if (!a || !b) continue;
      const kind = related(a, b, 'harmonies') ? 'harmonie' : related(a, b, 'conflicts') ? 'conflit' : null;
      if (!kind) continue;
      const p = pos(i);
      const q = pos(j);
      const sweep = 1;
      rel.append(
        s('path', {
          d: `M${p.x} ${p.y} A${RING_R} ${RING_R} 0 0 ${sweep} ${q.x} ${q.y}`,
          class: `rel rel-${kind}`,
        }),
      );
    }
    const core = this.draft.core ? glyphById.get(this.draft.core) : undefined;
    if (core) {
      this.draft.ring.forEach((id, i) => {
        if (!id) return;
        const gs = parseEntry(id);
        const kind = gs.some((g) => related(core, g, 'conflicts')) ? 'conflit' : gs.some((g) => related(core, g, 'harmonies')) ? 'harmonie' : null;
        if (!kind) return;
        const p = pos(i);
        rel.append(s('line', { x1: C, y1: C, x2: p.x, y2: p.y, class: `rel-core rel-${kind}` }));
      });
    }
    svg.append(rel);

    // Emplacements
    const mkSlot = (slot: Slot, x: number, y: number, r: number) => {
      const id = this.getSlot(slot);
      const parts = id ? parseEntry(id) : [];
      const g = parts.length ? { name: parts.map((x) => x.name).join(' ‿ ') } : undefined;
      const group = s('g', {
        class: `slot${id ? ' filled' : ''}${slot.kind === 'core' ? ' core' : ''}${this.picked && sameSlot(this.picked, slot) ? ' picked' : ''}`,
        tabindex: 0,
        role: 'button',
        'aria-label': g ? t('{name} — activer pour le prendre, puis choisir un emplacement ; activer deux fois pour le retirer', { name: g.name }) : slot.kind === 'core' ? t('Centre vide') : t('Emplacement vide'),
        transform: `translate(${x} ${y})`,
      });
      group.append(s('circle', { r, class: 'slot-bg' }));
      if (parts.length) {
        const k = parts.length;
        const scale = (r * (k > 1 ? 0.95 : 1.45)) / 100;
        parts.forEach((gp, idx) => {
          const dx = k > 1 ? (idx === 0 ? -r * 0.42 : r * 0.42) : 0;
          group.append(
            s('path', {
              d: gp.path,
              transform: `translate(${dx} 0) scale(${scale}) translate(-50 -50)`,
              class: 'slot-glyph',
              style: `stroke:${inkStroke}`,
              'stroke-width': 6 / scale / 1.6,
            }),
          );
        });
        if (k > 1) group.append(s('path', { d: `M${-r * 0.3} ${r * 0.62} Q0 ${r * 0.85} ${r * 0.3} ${r * 0.62}`, class: 'lig-tie', style: `stroke:${inkStroke}` }));
      } else {
        group.append(s('text', { class: 'slot-hint', 'text-anchor': 'middle', dy: '0.35em' }, slot.kind === 'core' ? t('cœur') : '+'));
      }
      const remove = () => {
        this.picked = null;
        if (!id) return;
        this.place(slot, null);
        this.update();
      };
      // Prendre / poser / retirer : utilisable à la souris, au doigt et au clavier.
      const activate = () => {
        const from = this.picked;
        if (from && sameSlot(from, slot)) return remove();
        if (from) {
          this.picked = null;
          this.swap(from, slot);
          return;
        }
        if (id) {
          this.picked = slot;
          this.renderSeal();
          this.sealHost.querySelector<SVGGElement>('.slot.picked')?.focus();
        }
      };
      group.addEventListener('click', activate);
      group.addEventListener('keydown', (e) => {
        if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
          e.preventDefault();
          const all = [...this.sealHost.querySelectorAll<SVGGElement>('.slot')];
          const i = all.indexOf(group);
          const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
          all[(i + step + all.length) % all.length]?.focus();
          return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        } else if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          remove();
        } else if (e.key === 'Escape' && this.picked) {
          this.picked = null;
          this.renderSeal();
        }
      });
      if (id) {
        group.setAttribute('draggable', 'true');
        group.addEventListener('mousedown', () => (this.dragFrom = slot));
      }
      // Glisser-déposer (pointer events pour les glyphes posés, HTML5 pour la palette)
      group.addEventListener('dragover', (e) => {
        e.preventDefault();
        group.classList.add('drop');
      });
      group.addEventListener('dragleave', () => group.classList.remove('drop'));
      group.addEventListener('drop', (e) => {
        e.preventDefault();
        const gid = (e as DragEvent).dataTransfer?.getData('text/glyph');
        if (gid) {
          if (this.place(slot, gid)) this.update();
        }
      });
      group.addEventListener('pointerup', () => {
        if (this.dragFrom && !sameSlot(this.dragFrom, slot)) {
          const from = this.dragFrom;
          this.dragFrom = null;
          this.picked = null;
          this.swap(from, slot);
        }
      });
      return group;
    };
    svg.append(mkSlot({ kind: 'core' }, C, C, 48));
    for (let i = 0; i < n; i++) {
      const p = pos(i);
      svg.append(mkSlot({ kind: 'ring', index: i }, p.x, p.y, 36));
    }
    // Repère de la tête du sceau (emplacement nord, lu en premier)
    const top = pos(0);
    svg.append(
      s('g', { class: 'head-mark' }, s('title', null, t('Tête du sceau : le glyphe placé ici est tracé en premier (sa pénalité de stabilité est divisée par deux).')),
        s('path', { d: `M${top.x - 7} ${top.y - 50} L${top.x + 7} ${top.y - 50} L${top.x} ${top.y - 41} Z` })),
    );
    svg.addEventListener('pointerup', () => setTimeout(() => (this.dragFrom = null), 0));
    this.sealHost.append(svg);
    this.sealHost.append(h('p', { class: `effect-line ${statusClass}` }, describeEffect(eff)));
    this.sealHost.append(
      h(
        'p',
        { class: 'seal-hint small muted' },
        this.picked
          ? t('Glyphe en main : choisis un autre emplacement pour l’y déplacer (échange), ou touche-le à nouveau pour le retirer.')
          : t('Astuce : touche un glyphe posé pour le déplacer ; touche-le deux fois pour l’effacer.'),
      ),
    );
  }

  // ─────────── Lecture ───────────
  private renderReading() {
    const game = this.o.app.game;
    clear(this.reading);
    const eff = this.effect();
    const stab = eff.stability;
    const label = { stable: t('Stable'), instable: t('Instable'), echec: t('Rupture'), incomplet: t('Incomplet') }[eff.status];
    this.live.textContent = t('{label}, stabilité {n}. {effect} Encre {ink}.', { label, n: stab, effect: describeEffect(eff), ink: eff.inkCost });
    this.reading.append(
      h('h3', null, t('Lecture du sceau')),
      h(
        'div',
        { class: 'gauge', role: 'meter', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': stab, 'aria-label': t('Stabilité') },
        h('div', { class: `gauge-fill st-${eff.status}`, style: `width:${stab}%` }),
        h('div', { class: 'gauge-mark', style: `left:${FAIL_THRESHOLD}%` }),
        h('div', { class: 'gauge-mark', style: `left:${STABLE_THRESHOLD}%` }),
      ),
      h('p', { class: `status st-${eff.status}` }, t('{label} — stabilité {n}', { label, n: stab })),
      h(
        'dl',
        { class: 'stats' },
        h('dt', null, t('Élément')),
        h('dd', null, eff.elements.length ? eff.elements.map((e) => ELEMENTS[e].name).join(' + ') : '—'),
        h('dt', null, t('Forme')),
        h('dd', null, eff.status === 'incomplet' ? '—' : formName(eff.form)),
        h('dt', null, t('Vecteurs')),
        h('dd', null, eff.vectors.length ? eff.vectors.map(vectorName).join(', ') : '—'),
        h('dt', null, t('Puissance')),
        h('dd', null, eff.status === 'incomplet' ? '—' : String(eff.power)),
        h('dt', null, t('Durée')),
        h('dd', null, eff.status === 'incomplet' ? '—' : durationName(eff.duration)),
        h('dt', null, t('Encre')),
        h('dd', { class: eff.inkCost > game.state.ink ? 'warn' : '' }, `${eff.inkCost} / ${game.state.ink}`),
      ),
    );
    if (eff.notes.length) {
      this.reading.append(
        h(
          'ul',
          { class: 'notes' },
          ...eff.notes.map((n) =>
            h(
              'li',
              { class: `note note-${n.kind}` },
              h('span', null, n.text),
              n.delta ? h('span', { class: 'delta' }, `${n.delta > 0 ? '+' : ''}${n.delta}`) : null,
            ),
          ),
        ),
      );
    }
    if (this.o.requirement) {
      const unmet = unmetRequirements(eff, this.o.requirement);
      this.reading.append(
        h(
          'div',
          { class: `requirement ${unmet.length ? '' : 'ok'}` },
          h('strong', null, unmet.length ? t('Exigences :') : t('Toutes les exigences sont remplies.')),
          unmet.length ? h('ul', null, ...unmet.map((u) => h('li', null, u))) : null,
        ),
      );
    }
    const actions = h('div', { class: 'reading-actions' });
    if (this.o.castable !== false && this.o.onCast) {
      const err =
        eff.status === 'incomplet'
          ? t('Place un glyphe-cœur au centre.')
          : (this.o.free ? null : game.cannotPay(this.draft, eff)) ?? this.o.blocker?.(eff, this.draft) ?? null;
      actions.append(
        h(
          'button',
          {
            class: 'btn primary',
            type: 'button',
            disabled: eff.status === 'incomplet' || !!err,
            title: err ?? '',
            onclick: () => {
              const d = structuredClone(this.draft);
              const e = this.effect();
              this.renderSeal(true);
              audio.seal(e.status === 'stable' || e.status === 'instable');
              this.o.onCast!(d, e);
              setTimeout(() => this.renderAll(), 900);
            },
          },
          this.o.free ? this.o.castLabel ?? t('Présenter') : t('{action} ({n} encre)', { action: this.o.castLabel ?? t('Lancer'), n: eff.inkCost }),
        ),
      );
      if (err) actions.append(h('p', { class: 'cast-reason small' }, err));
    }
    if (this.lastResult) {
      actions.append(
        h(
          'div',
          { class: `cast-result ${this.lastResult.ok ? 'ok' : 'ko'}`, role: 'status' },
          h('ul', null, ...this.lastResult.lines.slice(0, 6).map((l) => h('li', null, l))),
        ),
      );
    }
    if (this.o.allowSave && eff.status !== 'incomplet') {
      actions.append(
        h(
          'button',
          {
            class: 'btn',
            type: 'button',
            onclick: () => {
              const name = window.prompt(t('Nom du sort à consigner au grimoire :'), suggestName(eff));
              if (name !== null) {
                game.saveSpell(name, this.draft);
                this.renderToolbar();
              }
            },
          },
          t('Consigner au grimoire'),
        ),
      );
    }
    this.reading.append(actions);
  }
}

const signed = (n: number) => `${n >= 0 ? '+' : ''}${n}`;

function sameSlot(a: Slot, b: Slot) {
  return a.kind === b.kind && (a.kind === 'core' || (b.kind === 'ring' && a.index === b.index));
}

export function suggestName(e: SpellEffect): string {
  if (!e.elements.length) return t('Sort');
  const el = ELEMENTS[e.elements[0]].name;
  const f = { contact: t('de contact'), rayon: t('en rayon'), sphere: t('en sphère'), rempart: t('en rempart'), courant: t('en courant') }[e.form];
  return `${el} ${f}${e.vectors.length ? ' ' + e.vectors.map(vectorName).join('-').toLowerCase() : ''}`;
}
