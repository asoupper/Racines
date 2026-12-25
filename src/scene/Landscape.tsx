import React from 'react';
import './landscape.css';

interface SceneProps {
  width: number;
  height: number;
  progress: number;
  room: number;
}

function mix(a: string, b: string, ratio: number) {
  const channel = (i: number) => parseInt(a.slice(i,i+2),16) * (1-ratio) + parseInt(b.slice(i,i+2),16) * ratio;
  return 'rgb(' + [0,2,4].map(i => Math.round(channel(i))).join(',') + ')';
}

// All scenery is outside the hit-test tree. Keep landmarks pale behind the puzzle.
export const Landscape = React.memo(function Landscape({width, height, progress, room}: SceneProps) {
  const p = Math.min(1, Math.max(0, progress));
  const id = React.useId().replace(/[^a-z0-9]/gi,'');
  const sky = mix('ffac81','286866',p);
  const horizon = mix('ffdfac','e3f3bc',p);
  const far = mix('ec9968','78ae87',p);
  const near = mix('ce6c47','32776a',p);
  const shade = mix('58303a','103943',p);
  const rand = (i:number) => (1 + Math.sin(i * 145.73 + room * 37.41)) / 2;
  const light = 120 + rand(9)*560;
  const paint = (name:string) => 'url(#'+id+name+')';
  return <svg width={width} height={height} viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" pointerEvents="none" aria-hidden>
    <defs>
      <linearGradient id={id+'sky'} x2="0" y2="1">
        <stop stopColor={sky}/><stop offset=".5" stopColor={horizon}/><stop offset="1" stopColor={far}/>
      </linearGradient>
      <radialGradient id={id+'haze'}>
        <stop stopColor="#fff8ca" stopOpacity=".95"/><stop offset="1" stopColor={horizon} stopOpacity="0"/>
      </radialGradient>
      <linearGradient id={id+'bank'} x2=".15" y2="1">
        <stop stopColor={far}/><stop offset=".44" stopColor={near}/><stop offset="1" stopColor={shade}/>
      </linearGradient>
      <g id={id+'bluff'}>
        <path fill={paint('bank')} d="M-20 0Q13 8 51 3L85 8Q93 16 89 25L96 32L95 44Q92 59 116 69L118 82Q108 130 145 146L163 151L159 163Q150 211 217 223L273 310H-20Z"/>
        <path fill={shade} opacity=".32" d="M47 5L85 8Q95 16 89 25L96 32L95 44Q92 59 116 69L118 82Q108 130 145 146L163 151L159 163Q150 211 217 223Q82 212 80 172L70 96L67 166L31 129L49 106Z"/>
        <g stroke={horizon} fill="none" opacity=".42">
          <path strokeWidth="4" d="M-10 21Q32 32 89 18M-5 85Q51 98 115 76M-4 182Q50 197 158 155"/>
          <path d="M-10 28Q28 39 89 24M0 52Q31 58 94 46M0 69Q60 81 112 69M0 102Q44 113 111 87M0 134Q66 150 120 121M0 170Q72 185 142 148M0 193Q55 209 157 162"/>
        </g>
      </g>
      <g id={id+'willow'}>
        <path fill={shade} d="M-12 6Q0 -21 -9 -63L-41 -96L-7 -72Q-2 -92 -13 -125Q4 -103 0 -79L24 -115L3 -66L47 -84Q3 -58 4 -34L10 3Z"/>
        {[-37,-12,15,43].map((x,i)=><g key={x} transform={`translate(${x} ${-90-30*Math.sin(i)})`}>
          <path fill={i%2?near:shade} d="M-35 6Q-45 -12 -25 -16Q-20 -36 4 -27Q23 -32 30 -12Q48 -3 29 8Q0 17 -35 6"/>
          <path fill={far} opacity=".62" d="M-35 -1Q-42 -12 -25 -16Q-20 -36 4 -27Q23 -32 30 -12Q6 -17 -11 -8Z"/>
        </g>)}
      </g>
    </defs>
    <rect width="800" height="450" fill={paint('sky')}/>
    <ellipse cx={light} cy="155" rx="320" ry="220" fill={paint('haze')}/>
    {Array.from({length:10},(_,i)=><path key={i} fill="#fff5d7" opacity=".32"
      transform={`translate(${rand(i)*920-150} ${18+rand(i+2)*115}) scale(${.5+rand(i+5)})`}
      d="M0 0Q67 -4 87 -11Q104 -18 132 -9Q160 -13 211 -4Q127 2 0 0"/>)}
    <path fill={far} opacity=".6" d="M0 150Q80 85 180 150T355 164Q445 109 507 144T682 116L800 77V450H0Z"/>
    <path fill={far} d="M0 123Q170 136 259 185T469 188Q650 129 800 169V450H0Z"/>
    {[0,1].map(side=><g key={side} transform={`translate(${800*side} 0) scale(${side?-1:1} 1)`}>
      <use href={'#'+id+'bluff'} transform={`translate(122 ${80+rand(side+4)*68}) scale(.86 .75)`} opacity=".52"/>
      <use href={'#'+id+'bluff'} transform={`translate(0 ${30+rand(side)*94}) scale(${.8+rand(side+3)*.55} 1.1)`}/>
    </g>)}
    <path fill={paint('bank')} d="M0 238Q178 274 360 232Q637 205 800 265V450H0Z"/>
    <path fill={mix('ecc18f','80ddc7',p)} d="M380 233C610 231 605 253 402 273S387 320 644 333Q795 346 792 450H516C798 330 256 383 238 315S730 249 380 233"/>
    <path stroke={horizon} strokeWidth="3" fill="none" opacity=".6" d="M430 236Q657 247 368 283T543 350"/>
    {Array.from({length:Math.round(p*58)},(_,i)=>{
      const x=rand(i+40)*800;
      const depth=rand(i+13);
      return <use key={i} href={'#'+id+'willow'} transform={`translate(${x} ${251+depth*103}) scale(${(.12+depth*.48)*(.45+p)})`}/>
    })}
    <path fill={shade} d="M0 298Q142 313 237 383T609 400Q702 312 800 318V450H0Z"/>
    {[0,1].map(side=><g key={side} transform={`translate(${side*800} 0) scale(${side?-1:1} 1)`}>
      {p>.25 && <use href={'#'+id+'willow'} transform={`translate(43 348) scale(${(p-.25)*(2+rand(side))})`}/>}
      {Array.from({length:23},(_,i)=><g key={i} transform={`translate(${i*10} ${314+i*4}) rotate(${70*rand(i+side)-28}) scale(${.2+rand(i+5)*(.4+p)})`}>
        <path fill={shade} d="M0 6Q-1 -66 -32 -74Q-3 -72 2 -24Q6 -93 17 -100L5 -26Q23 -60 45 -55Q18 -48 4 6Z"/>
        <path fill={near} opacity={p} d="M0 0Q-47 -12 -43 -55Q-14 -55 0 0M3 0Q9 -54 52 -52Q51 -14 3 0"/>
      </g>)}
    </g>)}
    <g opacity={.8*(1-p)} fill="#fff4d5">
      {Array.from({length:36},(_,i)=><g key={i} transform={'translate(0 '+(65+rand(i)*320)+')'}>
        <ellipse className="drift" rx={i%6===0?42:1.8} ry={i%6===0?.6:1.3} style={{animationDuration:7+rand(i+3)*10+'s',animationDelay:-rand(i+6)*16+'s'}}/>
      </g>)}
    </g>
    {Array.from({length:Math.round(12*p)},(_,i)=><g key={i} transform={'translate('+(rand(i)*770+15)+' '+(rand(i+7)*310+60)+')'}>
      <g className="hoverbug" style={{animationDelay:-i*1.43+'s'}}>
        <path className="wings" fill="#fff7cf" d="M0 0Q-12 -12 -9 -2Q-8 2 0 0Q9 3 10 -3Q10 -12 0 0"/>
        <ellipse fill={shade} rx="1.4" ry="3"/>
      </g>
    </g>)}
  </svg>;
});
