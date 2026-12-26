import React from 'react';
import type { LevelDef } from '../engine/types';
import { getZoneAt } from '../engine/rules';
import { Jewel } from './ChapterPaper';
import { PaperDefs } from './PaperEveil';

export function cutStone(level: LevelDef, cell: number) {
  const { width, height, cells } = level;
  const solid = (x: number, row: number) => cells[height - row - 1]?.[x] === 'stone';
  let face = '', lip = '', light = '', folds = '';
  for (let row = 0; row < height; row++) {
    const y = row * cell;
    for (let x = 0; x < width;) {
      if (!solid(x, row)) { x++; continue; }
      const start = x;
      while (solid(x, row)) x++;
      const l = start * cell - (start === 0 ? 36 : 0);
      const r = x * cell + (x === width ? 36 : 0);
      const t = row ? y - .35 : -36;
      const b = row === height - 1 ? y + cell + 36 : y + cell + .35;
      const nick = 2 + (row * 11 + start + level.index) % 5;
      face += `M${l} ${t}H${r}L${r-nick} ${y+32} ${r} ${b}H${l}L${l+nick} ${y+19}Z`;
      folds += `M${l} ${t}l${nick} ${y+19-t}L${l} ${b} ${l+12} ${y+21}Z`;
      // Un seul liseré par surface exposée, même quand le mur continue au-dessous.
      for (let i = start; row && i < x;) {
        if (solid(i, row-1)) { i++; continue; }
        const a = i * cell;
        while (i < x && !solid(i, row-1)) i++;
        const z = i * cell, w = z-a;
        lip += `M${a} ${y}H${z}l-5 8 -${w*.28} 2 -${w*.21} -3L${a+6} ${y+12+nick}Z`;
        light += `M${a} ${y}H${z}l-7 3 -${w*.46} 1 -${w*.27} 3Z`;
      }
    }
  }
  return { face, lip, light, folds };
}

// Ciel, lumière basse, relief lointain, schiste, feuillage.
const seasons = [
  ['#e49871','#ffe9b5','#c66f50','#34415a','#905939'],
  ['#eb996e','#ffefc8','#bb684a','#423d54','#91532e'],
  ['#dd8174','#ffe1a0','#ab5763','#47354a','#80463a'],
  ['#bc8082','#ffdab0','#945364','#373853','#765348'],
  ['#b593ab','#ffe2ba','#986382','#35364f','#724354'],
  ['#859ebd','#ffd6ac','#716e98','#283551','#63536e'],
  ['#87b3c1','#fff0ca','#718999','#263e58','#4b6371'],
  ['#6faaba','#ffedc1','#568799','#223851','#486c68'],
  ['#69a6af','#ffe2bb','#497988','#233a4d','#346557'],
  ['#86bdb4','#ffebbc','#51877f','#243f49','#356956'],
  ['#81b69f','#fff1cb','#5b8d76','#273e42','#366953'],
  ['#92bd98','#f6ebbd','#689475','#243d3b','#426544'],
  ['#83b392','#ffefba','#488766','#203b3d','#24614a'],
  ['#76b398','#ffe1bf','#43856e','#173542','#1e5846'],
  ['#8fbd91','#ffe9ad','#467e63','#1f3e41','#285c39'],
  ['#9ac58d','#fff1be','#598c6d','#233d3d','#396346'],
  ['#b2d39d','#ffe6a9','#58845c','#253f44','#31603b'],
  ['#93cdb1','#fff5c7','#509371','#1c3941','#266347'],
];

type Scene = { level: LevelDef; chapter: number; cell: number };

const Theatre = React.memo(function Theatre({ level, chapter, cell }: Scene) {
  const w = level.width * cell, h = level.height * cell;
  const { face, lip, light, folds } = cutStone(level, cell);
  const [sky, glow, far, rock, green] = seasons[chapter-1] ?? seasons[0];
  const noise = (i: number) => .5 + .5 * Math.sin(i*73.47 + level.index*11.3);
  const lush = Math.max(0, chapter-7);
  const sun = w*(.25+.5*noise(1));
  return <g pointerEvents="none">
    <PaperDefs wide/>
    <defs>
      <clipPath id="cut-wall"><path d={face}/></clipPath>
      <linearGradient id="cut-sky" x2="0" y2="1">
        <stop stopColor={sky}/><stop offset=".64" stopColor={glow}/><stop offset="1" stopColor={far}/>
      </linearGradient>
      <linearGradient id="cut-face" x2=".19" y2="1">
        <stop stopColor={rock}/><stop offset=".54" stopColor="#526077"/><stop offset=".88" stopColor={rock}/>
      </linearGradient>
    </defs>
    <rect x="-40" y="-40" width={w+80} height={h+80} fill="url(#cut-sky)"/>
    <circle cx={sun} cy={h*.39} r={h*.19} fill="#fff6cb" opacity=".81"/>
    {[0,1,2].map(i => {
      const horizon = h*(.48+i*.135);
      let d = 'M-40 '+horizon;
      for (let j=0; j<9; j++) {
        const x = -40+(w+80)*j/9, y = horizon-h*.21*noise(10*i+j);
        d += i === 0 && chapter < 10
          ? `L${x+8} ${y+4}l12 -6 29 2 7 29`
          : `Q${x+13} ${y-19} ${x+(w+80)/9} ${y+19}`;
      }
      return <path key={i} d={d+'L'+(w+40)+' '+(h+40)+'H-40Z'} fill={i===2 ? green : far}
        opacity={.24+i*.11} filter="url(#eveil-edge)"/>;
    })}
    {chapter>=5 && chapter<=13 && <g fill={far} opacity=".31" transform={`translate(0 ${h*(.35+.17*noise(2))})`}>
      {Array.from({length: Math.ceil(w/84)},(_,i)=> noise(i+3)>.24 &&
        <path key={i} transform={`translate(${84*i} 0)`} d="M0 153V0L84 -2V153H75V59C75 3 9 3 9 59V153Z"/>)}
    </g>}
    {Array.from({length: lush*2},(_,i)=>
      <g key={i} transform={`translate(${noise(i+20)*w} ${h*.81}) scale(${i%2?-1:1} ${.6+noise(i)})`} opacity=".34" fill={green}>
        <path d="M-9 0Q28 -75 -8 -131Q36 -89 6 0M8 -72Q-28 -76 -39 -110Q-3 -96 8 -72M8 -90Q13 -133 50 -143Q38 -111 8 -90M4 -45Q39 -82 62 -70Q39 -42 4 -45"/>
        {chapter>=15 && <path d="M-8 -131q-22 -4 -23 -23q16 3 19 11q-3 -11 4 -21q14 21 0 33" fill="#ff956e"/>}
      </g>)}
    {Array.from({length:14+lush},(_,i)=>
      <g key={i} transform={`translate(${noise(46+i)*w} ${(.2+.54*noise(i+7))*h})`}>
        <path className="cut-mote" style={{animationDelay: -i*.86+'s'}} fill="#fffabe"
          d={lush && i%5===0 ? 'M0 0Q-9 0 -6 -7Q0 -6 0 0Q3 -8 8 -6Q6 1 0 0' : 'M-2 0L0 -1.5 2 0 0 1.5Z'}/>
      </g>)}
    <path d={face} fill="url(#eveil-deep)" filter="url(#eveil-relief)"/>
    <g clipPath="url(#cut-wall)">
      <path d={face} transform="translate(4 5)" fill="url(#eveil-ridge)" filter="url(#eveil-edge)"/>
      <path d={face} transform="translate(9 10)" fill="url(#cut-face)" filter="url(#eveil-edge)"/>
    </g>
    <g clipPath="url(#cut-wall)">
      {Array.from({length:level.height*2},(_,i)=>{
        const y = i*cell/2, k = noise(i)*42;
        return <path key={i} d={`M-40 ${y+k}L${w*.28} ${y-42+k}l${w*.22} 14L${w+42} ${y-80}v24L${w*.45} ${y-13+k}Z`}
          fill={i%3 ? rock : '#bdb6a0'} opacity={i%3 ? .48 : .16}/>;
      })}
      <path d={folds} fill="#e5b990" opacity=".38"/>
      <path d={lip} transform="translate(0 5)" fill="#171f34" opacity=".65"/>
      <path d={lip} fill="url(#eveil-sand)"/>
      <path d={light} fill="url(#eveil-lip)" stroke="#ffe4a7" strokeWidth=".9"/>
    </g>
    <rect x="-40" y="-40" width={w+80} height={h+80} fill="url(#eveil-pulp)" opacity=".52"/>
    <rect x="-40" y="-40" width={w+80} height={h+80} fill="url(#eveil-fibres)" opacity=".86"/>
  </g>;
});

export function PaperWorld({ level, chapter, cell, dry, warning }: Scene & { dry: string[]; warning?: string }) {
  const masks = React.useMemo(() => level.zones.map(zone => {
    let d = '';
    level.cells.forEach((row,y)=>row.forEach((kind,x)=>{
      if (kind==='stone' && getZoneAt(level,x,y)===zone.id)
        d += `M${cell*x} ${cell*(level.height-y-1)}h${cell}v${cell}h-${cell}Z`;
    }));
    return d;
  }),[level,cell]);
  return <g pointerEvents="none">
    <Theatre level={level} chapter={chapter} cell={cell}/>
    <g clipPath="url(#cut-wall)">
      {level.zones.map(({id,palette},i)=>
        <path key={id} d={masks[i]} style={{transition:'fill 320ms, opacity 320ms'}}
          opacity={warning===id ? .51 : dry.includes(id) ? .44 : masks.length>1 ? .23 : 0}
          fill={warning===id ? '#ff9978' : dry.includes(id) ? '#903f44' :
            ({emerald:'#13aa83',amber:'#ffaf46',azure:'#469bfe'})[palette]}/>)}
    </g>
  </g>;
}

type BranchProps = React.ComponentProps<typeof import('./PlantSegment').PlantSegment> & { first?: boolean };

// Chaque tige rejoint le centre précédent, même au coude. La feuille porteuse
// reste au sommet de la case quelle que soit la direction de croissance.
export function PaperBranch({ from, at, cell, palette, species, first, closing, fading, isTip }: BranchProps) {
  const dx = from.cx-at.cx, dy = from.cy-at.cy;
  const direction = dx>0 ? 'left' : dx<0 ? 'across' : dy<0 ? 'down' : 'up';
  const bend = (at.cx+at.cy)%112 ? -7 : 7;
  const inset = first ? 1-6/cell : 1;
  const stem = `M${dx*inset} ${dy*inset}Q${dx/2+(dy?bend:0)} ${dy/2+(dx?bend:0)} 0 0`
    + (dy<0 ? '' : `Q${-bend} -13 0 -25`);
  const [shade, sun] = species==='fille-de-l-air' ? ['#654670','#f4b6d3'] :
    ({emerald:['#32572c','#bbda63'],amber:['#82521e','#ffca59'],azure:['#175764','#6fdacf']})[palette];
  return <g transform={`translate(${at.cx} ${at.cy})`} data-growth={direction}
    className={closing ? 'eveil-shoot plant-close' : 'eveil-shoot plant-open'}>
    <rect x={-cell/2} y={-cell/2} width={cell} height={cell} fill="transparent"/>
    {fading && <ellipse rx="24" ry="23" stroke="#e45442" fill="none" strokeWidth="2" strokeDasharray="4 3"/>}
    <g filter="url(#eveil-cast)" pointerEvents="none">
      <path className="plant-stem" d={stem} pathLength={1} stroke={shade} strokeWidth="3" fill="none"/>
      <path className="plant-stem" d={stem} pathLength={1} stroke={sun} strokeWidth="1" fill="none" transform="translate(-.6 -.5)"/>
      {[-1,1].map((s,i)=><g key={s} transform={`translate(0 ${i?-10:1}) scale(${s} 1)`}>
        <g className="plant-leaf" style={{animationDelay:i*38+'ms'}}>
          <path d="M-2 2Q8 -14 22 -10Q14 2 -2 2" fill={shade}/>
          <path d="M-2 2Q8 -14 22 -10Q9 -7 -2 2" fill={sun}/>
          <path d="M0 2Q8 12 16 9Q8 1 0 2" fill={shade}/>
        </g>
      </g>)}
      <g transform="translate(0 -26)"><g className="plant-pad">
        <path d="M-28 0Q-15 -4 0 0Q14 -4 28 0Q15 5 0 4Q-16 5 -28 0" fill={shade}/>
        <path d="M-28 0Q-15 -4 0 0Q14 -4 28 0L0 2Z" fill={sun}/>
      </g></g>
      {isTip && <path className="plant-leaf" d="M0 3Q-8 -4 1 -15Q7 -4 0 3" fill={sun} stroke={shade}/>}
    </g>
  </g>;
}

export function PaperPassage({left,top,open,glyph,warning,hovered}: {
  left: number; top: number; open: boolean; glyph: import('../engine/types').PlateDef['glyph'];
  warning?: boolean; hovered: boolean;
}) {
  return <g transform={`translate(${left} ${top})`}>
    <rect width="56" height="56" fill="transparent"/>
    <path d="M3 56V6L12 1H51L54 56H46L44 12H12L10 56Z" fill="url(#eveil-door)" stroke="#60402e"/>
    <g className="paper-door" style={{transform: open ? 'scaleY(.12)' : 'scaleY(1)', transition:'transform 250ms'}}>
      {[16,28,40].map(x=><path key={x} transform={`translate(${x} 6)`} d="M-4 0H4L3 42L0 49L-4 42Z"
        fill="url(#eveil-deep)" stroke="#bf8755"/>)}
      <path d="M9 19H47V25H9Z" fill="url(#eveil-sand)"/>
    </g>
    <g transform="translate(28 11) scale(.85)">
      <circle r="13" fill="url(#eveil-deep)" stroke="#f4c881"/>
      <Jewel glyph={glyph} active={open} warning={warning} hovered={hovered}/>
    </g>
  </g>;
}
