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
  /** Couleur de la veine réveillée, pour la pointe de la tresse. */
  sapColor: string;
  /** Cases parcourues pendant la chute en cours. */
  fallCells: number;
  warning: boolean;
  paper?: boolean;
}

const INK = '#142934';
const SKIN = '#ffca8c';
const FAR_SKIN = '#e69765';
const HAIR = '#193644';
/** Liseré clair : sans lui, les cheveux se perdent sur un décor sombre. */
const RIM = { stroke: '#ffe6ad', strokeOpacity: 0.38 };

/** Profil droit de Bruine, origine au sol entre les pieds. */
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
  paper = false,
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
  const reach = probing ? [14, -11] : waking ? [15, -7] : paper ? [6, -10] : [12, -16];
  const sleeve = probing ? 'M3 -19Q6 -12 14 -11'
    : waking ? 'M3 -19Q10 -16 15 -7' : paper ? 'M3 -19L6 -10' : 'M3 -19Q5 -11 12 -16';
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

        <g transform={`scale(${look ?? facing}, 1)`} filter={paper ? 'url(#eveil-shadow)' : undefined}>
          <g transform={paper ? 'scale(.76 1.29)' : undefined}>
          {[-1, 1].map(side => (
            <g key={side} transform={`translate(${side * 4} -9) rotate(${falling ? -40 - side * 13 : walking ? -side * 28 : -side * 7})`}>
              <g className={walking ? (side === 1 ? 'bruine-step' : 'bruine-step bruine-step-alt')
                : side === 1 && hurried ? 'bruine-tap' : undefined}>
                <path d="M-1.7 -2H1.7L1.4 5.5Q6.3 5.5 6.3 8Q6.3 9 4.9 9H-1Q-2.4 9 -2.2 7Z"
                  fill={side === 1 ? SKIN : FAR_SKIN}/>
              </g>
            </g>
          ))}
          <g style={{ transform: body, transition: `transform ${closing ? 220 : 130}ms ease-out` }}>
            <g className={pose === 'repos' ? 'bruine-breath' : undefined}>
              {/* Dos plat contre la tunique, coque bombée vers l’extérieur. */}
              <path d="M-6 -25C-25 -25 -25 -6 -7 -6Z" fill="#efa625"/>
              <path d="M-19.7 -15Q-18 -8 -7 -9L-7 -6Q-19 -7 -19.7 -15" fill="#ce761e"/>
              <path fill="#426d25" d="M-17 -17Q-17 -22 -12 -22Q-12 -18 -17 -17
                M-19 -14Q-16 -18 -12 -15Q-15 -12 -19 -14
                M-17 -12Q-12 -12 -12 -8Q-16 -8 -17 -12"/>

              {/* Tunique et sangle */}
              {paper ? <>
                <path d="M-5 -24L5 -24L7 -15L13 -9L-13 -5L-7 -16Z" fill="#aa3520"/>
                <path d="M-5 -24L4 -24L3 -18L-9 -7L-6 -16Z" fill="#db5127"/>
                <path d="M-3 -7L5 -21L7 -15L10 -10Z" fill="#ed6026"/>
                <path d="M-7 -16L-5 -14L6 -22L5 -24Z" fill="#703522"/>
              </> : <>
              <path d="M-5 -24Q-10 -15 -8 -10C-6 -4 8 -4 10 -10Q12 -15 6 -24Z"
                fill="#b84123"/>
              <path d="M-8 -15Q-5 -6 10 -10C8 -4 -6 -4 -8 -10Z" fill="#942f20"/>
              <path d="M-8 -16Q0 -18 5 -24L7 -22Q1 -16 -8 -13Z" fill="#64311e"/>
              </>}
              {warning && (
                <path d="M-5 -24Q-10 -15 -8 -10C-6 -4 8 -4 10 -10Q12 -15 6 -24"
                  fill="none" stroke="#ff7968" strokeWidth={2} strokeLinecap="round"/>
              )}

              {/* Le foulard pivote autour du nœud pendant la chute. */}
              <g style={{ transformOrigin: '1px -23px', transform: `rotate(${falling ? 42 : walking ? -17 : 0}deg)`, transition: 'transform 160ms ease-out' }}>
                <g className="bruine-scarf">
                  <g transform={falling ? "rotate(-29 1 -23)" : undefined}>
                    {paper ? <>
                      <path d="M1 -23C-14 -28 -24 -18 -39 -26Q-30 -26 -25 -28Q-9 -32 1 -23" fill="#f79d16"/>
                      <path d="M0 -24Q-12 -29 -21 -25Q-30 -21 -38 -23Q-28 -19 -18 -24Q-9 -28 0 -23" fill="#ffc64d"/>
                    </> : <>
                    <path d="M2 -23C-10 -29 -12 -37 -22 -34C-15 -33 -21 -24 2 -23" fill="#f79d16"/>
                      <path d="M2 -23Q-13 -24 -16 -29Q-12 -27 2 -25Z" fill="#d6760e"/>
                    </>}
                  </g>
                </g>
              </g>
              <path d="M-6 -26Q0 -24 7 -25L6 -21Q-1 -21 -6 -23Z" fill="#f79d16"/>

              {/* La tresse reste solidaire du torse, même pendant la chute. */}
              <g style={{
                transformOrigin: '-6px -26px',
                transform: `rotate(${falling ? 127 : walking ? 49 : crouching ? 5 : 0}deg)`,
                transition: 'transform 160ms ease-out',
              }}>
                <path d="M-4 -30Q-12 -27 -9 -22L-6 -22L-3 -27Z" fill={HAIR}/>
                {/* Le liseré passe sous toute la tresse, pour n'en suivre que le contour */}
                {[0, 1, 2, 3, 4].map(i => (
                  <path key={`rim-${i}`} transform={`translate(${-8 - i * .32} ${-23 + i * 3.65})`}
                    d="M1 -3C4 -1 2 2 -1 3C-4 1 -2 -2 1 -3" fill="none" {...RIM} strokeWidth="1.2"/>
                ))}
                {[0, 1, 2, 3, 4].map(i => (
                  <path key={i} transform={`translate(${-8 - i * .32} ${-23 + i * 3.65})`}
                    d="M1 -3C4 -1 2 2 -1 3C-4 1 -2 -2 1 -3" fill={HAIR}/>
                ))}
                <path d="M-9 -7Q-6 -4 -11 -1L-11 -2Q-12 -2 -13 -1Q-13 -6 -9 -7"
                  fill={waking ? sapColor : HAIR}/>
              </g>

              <g style={{ transform: head, transformOrigin: '3px -25px', transition: 'transform 220ms ease-out' }}>
                <g transform={`rotate(${tilt} 3 -24)`}>
                  {paper ? <>
                    <path d="M-4 -27L-3 -33L6 -33L8 -30L10 -28L8 -28L7 -25L3 -25L3 -23H-3Z" fill={SKIN}/>
                    <path d="M-7 -27Q-10 -34 -2 -36Q6 -38 8 -32L2 -32L-3 -27L-7 -25Z" fill={HAIR} {...RIM} strokeWidth=".4"/>
                    <path d="M-7 -32Q-2 -37 5 -34L-2 -33Z" fill="#305268"/>
                    <path d="M0 -30L-10 -32L-3 -28Z" fill={FAR_SKIN}/>
                    <path d="M0 -30L-10 -32L-3 -29Z" fill={SKIN}/>
                    <path d={joyful || averted ? 'M4 -29q1 1 2 0' : 'M5.5 -30v1'} stroke={INK} strokeWidth=".85"/>
                  </> : <>
                  <path d="M-5 -47Q-9 -51 -3 -53Q-6 -50 0 -49Z" fill={HAIR} {...RIM} strokeWidth=".6"/>
                  <circle cx="4" cy="-37" r="14.5" fill={HAIR} {...RIM} strokeWidth=".6"/>
                  <path d="M-4.5 -46.5Q-8 -51 -3.6 -52.4Q-5.5 -50 0 -48.5Z" fill={HAIR}/>
                  <path d="M-10 -40Q-8 -29 2 -25Q5 -35 18 -35C16 -20 -11 -16 -10 -40" fill={INK}/>
                  <path d="M1 -24C-1 -32 9 -40 17 -37C19 -28 10 -21 1 -24" fill={SKIN}/>
                  {/* Frange et mèches à la nuque */}
                  <path d="M-6 -38L16 -43L17 -37Q16 -34 13 -32Q14 -35 13 -37
                    Q11 -32 6 -31Q8 -33 8 -35Q4 -31 0 -31Q-2 -27 1 -24
                    Q-2 -24 -4 -26Q-4 -24 -2 -23Q-9 -23 -9 -33Z" fill={HAIR}/>
                  <path d="M-12 -38Q-6 -37 -3 -33L-2 -30Q-9 -31 -12 -38" fill={SKIN}/>
                  <path d="M-12 -38Q-7 -33 -2 -30Q-9 -31 -12 -38" fill={FAR_SKIN}/>
                  {averted || joyful
                    ? <path d={joyful ? 'M9 -27Q10 -29 12 -28' : 'M9 -28Q10 -26 12 -28'} fill="none" stroke={INK} strokeLinecap="round"/>
                    : <ellipse className="bruine-blink" cx="11" cy="-27.5" rx="1.05" ry="1.35" fill={INK}/>}
                  </>}
                </g>
              </g>

              {probing && <>
                <path d="M0 -17Q2 -12 8 -10" stroke="#942f20" strokeWidth="4" strokeLinecap="round" fill="none"/>
                <circle cx="8" cy="-10" r="2.4" fill={FAR_SKIN}/>
              </>}
              <path d={sleeve} stroke="#942f20" strokeWidth="5" strokeLinecap="round" fill="none"/>
              <path d={sleeve} stroke="#c74c28" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
              <circle cx={reach[0]} cy={reach[1]} r="2.6" fill={SKIN}/>
            </g>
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
