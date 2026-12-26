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

// Dans cette salle les deux segments montent, chacun depuis le précédent.
// Les points de contact restent sur le bord supérieur de la case.
export function PaperShoot({ at, from, cell, fading, closing, isTip }: React.ComponentProps<typeof PlantSegment>) {
  // Une feuille conserve son orientation lorsqu’une autre pousse au-dessus.
  const hand = Math.floor(at.top / cell) % 2 === 0 ? 1 : -1;
  const stem = `M0 ${from.cy-at.cy} C${-12*hand} 33 ${10*hand} 26 0 0 Q-3 -14 0 -25`;
  return <g transform={`translate(${at.cx} ${at.cy})`} className={closing ? 'plant-close' : 'plant-open'}>
    <rect x={-cell/2} y={-cell/2} width={cell} height={cell} fill="transparent"/>
    {fading && <ellipse rx="24" ry="23" stroke="#e45442" fill="none" strokeWidth="2" strokeDasharray="4 3"/>}
    <g filter="url(#eveil-shadow)">
      <path className="plant-stem" pathLength={1} d={stem} fill="none" stroke="#535927" strokeWidth="4"/>
      <path className="plant-stem" pathLength={1} d={stem} transform="translate(-.7 0)" fill="none" stroke="#adb64b" strokeWidth="2"/>
      {[1, -1].map((side,i) => (
        <g key={side} transform={`translate(${i ? -1 : 2} ${i ? -7 : 12}) scale(${side*hand} 1)`}>
          <g className="plant-leaf" style={{animationDelay: closing ? undefined : 55 + i*50 + 'ms'}}>
            <g style={{transform: fading ? 'scale(.55)' : 'scale(1)', transition:'transform 160ms'}}>
              <path d="M0 0Q8 -18 26 -13Q18 -11 14 -5Q9 1 0 0" fill="#71782a"/>
              <path d="M0 0Q8 -18 26 -13Q13 -13 0 0" fill="#c2cb59"/>
              <path d="M0 0Q8 -18 26 -13Q18 -11 14 -5Q9 1 0 0" fill="url(#eveil-fibres)" opacity=".3"/>
            </g>
          </g>
        </g>
      ))}
      <g transform="translate(0 -26)">
        <g className="plant-pad">
          <path d="M-27 0Q-11 -5 0 2Q8 -4 28 0Q9 2 0 7Q-6 2 -27 0" fill="#727c29"/>
          <path d="M-27 0Q-11 -5 0 2Q8 -4 28 0L0 4Z" fill="#e6dd73"/>
        </g>
      </g>
      {isTip && <path d="M0 4Q-9 -4 1 -16Q8 -7 0 4" fill="#e8ed91" stroke="#66722e"/>}
    </g>
  </g>;
}
