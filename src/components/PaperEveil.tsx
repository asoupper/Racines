import React from 'react';
import type { PlantSegment } from './PlantSegment';

// Décor de L’Éveil, en unités de la grille de 9 × 6 cases (56 px par case).
// La corniche commence en (224,168), le sol en y=280. Les marges
// débordent du plateau pour que le papier couvre aussi les écrans larges.
const ceiling = 'M-400 -180H930V112H448L437 71L355 57L331 53L282 56L190 42L141 55L116 51L56 56L54 115L33 151L50 193L56 280H-400Z';
const shelf = 'M224 168H930V280H448L443 219L378 225L346 216L290 224L276 217L247 220L233 200Z';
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
      <feTurbulence type="fractalNoise" baseFrequency=".86 1.12" numOctaves="3" stitchTiles="stitch" seed="8"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <pattern id="eveil-fibres" width="78" height="78" patternUnits="userSpaceOnUse">
      <rect width="78" height="78" filter="url(#eveil-grain)"/>
    </pattern>
    <linearGradient id="eveil-sky" x2="0" y2="100%">
      <stop stopColor="#eb9865"/><stop offset=".64" stopColor="#ffe4bd"/><stop offset="1" stopColor="#fff3da"/>
    </linearGradient>
    <linearGradient id="eveil-light">
      <stop stopColor="#efa34c"/><stop offset=".52" stopColor="#ffe8a5"/><stop offset="1" stopColor="#fffbe1"/>
    </linearGradient>
  </defs>;
}

const Landscape = React.memo(function Landscape() {
  return <>
    <rect x="-400" y="-60" width="1330" height="430" fill="url(#eveil-sky)"/>
    <circle cx="150" cy="117" r="22" fill="#fff6d9" filter="url(#eveil-shadow)"/>
    <path fill="#f2bb91" d="M0 183L83 169 94 155 116 155 123 163 144 165 156 174 231 180 295 159 309 137 314 151 322 148 331 130 354 129 363 147 398 155 504 169V306H0Z"/>
    <path fill="#e6a175" d="M0 147L69 154 95 184 159 201 257 185 338 197 504 165V306H0Z"/>
    <path fill="#fac796" d="M0 209Q122 184 230 220T504 197V301H0Z"/>
    <path fill="#ffdfaf" d="M0 249Q115 258 286 218T504 231V302H0Z"/>
    <path fill="#efb57d" d="M0 247Q130 232 256 264T504 240V297H0Z"/>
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
    <g filter="url(#eveil-relief)" fill="#4e6171">
      <path d="M-400 -120H930V97L560 115 450 102 442 63 355 55 435 -12 323 43 279 48 301 21 206 43 178 37 105 49 163 -17 47 48 40 116 9 158 51 206 56 280H-400Z"/>
      <path d="M224 168H930V280H459L444 214 381 224 420 181 341 216 286 224 310 192 244 215Z"/>
      <path d="M-400 280H930V336L515 370 563 298 387 367 298 375 365 297 215 350 116 348 168 291 35 341H-400Z"/>
    </g>
    <g fill="#36475b" filter="url(#eveil-relief)">
      <path d="M-400 -165H930V75L480 82 438 43 504 -22 370 37 325 42 355 -12 257 24 188 31 220 -28 36 37 10 114 -59 201 49 251 52 282H-400Z"/>
      <path d="M250 169H389L324 195 285 205 304 183 248 202ZM405 168H930V259L491 278 532 207 450 217 466 183 359 210Z"/>
      <path d="M-400 298L62 287 24 319 184 281 101 339 329 284 271 329 449 283 379 338 613 289 930 287V560H-400Z"/>
    </g>
    <g fill="#da8b40">
      <path d="M52 58L120 42 106 49 148 48 119 54ZM265 55L316 40 305 50 344 55 313 53ZM409 57L442 63 449 97 436 73Z"/>
      <path d="M226 169H930V182L441 178 394 189 407 178 276 175 230 189Z"/>
      <path d="M-400 279H930V291L442 286 340 304 378 285 240 291 134 285 79 300 91 284H-400Z"/>
    </g>
    <g fill={warning ? '#aaffed' : dry ? '#cf987b' : '#ffd48a'} style={{transition:'fill 450ms'}}>
      <path d="M224 168H930V172L443 175 407 171 352 175 300 172 224 177Z"/>
      <path d="M-400 280H930V285L413 283 356 287 308 283 205 286 169 282 129 287 89 284H-400Z"/>
    </g>
    <path fill="#22354b" d="M448 112L470 74H930V168H448Z"/>
    <rect x="-400" y="-180" width="1330" height="700" fill="url(#eveil-fibres)" opacity=".32" style={{mixBlendMode:'soft-light'}}/>
  </g>;
});

export function PaperExit({left, top}: {left: number; top: number}) {
  return <g transform={`translate(${left} ${top})`}>
    <path d="M-2 56V-4L59 -10 57 56Z" fill="#b26b32"/>
    <path d="M5 56V1L52 -2V56Z" fill="url(#eveil-light)"/>
    <path d="M-6 -7L61 -14 57 -5 0 0ZM-3 0L7 1 6 56H-3ZM51 -2L60 -5 62 56H50Z" fill="#f6ca81" filter="url(#eveil-shadow)"/>
    <path d="M22 18L32 28 22 38" stroke="#a95f24" strokeWidth="2" fill="none"/>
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
