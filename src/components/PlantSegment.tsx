import React from 'react';
import { ZonePalette } from '../engine/types';

interface Px {
  cx: number;
  cy: number;
  left: number;
  top: number;
}

/** Une plante garde toujours les mêmes feuilles : elle refait son souvenir à l'identique. */
export type PlantSpecies = 'ronde' | 'lance' | 'fougere' | 'fille-de-l-air';

interface PlantSegmentProps {
  from: Px;
  at: Px;
  cell: number;
  palette: ZonePalette;
  species: PlantSpecies;
  isTip: boolean;
  /** Aperçu de rétraction : les feuilles se replient à demi. */
  fading?: boolean;
  /** Segment qui vient d'être rendu : il se referme, puis disparaît. */
  closing?: boolean;
}

const COLORS: Record<ZonePalette, { stem: string; core: string; bark: string; leaf: string; leafDark: string }> = {
  emerald: { stem: '#83e5aa', core: '#efffc4', bark: '#164657', leaf: '#46c69a', leafDark: '#158576' },
  azure: { stem: '#86ceff', core: '#DBEAFE', bark: '#1E3A6E', leaf: '#6597ee', leafDark: '#485ab3' },
  amber: { stem: '#ffd370', core: '#FEF3C7', bark: '#78350F', leaf: '#ffae47', leafDark: '#d86a43' },
};

type Leaf = { bx: number; by: number; tx: number; ty: number; w: number; dark?: boolean };

function leafPath({ bx, by, tx, ty, w }: Leaf): string {
  const dx = tx - bx;
  const dy = ty - by;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * w;
  const ny = (dx / len) * w;
  const c = (t: number, s: number) => `${bx + dx * t + nx * s} ${by + dy * t + ny * s}`;
  return `M ${bx} ${by} C ${c(0.2, 1)}, ${c(0.75, 0.95)}, ${tx} ${ty} C ${c(0.75, -0.95)}, ${c(0.2, -1)}, ${bx} ${by} Z`;
}

/** Feuilles relatives au centre de la case ; elles remplissent la case, qui est solide. */
function leavesFor(species: PlantSpecies, vertical: boolean): Leaf[] {
  switch (species) {
    case 'ronde':
      return vertical
        ? [
            { bx: 0, by: 14, tx: -23, ty: 8, w: 9, dark: true },
            { bx: 0, by: 14, tx: 23, ty: 8, w: 9, dark: true },
            { bx: 0, by: 2, tx: -22, ty: -18, w: 10 },
            { bx: 0, by: 2, tx: 22, ty: -18, w: 10 },
          ]
        : [
            { bx: -9, by: 1, tx: -15, ty: 21, w: 9, dark: true },
            { bx: 11, by: 1, tx: 14, ty: 21, w: 9, dark: true },
            { bx: -13, by: 0, tx: -18, ty: -20, w: 9 },
            { bx: 6, by: 0, tx: 9, ty: -20, w: 10 },
          ];
    case 'lance':
      return vertical
        ? [
            { bx: 0, by: 20, tx: -23, ty: 12, w: 4.5, dark: true },
            { bx: 0, by: 20, tx: 23, ty: 12, w: 4.5, dark: true },
            { bx: 0, by: 9, tx: -24, ty: -4, w: 5 },
            { bx: 0, by: 9, tx: 24, ty: -4, w: 5 },
            { bx: 0, by: -3, tx: -20, ty: -20, w: 5 },
            { bx: 0, by: -3, tx: 20, ty: -20, w: 5 },
          ]
        : [
            { bx: -14, by: 0, tx: -20, ty: 20, w: 4.5, dark: true },
            { bx: 0, by: 0, tx: -3, ty: 22, w: 4.5, dark: true },
            { bx: 13, by: 0, tx: 15, ty: 20, w: 4.5, dark: true },
            { bx: -18, by: 0, tx: -13, ty: -20, w: 5 },
            { bx: -4, by: 0, tx: 3, ty: -20, w: 5 },
            { bx: 10, by: 0, tx: 19, ty: -20, w: 5 },
          ];
    case 'fougere': {
      const rows = [-18, -9, 0, 9, 18];
      return rows.flatMap((r, i) =>
        vertical
          ? [
              { bx: 0, by: r + 4, tx: -(23 - (i % 2) * 4), ty: r - 1, w: 3.6, dark: i % 2 === 1 },
              { bx: 0, by: r + 4, tx: 23 - (i % 2) * 4, ty: r - 1, w: 3.6, dark: i % 2 === 1 },
            ]
          : [
              { bx: r - 3, by: 0, tx: r + 2, ty: -(21 - (i % 2) * 4), w: 3.6, dark: i % 2 === 1 },
              { bx: r - 3, by: 0, tx: r + 2, ty: 21 - (i % 2) * 4, w: 3.6, dark: i % 2 === 1 },
            ]
      );
    }
    case 'fille-de-l-air':
      return [-150, -120, -92, -62, -32].map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        return {
          bx: 0,
          by: 10,
          tx: Math.cos(a) * 24,
          ty: Math.max(-21, 10 + Math.sin(a) * 31),
          w: 2.8,
          dark: i % 2 === 1,
        };
      });
  }
}

export const PlantSegment: React.FC<PlantSegmentProps> = ({
  from,
  at,
  cell,
  palette,
  species,
  isTip,
  fading = false,
  closing = false,
}) => {
  const c = COLORS[palette];
  const vertical = from.cx === at.cx;
  const sway = Math.sin(at.cx * .12 + at.cy * .19) * 8;
  const midX = (from.cx + at.cx) / 2 + (vertical ? sway : 0);
  const midY = (from.cy + at.cy) / 2 + (vertical ? 0 : sway);
  const stem = `M ${from.cx} ${from.cy} Q ${midX} ${midY} ${at.cx} ${at.cy}`;
  const angle = (Math.atan2(at.cy - from.cy, at.cx - from.cx) * 180) / Math.PI + 90;
  const phase = closing ? 'plant-close' : 'plant-open';

  return (
    <g className={phase}>
      {/* Préserver la surface de clic même entre les feuilles. */}
      <rect x={at.left + 4} y={at.top + 6} width={cell - 8} height={cell - 12} fill="transparent" />
      {fading && <ellipse cx={at.cx} cy={at.cy} rx={24} ry={23} stroke="#f87171" fill="none" strokeWidth="2" strokeDasharray="4 3"/>}
      <path className="plant-stem" pathLength={1} d={stem} fill="none" stroke={c.bark} strokeWidth={9} strokeLinecap="round" />
      <path className="plant-stem" pathLength={1} d={stem} fill="none" stroke={c.stem} strokeWidth={5} strokeLinecap="round" />

      {leavesFor(species, vertical).map((leaf, i) => {
        const abs = {
          ...leaf,
          bx: at.cx + leaf.bx,
          by: at.cy + leaf.by,
          tx: at.cx + leaf.tx + (vertical ? 0 : sway * .35),
          ty: at.cy + leaf.ty + (vertical ? (i % 2 ? 1 : -1) * sway * .48 : 0),
        };
        return (
          <g
            key={i}
            className="plant-leaf"
            style={{
              transformOrigin: `${abs.bx}px ${abs.by}px`,
              animationDelay: closing ? undefined : `${40 + i * 18}ms`,
            }}
          >
            <g
              style={{
                transformOrigin: `${abs.bx}px ${abs.by}px`,
                transform: fading ? 'scale(0.55)' : 'scale(1)',
                transition: 'transform 160ms ease',
              }}
            >
              <path
                d={leafPath(abs)}
                fill={leaf.dark ? c.leafDark : c.leaf}
                stroke={c.bark}
                strokeWidth={.7}
                strokeLinejoin="round"
              />
              <path d={`M${abs.bx} ${abs.by} Q${(abs.bx+abs.tx)/2+(abs.ty-abs.by)*.19} ${(abs.by+abs.ty)/2-(abs.tx-abs.bx)*.19} ${abs.tx} ${abs.ty}Z`}
                fill={c.core} opacity={leaf.dark ? .24 : .52}/>
            </g>
          </g>
        );
      })}

      {/* La feuille supérieure indique où poser les pieds. */}
      <g className="plant-pad" transform={`translate(${at.cx} ${at.top + 3})`}>
        <path d="M-24 0Q-13 -2 0 1Q13 -2 24 0Q16 10 0 9Q-16 10 -24 0Z" fill={c.leaf} stroke={c.bark} strokeWidth="1.4"/>
        <path d="M-23 0L0 2L23 0L0 6Z" fill={c.core}/>
      </g>
      {isTip && (
        <g transform={`translate(${at.cx} ${at.cy}) rotate(${angle})`}>
          <path d="M0 10Q-11 6 -11 -6L-5 -4L0 -15L5 -4L11 -6Q11 6 0 10" fill={c.core} stroke={c.bark} strokeWidth="1.5"/>
          <path d="M0 8L-4 -2L0 -10L4 -2Z" fill={c.stem}/>
        </g>
      )}
    </g>
  );
};
