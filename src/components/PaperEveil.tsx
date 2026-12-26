import './paperMotion.css';
import { paperGrain } from './paperGrain';
import React from 'react';
import type { PlantSegment } from './PlantSegment';

// Décor de L’Éveil, en unités de la grille de 9 × 6 cases (56 px par case).
// La corniche commence en (224,168), le sol en y=280. Les marges
// débordent du plateau pour que le papier couvre aussi les écrans larges.
const ceiling = 'M-400 -180H268L190 6L128 40L65 113L45 160L55 280H-400Z';
const shelf = 'M224 168H930V280H448L448 185L378 188L318 181L264 188L236 185Z';
const ground = 'M-400 280H930V520H-400Z';

export function PaperDefs({ wide = false }: { wide?: boolean }) {
  return <defs>
    {/* Lumière rasante en haut à gauche. Deux ombres indépendantes par épaisseur. */}
    <filter id="eveil-relief" filterUnits="userSpaceOnUse" x="-180" y="-35" width={wide ? 1160 : 864} height={wide ? 620 : 406} colorInterpolationFilters="sRGB">
      <feDropShadow in="SourceGraphic" dx="4.5" dy="7" stdDeviation="4.2" floodColor="#1d1513" floodOpacity=".48" result="lift"/>
      <feDropShadow in="SourceGraphic" dx=".6" dy="1.4" stdDeviation=".82" floodColor="#120f0c" floodOpacity=".65" result="contact"/>
      <feMerge><feMergeNode in="lift"/><feMergeNode in="contact"/></feMerge>
    </filter>
    <filter id="eveil-cast" x="-40%" y="-40%" width="200%" height="210%" colorInterpolationFilters="sRGB">
      <feDropShadow dx="1.7" dy="2.6" stdDeviation="1.24" floodColor="#24170e" floodOpacity=".46"/>
    </filter>
    <filter id="eveil-shadow" x="-45%" y="-45%" width="210%" height="220%" colorInterpolationFilters="sRGB">
      <feDropShadow dx="2.8" dy="5" stdDeviation="2.8" floodColor="#5f3117" floodOpacity=".42"/>
    </filter>
    <filter id="eveil-edge" filterUnits="userSpaceOnUse" x="-180" y="-35" width={wide ? 1160 : 864} height={wide ? 620 : 406} colorInterpolationFilters="sRGB">
      <feDropShadow dx=".55" dy="1.1" stdDeviation=".72" floodColor="#472914" floodOpacity=".48"/>
    </filter>
    {/* Relief précalculé, partagé par le plateau et les pièces mobiles. */}
    <image id="eveil-sheet" href={paperGrain} width="108" height="108"/>
    <pattern id="eveil-fibres" width="108" height="108" patternUnits="userSpaceOnUse">
      <use href="#eveil-sheet"/>
    </pattern>
    <pattern id="eveil-pulp" width="173" height="173" patternUnits="userSpaceOnUse" patternTransform="rotate(21)">
      <use href="#eveil-sheet" transform="scale(1.601852)"/>
    </pattern>
    <radialGradient id="eveil-sky" cx="48%" cy="47%" r="61%" gradientTransform="translate(0 .08) scale(1 .8)">
      <stop stopColor="#fff6df"/><stop offset=".43" stopColor="#ffe8c9"/><stop offset="1" stopColor="#e5b989"/>
    </radialGradient>
    <radialGradient id="eveil-sun" cx=".27" cy=".18" r=".94">
      <stop stopColor="#ffc095"/><stop offset=".75" stopColor="#efa177"/><stop offset="1" stopColor="#db8455"/>
    </radialGradient>
    <linearGradient id="eveil-light">
      <stop stopColor="#bc723c"/><stop offset=".27" stopColor="#ffd583"/><stop offset="1" stopColor="#fff7cb"/>
    </linearGradient>
    <linearGradient id="eveil-sand" x1="0" y1="0" x2="30%" y2="100%">
      <stop stopColor="#ffe2ac"/><stop offset=".53" stopColor="#d8a361"/><stop offset="1" stopColor="#966235"/>
    </linearGradient>
    <linearGradient id="eveil-lip" x1="0" y1="0" x2="30%" y2="100%">
      <stop stopColor="#fff1bf"/><stop offset=".53" stopColor="#ffcf8f"/><stop offset="1" stopColor="#d68a45"/>
    </linearGradient>
    <linearGradient id="eveil-slate" x1="0" y1="0" x2="30%" y2="100%">
      <stop stopColor="#446373"/><stop offset=".53" stopColor="#243b4a"/><stop offset="1" stopColor="#142636"/>
    </linearGradient>
    <linearGradient id="eveil-deep" x1="0" y1="0" x2="30%" y2="100%">
      <stop stopColor="#334a58"/><stop offset=".53" stopColor="#142739"/><stop offset="1" stopColor="#0a1927"/>
    </linearGradient>
    <linearGradient id="eveil-ridge" x1="0" y1="0" x2="30%" y2="100%">
      <stop stopColor="#607783"/><stop offset=".53" stopColor="#364f5c"/><stop offset="1" stopColor="#1e3543"/>
    </linearGradient>
    <linearGradient id="eveil-door" x1="0" y1="0" x2="30%" y2="100%">
      <stop stopColor="#ffdfaa"/><stop offset=".53" stopColor="#e5b77e"/><stop offset="1" stopColor="#ae7643"/>
    </linearGradient>
    <linearGradient id="eveil-sunset" x1="0" y1="0" x2="30%" y2="100%">
      <stop stopColor="#ffdbaf"/><stop offset=".53" stopColor="#ecc199"/><stop offset="1" stopColor="#dfab7c"/>
    </linearGradient>
    <linearGradient id="eveil-dune" x1="0" y1="0" x2="30%" y2="100%">
      <stop stopColor="#ffe8c6"/><stop offset=".53" stopColor="#f8d7b1"/><stop offset="1" stopColor="#edbc91"/>
    </linearGradient>
    <linearGradient id="eveil-blade" x1="0" y1="0" x2="30%" y2="100%">
      <stop stopColor="#b4b96b"/><stop offset=".53" stopColor="#797e38"/><stop offset="1" stopColor="#464d22"/>
    </linearGradient>
    <linearGradient id="eveil-fold" x1="0" y1="0" x2="30%" y2="100%">
      <stop stopColor="#e8d577"/><stop offset=".53" stopColor="#abb84c"/><stop offset="1" stopColor="#69812b"/>
    </linearGradient>
    <linearGradient id="eveil-kernel" x1="0" y1="0" x2="30%" y2="100%">
      <stop stopColor="#ffd462"/><stop offset=".53" stopColor="#e59c32"/><stop offset="1" stopColor="#9d4f18"/>
    </linearGradient>
    <linearGradient id="eveil-gourd" x1="0" y1="0" x2="30%" y2="100%">
      <stop stopColor="#ffc659"/><stop offset=".53" stopColor="#d68b29"/><stop offset="1" stopColor="#8d4918"/>
    </linearGradient>
    <linearGradient id="eveil-dress" x1="0" y1="0" x2="95%" y2="25%">
      <stop stopColor="#f48640"/><stop offset=".53" stopColor="#c24721"/><stop offset="1" stopColor="#872b1b"/>
    </linearGradient>
    <linearGradient id="eveil-hem" x1="0" y1="0" x2="95%" y2="25%">
      <stop stopColor="#c64e28"/><stop offset=".53" stopColor="#9b3321"/><stop offset="1" stopColor="#632116"/>
    </linearGradient>
    <linearGradient id="eveil-silk" x1="0" y1="0" x2="95%" y2="25%">
      <stop stopColor="#ffce58"/><stop offset=".53" stopColor="#f5a417"/><stop offset="1" stopColor="#bc6415"/>
    </linearGradient>
    <linearGradient id="eveil-skin" x1="0" y1="0" x2="95%" y2="25%">
      <stop stopColor="#ffcf9e"/><stop offset=".53" stopColor="#edae73"/><stop offset="1" stopColor="#bc764b"/>
    </linearGradient>
  </defs>;
}

export const Landscape = React.memo(function Landscape() {
  return <>
    <rect x="-400" y="-60" width="1330" height="430" fill="url(#eveil-sky)"/>
    <circle cx="202" cy="72" r="36" fill="url(#eveil-sun)" stroke="#ffd5ac" strokeWidth=".46" filter="url(#eveil-shadow)"/>
    <g stroke="#ffebce" strokeWidth=".65">
      <path fill="url(#eveil-sunset)" fillRule="evenodd" d="M-400 168L87 148 114 137 123 119 139 118 145 136 165 139 182 148 232 158 302 139 319 119 326 116 337 103 367 106 379 124 404 132 485 154H930V340H-400Z M333 132L338 119Q346 111 354 117L357 132Z"/>
      <path filter="url(#eveil-edge)" fill="url(#eveil-dune)" d="M-400 152L62 141 147 160 218 148 309 164 398 144 540 161H930V340H-400Z"/>
      <path fill="url(#eveil-dune)" d="M-400 183L83 180 136 173 198 175 265 165 339 177 482 147H930V340H-400Z"/>
      <path filter="url(#eveil-edge)" fill="#ffebcc" d="M-400 226Q115 158 231 183T560 204H930V340H-400Z"/>
      <path fill="url(#eveil-dune)" d="M-400 257Q56 201 226 232T593 209H930V340H-400Z"/>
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
    <Landscape/>
    <g filter="url(#eveil-relief)">
      <path d={ceiling} fill="url(#eveil-deep)"/>
      <path d={shelf} fill="url(#eveil-deep)"/>
      <path d={ground} fill="url(#eveil-deep)"/>
    </g>
    <g filter="url(#eveil-relief)" fill="url(#eveil-ridge)">
      <path d="M-400 -120H241L177 7L107 53L40 165L51 277H-400Z"/>
      <path d="M224 168H930V280H452L474 193L438 178L366 187L407 173L262 187L295 176L235 184Z"/>
      <path d="M-400 280H930V336L515 370 563 298 387 367 298 375 365 297 215 350 116 348 168 291 35 341H-400Z"/>
    </g>
    <g fill="url(#eveil-slate)" filter="url(#eveil-relief)">
      <path d="M-400 -165H143L183 -13 57 19 -56 125 71 65 5 185 48 279H-400Z"/>
      <path d="M260 169H399L305 183 322 175 247 181ZM405 168H930V259L491 278 586 190 451 231 466 179 368 186Z"/>
      <path d="M-400 298L62 287 24 319 184 281 101 339 329 284 271 329 449 283 379 338 613 289 930 287V560H-400Z"/>
    </g>
    <path d="M-56 125L71 65L5 185L48 279M-18 312L62 287L24 319L184 281L101 339L329 284L271 329L449 283L379 338L613 289M451 231L586 190L491 278"
      fill="none" stroke="#b3bec0" strokeOpacity=".62" strokeWidth=".55" strokeLinejoin="round"/>
    <g fill="url(#eveil-sand)" filter="url(#eveil-edge)">
      <path d="M-90 -10L174 -12L99 5 62 26 18 26 -48 87ZM-24 157L54 84 11 161 14 136Z"/>
      <path d="M224 168H930V173L510 182 535 172 462 177 398 174 298 184 320 174 232 178Z"/>
      <path d="M-400 279H930V291L442 286 340 304 378 285 240 291 134 285 79 300 91 284H-400Z"/>
      <path d="M449 249L552 208 474 248 494 231ZM79 365L186 311 134 349 142 339Z"/>
    </g>
    <g fill={warning ? '#aaffed' : dry ? '#cc9a72' : 'url(#eveil-lip)'} style={{transition:'fill 450ms'}}>
      <path d="M224 168H930V172L443 175 407 171 352 175 300 172 224 175Z"/>
      <path d="M-400 280H930V285L413 283 356 287 308 283 205 286 169 282 129 287 89 284H-400Z"/>
    </g>
    <path d="M224 168H930M-400 280H930" stroke="#fff4c8" strokeOpacity=".83" strokeWidth=".72"/>
    <path fill="url(#eveil-slate)" d="M503 112L520 97 528 84 550 90 616 38 930 15V168H503Z"/>
    <path fill="url(#eveil-ridge)" d="M509 147L600 67 575 112 715 42 930 65V168H545L603 113Z"/>
    <path fill="url(#eveil-sand)" d="M513 126L616 53 577 92 582 79Z"/>
    <rect x="-400" y="-180" width="1330" height="700" fill="url(#eveil-pulp)" opacity=".52"/>
    <rect x="-400" y="-180" width="1330" height="700" fill="url(#eveil-fibres)" opacity=".86"/>
  </g>;
});

export function PaperExit({left, top, lit}: {left: number; top: number; lit: boolean}) {
  return <g pointerEvents="none" className={lit ? 'eveil-exit-lit' : undefined} transform={`translate(${left} ${top})`}>
    <path d="M-7 56V-46L65 -51V56Z" fill="url(#eveil-deep)"/>
    <path d="M9 56V-39L46 -41V56Z" fill="url(#eveil-light)"/>
    <g filter="url(#eveil-shadow)">
      {[-1,1].map(side => <g key={side} transform={`translate(${side < 0 ? 56 : 0} 0) scale(${side} 1)`}>
        <path d="M-12 56L-9 -43H3V56Z" fill="#c3854c"/>
        <path d="M-10 56L-7 -42L1 -44L-2 -14L2 1L-1 37L-3 56Z" fill="url(#eveil-door)"/>
        <path d="M2 -40L13 -37V54L2 56Z" fill="url(#eveil-slate)"/>
        <path d="M7 47Q13 32 7 13T7 -27" stroke="#efc47d" fill="none" strokeWidth="1"/>
        <path className="eveil-inlay" d="M7 14Q0 10 3 3Q8 7 7 14M7 3Q14 -1 11 -8Q7 -6 7 3M5 -9Q0 -13 4 -21Q8 -15 5 -9" fill="#ffe0a6"/>
        <path d="M-15 56L-8 42L3 40L7 56Z" fill="url(#eveil-sand)"/>
        <path d="M-15 56L-8 42L-4 51L7 56Z" fill="url(#eveil-lip)"/>
      </g>)}
      <path d="M-18 -40L-8 -55L72 -62L76 -45L14 -40Z" fill="#b57845"/>
      <path d="M-18 -40L-6 -57L72 -62L49 -50L37 -52L23 -46Z" fill="url(#eveil-door)"/>
      <path d="M-8 56L17 50H43L57 56Z" fill="#fff1ba"/>
    </g>
    <path d="M-18 -40L-6 -57L72 -62L76 -45L65 -44L68 42L72 56H-16L-9 -41Z" fill="url(#eveil-fibres)" opacity=".88"/>
    <path d="M-18 -40L-6 -57L72 -62M-10 39L-7 -39M46 -37V49" fill="none" stroke="#fff0bd" strokeWidth=".7"/>
    <path className="eveil-ray" d="M13 -37L43 -40V51L-20 56L13 49Z" fill="#fff2bf" opacity=".25"/>
    <path d="M24 0L32 8 24 16" stroke="#96501f" strokeWidth="2" fill="none"/>
  </g>;
}

export function PaperSeed({ selected, awake, accent, growing }: {
  growing: boolean;
  selected: boolean; awake: boolean; accent: string;
}) {
  return <g>
    <circle r="18" fill="transparent"/>
    <g className={growing ? 'eveil-sprouting' : undefined} filter="url(#eveil-cast)" pointerEvents="none">
      {/* Radicelles en fuseaux. Elles restent sous la surface de la roche. */}
      {growing && <g className="eveil-radicles" fill={awake ? '#ebbc68' : '#af8050'}>
        <path d="M0 6C-2 14 -12 10 -17 19Q-12 13 -6 13L-9 18Q-6 14 -3 13Q1 11 2 6Z"/>
        <path d="M1 6Q2 13 13 14L18 18L14 14L20 13Q7 14 1 6"/>
        <path d="M0 8Q-2 14 2 17L1 24L3 19L7 22Q1 16 0 8"/>
      </g>}
      <path d="M-6.8 1C-8 -5.8 -1 -9 4 -6C9 -3 7.6 4.6 2.8 6.1C-1 7.4 -4.8 5.8 -4 3Q-3.4 1.3 -1 1.4C-3.6 -1.8 -5 2.8 -6.8 1Z"
        fill="url(#eveil-kernel)" stroke={selected ? '#fff5b4' : '#e7ad5d'} strokeWidth=".75"/>
      <path d="M-6.5 .8C-7 -5.8 -.5 -8.7 4 -5.9C-.9 -7 -4.8 -3.7 -6.5 .8Z" fill="#ffe3a0"/>
      <path d="M-5.8 .8C-3.8 -4.3 3.6 -3.8 3.3 .9C3 4.3 -1.5 5 -1.9 2.4Q1.4 4 1.5 .5C1.3 -1.6 -2.2 -2 -5.8 .8Z" fill="#8d4a20"/>
      <path d="M-3.7 3.4Q-.4 6.8 4.4 3.2Q.5 8 -3.7 3.4Z" fill={awake ? accent : '#c08647'}/>
      <ellipse cx=".6" cy="-.35" rx="5.8" ry="5.6" fill="url(#eveil-fibres)" opacity=".8"/>
    </g>
  </g>;
}

// Un filet guide la pousse entre les deux points d’appui de L’Éveil.
export function PaperGuide({ x, y, cell, length }: { x: number; y: number; cell: number; length: number }) {
  if (length >= 2) return null;
  return <g transform={`translate(${x} ${y}) scale(${cell / 56})`} pointerEvents="none">
    <path d={length ? "M0 -81Q4 -98 0 -112" : "M0 -7Q-9 -32 0 -56T0 -112"} fill="none" stroke="#75522b" strokeWidth=".9" strokeDasharray="2 3"/>
    {[1,2].slice(length).map(i => <path key={i} transform={`translate(0 ${-56*i})`}
      d="M0 3Q-4 -1 1 -5Q4 0 0 3" fill="#946536" stroke="#ffe9b4" strokeWidth=".7"/>)}
  </g>;
}

// Ne tracer que les cases qui restent à parcourir, depuis la graine ou la pointe.
export function PaperTrail({ points, length }: {
  points: { cx: number; cy: number }[]; length: number;
}) {
  const remaining = points.slice(length);
  if (remaining.length < 2) return null;
  const line = remaining.map((p, i) => {
    if (!i) return `M${p.cx} ${p.cy}`;
    const prev = remaining[i-1];
    const bend = i%2 ? 6 : -6;
    const mx = (prev.cx+p.cx)/2 + (prev.cx === p.cx ? bend : 0);
    const my = (prev.cy+p.cy)/2 + (prev.cy === p.cy ? bend : 0);
    return `Q${mx} ${my} ${p.cx} ${p.cy}`;
  }).join(' ');
  return <g pointerEvents="none">
    <path d={line} fill="none" stroke="#fff2ce" strokeWidth="2.6" opacity=".55"/>
    <path d={line} fill="none" stroke="#75522b" strokeWidth="1.1" strokeDasharray="2 3"/>
    {remaining.slice(1).map(p => <path key={p.cx+'-'+p.cy} transform={`translate(${p.cx} ${p.cy})`}
      d="M0 3Q-4 -1 1 -5Q4 0 0 3" fill="#946536" stroke="#ffe9b4" strokeWidth=".7"/>)}
  </g>;
}

// Les tiges du premier chapitre sont rectilignes. La feuille d’appui reste
// horizontale, même pour les plantes qui descendent depuis le plafond.
export function PaperShoot({ at, from, cell, fading, closing, isTip, first }: React.ComponentProps<typeof PlantSegment> & { first?: boolean }) {
  const side = Math.sign(at.cx-from.cx);
  const down = at.cy > from.cy;
  const direction = side < 0 ? 'left' : side ? 'across' : down ? 'down' : 'up';
  const stem = side
    ? `M${-side*(first ? cell-5 : cell/2)} ${first ? 0 : -20} Q${-side*12} -9 0 -22 Q${side*12} -27 ${side*cell/2} -20`
    : down
    ? `M0 ${first ? 5-cell : -cell/2} Q10 -15 0 0 Q-9 13 0 28`
    : first
    ? `M0 ${from.cy-at.cy-5} C-12 28 10 12 0 -7 Q-5 -17 0 -25`
    : 'M0 31 Q8 13 0 0 Q-8 -13 0 -25';
  const leaves = side
    ? [[-side*10,-17,side,.93],[side*9,-24,side,.67]]
    : down
    ? [[4,-13,1,.78],[-4,13,-1,.95]]
    : first
    ? [[-3.14, 29, -1, .82], [2.53, 6.8, 1, .96], [-2.5, -16.5, -1, .7]]
    : [[3.75, 17, -1, .98], [-2.6, -5.2, 1, .77]];
  return <g transform={`translate(${at.cx} ${at.cy})`} data-growth={direction}
    className={closing ? 'eveil-shoot plant-close' : 'eveil-shoot plant-open'}>
    <rect x={-cell/2} y={-cell/2} width={cell} height={cell} fill="transparent"/>
    {fading && <ellipse rx="24" ry="23" stroke="#e45442" fill="none" strokeWidth="2" strokeDasharray="4 3"/>}
    <g filter="url(#eveil-cast)">
      <path className="plant-stem" pathLength={1} d={stem} fill="none" stroke="#535e28" strokeWidth="2.3"/>
      <path className="plant-stem" pathLength={1} d={stem} transform="translate(-.53 0)" fill="none" stroke="#b9c45b" strokeWidth=".92"/>
      <path className="eveil-sap" pathLength={1} d={stem} fill="none" stroke="#fff59d" strokeWidth="1.5" pointerEvents="none"/>
      {leaves.map(([x,y,side,size], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${side*size} ${direction === 'across' || direction === 'left' ? -size : size})`}>
          <g className="plant-leaf" style={{animationDelay: (closing ? (leaves.length - 1 - i) * 26 : 45 + i * 44) + 'ms'}}>
            <g style={{transform: fading ? 'scale(.55)' : 'scale(1)', transition:'transform 160ms'}}>
              <g className="eveil-blade" style={{animationDelay: -i * .65 + 's'}}>
              <path d="M0 0Q4 -6 12 -9" stroke="#576126" strokeWidth="1" fill="none"/>
              <path d="M3 -4Q11 -18 27 -12C17 -12 16 -3 3 -4" fill="url(#eveil-blade)"/>
              <path d="M3 -4Q11 -18 27 -12Q14 -13 3 -4" fill="url(#eveil-fold)"/>
              <path d="M3 -4Q14 -13 25 -12Q14 -12 3 -4" fill="#f8dc78"/>
              <path d="M3 -4Q11 -18 27 -12C17 -12 16 -3 3 -4" fill="url(#eveil-fibres)" opacity=".85"/>
              </g>
            </g>
          </g>
        </g>
      ))}
      <g transform="translate(0 -26)">
        <g className="plant-pad">
          <path d="M-27 0Q-9 -4 0 1Q12 -3 27 -1Q11 0 0 5Q-10 0 -27 0" fill="url(#eveil-blade)"/>
          <path d="M-27 0Q-9 -4 0 1Q12 -3 27 -1L0 2.5Z" fill="url(#eveil-fold)"/>
        </g>
      </g>
      {isTip && <g transform={side ? `translate(${side*18} -22) rotate(${side*90})` : down ? 'translate(0 13) rotate(180)' : undefined}>
        <path className="plant-leaf" style={{animationDelay: '95ms'}} d="M0 4Q-6 -4 1 -12Q5 -6 0 4" fill="#e6e783" stroke="#6e7927" strokeWidth=".7"/>
      </g>}
    </g>
  </g>;
}
