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
  /** Couleur de la veine réveillée, pour le bout de la tresse. */
  sapColor: string;
  /** Cases parcourues pendant la chute en cours. */
  fallCells: number;
  warning: boolean;
}

const HAIR = '#8A4630';
const HAIR_DARK = '#5C2C1F';
const SKIN = '#D99C6C';
const TUNIC = '#EDE7DC';
const INK = '#1B2023';
const GOURD = '#E2BE7E';
const GOURD_DARK = '#8F6532';
const PAINT = '#2C5B52';

/** Mèches de la tresse, de la nuque à la pointe. */
const BRAID: Array<[number, number, number]> = [
  [-4.4, -27.4, 3.3],
  [-4.9, -23, 3.1],
  [-5, -18.8, 2.9],
  [-4.6, -14.9, 2.7],
];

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
  else if (holding) body = 'translate(7px, 1px) rotate(24deg)';
  else if (averted) body = 'translate(-1px, 3px) rotate(6deg)';
  else if (hurried) body = 'translate(4px, -1px) rotate(11deg)';

  let head = 'translate(0px, 0px) rotate(0deg)';
  if (averted) head = 'translate(2px, 5px) rotate(24deg)';
  else if (holding) head = 'translate(0px, 0px) rotate(-14deg)';
  else if (probing) head = 'translate(1px, 2px) rotate(10deg)';
  else if (joyful) head = 'translate(0px, -1px) rotate(-12deg)';

  // Bras droit, puis bras gauche quand les deux se voient
  let armPath = 'M 4 -19 Q 8 -15 8 -10';
  let armHand: [number, number] = [8, -10];
  let otherArm: { path: string; hand: [number, number] } | null = null;
  if (falling) {
    armPath = 'M 3 -20 Q 9 -26 12 -33';
    armHand = [12, -33];
  } else if (joyful) {
    armPath = 'M 6 -20 Q 14 -24 18 -34';
    armHand = [18, -34];
    otherArm = { path: 'M 1 -20 Q -9 -23 -15 -33', hand: [-15, -33] };
  } else if (holding) {
    armPath = 'M 5 -20 Q 14 -24 23 -25';
    armHand = [23, -25];
    otherArm = { path: 'M 5 -17 Q 13 -17 21 -18', hand: [21, -18] };
  } else if (averted) {
    // Les bras serrés contre elle
    armPath = 'M 1 -19 Q 10 -11 11 -17';
    armHand = [11, -17];
  } else if (hurried) {
    // La main en visière, vers la sortie
    armPath = 'M 5 -19 Q 19 -20 16 -35';
    armHand = [16, -35];
  } else if (crouching) {
    armPath = 'M 4 -19 Q 11 -15 15 -7';
    armHand = probing ? [14, -11] : [15, -7];
    if (probing) {
      armPath = 'M 5 -19 Q 11 -17 14 -11';
      otherArm = { path: 'M 1 -18 Q 5 -13 8 -8', hand: [8, -8] };
    }
  }
  const ear = sad ? 'rotate(-48deg)' : joyful ? 'rotate(18deg)' : 'rotate(0deg)';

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
          <g className={joyful ? 'bruine-hop' : undefined}>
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
                  <path
                    d="M 1 -31.5 C -6 -36.5 -19.5 -31 -21 -19.5 C -22 -9.5 -11 -3 0 -7 Q -3.6 -19 1 -31.5 Z"
                    fill={GOURD}
                    stroke={warning ? '#F87171' : INK}
                    strokeWidth={warning ? 2.2 : 1.5}
                    strokeLinejoin="round"
                  />
                  <path d="M -1 -29.5 Q -5.8 -19 -2 -8" fill="none" stroke={GOURD_DARK} strokeWidth={2} strokeLinecap="round" />
                  {/* Feuilles peintes du jardin d'avant */}
                  <g transform="translate(-1.6, 0)">
                  <path d="M -9 -10 Q -14.5 -17 -11.5 -27" fill="none" stroke={PAINT} strokeWidth={1.4} strokeLinecap="round" />
                  <path d="M -12.6 -18 q -5.4 -0.6 -5.6 -5.4 q 5 0.2 5.6 5.4 Z" fill={PAINT} />
                  <path d="M -12.4 -20.6 q 0.4 -4.8 5 -5.2 q 0.2 4.4 -5 5.2 Z" fill={PAINT} />
                  <path d="M -10.8 -13.4 q -5 1.2 -6.8 -2.6 q 4.4 -1.8 6.8 2.6 Z" fill={PAINT} />
                  </g>
                </g>

                {/* Tunique */}
                <path
                  d="M -0.5 -24 Q 4 -26.5 8 -23.5 Q 9.6 -15 11.5 -7.6 Q 4 -4.6 -5 -7.4 Q -1.6 -15 -0.5 -24 Z"
                  fill={TUNIC}
                  stroke={warning ? '#F87171' : INK}
                  strokeWidth={warning ? 2.2 : 1.4}
                  strokeLinejoin="round"
                />
                <path d="M -3.2 -11.2 Q 4 -8.6 10.4 -11.2" fill="none" stroke={GOURD_DARK} strokeWidth={1.4} strokeLinecap="round" />

                {/* Tresse ; sa pointe verdit quand une plante se relève */}
                <g
                  style={{
                    transform: falling ? 'rotate(150deg)' : 'rotate(0deg)',
                    transformOrigin: '-4px -29px',
                    transition: 'transform 140ms ease-out',
                  }}
                >
                  {BRAID.map(([x, y, r], i) => (
                    <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? HAIR_DARK : HAIR} stroke={INK} strokeWidth={0.8} />
                  ))}
                  <path
                    d="M -4.4 -13.2 q -4.6 3.8 -1.4 9.6 q 5.4 -3.4 1.4 -9.6 Z"
                    fill={waking ? sapColor : HAIR}
                    stroke={INK}
                    strokeWidth={0.8}
                    style={{ transition: 'fill 160ms ease' }}
                  />
                </g>

                {/* Oreille, tête, cheveux */}
                <g style={{ transform: head, transformOrigin: '3px -25px', transition: 'transform 220ms ease-out' }}>
                  <g style={{ transform: ear, transformOrigin: '-1px -31px', transition: 'transform 260ms ease-out' }}>
                    <path d="M -2 -28.5 Q -9 -30 -14.5 -35.5 Q -7 -36.5 -1 -34 Z" fill={SKIN} stroke={INK} strokeWidth={1.1} strokeLinejoin="round" />
                  </g>
                  <ellipse cx={4.5} cy={-32} rx={10} ry={9} fill={SKIN} stroke={INK} strokeWidth={1.3} />
                  <path
                    d="M -5.8 -31 C -7.6 -41 -0.5 -44.5 5.5 -43.4 C 12.5 -42.8 16 -38 14.4 -33.6 Q 11.5 -38 6.5 -37.8 Q 1 -37.4 -1.4 -31.8 Q -2.6 -28.8 -4 -27.6 Q -5.4 -28.8 -5.8 -31 Z"
                    fill={HAIR}
                    stroke={INK}
                    strokeWidth={1.1}
                    strokeLinejoin="round"
                  />
                  {averted ? (
                    <path d="M 4.4 -30.6 q 1.8 1.5 3.6 0 M 10 -30.6 q 1.5 1.5 3 0" fill="none" stroke={INK} strokeWidth={1.3} strokeLinecap="round" />
                  ) : (
                    <g className="bruine-blink">
                      <ellipse cx={6.2} cy={-31.2} rx={1.6} ry={2.2} fill={INK} />
                      <ellipse cx={11.5} cy={-31.2} rx={1.4} ry={2.1} fill={INK} />
                      <circle cx={6.8} cy={-32} r={0.55} fill="#FFFFFF" />
                      <circle cx={12} cy={-32} r={0.5} fill="#FFFFFF" />
                    </g>
                  )}
                  {holding && (
                    <path d="M 3.6 -35.4 L 7.6 -37 M 10.6 -37 L 14 -35.4" fill="none" stroke={INK} strokeWidth={1.4} strokeLinecap="round" />
                  )}
                  {joyful && (
                    <path d="M 6.6 -27.2 q 2.4 2.4 4.8 0" fill="none" stroke={INK} strokeWidth={1.3} strokeLinecap="round" />
                  )}
                </g>

                {/* Bras : la main touche la pierre, retient la plante, ou pend */}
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
