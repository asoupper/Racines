import { useEffect, useRef } from 'react';
import type { PlateDef } from '../engine/types';

type Signal = {
  glyph: PlateDef['glyph'];
  active: boolean;
  hovered?: boolean;
  warning?: boolean;
};
type Mount = { angle: number; length: number };

// La matière évolue, les repères de commande et la surface utile restent fixes.
function growth(chapter: number) {
  return Math.min(1, Math.max(0, (chapter - 3) / 13));
}

function Sheet({ d, fill }: { d: string; fill: string }) {
  return <>
    <path d={d} fill={fill}/>
    <path d={d} fill="url(#eveil-fibres)" opacity=".82"/>
  </>;
}

const marks = {
  diamond: 'M0 -7L6 0 0 7 -6 0Z',
  triangle: 'M0 -7L7 5H-7Z',
  square: 'M-5 -5H5V5H-5Z',
  crescent: 'M3 -6.5A7 7 0 1 0 3 6.5A5 6.5 0 0 1 3 -6.5Z',
};

export const controlScale = .65;
export const leverTravel = 7;

export const inlay = {
  diamond: '#55ddc6',
  triangle: '#ffc678',
  crescent: '#accaff',
  square: '#eba1c0',
};

// Une seule animation pour la commande et toutes ses portes, même quand
// la pousse déplace le témoin au coin de la case pendant l'activation.
export function PairLight({ points, active, glyph, hovered, warning }: Signal & {
  points: { x: number; y: number }[];
}) {
  const previous = useRef(active);
  const pulse = useRef<SVGGElement>(null);
  useEffect(() => {
    const rising = active && !previous.current;
    previous.current = active;
    if (!rising || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const effect = pulse.current?.animate?.(
      [{opacity:0}, {opacity:1, offset:.28}, {opacity:0}],
      {duration:620, easing:'ease-in-out'}
    );
    return () => effect?.cancel();
  }, [active]);

  const color = warning ? '#ff7659' : inlay[glyph];
  const lights = points.map(({x,y},i) =>
    <g key={i} transform={`translate(${x} ${y})`}>
      <circle r="15" fill={color} opacity=".14"/>
      <circle r="11" stroke={color} strokeWidth="5" strokeOpacity=".48" fill="none"/>
      <circle r="10" stroke="#fff6ce" strokeWidth="1.5" fill="none"/>
    </g>
  );
  return <g pointerEvents="none" aria-hidden="true">
    <g className="paper-switch" style={{opacity:hovered ? 1 : 0, transition:'opacity 170ms ease'}}>{lights}</g>
    <g ref={pulse} opacity="0">{lights}</g>
  </g>;
}

export function Seal({glyph, active, hovered, warning}: Signal) {
  const tone = warning ? '#ff6952' : active ? '#fff9b2' : inlay[glyph];
  return <g>
    <circle r="8.4" fill="#192f39" stroke={hovered ? '#fff' : warning ? tone : inlay[glyph]}
      strokeWidth={hovered || warning ? 2 : 1}/>
    <path d={marks[glyph]} fill={tone}/>
    {active && <path d="M-10 0L-13 -2V2ZM10 0L13 -2V2Z" fill={tone}/>}
  </g>;
}

export function Lever({chapter, mount, latch, ...signal}: Signal & {
  chapter: number; mount: Mount; latch: boolean;
}) {
  const t = growth(chapter);
  // Garder le pied en contact avec la paroi, même sur les supports longs.
  const stem = mount.length / controlScale;
  const press = signal.active ? leverTravel : 0;
  return <g filter="url(#eveil-cast)">
    <g transform={`rotate(${mount.angle}) scale(${controlScale})`}>
      <path d={`M-15 ${stem}l5 -5 18 -1 7 6Z`} fill="url(#eveil-sand)"/>
      <path d={`M-12 24L-5 27L-6 ${stem}H6L4 24Z`} fill="url(#eveil-slate)" stroke="#d29a54"/>
      {t<.4 ? <>
        <path d="M-24 26L-20 10L-14 9L-8 26Z" fill="url(#eveil-door)" stroke="#6d3d28"/>
        <g className="paper-switch" style={{transformOrigin:'-17px 15px',transform:signal.active?'rotate(24deg)':'rotate(0deg)',transition:'transform 190ms'}}>
          <Sheet d="M-18 13Q-11 -1 9 -6L23 -11L15 -3Q-9 4 -16 17Z" fill="url(#eveil-lip)"/>
          <path d="M-17 16Q-9 4 15 -3L23 -11" fill="none" stroke="#984e2b"/>
        </g>
        <circle cx="-17" cy="15" r="3" fill="#623c2d" stroke="#ffda87"/>
        <path d="M-23 26H9" stroke="#aa6b39" strokeWidth="3"/>
      </> : <>
        {[-1,1].map(s=><g key={s} transform={`scale(${s} 1)`}>
          <g className="paper-switch" style={{transformOrigin:'0 26px',transform:signal.active?'rotate(12deg)':'rotate(0deg)',transition:'transform 210ms'}}>
            <Sheet d="M3 26C4 11 19 8 20 -11Q29 6 13 16Q7 20 7 26Z" fill={t>.78?'url(#eveil-blade)':'url(#eveil-sand)'}/>
            <path d="M5 25Q6 18 15 10Q22 3 20 -10" fill="none" stroke="#ffdf94"/>
          </g>
        </g>)}
        <path d={`M-2 ${press}V26H2V${press}Z`} fill="url(#eveil-door)"/>
      </>}
      <g className="paper-switch" style={{transform:`translateY(${press}px)`, transition:'transform 190ms'}}>
        <g transform={`rotate(${-mount.angle}) scale(1.24)`}>
          {latch && <path d="M-11 -6V6L-7 10H7L11 6V-6" stroke="#ffc15a" strokeWidth="2" fill="none"/>}
          <Seal {...signal}/>
        </g>
      </g>
    </g>
  </g>;
}

export function Slider({chapter,water,warning}: {chapter:number; water:boolean; warning:boolean}) {
  const t = growth(chapter);
  const body = 'M4 6L10 2H46L52 7L51 43L47 51H8L4 46Z';
  return <g filter="url(#eveil-cast)">
    <path d="M4 50H52L49 55H7Z" fill="#583124"/>
    <path d="M3 51H53L49 53H6Z" fill="url(#eveil-lip)"/>
    <Sheet d={body} fill={water?'url(#eveil-sand)':'url(#eveil-ridge)'}/>
    {water ? <>
      <path d="M7 19Q14 8 28 20C38 27 50 14 48 34Q46 51 27 45Q4 45 7 19Z" fill="#173b46" stroke="#ae6635"/>
      <path d="M8 29Q16 25 26 30T48 29Q46 51 27 45Q8 44 8 29Z" fill="url(#dew)"/>
      <path d="M8 29Q16 25 26 30T48 29" fill="none" stroke="#acfff5" strokeWidth="1.6"/>
      <path d="M18 16Q11 26 18 26Q24 26 18 16" fill="#9af4f1"/>
    </> : <>
      <path d="M5 33L17 28L27 29L51 16V44L46 50H8Z" fill="#162539" opacity=".65"/>
      <path d="M8 45L23 35L32 36L48 23L43 32L30 39Z" fill="#75828b" opacity=".51"/>
      {[-1,1].map(s=><g key={s} transform={`translate(28 0) scale(${s} 1)`}>
        <Sheet d={`M24 6C26 23 ${6-5*t} 46 27 51H15C${7-5*t} 34 22 23 24 6Z`} fill="url(#eveil-door)"/>
        <path d="M24 7C25 20 8 43 24 51" stroke="#ffe8a4" fill="none" strokeWidth=".8"/>
        {t>.55 && <path d="M16 36Q6 35 6 24Q15 27 16 36" fill="url(#eveil-lip)"/>}
      </g>)}
    </>}
    <rect x="18" y={water?6:12} width="20" height="7" rx="3.5" fill="#151622" stroke={water?'#f9d292':'#849399'}/>
    {warning && <path d={body} stroke="#ff6952" strokeWidth="3" fill="none"/>}
  </g>;
}

export function Portcullis({chapter,...signal}: Signal & {chapter:number}) {
  const t = growth(chapter);
  return <g>
    <rect width="56" height="56" fill="transparent"/>
    <g filter="url(#eveil-cast)">
      <path d="M4 56V6H52V56" stroke="#683d2d" strokeWidth="3.5" fill="none"/>
      <path d="M3 56V6H51V56" stroke="#ffd491" strokeWidth="1.2" fill="none"/>
      {t<.5 ? <g transform="translate(50 54)">
        {[[-44,-6],[-44,-26],[-41,-44],[-23,-44],[-7,-44]].map(([x,y],i)=>
          <g key={i} className="paper-door" style={{
            transform:signal.active ? 'scaleX(.06)' : 'scaleX(1)',
            transition:`transform 290ms ${i*24}ms ease-in-out`,
          }}>
            <path d={`M0 0Q${x*.44} ${y*.85} ${x} ${y}l2 4Q${x*.47} ${y*.73} 0 0`} fill="#703d25"/>
            <path d={`M0 0Q${x*.44} ${y*.85} ${x} ${y}`} fill="none" stroke="#df994b" strokeWidth="1.2"/>
          </g>)}
        <circle r="4" fill="url(#eveil-lip)" stroke="#603428"/>
      </g> : [-1,1].map(s=><g key={s} transform={`translate(${s>0?4:52} 55) scale(${s} -1)`}>
        <g className="paper-door" style={{transform:signal.active?'scaleX(.09)':'scaleX(1)',transition:'transform 330ms ease-in-out'}}>
          <Sheet d="M2 0C-1 22 29 24 18 48C34 26 5 14 6 0ZM12 0Q26 11 12 30Q4 39 8 48Q-1 41 9 29Q21 15 12 0Z" fill="url(#eveil-deep)"/>
          <path d="M3 0C2 23 33 27 18 48M13 0Q26 12 11 30" fill="none" stroke="#bd7940" strokeWidth="1.4"/>
          <path d="M19 19Q29 22 31 34Q22 32 19 19M8 32Q-2 35 1 43Z" fill="url(#eveil-door)"/>
        </g>
      </g>)}
      <Sheet d="M0 2L33 0L55 3V11L38 8L20 12L1 9Z" fill="url(#eveil-sand)"/>
      <path d="M0 2L33 0L55 3L39 6L27 4L0 8Z" fill="url(#eveil-slate)"/>
    </g>
    <g transform="translate(28 9)"><Seal {...signal}/></g>
  </g>;
}

// Pied du seuil à y=56, y compris dans les quatre grandes compositions.
export function Threshold({chapter,compact,lit,glyph,active,warning,hovered}: {
  chapter:number; compact:boolean; lit:boolean; glyph?:PlateDef['glyph'];
  active:boolean; warning?:boolean; hovered?:boolean;
}) {
  const t = growth(chapter);
  const arch = t>.45;
  const opening = arch ? 'M11 56C17 40 5 35 28 9C51 35 39 40 45 56Z' : 'M14 56L18 10L40 16L43 56Z';
  return <g className={lit?'eveil-exit-lit':undefined} pointerEvents={glyph?'auto':'none'}>
    {glyph && <rect width="56" height="56" fill="transparent"/>}
    <g transform={compact?undefined:'translate(28 56) scale(1.5 2.07) translate(-28 -56)'}>
      <path d={opening} fill="url(#eveil-light)"/>
      {active && <path className="eveil-ray" d={opening} fill="#fff6b6" opacity=".38"/>}
      <g className="paper-door" style={{transformOrigin:'28px 56px',transform:active?'scaleX(0)':'scaleX(1)',transition:'transform 320ms ease-in-out'}}>
        <Sheet d={opening} fill="url(#eveil-deep)"/>
        <path d="M28 12V56M28 47Q15 36 20 28Q30 34 28 47M28 38Q39 31 36 23Q27 26 28 38" fill="none" stroke="#e5a954"/>
      </g>
      <g filter="url(#eveil-cast)">
        {arch ? [-1,1].map(s=><g key={s} transform={`translate(28 0) scale(${s} 1)`}>
          <Sheet d="M27 56C10 51 29 35 -6 0C18 35 4 48 15 56Z" fill="url(#eveil-sand)"/>
          <path d="M25 56C8 49 23 32 0 7Q19 31 13 44Q12 56 25 56" fill="#743925"/>
          <path d="M11 56C-2 37 31 30 -5 1C24 28 -6 40 11 56" fill="#b97038"/>
          <path d="M23 55C7 48 28 35 -5 1" stroke="#ffe099" fill="none" strokeWidth=".85"/>
          {t>.8 && <path d="M14 42Q24 38 23 29Q14 32 14 42" fill="url(#eveil-blade)"/>}
        </g>) : <>
          <Sheet d="M2 56L8 10L16 0L19 20L14 56ZM39 13L46 16L54 56H40Z" fill="url(#eveil-ridge)"/>
          <path d="M2 56L10 35L9 29L17 16L12 30L13 35ZM42 55L46 38L44 28L49 39Z" fill="url(#eveil-door)"/>
          <Sheet d="M10 5L53 15L51 19L14 10Z" fill="url(#eveil-sand)"/>
          <path d="M11 5L53 15" stroke="#ffdf94"/>
        </>}
      </g>
      <path d="M10 56L20 53H37L48 56Z" fill="#ffe9a8"/>
      {active && <path d="M25 32L30 37L25 42" stroke="#985424" strokeWidth="1.8" fill="none"/>}
    </g>
    {glyph && <g transform={compact?'translate(28 10)':'translate(28 -40) scale(1.3)'}>
      <Seal glyph={glyph} active={active} hovered={hovered} warning={warning}/>
    </g>}
  </g>;
}
