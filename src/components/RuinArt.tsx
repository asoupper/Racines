import React from 'react';

export function Materials() {
  return (
    <defs>
      <linearGradient id="brass" x2=".35" y2="1">
        <stop stopColor="#fff099"/><stop offset=".38" stopColor="#f0a437"/><stop offset="1" stopColor="#99421b"/>
      </linearGradient>
      <linearGradient id="sandstone" x2=".2" y2="1">
        <stop stopColor="#ffc16e"/><stop offset=".42" stopColor="#cd6533"/><stop offset="1" stopColor="#873a26"/>
      </linearGradient>
      <linearGradient id="dew" x2="0" y2="1">
        <stop stopColor="#00adbe"/><stop offset=".7" stopColor="#27f2ec"/><stop offset="1" stopColor="#abfff1"/>
      </linearGradient>
      <radialGradient id="bud">
        <stop stopColor="#fffacf"/><stop offset="1" stopColor="#fba127"/>
      </radialGradient>
    </defs>
  );
}

export function Kernel({ graft, fed, twin, selected, accent }: {
  graft?: boolean; fed: boolean; twin: boolean; selected: boolean; accent: string;
}) {
  return (
    <g>
      <circle r="15" fill="#2c211d" fillOpacity={graft ? .44 : .78}
        stroke={selected ? '#fff5ac' : accent} strokeWidth={selected ? 2.4 : 1.3}
        strokeDasharray={graft && !fed ? '3 3' : undefined}/>
      {graft ? (
        <g opacity={fed ? 1 : .74}>
          <path d="M0 -16C-2 -10 -16 -3 0 10C16 -3 2 -9 0 -16" fill={fed ? 'url(#bud)' : '#98aaa0'} stroke={fed ? '#fff7b5' : '#536661'}/>
          <path d="M0 -12Q-7 -1 0 5Q-2 0 0 -12" fill="#fffada"/>
          <path d="M0 16Q-1 4 -13 -4Q-11 11 0 16Q12 12 13 -5Q3 0 0 9" fill={fed ? '#8db733' : '#446451'} stroke="#324122"/>
          <path d="M0 14Q3 6 11 0Q6 10 0 14" fill="#b5d552"/>
        </g>
      ) : (
        <>
          {twin && <path d="M1 -4Q2 -17 -12 -17Q-9 -9 1 -9Q3 -20 14 -20Q11 -11 1 -9Z" fill="#c8ed70" stroke="#42531e"/>}
          <path d="M-10 10Q-14 -6 10 -11Q14 11 -10 10" fill="url(#brass)" stroke="#713519" strokeWidth="1.6"/>
          <path d="M-10 10Q-3 -3 10 -11Q4 2 -10 10" fill="#86441a"/>
          <path d="M-9 6Q-6 -6 7 -9Q-4 -4 -9 6" fill="#fff5ae"/>
        </>
      )}
    </g>
  );
}

export function MovableStone({ water, warning, paper }: { paper?: boolean; water: boolean; warning: boolean }) {
  return (
    <g>
      {paper ? <g filter="url(#eveil-cast)">
        <path d="M2 12L8 2H47L54 10V42L47 54H9L2 47Z" fill={water ? '#215065' : 'url(#eveil-sand)'}
          stroke={warning ? '#ff675c' : '#62361f'} strokeWidth={warning ? 3 : 1.5}/>
        <path d="M2 12L8 2H47L38 7Z" fill="#ffe098"/>
        <path d="M4 46L46 40L54 10V42L47 54H9Z" fill="#352635" opacity=".38"/>
        <path d="M2 12L8 2H47L54 10V42L47 54H9L2 47Z" fill="url(#eveil-fibres)"/>
      </g> : <rect x="2" y="3" width="52" height="51" rx="10" fill={water ? '#27464d' : 'url(#sandstone)'}
        stroke={warning ? '#ff675c' : water ? '#9fae92' : '#703220'} strokeWidth={warning ? 3 : 1.7}/>}
      {water ? <>
        <rect x="9" y="9" width="38" height="38" rx="8" fill="#093743" stroke="#a2dfcb" strokeWidth="1.6"/>
        <path d="M10 31C24 26 30 39 46 28V39Q46 46 39 46H17Q10 46 10 39Z" fill="#0da5ae"/>
        <path d="M10 31C24 26 30 39 46 28" stroke="#adfff4" strokeWidth="2.5" fill="none"/>
        <path d="M28 12C27 17 17 25 28 28C39 25 29 17 28 12" fill="url(#dew)" stroke="#b5fff4"/>
        <circle cx="19" cy="39" r="2" fill="#88fdf0"/>
        {[0,90,180,270].map(angle => <g key={angle} transform={`rotate(${angle} 28 28)`}>
          <path d="M2 17Q1 1 17 3Q17 17 2 17" fill="url(#brass)" stroke="#78411d"/>
          <circle cx="9" cy="10" r="2" fill="#7f411d"/>
        </g>)}
      </> : <>
        <path d="M4 15Q19 14 31 5H42Q28 18 4 20ZM4 36Q34 44 52 22V28Q31 47 4 39Z" fill="#ffd08a" opacity=".54"/>
        <path d="M7 48Q29 47 53 34Q53 51 44 52H14Z" fill="#743421" opacity=".55"/>
        <rect x="12" y="19" width="32" height="15" rx="7.5" fill="#692c1c" stroke="#ffb66d" strokeWidth="2"/>
        <path d="M15 27Q15 21 21 21H36Q40 21 41 26Q23 23 15 27" fill="#411e1b"/>
      </>}
    </g>
  );
}

export function Fracture({paper}: {paper?: boolean}) {
  if (paper) return <g filter="url(#eveil-cast)">
    <path d="M0 0H29L21 9L28 15L19 25L3 20ZM33 0H56L51 22L25 25L34 14L27 9Z" fill="url(#eveil-sand)" stroke="#683523"/>
    <path d="M0 0H29L23 5L3 7ZM33 0H56L31 5Z" fill="#ffdf94"/>
    <path d="M24 29L31 30L27 36L21 32ZM33 41L38 42L34 46Z" fill="#813f27"/>
  </g>;
  return (
    <g>
      <path d="M0 10Q0 1 8 1H49Q56 1 56 10L50 22L34 25L28 21L20 25L5 23Z" fill="url(#sandstone)" stroke="#72321e"/>
      <path d="M1 9Q4 2 10 2H52Q29 11 1 9" fill="#ffce81"/>
      <path d="M30 0L24 8L31 14L24 24" fill="none" stroke="#48211a" strokeWidth="4"/>
      <path d="M24 28L30 30L27 35L22 32ZM33 38L36 41L32 44L30 41ZM19 47L23 49L21 52Z" fill="#95412a"/>
    </g>
  );
}
