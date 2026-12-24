import React from 'react';
import type { LevelDef } from '../engine/types';

// Coordinates stay in board space so the strata continue across adjacent cells.
export function Geology() {
  return (
    <defs>
      <pattern id="strata" width="391" height="149" patternUnits="userSpaceOnUse">
        <path fill="#0c1936" opacity=".16" d="M0 34L48 25 95 30 178 10 280 17 353 40 391 34V59L327 61 252 37 159 35 48 57 0 59Z"/>
        <path fill="#ffefa9" opacity=".08" d="M0 85L106 62 182 69 221 53 305 66 391 85V95L312 81 243 80 170 94 115 85 0 95Z"/>
        <path fill="#132342" opacity=".13" d="M0 114L118 109 177 121 280 112 324 98 391 114V139L298 124 149 144 47 133 0 139Z"/>
        <path fill="#fff0bf" opacity=".14" d="M8 33L48 25 95 30 47 29Z M167 95L243 80 287 81 227 86Z M311 128L382 138 343 135Z"/>
      </pattern>
      <pattern id="fissures" width="147" height="109" patternUnits="userSpaceOnUse">
        <path fill="#311f30" opacity=".49" d="M0 24L31 31 53 15 85 19 54 18 36 32 41 55 32 75 38 54 30 33Z M91 109L88 85 118 65 113 44 121 66 140 71 119 68 91 86Z M91 0L83 14 96 38 86 14Z"/>
      </pattern>
    </defs>
  );
}

interface CliffProps {
  level: LevelDef;
  x: number;
  y: number;
  left: number;
  top: number;
  size: number;
  color: string;
  rim: string;
  highlight?: string;
  dry: boolean;
  season: number;
  delay: number;
  waking: boolean;
}

export const Cliff = React.memo(function Cliff({
  level, x, y, left: l, top: t, size, color, rim, highlight, dry, season, delay, waking,
}: CliffProps) {
  const exposed = (dx: number, dy: number) => level.cells[y + dy]?.[x + dx] !== 'stone';
  const up = exposed(0, 1), down = exposed(0, -1);
  const west = exposed(-1, 0), east = exposed(1, 0);
  const r = l + size, b = t + size;
  const seed = (x * 29 + y * 13 + level.index * 11) % 23;
  // Match ledge heights at shared vertices.
  const edge = (i: number) => 7 + Math.round(3 * Math.sin(i * 1.72 + y + level.index));
  const a = up && west ? 7 : 0, c = up && east ? 8 : 0;
  const d = down && west ? 11 : 0, e = down && east ? 13 : 0;
  const rock = `M${l+a} ${t} H${r-c} Q${r} ${t} ${r} ${t+c}
    V${b-e} Q${r} ${b} ${r-e} ${b} H${l+d} Q${l} ${b} ${l} ${b-d}
    V${t+a} Q${l} ${t} ${l+a} ${t}Z`;
  const lush = !dry && season > .28;
  return (
    <g pointerEvents="none">
      <path d={rock} fill={color} stroke={color} strokeWidth={.7}
        style={{transition: `fill ${waking ? 420 : 240}ms ease ${delay}ms, stroke 240ms ease ${delay}ms`}} />
      <path d={rock} fill="url(#strata)" />
      {dry && <path d={rock} fill="url(#fissures)" />}
      {highlight && <path d={rock} fill={highlight} opacity=".22" />}
      <g transform={`translate(${l} ${t}) scale(${size/56})`}>
        {west && <path d={`M0 ${a}L${5+seed%8} 22 4 38 0 ${56-d}Z`} fill="#fff0bc" opacity=".18" />}
        {east && <path d={`M56 ${c}L${42+seed%9} 36 56 ${56-e}Z`} fill="#132039" opacity=".38" />}
        {down && <>
          <path d={`M${d} 56L${d ? 2 : 0} 44 17 ${34+seed%12} 38 46 ${e ? 54 : 56} 44 ${56-e} 56Z`} fill="#111830" opacity=".34"/>
          {lush && seed%5 < 2 && y > 0 && <g transform={`translate(${15+seed} 51)`} opacity={season}>
            <g className="valley-vine">
              <path d="M0 0Q-3 10 2 18M8 0L6 11" fill="none" stroke="#23584f" strokeWidth="1.6"/>
              <path fill="#77c59b" d="M0 8Q-10 7 -8 1Q-2 0 0 8M1 15Q7 19 1 23Q-4 18 1 15M6 8Q12 2 14 5Q13 10 6 8"/>
            </g>
          </g>}
        </>}
        {up && <>
          <path d={`M${a ? 0 : -1} ${a}Q0 0 ${a} 0H${56-c}Q56 0 56 ${c}V${Math.max(c,edge(x+1))}L${14+seed} ${5+seed%6} ${a ? 0 : -1} ${Math.max(a,edge(x))}Z`} fill={rim}/>
          <path d={`M${a || -1} 1H${56-c}V3H${a || -1}Z`} fill="#fff0c3" opacity=".84"/>
          {y+1 < level.height && seed%5 === 1 && <g transform={`translate(${14+seed} 2)`}>
            <path d="M0 0Q-11 0 -12 -7Q-4 -7 0 0Q-6 -8 1 -13Q4 -6 0 0Q4 -9 11 -7Q9 0 0 0" fill={lush ? '#419b73' : '#cca476'}/>
            <path d="M0 0L1 -13L3 -6Z M0 0L11 -7L6 -1Z" fill={lush ? '#c0e493' : '#f8d494'}/>
          </g>}
        </>}
      </g>
    </g>
  );
});
