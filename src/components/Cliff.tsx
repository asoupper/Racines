import React from 'react';
import type { LevelDef, ZonePalette } from '../engine/types';

// Coordinates stay in board space so the strata continue across adjacent cells.
export function Geology() {
  return (
    <defs>
      <pattern id="strata" width="391" height="149" patternUnits="userSpaceOnUse">
        <path fill="#612934" opacity=".31" d="M0 44C98 44 96 1 196 24S318 44 391 44V62C281 62 285 67 193 42S94 62 0 62Z"/>
        <path fill="#ffbc76" opacity=".62" d="M0 75C85 75 135 23 220 57S305 75 391 75V80C245 80 271 89 210 65S97 80 0 80Z"/>
        <path fill="#732934" opacity=".44" d="M0 109C92 109 119 70 192 97S312 109 391 109V136C274 136 254 141 183 113S86 136 0 136Z"/>
      </pattern>
      <pattern id="basalt" width="247" height="131" patternUnits="userSpaceOnUse">
        <path d="M0 74L69 28L138 43L191 25L247 74V131H0Z" fill="#0a202a" opacity=".42"/>
        <path d="M0 74L69 28L138 43L70 36Z M152 131L185 90L219 82Z" fill="#98c0ae" opacity=".21"/>
        <path d="M5 126L44 96L76 92L112 61L81 95L46 98Z" fill="#54dcc7" opacity=".73"/>
      </pattern>
      <pattern id="fissures" width="147" height="109" patternUnits="userSpaceOnUse">
        <path fill="#311f30" opacity=".49" d="M0 24L31 31 53 15 85 19 54 18 36 32 41 55 32 75 38 54 30 33Z M91 109L88 85 118 65 113 44 121 66 140 71 119 68 91 86Z M91 0L83 14 96 38 86 14Z"/>
      </pattern>
    </defs>
  );
}

/**
 * Dans une salle à plusieurs eaux, la roche elle-même porte la couleur de sa zone, du désert
 * à la forêt. La clarté diffère aussi (ambre clair, vert moyen, bleu sombre), pour ne pas
 * dépendre de la seule teinte. À sec, la roche ternit mais reste de sa zone.
 */
const ZONE_ROCK: Record<ZonePalette, { sand: string; sandDry: string; wood: string; woodDry: string; ledge: string; ledgeDry: string }> = {
  emerald: { sand: '#7b9a80', sandDry: '#7c7c68', wood: '#31625a', woodDry: '#424d47', ledge: '#ccd09a', ledgeDry: '#a3a883' },
  amber: { sand: '#dc8052', sandDry: '#a9654b', wood: '#875d44', woodDry: '#5f473d', ledge: '#ffb46d', ledgeDry: '#df9562' },
  azure: { sand: '#6a719c', sandDry: '#676478', wood: '#374a78', woodDry: '#3c4157', ledge: '#b4bbdc', ledgeDry: '#9a98b4' },
};

interface CliffProps {
  level: LevelDef;
  x: number;
  y: number;
  left: number;
  top: number;
  size: number;
  palette: ZonePalette;
  color: string;
  rim: string;
  highlight?: string;
  dry: boolean;
  season: number;
  delay: number;
  waking: boolean;
}

export const Cliff = React.memo(function Cliff({
  level, x, y, left: l, top: t, size, palette, color, rim, highlight, dry, season, delay, waking,
}: CliffProps) {
  const exposed = (dx: number, dy: number) => level.cells[y + dy]?.[x + dx] !== 'stone';
  const up = exposed(0, 1), down = exposed(0, -1);
  const west = exposed(-1, 0), east = exposed(1, 0);
  // Une légère superposition empêche les coutures aux échelles fractionnaires.
  const r = l + size + (east ? 0 : 1.4), b = t + size + (down ? 0 : 1.4);
  const seed = (x * 29 + y * 13 + level.index * 11) % 23;
  // Match ledge heights at shared vertices.
  const edge = (i: number) => 7 + Math.round(3 * Math.sin(i * 1.72 + y + level.index));
  const a = up && west ? 13 : 0, c = up && east ? 14 : 0;
  const d = down && west ? 11 : 0, e = down && east ? 13 : 0;
  const rock = `M${l+a} ${t} H${r-c} Q${r} ${t} ${r} ${t+c}
    V${b-e} Q${r} ${b} ${r-e} ${b} H${l+d} Q${l} ${b} ${l} ${b-d}
    V${t+a} Q${l} ${t} ${l+a} ${t}Z`;
  const forest = Math.min(1, Math.max(0, (season - .18) / .64));
  const zoned = level.zones.length > 1;
  const zone = ZONE_ROCK[palette];
  const sand = zoned ? (dry ? zone.sandDry : zone.sand) : dry ? '#a55b47' : '#d9754e';
  const wood = zoned ? (dry ? zone.woodDry : zone.wood) : dry ? '#483f40' : '#344f53';
  const lush = !dry && forest > .12;
  return (
    <g pointerEvents="none">
      <path d={rock} fill={sand} stroke="none"
        style={{transition: `fill ${waking ? 420 : 240}ms ease ${delay}ms, stroke 240ms ease ${delay}ms`}} />
      <path d={rock} fill="url(#strata)" />
      <g opacity={forest}>
        <path d={rock} fill={wood} stroke="none"/>
        <path d={rock} fill="url(#basalt)"/>
      </g>
      {!zoned && <path d={rock} fill={color} opacity=".06"/>}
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
          <path d={`M${a ? 0 : -1} ${a}Q0 0 ${a} 0H${56-c}Q56 0 56 ${c}V${Math.max(c,edge(x+1))}Q${14+seed} ${5+seed%9} ${a ? 0 : -1} ${Math.max(a,edge(x))}Z`} fill={zoned && !lush ? (dry ? zone.ledgeDry : zone.ledge) : dry ? '#df9562' : lush ? '#758669' : '#ffb46d'}/>
          <path d="M5 3Q20 6 49 3" fill="none" stroke={rim} strokeWidth="2" opacity={zoned ? .7 : .12}/>
          {lush && <g opacity={Math.sqrt(forest)} transform={`translate(${seed%8} 0) scale(${.7+seed%4*.1} 1)`}>
            <path d="M0 5Q4 -2 11 1Q20 -4 29 0Q41 -2 47 4Q37 4 35 11Q31 4 25 7Q22 19 18 9Q15 5 12 12Q10 5 0 5" fill="#708729"/>
            <path d="M0 5Q5 -3 12 1Q22 -5 29 0Q38 -2 45 3Q34 1 29 5Q19 0 13 5Q8 2 0 5" fill="#c5cd55"/>
          </g>}
          <path d={`M${a || -1} 1H${56-c}V3H${a || -1}Z`} fill="#fff0c3" opacity={lush ? .2 : .74}/>
          {y+1 < level.height && seed%5 === 1 && <g transform={`translate(${14+seed} 2)`}>
            <path d="M0 0Q-11 0 -12 -7Q-4 -7 0 0Q-6 -8 1 -13Q4 -6 0 0Q4 -9 11 -7Q9 0 0 0" fill={lush ? '#419b73' : '#cca476'}/>
            <path d="M0 0L1 -13L3 -6Z M0 0L11 -7L6 -1Z" fill={lush ? '#c0e493' : '#f8d494'}/>
          </g>}
        </>}
      </g>
    </g>
  );
});
