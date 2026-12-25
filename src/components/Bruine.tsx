import React from 'react';

export type BruinePose = 'repos' | 'marche' | 'reveil' | 'joie' | 'referme' | 'chute' | 'sonde';

/** Ce qu'elle fait quand une plante se referme (LORE.md, section 2). */
export type BruineRegret = 'retient' | 'detourne' | 'presse' | 'regarde';

interface BruineProps {
  /** Coin haut gauche de sa case, en unités du SVG. */
  left: number;
  top: number;
  cell: number;
  facing: -1 | 1;
  pose: BruinePose;
  regret: BruineRegret;
  /** Côté regardé pendant une attitude ; `null` : sa direction de marche. */
  look: -1 | 1 | null;
  /** La plante qui se referme est sous ses pieds. */
  beneath: boolean;
  /** Couleur de la veine réveillée, pour le reflet dans la main. */
  sapColor: string;
  /** Cases parcourues pendant la chute en cours. */
  fallCells: number;
  warning: boolean;
}

const INK = '#142934';
const SKIN = '#ffca8c';

/** Profil droit de Bruine, origine au sol entre les bottines. */
export const Bruine: React.FC<BruineProps> = ({
  left,
  top,
  cell,
  facing,
  pose,
  regret,
  look,
  beneath,
  sapColor,
  fallCells,
  warning,
}) => {
  const falling = pose === 'chute';
  const waking = pose === 'reveil';
  const probing = pose === 'sonde';
  const joyful = pose === 'joie';
  const closing = pose === 'referme';
  const holding = closing && regret === 'retient' && !beneath;
  const averted = closing && regret === 'detourne';
  const hurried = closing && regret === 'presse';
  const crouching = waking || probing || (closing && regret === 'retient' && beneath);
  const sad = closing && !hurried;
  const fallMs = 110 + 75 * fallCells;

  let body = 'translate(0px, 0px) rotate(0deg)';
  if (probing) body = 'translate(3px, 6px) rotate(20deg)';
  else if (crouching) body = 'translate(2px, 5px) rotate(9deg)';
  else if (holding) body = 'translate(1px, 0px) rotate(4deg)';
  else if (averted) body = 'translate(-1px, 3px) rotate(6deg)';
  else if (hurried) body = 'translate(4px, -1px) rotate(11deg)';

  let head = 'translate(0px, 0px) rotate(0deg)';
  if (averted) head = 'translate(0px, 1px) rotate(7deg)';
  else if (holding) head = 'translate(0px, 0px) rotate(8deg)';
  else if (probing) head = 'translate(1px, 2px) rotate(10deg)';
  else if (joyful) head = 'translate(0px, -1px) rotate(-6deg)';

  const walking = pose === 'marche';
  const reach = probing ? [14, -11] : waking ? [15, -7] : [12, -16];
  const sleeve = probing ? 'M3 -19Q6 -12 14 -11'
    : waking ? 'M3 -19Q10 -16 15 -7' : 'M3 -19Q5 -11 12 -16';
  const tilt = joyful ? -18 : sad ? 9 : falling ? 6 : 0;

  return (
    <g
      style={{
        transform: `translateX(${left + cell / 2}px)`,
        transition: 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      pointerEvents="none"
      data-pose={pose}
    >
      <g
        style={{
          transform: `translateY(${top + cell - 4}px)`,
          transition: falling
            ? `transform ${fallMs}ms cubic-bezier(0.45, 0, 0.75, 0.7) 70ms`
            : 'transform 130ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <ellipse cx={0} cy={0} rx={falling ? 8 : 14} ry={3} fill="rgba(0,0,0,0.45)" />

        <g transform={`scale(${look ?? facing}, 1)`}>
          {[-1, 1].map(side => (
            <g key={side} transform={`translate(${side * 4} -9) rotate(${falling ? -40 - side * 13 : walking ? -side * 28 : -side * 7})`}>
              <g className={walking ? (side === 1 ? 'bruine-step' : 'bruine-step bruine-step-alt')
                : side === 1 && hurried ? 'bruine-tap' : undefined}>
                <path d="M-1.55 -2H1.55V6H-1.55Z" fill={side === 1 ? SKIN : '#e69765'}/>
                <path d="M-2 4H1.8Q1.2 8 5.6 7Q5 10 -2 9Z" fill={INK}/>
              </g>
            </g>
          ))}
          <g style={{ transform: body, transition: `transform ${closing ? 220 : 130}ms ease-out` }}>
            <g className={pose === 'repos' ? 'bruine-breath' : undefined}>
              {/* Tunique et pèlerine */}
              <path d="M1 -25C-4 -20 -13 -18 -11 -11C-9 -4 6 -4 9 -10Q11 -15 6 -24Z"
                fill="#b84123" stroke={warning ? '#ff7968' : '#87301e'} strokeWidth={warning ? 2 : .7}/>
              <path d="M-10 -15Q-6 -6 8 -10Q4 -4 -6 -7Q-12 -9 -10 -15" fill="#942f20"/>
              <path d="M5 -24Q-9 -25 -15 -15Q-5 -13 5 -24" fill={INK}/>
              <path d="M4 -24Q-10 -24 -15 -15Q-7 -18 4 -24" fill="#214451"/>

              {/* Le foulard pivote autour du nœud pendant la chute. */}
              <g style={{ transformOrigin: '1px -23px', transform: `rotate(${falling ? 42 : walking ? -17 : 0}deg)`, transition: 'transform 160ms ease-out' }}>
                <g className="bruine-scarf">
                  <path d="M3 -22C-10 -27 -27 -24 -23 -36Q-22 -40 -24 -45C-11 -35 -26 -35 3 -24Z" fill="#f79d16"/>
                  <path d="M3 -22C-10 -27 -27 -24 -23 -36Q-24 -29 -11 -28L3 -23Z" fill="#c6650f"/>
                </g>
              </g>

              <g style={{ transform: head, transformOrigin: '3px -25px', transition: 'transform 220ms ease-out' }}>
                <g transform={`rotate(${tilt} 3 -24)`}>
                  <circle cx="4" cy="-37" r="14.5" fill="#193644" stroke="#ffe6ad" strokeOpacity=".38" strokeWidth=".6"/>
                  <path d="M-10 -40Q-8 -29 2 -25Q5 -35 18 -35C16 -20 -11 -16 -10 -40" fill={INK}/>
                  <path d="M2 -24C3 -30 12 -36 17 -35C19 -28 10 -21 2 -24" fill={SKIN}/>
                  <path d="M2 -24Q3 -30 0 -32L-7 -37L-1 -29Z" fill={INK}/>
                  <path d="M-7 -37L1 -32L0 -29Z" fill={SKIN}/>
                  <path d="M-7 -37L0 -31L0 -29Z" fill="#ee905b"/>
                  {averted || joyful
                    ? <path d={joyful ? 'M9 -27Q10 -29 12 -28' : 'M9 -28Q10 -26 12 -28'} fill="none" stroke={INK} strokeLinecap="round"/>
                    : <ellipse className="bruine-blink" cx="11" cy="-27.5" rx="1.05" ry="1.35" fill={INK}/>}
                </g>
              </g>

              {probing && <path d="M0 -17Q2 -12 8 -10" stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none"/>}
              <path d={sleeve} stroke="#872d1d" strokeWidth="5" strokeLinecap="round" fill="none"/>
              <path d={sleeve} stroke="#c74c28" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
              <circle cx={reach[0]} cy={reach[1]} r="2.7" fill={INK}/>
              {waking && <circle cx={reach[0]} cy={reach[1]} r="2" fill={sapColor}/>}
            </g>
          </g>
        </g>

        {warning && (
          <path
            d="M 0 2 L 0 14 M -4 10 L 0 14 L 4 10"
            stroke="#F87171"
            strokeWidth={2}
            strokeLinecap="round"
            fill="none"
          />
        )}
      </g>
    </g>
  );
};
