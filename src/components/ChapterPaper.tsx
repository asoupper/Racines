import React from 'react';
import { Landscape, PaperDefs, PaperExit } from './PaperEveil';

// Silhouettes continues en coordonnées du plateau, hors marge (56 unités par case).
// Le premier tracé découpe la roche. Les deux suivants soulèvent ses strates.
// Les arêtes horizontales du dernier tracé correspondent aux appuis du moteur.
const scenes: Record<number, { rock: string; ridge: string; face: string; edges: string }> = {
  2: {
    rock: 'M-400 -90H208L120 12 72 56 54 173 44 226 56 293V337H-400Z M280 112H1000V410H560V168L472 166 388 157 346 166 299 153Z M-400 336H1000V650H-400Z',
    ridge: 'M-400 -65H137L26 112 75 84 35 175 9 272 50 315V376H-400Z M281 113H995V349L573 338 601 235 561 162 450 159 520 127 375 156 390 137 313 149Z M-400 337H980V550H-400Z',
    face: 'M-400 2L90 -28 -41 115 34 81 -36 284 52 329H-400Z M310 116H960V353L562 314 633 246 573 256 688 130 562 159 592 125 445 145 494 122 329 147Z M-400 365L148 337 78 391 265 340 210 392 442 339 398 366 600 343H940V600H-400Z',
    edges: 'M280 112H980L573 117 472 123 522 116 344 121 316 127 284 121Z M-400 336H960L602 341 433 340 344 355 370 340 118 346 140 340 -400 348Z',
  },
  3: {
    rock: 'M-400 -80H1000V326L560 306V244L480 237 389 246 336 236V168H554L560 84 508 48 501 105 449 112 445 47 331 10 172 42 56 89V168H168V224H280V336H336V392H504V336H1000V640H-400Z',
    ridge: 'M-400 -80H990V310L574 252 618 126 501 31 481 91 455 102 453 30 312 3 83 44 21 151 47 121 50 168H167L134 224H279L249 296 269 337H335L326 403H504V336H970V600H-400Z M337 169H605L549 221 459 240 506 211 371 236Z',
    face: 'M-400 -70H970V182L527 11 377 -7 199 12 40 61 -25 138 29 123 8 182 163 173 65 252 190 228 126 286 271 229 213 319 327 341 246 400 377 412 546 391 516 341H950V620H-400Z M357 172H595L507 214 522 194 341 229Z',
    edges: 'M-390 168H168L163 177 113 189 135 175 7 183Z M145 224H280L211 238 219 229 136 233Z M336 168H580L489 174 424 187 441 173 340 180Z M265 336H336L309 345 268 351Z M504 336H990L573 342 504 350Z',
  },
  4: {
    rock: 'M-400 -80H173L70 45 50 126 56 224H168V392H728V224H672V112H1050V670H-400Z M448 280H504L500 296 476 301 452 298Z M560 112H616V168L580 160 560 168Z',
    ridge: 'M-400 -75H146L11 113 44 103 17 224H166L145 314 166 395H747L735 242 702 188 676 115H1030V665H-400Z M449 281H503L485 299 455 301Z M560 113L610 112 596 146 562 165Z',
    face: 'M-400 16L65 18 -51 177 8 129 -22 231 140 230 72 299 151 278 104 386 204 394 120 450 337 396 276 461 526 396 485 442 699 399 780 235 710 218 773 161 683 178 732 112H1030V650H-400Z M449 282L503 283 461 297Z',
    edges: 'M-400 224H168L162 236 82 240 100 232 -400 235Z M448 280H504L482 286 451 288Z M560 112H612L605 117 561 124Z M672 112H1000L741 119 676 129Z M-400 392H1000L755 398 614 401 643 396 411 410 448 397 206 401Z',
  },
};

export const ChapterPaper = React.memo(function ChapterPaper({ room, width, height, dry, warning }: {
  room: number; width: number; height: number; dry: boolean; warning: boolean;
}) {
  const art = scenes[room];
  const rim = warning ? '#aaffed' : dry ? '#c79263' : 'url(#eveil-lip)';
  return <g pointerEvents="none" aria-hidden="true">
    <PaperDefs wide/>
    <g transform={`scale(${width/504} ${height/336})`}>
      <Landscape/>
    </g>
    {room === 2 && <path fill="#d48449" opacity=".12" d="M-400 -80H1000V600H-400Z"/>}
    {room === 3 && <path fill="#233c58" opacity=".29" d="M-400 -80H1000V600H-400Z"/>}
    {room === 4 && <g fill="#975934" opacity=".44" filter="url(#eveil-edge)">
      <path d="M60 392L157 315 208 304 274 199 311 258 453 314 571 194 650 279 762 246V392Z"/>
    </g>}
    <path d={art.rock} fill="url(#eveil-deep)" filter="url(#eveil-relief)"/>
    <path d={art.ridge} fill="url(#eveil-ridge)" filter="url(#eveil-relief)"/>
    <path d={art.face} fill="url(#eveil-slate)" stroke="#82939a" strokeWidth=".38" filter="url(#eveil-relief)"/>
    <path d={art.edges} fill="url(#eveil-sand)" transform="translate(0 2)" filter="url(#eveil-edge)"/>
    <path d={art.edges} fill={rim} stroke="#ffe9c4" strokeWidth=".5"/>
    <rect x="-400" y="-120" width="1450" height="800" fill="url(#eveil-pulp)" opacity=".52"/>
    <rect x="-400" y="-120" width="1450" height="800" fill="url(#eveil-fibres)" opacity=".86"/>
  </g>;
});

type Signal = { glyph?: import('../engine/types').PlateDef['glyph']; latch?: boolean; active: boolean; warning?: boolean; hovered?: boolean };

export function Jewel({ active, warning, hovered, glyph, latch }: Signal) {
  if (glyph) {
    const mark = {
      diamond: 'M0 -10L9 0 0 10 -9 0Z',
      triangle: 'M0 -10L10 7H-10Z',
      square: 'M-8 -8H8V8H-8Z',
      crescent: 'M4 -9A10 10 0 1 0 4 9A8 9 0 0 1 4 -9Z',
    }[glyph];
    return <g>
      {latch && <path d="M-13 -4V6L-8 10M13 -4V6L8 10" fill="none" stroke="#ffd078" strokeWidth="2"/>}
      <path d={mark} fill={warning ? '#ff6752' : active ? '#fff7bc' : latch ? '#f6b452' : '#5bd2bd'}
        stroke={hovered ? '#fff' : '#442825'} strokeWidth="1.5"/>
    </g>;
  }
  return <g>
    <path d="M0 -10L9 0 0 10 -9 0Z" stroke={warning ? '#ff7562' : hovered ? '#fff' : '#f5d49e'}
      strokeWidth={hovered || warning ? 2 : 1} fill={warning ? '#a93429' : active ? '#6debd0' : '#126457'}/>
    <path d="M0 -9V0L-8 0Z" fill="#c6fff1" opacity=".73"/>
    <path d="M0 9V0H8Z" fill="#0b3837" opacity=".55"/>
  </g>;
}

export function PaperSwitch({ mount, ...signal }: Signal & { mount: { angle: number; length: number } }) {
  return <g filter="url(#eveil-cast)">
    <g transform={`rotate(${mount.angle})`}>
      <path d={`M-5 0L-8 ${mount.length}h16L5 0Z`} fill="url(#eveil-sand)"/>
      <path d={`M0 0V${mount.length}`} stroke={signal.active ? '#91fbe0' : '#724a29'} strokeWidth="2"/>
      <path transform={`translate(0 ${mount.length})`} d="M-15 2L-10 -6H10L15 2Z" fill="url(#eveil-door)"/>
    </g>
    <path d="M-20 13L-16 -10L12 -16L19 -7L21 12L-8 17Z" fill="url(#eveil-sand)"/>
    <g className="paper-switch" style={{transform: signal.active ? 'translateY(3px)' : 'translateY(-3px)', transition:'transform 150ms'}}>
      <path d="M-18 9L-15 -12L11 -14L17 -8L16 10L-6 13Z" fill="url(#eveil-deep)" stroke="#edca90"/>
      <Jewel {...signal}/>
    </g>
  </g>;
}

export function PaperGate({ left, top, ...signal }: Signal & { left: number; top: number }) {
  return <g transform={`translate(${left} ${top})`}>
    <rect width="56" height="56" fill="transparent"/>
    <PaperExit left={0} top={0} lit={signal.active}/>
    <g pointerEvents="none">
      {[-1,1].map(side => (
        <g key={side} transform={`translate(${side === 1 ? 12 : 44} -38) scale(${side} 1)`}>
          <g className="paper-door" style={{transform: signal.active ? 'scaleX(.04)' : 'scaleX(1)', transition:'transform 290ms ease-in-out'}}>
            <path d="M0 -2H16.5V94H0Z" fill="url(#eveil-deep)" stroke="#ba824c"/>
            <path d="M0 -2H16V94H0Z" fill="url(#eveil-fibres)"/>
            <path d="M4 83Q15 72 8 44T12 9M8 44Q0 40 3 30Q9 34 8 44M9 59Q15 57 14 50Q9 52 9 59" stroke="#e4ac62" fill="none"/>
          </g>
        </g>
      ))}
      <g transform={signal.glyph ? "translate(28 -40) scale(1.6 1.95)" : "translate(28 -50)"}>{signal.glyph && <circle r="11" fill="#243441"/>}<Jewel {...signal}/></g>
    </g>
  </g>;
}

export function PaperVein({ x, y, dx, dy, compact, active, warning, hovered }: Signal & {
  x: number; y: number; dx: number; dy: number; compact?: boolean;
}) {
  const path = compact ? `M0 0Q${dx/2+Math.sign(dy)*14} ${dy/2+Math.sign(dx)*14} ${dx} ${dy}` : `M0 0C${dx*.58} 6 ${dx*.18} ${dy+34} ${dx} ${dy+24}`;
  return <g transform={`translate(${x} ${y})`} fill="none" pointerEvents="none"
    strokeLinecap="round" opacity={hovered || warning || active ? 1 : .74}>
    <path d={path} stroke="#603b27" strokeWidth={hovered ? 7 : compact ? 3.5 : 5}/>
    <path d={path} stroke={warning ? '#ff8269' : active ? '#87f0d5' : '#e1a65c'} strokeWidth="2.3"/>
    {active && <path d={path} pathLength="100" className="sap-run" stroke="#fffacf" strokeWidth="3"/>}
  </g>;
}

export function PaperThorns({ span, low }: { span: number; low: boolean }) {
  return <g filter="url(#eveil-cast)">
    <rect width={span} height="56" fill="transparent"/>
    <g transform={low ? 'scale(1 .38)' : undefined}>
      <path d={`M0 40Q${span*.4} 28 ${span} 39V54L${span*.54} 46L0 55Z`} fill="#552d29"/>
      {Array.from({length:span/28}, (_,i) => (
        <g key={i} transform={`translate(${i*28} ${[0,4,-2,2][i%4]})`}>
          <path d="M1 44Q15 32 10 5Q27 26 26 46Z" fill="#773e2b"/>
          <path d="M10 5Q18 16 22 30L12 34Q14 23 10 5" fill="url(#eveil-lip)"/>
          <path d="M10 5L15 32L12 34Z" fill="#fff8df"/>
        </g>
      ))}
    </g>
  </g>;
}
