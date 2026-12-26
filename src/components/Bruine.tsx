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
        {paper ? (
          <PaperFigure direction={look ?? facing} pose={pose} body={body} head={head} tilt={tilt}
            crouching={crouching} hurried={hurried} warning={warning} sapColor={sapColor}/>
        ) : <>
        <ellipse cx={0} cy={0} rx={falling ? 8 : 14} ry={3} fill="rgba(0,0,0,0.45)" />

        <g transform={`scale(${look ?? facing}, 1)`}>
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
              <path d="M-5 -24Q-10 -15 -8 -10C-6 -4 8 -4 10 -10Q12 -15 6 -24Z"
                fill="#b84123"/>
              <path d="M-8 -15Q-5 -6 10 -10C8 -4 -6 -4 -8 -10Z" fill="#942f20"/>
              <path d="M-8 -16Q0 -18 5 -24L7 -22Q1 -16 -8 -13Z" fill="#64311e"/>
              {warning && (
                <path d="M-5 -24Q-10 -15 -8 -10C-6 -4 8 -4 10 -10Q12 -15 6 -24"
                  fill="none" stroke="#ff7968" strokeWidth={2} strokeLinecap="round"/>
              )}

              {/* Le foulard pivote autour du nœud pendant la chute. */}
              <g style={{ transformOrigin: '1px -23px', transform: `rotate(${falling ? 42 : walking ? -17 : 0}deg)`, transition: 'transform 160ms ease-out' }}>
                <g className="bruine-scarf">
                  <g transform={falling ? "rotate(-29 1 -23)" : undefined}>
                    <path d="M2 -23C-10 -29 -12 -37 -22 -34C-15 -33 -21 -24 2 -23" fill="#f79d16"/>
                      <path d="M2 -23Q-13 -24 -16 -29Q-12 -27 2 -25Z" fill="#d6760e"/>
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
        </>}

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

// Patron à taille réelle. Le sommet du crâne et les pieds tiennent dans une case.
// Les plis, la tresse et les bras pivotent avec le buste, les pieds restent au sol.
function PaperFigure({ direction, pose, body, head, tilt, crouching, hurried, warning, sapColor }: {
  direction: -1 | 1; pose: BruinePose; body: string; head: string; tilt: number;
  crouching: boolean; hurried: boolean; warning: boolean; sapColor: string;
}) {
  const walking = pose === 'marche';
  const falling = pose === 'chute';
  const waking = pose === 'reveil';
  const reaching = crouching || waking;
  const breeze = falling ? 56 : walking ? 12 : 0;
  const crease = warning ? '#ff8761' : '#8d281b';
  return <g transform={`scale(${direction} 1)`}>
    <ellipse rx={falling ? 4 : 8} ry="1.1" fill="#4c2a29" opacity=".42"/>
    <g filter="url(#eveil-cast)">
      {[-1, 1].map(side => (
        <g key={side} transform={`translate(${side * 1.8} -20) rotate(${falling ? -26 + side * 14 : walking ? side * 21 : -side * 2})`}>
          <g className={walking ? (side > 0 ? 'bruine-step' : 'bruine-step bruine-step-alt')
            : hurried && side > 0 ? 'bruine-tap' : undefined}>
            <path d={crouching
              ? 'M-2 -3H2L5 7L1 18L5 20H-1L2 7Z'
              : 'M-1.7 -4H2L1.2 6L.6 18.1Q1.5 19 4.3 19.6L4.1 20H-1L-1.5 18L-1 15Q-2 10 -1.7 6Z'}
              fill={side > 0 ? '#f6bd87' : '#b86c48'}/>
          </g>
        </g>
      ))}
      <g style={{transform: body, transition: 'transform 160ms ease-out'}}>
        <g className={pose === 'repos' ? 'bruine-breath' : undefined}>
          {/* Dos, jupe et pans découpés en biais. */}
          <path fill="#842c21" d="M-3 -38L3 -38L2 -29L6 -14L-11 -10L-5 -22Z"/>
          <path fill="#c64321" d="M-3 -38Q3 -41 4 -35L2 -30L8 -15Q0 -13 -10 -12Q-7 -14 -6 -21L-2 -30Z"/>
          <path fill="#ed652c" d="M2 -30L7 -15L1 -14L3 -17Z"/>
          <path fill={crease} d="M0 -29Q-1 -20 -9 -12L-3 -13Z"/>
          <path fill="#ff9852" d="M-2 -37L2 -39L4 -35L1 -36Z"/>
          <path fill="#70422d" d="M2 -38L3 -37L-6 -26L-7 -27Z"/>
          <path d="M-4 -31C-14 -31 -15 -20 -6 -19Z" fill="#ac5e23"/>
          <path d="M-4 -31Q-12 -31 -11 -24Q-9 -21 -6 -22Z" fill="#efab38"/>
          <path d="M-9 -25Q-10 -28 -7 -29Q-7 -26 -9 -25M-9 -24Q-9 -26 -6 -26Q-6 -24 -9 -24" fill="#596134"/>
          {/* Le cou relie le menton au col même quand elle incline la tête. */}
          <path d="M-1.7 -44L1.5 -44L2 -38H-2Z" fill="#c37a50"/>
          <g style={{transformOrigin:'0px -40px', transform:head, transition:'transform 200ms'}}>
            <g transform={`rotate(${tilt} 0 -40)`}>
              <path fill="#f2b580" d="M-3 -48L3 -49L4 -46L5.2 -44.4L4 -44L3.6 -42L2 -41.5L-2 -43Z"/>
              <path fill="#132639" d="M-4 -42C-8 -47 -4 -52 .1 -51.8Q4 -52 4.3 -48L1 -47L-2 -44Z"/>
              <path d="M-5 -47Q-3 -52 3 -50Q-1 -50 -5 -47" fill="#385064"/>
              <path d="M-1 -46L-8 -47L-2 -43Z" fill={FAR_SKIN}/>
              <path d="M-1 -46L-8 -47L-2 -44.8Z" fill={SKIN}/>
              <path d={pose === 'joie' ? 'M2 -45.5q.65 -.7 1.2 0' : 'M2 -45.8l1 .25'} stroke="#372632" strokeWidth=".65"/>
            </g>
          </g>
          <g style={{transformOrigin:'-4px -44px', transform:`rotate(${falling ? 97 : walking ? 28 : 0}deg)`, transition:'transform 200ms'}}>
            <path d="M-4 -45Q-8 -39 -9 -34T-15 -23" fill="none" stroke="#152b3b" strokeWidth="1.25"/>
            {[0,1,2,3,4,5,6].map(i => <path key={i}
              transform={`translate(${-5 - i * 1.45} ${-42 + i * 3}) rotate(24) scale(${1.1 - i*.068} 1)`}
              d="M0 -2.2Q2.6 -.5 .2 2.2Q-2.6 .1 0 -2.2" fill={i%2 ? '#283946' : '#122332'}/>)}
            <path d="M-14 -23Q-14 -20 -19 -17L-18 -20L-19 -19L-16 -23Z" fill={waking ? sapColor : INK}/>
          </g>
          <g style={{transformOrigin:'0px -38px', transform:`rotate(${breeze}deg)`, transition:'transform 180ms'}}>
            <g transform="translate(-1 -15)">
              <g className="bruine-scarf">
                <path d="M1 -23C-14 -30 -18 -16 -37 -23C-24 -23 -19 -32 1 -23" fill="#dc7717"/>
                <path d="M1 -23C-17 -29 -18 -14 -33 -15C-22 -17 -21 -30 1 -23" fill="#f8b62c"/>
                <path d="M1 -23Q-11 -29 -22 -23Q-12 -27 1 -23" fill="#ffd767"/>
              </g>
            </g>
          </g>
          <path d="M-4 -40L3 -39L3 -37L-5 -38Z" fill="#ffb32c"/>
          <g style={{transformOrigin:'1px -36px', transform:`rotate(${reaching ? -48 : falling ? -24 : walking ? 18 : 0}deg)`, transition:'transform 160ms'}}>
            <path d="M.5 -37L3 -36L3 -28L4 -22L4.5 -19L3 -19.7L2 -22L.6 -28Z" fill={SKIN}/>
            <path d="M-1 -36Q1 -39 3 -36L3.6 -28L.2 -27Z" fill="#a73321"/>
            <path d="M1 -36L2 -36L3.6 -28L2 -28Z" fill="#e55b2e"/>
          </g>
        </g>
      </g>
    </g>
  </g>;
}
