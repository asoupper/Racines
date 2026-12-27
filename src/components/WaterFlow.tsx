import React from 'react';
import { getWaterStatus, getZoneAt } from '../engine/rules';
import type { GameState, LevelDef, Point } from '../engine/types';

import { timing, type Invocation } from './invocation';

type Props = {
  invocation?: Invocation | null;
  level: LevelDef;
  state: GameState;
  kind: string;
  center: (p: Point) => { cx: number; cy: number };
};

// Work in CSS pixels: the single reserve is outside the board's SVG, while
// multizone reserves move with the grid. Read the transforms only on a change.
export function WaterFlow({ level, state, kind, center, invocation }: Props) {
  const layer = React.useRef<HTMLDivElement>(null);
  const previous = React.useRef({ level, state });
  const stream = React.useRef<Invocation | null>(null);
  const launched = React.useRef<{rootId: string; segment: number; grow: boolean} | null>(null);
  React.useLayoutEffect(() => {
    const before = previous.current;
    previous.current = { level, state };
    const last = stream.current;
    const changed = last?.start !== invocation?.start ||
      last?.rootId !== invocation?.rootId || last?.kind !== invocation?.kind;
    stream.current = invocation ?? null;
    const initial = changed && invocation && before.state === state ? invocation : null;
    const reserved = launched.current;
    if (changed || state !== before.state) launched.current = null;
    if (changed || (state !== before.state && (kind === 'undo' || kind === 'reset'))) {
      layer.current?.replaceChildren();
    }
    if (before.level !== level ||
        (!initial && (state === before.state || (kind !== 'grow' && kind !== 'retract'))) ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const host = layer.current!;
    const board = host.parentElement!;
    const matrix = board.querySelector<SVGSVGElement>('svg.puzzle')?.getScreenCTM();
    if (!matrix) return;
    const rect = host.getBoundingClientRect();
    const status = getWaterStatus(level, before.state);
    const point = (p: Point) => {
      const { cx, cy } = center(p);
      return new DOMPoint(cx, cy).matrixTransform(matrix);
    };
    const slots = board.querySelectorAll<SVGGElement>('[data-reservoir]');
    for (const root of level.roots) {
      const from = before.state.rootLengths[root.id] ?? 0;
      // L'action a déjà été validée. Animer la première goutte avant la
      // mutation, puis ignorer son doublon lors de la mise à jour du tableau.
      if (initial && root.id !== initial.rootId) continue;
      const to = initial ? from + (initial.kind === 'grow' ? 1 : -1)
                         : state.rootLengths[root.id] ?? 0;
      if (to < 0 || to > root.path.length) continue;
      const grow = to > from;
      for (let i = from; i !== to; i += grow ? 1 : -1) {
        const segment = grow ? i : i - 1;
        const zone = getZoneAt(level, root.path[segment].x, root.path[segment].y);
        const reservoir = Array.from(slots).find((slot) => slot.dataset.reservoir === zone);
        const index = grow ? --status[zone].remainingDrops : status[zone].remainingDrops++;
        if (!initial && reserved?.rootId === root.id && reserved.segment === segment &&
            reserved.grow === grow) continue;
        const slot = reservoir?.querySelector<SVGGElement>('[data-slot="' + index + '"]')?.getScreenCTM();
        if (!slot || !reservoir) continue;
        const source = new DOMPoint(slot.e, slot.f);
        const seed = point(root.seedPos);
        const path = [
          source,
          new DOMPoint((source.x + seed.x) / 2, Math.min(source.y, seed.y) - 10),
          seed,
          ...(initial && grow ? [] : root.path.slice(0, segment + 1).map(point)),
        ];
        if (!grow) path.reverse();
        const bead = document.createElement('i');
        bead.className = 'water-bead';
        bead.style.color = getComputedStyle(reservoir).color;
        let delay = 0;
        let duration = Math.min(730, 385 + segment * 48);
        if (initial) {
          const {flowStart, arrival} = timing(initial);
          const elapsed = performance.now() - initial.start;
          delay = Math.max(0, flowStart - elapsed);
          duration = Math.max(1, arrival - elapsed - delay);
          launched.current = {rootId: root.id, segment, grow};
        }
        bead.style.opacity = '0';
        host.append(bead);
        const flight = bead.animate(
          path.map(({ x, y }, j) => ({
            transform:
              'translate(' +
              (x - rect.left) +
              'px,' +
              (y - rect.top) +
              'px) scale(' +
              (j === 0 || j === path.length - 1 ? 0.45 : 1) +
              ')',
            opacity: j === path.length - 1 ? 0 : 1,
          })),
          { delay, duration, easing: 'ease-in-out' }
        );
        flight.onfinish = flight.oncancel = () => bead.remove();
      }
    }
  }, [level, state, kind, center, invocation]);
  return <div className="water-flow" ref={layer} aria-hidden="true" />;
}
