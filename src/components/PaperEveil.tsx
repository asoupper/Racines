import React from 'react';
import type { PlantSegment } from './PlantSegment';

// Décor de L’Éveil, en unités de la grille de 9 × 6 cases (56 px par case).
// La corniche commence en (224,168), le sol en y=280. Les marges
// débordent du plateau pour que le papier couvre aussi les écrans larges.
const ceiling = 'M-400 -180H268L190 6L128 40L65 113L45 160L55 280H-400Z';
const shelf = 'M224 168H930V280H448L448 185L378 188L318 181L264 188L236 185Z';
const ground = 'M-400 280H930V520H-400Z';

function PaperDefs() {
  return <defs>
    {/* Les strates dépassent du cadre. Limiter le tampon de flou à la scène visible. */}
    <filter id="eveil-relief" filterUnits="userSpaceOnUse" x="-180" y="-35" width="864" height="406" colorInterpolationFilters="sRGB">
      <feDropShadow dx="2" dy="5" stdDeviation="3" floodColor="#221717" floodOpacity=".46"/>
    </filter>
    <filter id="eveil-cast" x="-25%" y="-30%" width="165%" height="180%" colorInterpolationFilters="sRGB">
      <feDropShadow dx=".9" dy="1.45" stdDeviation=".85" floodColor="#281626" floodOpacity=".43"/>
    </filter>
    <filter id="eveil-shadow" x="-30%" y="-40%" width="170%" height="190%" colorInterpolationFilters="sRGB">
      <feDropShadow dx="1.8" dy="4" stdDeviation="2.4" floodColor="#341811" floodOpacity=".42"/>
    </filter>
    <filter id="eveil-grain" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="1.4 1.7" numOctaves="3" stitchTiles="stitch" seed="8"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer>
        <feFuncR type="linear" slope="2.4" intercept="-.7"/>
        <feFuncG type="linear" slope="2.4" intercept="-.7"/>
        <feFuncB type="linear" slope="2.4" intercept="-.7"/>
        <feFuncA type="linear" slope="0" intercept="1"/>
      </feComponentTransfer>
    </filter>
    <pattern id="eveil-fibres" width="78" height="78" patternUnits="userSpaceOnUse">
      <rect width="78" height="78" filter="url(#eveil-grain)"/>
    </pattern>
    <linearGradient id="eveil-sky" x2="0" y2="100%">
      <stop stopColor="#fbe4c5"/><stop offset=".64" stopColor="#fff1d9"/><stop offset="1" stopColor="#ffebcf"/>
    </linearGradient>
    <linearGradient id="eveil-light">
      <stop stopColor="#efa34c"/><stop offset=".52" stopColor="#ffe8a5"/><stop offset="1" stopColor="#fffbe1"/>
    </linearGradient>
  </defs>;
}

const Landscape = React.memo(function Landscape() {
  return <>
    <rect x="-400" y="-60" width="1330" height="430" fill="url(#eveil-sky)"/>
    <circle cx="202" cy="72" r="36" fill="#f2a378" filter="url(#eveil-shadow)"/>
    <g stroke="#ffebce" strokeWidth=".65">
      <path fill="#eabf99" fillRule="evenodd" d="M-400 168L87 148 114 137 123 119 139 118 145 136 165 139 182 148 232 158 302 139 319 119 326 116 337 103 367 106 379 124 404 132 485 154H930V340H-400Z M333 132L338 119Q346 111 354 117L357 132Z"/>
      <path fill="#f5d5b1" d="M-400 152L62 141 147 160 218 148 309 164 398 144 540 161H930V340H-400Z"/>
      <path fill="#f9ddbb" d="M-400 183L83 180 136 173 198 175 265 165 339 177 482 147H930V340H-400Z"/>
      <path fill="#ffebcc" d="M-400 226Q115 158 231 183T560 204H930V340H-400Z"/>
      <path fill="#f6d7b4" d="M-400 257Q56 201 226 232T593 209H930V340H-400Z"/>
    </g>
    <g fill="#fff8ca" style={{opacity:.82}}>
      {Array.from({length: 14}, (_, i) =>
        <path key={i} className="eveil-dust" style={{animationDelay: -i * 1.37 + 's'}}
          d={`M${95 + i * 47 % 302} ${100 + i * 37 % 151}l2 -.8 -.6 1.2 -2 .3Z`}/>)}
    </g>
  </>;
});

export const PaperEveil = React.memo(function PaperEveil({ dry, warning }: {
  dry: boolean; warning: boolean;
}) {
  return <g pointerEvents="none" aria-hidden="true">
    <PaperDefs/>
    <style>{`
      @media (prefers-reduced-motion: no-preference) {
        @keyframes eveil-wind {
          from { transform: translate(30px, 2px); opacity: 0 }
          35%, 70% { opacity: .95 }
          to { transform: translate(-42px, -7px); opacity: 0 }
        }
        .eveil-dust { animation: eveil-wind 6s linear infinite }
      }
    `}</style>
    <Landscape/>
    <g filter="url(#eveil-relief)">
      <path d={ceiling} fill="#253244"/>
      <path d={shelf} fill="#27374a"/>
      <path d={ground} fill="#29384a"/>
    </g>
    <g filter="url(#eveil-relief)" fill="#324858">
      <path d="M-400 -120H241L177 7L107 53L40 165L51 277H-400Z"/>
      <path d="M224 168H930V280H452L474 193L438 178L366 187L407 173L262 187L295 176L235 184Z"/>
      <path d="M-400 280H930V336L515 370 563 298 387 367 298 375 365 297 215 350 116 348 168 291 35 341H-400Z"/>
    </g>
    <g fill="#1c3443" filter="url(#eveil-relief)">
      <path d="M-400 -165H143L183 -13 57 19 -56 125 71 65 5 185 48 279H-400Z"/>
      <path d="M260 169H399L305 183 322 175 247 181ZM405 168H930V259L491 278 586 190 451 231 466 179 368 186Z"/>
      <path d="M-400 298L62 287 24 319 184 281 101 339 329 284 271 329 449 283 379 338 613 289 930 287V560H-400Z"/>
    </g>
    <g fill="#dca260">
      <path d="M-90 -10L174 -12L99 5 62 26 18 26 -48 87ZM-24 157L54 84 11 161 14 136Z"/>
      <path d="M224 168H930V173L510 182 535 172 462 177 398 174 298 184 320 174 232 178Z"/>
      <path d="M-400 279H930V291L442 286 340 304 378 285 240 291 134 285 79 300 91 284H-400Z"/>
      <path d="M449 249L552 208 474 248 494 231ZM79 365L186 311 134 349 142 339Z"/>
    </g>
    <g fill={warning ? '#aaffed' : dry ? '#cc9a72' : '#ffdb9b'} style={{transition:'fill 450ms'}}>
      <path d="M224 168H930V172L443 175 407 171 352 175 300 172 224 175Z"/>
      <path d="M-400 280H930V285L413 283 356 287 308 283 205 286 169 282 129 287 89 284H-400Z"/>
    </g>
    <path fill="#203543" d="M503 112L520 97 528 84 550 90 616 38 930 15V168H503Z"/>
    <path fill="#435764" d="M509 147L600 67 575 112 715 42 930 65V168H545L603 113Z"/>
    <path fill="#edb16a" d="M513 126L616 53 577 92 582 79Z"/>
    <g transform="translate(127 40) rotate(-16)" filter="url(#eveil-cast)">
      <path d="M0 0Q2 -22 -13 -39Q-12 -18 0 0" fill="#6c7233"/>
      <path d="M0 0Q1 -22 16 -29Q16 -14 0 0" fill="#929548"/>
      <path d="M0 0L-13 -39Q-12 -18 0 0M0 0L16 -29Q16 -14 0 0" fill="#4a5727"/>
    </g>
    <rect x="-400" y="-180" width="1330" height="700" fill="url(#eveil-fibres)" opacity=".19" style={{mixBlendMode:'overlay'}}/>
  </g>;
});

export function PaperExit({left, top}: {left: number; top: number}) {
  return <g pointerEvents="none" transform={`translate(${left} ${top})`}>
    <path d="M-7 56V-46L65 -51V56Z" fill="#213c47"/>
    <path d="M9 56V-39L46 -41V56Z" fill="url(#eveil-light)"/>
    <g filter="url(#eveil-shadow)">
      {[-1,1].map(side => <g key={side} transform={`translate(${side < 0 ? 56 : 0} 0) scale(${side} 1)`}>
        <path d="M-12 56L-9 -43H3V56Z" fill="#c3854c"/>
        <path d="M-10 56L-7 -42L1 -44L-2 -14L2 1L-1 37L-3 56Z" fill="#f4c68b"/>
        <path d="M2 -40L13 -37V54L2 56Z" fill="#203743"/>
        <path d="M7 47Q13 32 7 13T7 -27" stroke="#efc47d" fill="none" strokeWidth="1"/>
        <path d="M7 14Q0 10 3 3Q8 7 7 14M7 3Q14 -1 11 -8Q7 -6 7 3M5 -9Q0 -13 4 -21Q8 -15 5 -9" fill="#ffe0a6"/>
        <path d="M-15 56L-8 42L3 40L7 56Z" fill="#d6975e"/>
        <path d="M-15 56L-8 42L-4 51L7 56Z" fill="#ffdda1"/>
      </g>)}
      <path d="M-18 -40L-8 -55L72 -62L76 -45L14 -40Z" fill="#b57845"/>
      <path d="M-18 -40L-6 -57L72 -62L49 -50L37 -52L23 -46Z" fill="#ffda9c"/>
      <path d="M-8 56L17 50H43L57 56Z" fill="#fff1ba"/>
    </g>
    <path d="M24 0L32 8 24 16" stroke="#96501f" strokeWidth="2" fill="none"/>
  </g>;
}

export function PaperSeed({ selected, awake, accent }: {
  selected: boolean; awake: boolean; accent: string;
}) {
  return <g>
    <circle r="18" fill="transparent"/>
    <g filter="url(#eveil-cast)" pointerEvents="none">
      {/* Radicelles en fuseaux. Elles restent sous la surface de la roche. */}
      <g fill={awake ? '#ebbc68' : '#af8050'}>
        <path d="M0 6C-2 14 -12 10 -17 19Q-12 13 -6 13L-9 18Q-6 14 -3 13Q1 11 2 6Z"/>
        <path d="M1 6Q2 13 13 14L18 18L14 14L20 13Q7 14 1 6"/>
        <path d="M0 8Q-2 14 2 17L1 24L3 19L7 22Q1 16 0 8"/>
      </g>
      <path d="M-14 0Q-4 6 -1 11Q-12 9 -14 0M1 11Q5 4 14 -2Q12 8 1 11" fill="#929743"/>
      <path d="M-14 0L-1 11Q-12 9 -14 0M1 11L14 -2Q12 8 1 11" fill="#576333"/>
      <path d="M-1 9Q-13 0 3 -13Q11 4 -1 9Z" fill="#c27722" stroke={selected ? '#fff5b4' : '#edb644'} strokeWidth=".9"/>
      <path d="M-1 9Q-12 0 3 -13Q-2 -5 -1 9" fill="#ffe28b"/>
      <path d="M0 5Q-3 0 2 -6Q5 1 0 5" fill={awake ? accent : '#f6bc50'}/>
    </g>
  </g>;
}

// Un filet guide la pousse entre les deux points d’appui de L’Éveil.
export function PaperGuide({ x, y, cell, length }: { x: number; y: number; cell: number; length: number }) {
  if (length >= 2) return null;
  return <g transform={`translate(${x} ${y}) scale(${cell / 56})`} pointerEvents="none">
    <path d={length ? "M0 -81Q4 -98 0 -112" : "M0 -10Q-9 -32 0 -56T0 -112"} fill="none" stroke="#75522b" strokeWidth=".9" strokeDasharray="2 3"/>
    {[1,2].slice(length).map(i => <path key={i} transform={`translate(0 ${-56*i})`}
      d="M0 3Q-4 -1 1 -5Q4 0 0 3" fill="#946536" stroke="#ffe9b4" strokeWidth=".7"/>)}
  </g>;
}

// Les deux pousses verticales partagent uniquement leur point de jonction.
// Le segment supérieur démarre sur la feuille d’appui du premier.
export function PaperShoot({ at, from, cell, fading, closing, isTip }: React.ComponentProps<typeof PlantSegment>) {
  const lower = Math.floor(at.top / cell) === 4;
  const stem = lower
    ? `M0 ${from.cy-at.cy-9} C-12 28 10 12 0 -7 Q-5 -17 0 -25`
    : 'M0 31 Q8 13 0 0 Q-8 -13 0 -25';
  // Les attaches sont prises sur les courbes, indépendamment de la longueur active.
  const leaves = lower
    ? [[-3.14, 29, -1, .82], [2.53, 6.8, 1, .96], [-2.5, -16.5, -1, .7]]
    : [[3.75, 17, -1, .98], [-2.6, -5.2, 1, .77]];
  return <g transform={`translate(${at.cx} ${at.cy})`} className={closing ? 'plant-close' : 'plant-open'}>
    <rect x={-cell/2} y={-cell/2} width={cell} height={cell} fill="transparent"/>
    {fading && <ellipse rx="24" ry="23" stroke="#e45442" fill="none" strokeWidth="2" strokeDasharray="4 3"/>}
    <g filter="url(#eveil-cast)">
      <path className="plant-stem" pathLength={1} d={stem} fill="none" stroke="#535e28" strokeWidth="2.3"/>
      <path className="plant-stem" pathLength={1} d={stem} transform="translate(-.53 0)" fill="none" stroke="#b9c45b" strokeWidth=".92"/>
      {leaves.map(([x,y,side,size], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${side*size} ${size})`}>
          <g className="plant-leaf" style={{animationDelay: closing ? undefined : 45 + i*44 + 'ms'}}>
            <g style={{transform: fading ? 'scale(.55)' : 'scale(1)', transition:'transform 160ms'}}>
              <path d="M0 0Q4 -6 12 -9" stroke="#576126" strokeWidth="1" fill="none"/>
              <path d="M3 -4Q11 -18 27 -12C17 -12 16 -3 3 -4" fill="#697b2c"/>
              <path d="M3 -4Q11 -18 27 -12Q14 -13 3 -4" fill="#b5c84e"/>
              <path d="M3 -4Q14 -13 25 -12Q14 -12 3 -4" fill="#f8dc78"/>
              <path d="M3 -4Q11 -18 27 -12C17 -12 16 -3 3 -4" fill="url(#eveil-fibres)" opacity=".27"/>
            </g>
          </g>
        </g>
      ))}
      <g transform="translate(0 -26)">
        <g className="plant-pad">
          <path d="M-27 0Q-9 -4 0 1Q12 -3 27 -1Q11 0 0 5Q-10 0 -27 0" fill="#69742b"/>
          <path d="M-27 0Q-9 -4 0 1Q12 -3 27 -1L0 2.5Z" fill="#ccce62"/>
        </g>
      </g>
      {isTip && <path className="plant-leaf" d="M0 4Q-6 -4 1 -12Q5 -6 0 4" fill="#e6e783" stroke="#6e7927" strokeWidth=".7"/>}
    </g>
  </g>;
}
