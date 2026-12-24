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
  const sky = mix('ef9585','49c7bf',p);
  const horizon = mix('ffe2ad','f4ffbe',p);
  const far = mix('ce8281','43b895',p);
  const near = mix('a75e6c','137e6c',p);
  const shade = mix('814961','13495a',p);
  const rand = (i:number) => (1 + Math.sin(i * 145.73 + room * 37.41)) / 2;
  const sunX = 260 + rand(9)*280;
  return <svg width={width} height={height} viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" pointerEvents="none" aria-hidden>
    <defs>
      <linearGradient id={id+'sky'} x2="0" y2="1">
        <stop stopColor={sky}/><stop offset=".57" stopColor={horizon}/><stop offset="1" stopColor={far}/>
      </linearGradient>
      <g id={id+'spire'}>
        <path fill={far} d="M-36 260V40L0 29V260Z"/>
        <path fill={near} d="M0 29L36 40V260H0Z"/>
        <path fill={horizon} d="M-36 40L0 26L36 40L0 53Z"/>
        <path fill={far} d="M-22 39V20Q-22 -1 0 -12V47Z"/>
        <path fill={near} d="M0 -12Q22 0 22 20V39L0 47Z"/>
        <path d="M0 -12V-35M-4 -29L0 -36L4 -29L0 -22Z" stroke={near} fill={near}/>
        <path fill={shade} d="M8 114V77Q14 55 21 72V109Z"/>
        <path fill={horizon} d="M-25 101V72Q-19 54 -12 76V105Z"/>
      </g>
      <g id={id+'tree'}>
        <path stroke={shade} strokeWidth="4" fill="none" d="M0 60Q5 15 -4 0M1 33L23 7M0 25L-20 9"/>
        <path fill={near} d="M-42 10L-30 -12L-8 -18L16 -12L37 2L28 12L-4 17Z"/>
        <path fill={far} d="M-42 10L-30 -12L-8 -18L16 -12L-4 4Z"/>
        <path fill={horizon} opacity=".55" d="M-30 -12L-8 -18L16 -12L-9 -8Z"/>
      </g>
      <g id={id+'palm'}>
        <path d="M0 0Q10 -70 -8 -111" fill="none" stroke={shade} strokeWidth="5"/>
        {[-84,-53,-27,6,40,70,101].map((angle,i) =>
          <g key={angle} transform={'translate(-8 -111) rotate('+angle+')'}>
            <path d="M0 0Q-19 -41 11 -63Q6 -47 13 -39L6 -41L14 -32L7 -33L12 -21Z" fill={i%2 ? near : shade}/>
            <path d="M0 0Q-19 -41 11 -63Q-4 -40 0 0" fill={far}/>
          </g>)}
      </g>
      <linearGradient id={id+'falls'} x2="0" y2="1">
        <stop stopColor="#f1ffe0" />
        <stop offset="1" stopColor="#bffde8" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill={'url(#'+id+'sky)'}/>
    <circle cx={sunX} cy="153" r="54" fill="#fff9ce" opacity=".9"/>
    {[62,78].map(r=><circle key={r} cx={sunX} cy="153" r={r} stroke="#fff8da" fill="none" opacity=".48"/>)}
    <g fill={far} opacity=".42">
      <path d="M0 214L134 92L246 203L340 146L446 216L615 98L800 208V450H0Z"/>
      <path fill={horizon} d="M134 92L95 204L246 203Z M615 98L549 230L800 208Z"/>
    </g>
    <g opacity=".52">
      {[94,165,610,694].map((x,i)=><use key={x} href={'#'+id+'spire'} transform={'translate('+x+' '+(94+rand(i)*96)+') scale('+(0.55+rand(i+7)*.65)+')'}/>)}
      <path fill={near} fillRule="evenodd" d="M0 225H800V342H0Z M0 340V313Q40 226 80 313V340Z M100 340V313Q140 226 180 313V340Z M200 340V313Q240 226 280 313V340Z M300 340V313Q340 226 380 313V340Z M400 340V313Q440 226 480 313V340Z M500 340V313Q540 226 580 313V340Z M600 340V313Q640 226 680 313V340Z M700 340V313Q740 226 780 313V340Z"/>
      <path stroke={horizon} strokeWidth="5" d="M0 225H800"/>
    </g>
    {p > .22 && <g opacity={(p-.22)*.82}>
      {[148,633].map(x=><g key={x} transform={'translate('+x+' 225)'}>
        <path d="M-8 0H6L12 100H-14Z" fill={'url(#'+id+'falls)'}/>
        <path className="valley-flow" d="M-3 0V85M3 3V90" stroke="#effff7" strokeDasharray="8 16" />
      </g>)}
    </g>}
    <path fill={far} d="M0 251Q170 262 331 355Q516 271 800 243V450H0Z"/>
    {Array.from({length:Math.round(p*34)},(_,i)=>{
      const x=rand(i+40)*800;
      return <use key={i} href={'#'+id+'tree'} transform={'translate('+x+' '+(228+Math.sin(x/800*Math.PI)*87+rand(i)*31)+') scale('+(.4+rand(i+12)*.8)+')'}/>;
    })}
    <path fill={near} d="M0 303Q229 339 362 396Q596 321 800 315V450H0Z"/>
    <path fill={shade} d="M0 350L200 383L314 432L659 370L800 359V450H0Z"/>
    <rect width="800" height="450" fill={horizon} opacity=".12"/>
    {p > .45 && <g opacity={Math.min(1,(p-.45)*2)}>
      {[45,101,196,590,722,780].map((x,i) =>
        <use key={x} href={'#'+id+'palm'} transform={'translate('+x+' '+(392+rand(i)*35)+') scale('+(.42+rand(i+8)*.85)+')'}/>)}
    </g>}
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
