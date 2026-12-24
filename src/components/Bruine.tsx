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
  /** Couleur de la veine réveillée, pour le bourgeon. */
  sapColor: string;
  /** Cases parcourues pendant la chute en cours. */
  fallCells: number;
  warning: boolean;
}

const HAIR = '#48caa5';
const HAIR_DARK = '#12555e';
const SKIN = '#fff1c0';
const TUNIC = '#ffe485';
const INK = '#30223b';
const GOURD = '#e39756';
const GOURD_DARK = '#ac4b42';
const PAINT = '#fff0af';

/**
 * La lutine, dessinée tournée vers la droite, pieds à l'origine.
 * La demi-calebasse est bombée vers l'extérieur : elle ne peut visiblement rien contenir.
 */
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

  // Bras droit, puis bras gauche quand les deux se voient
  let armPath = 'M 4 -19 Q 8 -15 8 -10';
  let armHand: [number, number] = [8, -10];
  let otherArm: { path: string; hand: [number, number] } | null = null;
  if (falling) {
    armPath = 'M 3 -20 Q 9 -26 12 -33';
    armHand = [12, -33];
  } else if (crouching) {
    armPath = 'M 4 -19 Q 11 -15 15 -7';
    armHand = probing ? [14, -11] : [15, -7];
    if (probing) {
      armPath = 'M 5 -19 Q 11 -17 14 -11';
      otherArm = { path: 'M 1 -18 Q 5 -13 8 -8', hand: [8, -8] };
    }
  }
  const ear = sad ? 'rotate(-9deg)' : joyful ? 'rotate(18deg)' : 'rotate(0deg)';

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
          <g>
            {/* Jambes et pieds nus */}
            <g className={pose === 'marche' ? 'bruine-step' : undefined}>
              <path d="M -2 -9 L -4 -3" stroke={SKIN} strokeWidth={3.6} strokeLinecap="round" />
              <path d="M -7 -0.4 Q -7 -4 -3.5 -3.8 Q 1.4 -3.2 1.2 -0.4 Z" fill={SKIN} stroke={INK} strokeWidth={0.9} />
            </g>
            <g className={pose === 'marche' ? 'bruine-step bruine-step-alt' : hurried ? 'bruine-tap' : undefined}>
              <path d="M 5 -9 L 5 -3" stroke={SKIN} strokeWidth={3.6} strokeLinecap="round" />
              <path d="M 2.4 -0.4 Q 2.4 -4 6 -3.8 Q 11.2 -3.2 11 -0.4 Z" fill={SKIN} stroke={INK} strokeWidth={0.9} />
            </g>

            {/* Haut du corps : s'accroupit pour toucher la pierre */}
            <g
              style={{
                transform: body,
                transition: `transform ${closing ? 220 : 130}ms ease-out`,
              }}
            >
              <g className={pose === 'repos' ? 'bruine-breath' : undefined}>
                {/* Demi-calebasse : sur le dos, ou au-dessus d'elle quand elle tombe */}
                <g
                  style={{
                    transform: falling ? 'translate(-15px, -35px) rotate(82deg)' : 'translate(0px, 0px) rotate(0deg)',
                    transition: 'transform 120ms ease-out',
                  }}
                >
                  <path d="M0 -31Q-18 -33 -20 -19Q-19 -7 -3 -6L1 -9Z"
                    fill={GOURD} stroke={warning ? '#ff7267' : INK} strokeWidth={warning ? 2.2 : 1.3}/>
                  <path d="M-20 -19Q-13 -12 -4 -14L-3 -6Q-19 -8 -20 -19" fill={GOURD_DARK}/>
                  <path d="M-17 -24L-9 -28L-11 -21L-17 -18Z" fill={PAINT}/>
                  <path d="M-18 -17L-12 -19L-13 -14Z" fill={PAINT}/>
                </g>

                {/* Corolle de pétales, col en sépales */}
                <path d="M-5 -24Q-6 -15 -14 -8Q-9 -4 -4 -7Q1 -1 6 -7Q13 -4 16 -8Q9 -15 8 -24Z"
                  fill={TUNIC} stroke={warning ? '#ff786e' : INK} strokeWidth={warning ? 2.5 : 1.3}/>
                <path d="M-3 -22Q-5 -13 -12 -8Q-7 -5 -4 -8L1 -19Q-1 -9 4 -6Q8 -12 6 -22Z" fill="#ff9d46"/>
                <path d="M-10 -23Q-6 -17 0 -19L4 -15L9 -20L14 -21Q8 -29 -10 -23" fill={HAIR} stroke={HAIR_DARK}/>
                <g style={{ transform: head, transformOrigin: '3px -25px', transition: 'transform 220ms ease-out' }}>
                  <path d="M12 -35Q19 -35 24 -41Q23 -28 13 -28" fill={SKIN} stroke={INK}/>
                  <path d="M-11 -31C-16 -47 9 -53 16 -39C25 -20 0 -17 -11 -25L-16 -24Z"
                    fill={HAIR_DARK} stroke={INK} strokeWidth="1.3"/>
                  <path d="M-5 -32Q-2 -42 10 -41Q18 -40 17 -31Q16 -22 6 -22Q-5 -22 -5 -32" fill={SKIN}/>
                  <g style={{ transform: ear, transformOrigin: '-1px -31px', transition: 'transform 260ms ease-out' }}>
                    <path d="M-2 -34Q-13 -34 -22 -42Q-17 -24 -3 -28" fill={SKIN} stroke={INK} strokeWidth="1.2"/>
                    <path d="M-4 -32L-16 -37Q-10 -29 -4 -30" fill="#ff956c"/>
                  </g>
                  <path d="M-15 -34Q-13 -43 -6 -44Q-2 -52 7 -46Q16 -47 19 -35Q10 -36 7 -41Q5 -34 -2 -33L-1 -38Q-6 -29 -12 -32L-8 -36Z"
                    fill={HAIR} stroke={HAIR_DARK} strokeWidth="1.2"/>
                  <path d="M-12 -38Q-8 -45 -3 -43Q0 -49 6 -45Q-2 -44 -5 -39L-4 -42Z" fill="#cdff99"/>
                  <path d="M1 -44Q-5 -52 -11 -49" stroke={HAIR_DARK} strokeWidth="2" fill="none"/>
                  <circle cx="-11" cy="-49" r={joyful ? 10 : 7} fill="#eeff90" opacity=".32"/>
                  <path d="M-7 -50Q-11 -56 -16 -49Q-12 -42 -7 -50" fill={waking ? sapColor : '#fcff9c'} stroke="#ffffde" strokeWidth="1.4"/>
                  <ellipse cx={0} cy={-28} rx={2.4} ry={1.4} fill="#ffad84"/>
                  {averted ? (
                    <path d="M 4.4 -30.6 q 1.8 1.5 3.6 0 M 10 -30.6 q 1.5 1.5 3 0" fill="none" stroke={INK} strokeWidth={1.3} strokeLinecap="round" />
                  ) : (
                    <g className="bruine-blink">
                      <ellipse cx={6.2} cy={-31.2} rx={1.7} ry={2.6} fill={INK} />
                      <ellipse cx={11.5} cy={-31.2} rx={1.5} ry={2.4} fill={INK} />
                      <circle cx={6.8} cy={-32} r={0.55} fill="#FFFFFF" />
                      <circle cx={12} cy={-32} r={0.5} fill="#FFFFFF" />
                    </g>
                  )}
                  {joyful && (
                    <path d="M 6.6 -27.2 q 2.4 2.4 4.8 0" fill="none" stroke={INK} strokeWidth={1.3} strokeLinecap="round" />
                  )}
                </g>

                {/* Bras : la main touche la pierre, ou reste au repos */}
                {otherArm && (
                  <>
                    <path d={otherArm.path} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
                    <path d={otherArm.path} fill="none" stroke={TUNIC} strokeWidth={3} strokeLinecap="round" />
                    <circle cx={otherArm.hand[0]} cy={otherArm.hand[1]} r={2.4} fill={SKIN} stroke={INK} strokeWidth={0.9} />
                  </>
                )}
                <path d={armPath} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
                <path d={armPath} fill="none" stroke={TUNIC} strokeWidth={3} strokeLinecap="round" />
                <circle cx={armHand[0]} cy={armHand[1]} r={2.4} fill={SKIN} stroke={INK} strokeWidth={0.9} />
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
