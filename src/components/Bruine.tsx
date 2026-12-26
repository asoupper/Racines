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
          transform: `translateY(${top + cell - (paper ? 0 : 4)}px)`,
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

// Patron du profil sur la planche 1672 × 941. Les pieds sont en (290, 532),
// le sommet du crâne en y=318. La mise à l'échelle reste uniforme.
const figureScale = 392 / 941;

function PaperFigure({ direction, pose, body, head, tilt, crouching, hurried, warning, sapColor }: {
  direction: -1 | 1; pose: BruinePose; body: string; head: string; tilt: number;
  crouching: boolean; hurried: boolean; warning: boolean; sapColor: string;
}) {
  const walking = pose === 'marche';
  const falling = pose === 'chute';
  const waking = pose === 'reveil';
  const arm = crouching ? -53 : falling ? -26 : walking ? 14 : 0;
  const breeze = falling ? 55 : walking ? 11 : 0;
  return <g transform={`scale(${direction} 1)`}>
    <ellipse rx={falling ? 5 : 10} ry="1.1" fill="#47291d" opacity=".37"/>
    <g filter="url(#eveil-cast)">
      <g transform={`scale(${figureScale}) translate(-290 -532)`}>
        {[-1, 1].map(side => (
          <g key={side} transform={`translate(${289 + side * 5} 460) rotate(${falling ? -26 + side * 14 : walking ? side * 19 : 0})`}>
            <g className={walking ? (side > 0 ? 'bruine-step' : 'bruine-step bruine-step-alt')
              : hurried && side > 0 ? 'bruine-tap' : undefined}>
              <path d={crouching
                ? 'M-6 -14H5L17 29L3 65L14 71L-3 72L8 31Z'
                : 'M-6 -12H6L4 23Q5 37 2 60L3 65L13 70Q16 72 10 72H-2Q-5 71 -4 67L-3 61C-3 48 -8 34 -6 25Z'}
                fill={side > 0 ? 'url(#eveil-skin)' : '#b47350'}/>
            </g>
          </g>
        ))}
      </g>
      <g style={{transform: body, transition:'transform 160ms ease-out'}}>
        <g className={pose === 'repos' ? 'bruine-breath' : undefined}>
          <g transform={`scale(${figureScale}) translate(-290 -532)`}>
            {/* Les pans partent de la taille et se soulèvent vers l'arrière. */}
            <path d="M282 383L298 381L300 468L286 477L260 466L242 470Q276 433 282 383" fill="#7b2c21"/>
            <path d="M282 348Q294 341 300 353L304 367L297 386L303 459L286 477L278 460L251 462Q274 435 277 409L282 384Z" fill="url(#eveil-dress)"/>
            <path d="M297 386L303 459L286 477Q294 445 297 386" fill="#dc572a"/>
            <path d="M293 391L286 477L278 460Z" fill="url(#eveil-hem)"/>
            <path d="M291 390L278 460L251 462Q278 437 291 390" fill="url(#eveil-dress)"/>
            <path d="M285 397L251 462L269 430Z" fill="#e76c36"/>
            <path d="M283 350L295 348L283 384L277 407Z" fill="#872e23"/>
            <path d="M295 347L300 349L273 410L270 409Z" fill="#633621"/>
            <path filter="url(#eveil-shadow)" d="M276 396C245 400 242 440 273 432L279 408Z" fill="#a5591c"/>
            <path d="M276 396Q251 401 254 422Q259 431 272 425Z" fill="url(#eveil-gourd)"/>
            <path d="M253 416Q256 401 275 397Q259 404 253 416" fill="#ffd378"/>
            <path d="M262 419Q257 410 267 406Q268 414 262 419M264 420Q265 413 272 413Q271 420 264 420" fill="#66622d"/>
            <path fill="#bd7e55" d="M288 337L296 338L295 350L285 349Z"/>
            <g style={{transformOrigin:'291px 345px', transform:head, transition:'transform 200ms'}}>
              <g transform={`rotate(${tilt} 291 345)`}>
                <path d="M284 330L301 325L303 331L307 335L304 336L303 343L296 343L286 338Z" fill="#e9ae7c"/>
                <path d="M278 339C275 318 297 311 302 326L295 332L289 342Z" fill="#172c3c"/>
                <path d="M279 334Q280 318 296 319Q286 322 279 334" fill="#425264"/>
                <path d="M288 335L268 329L283 339Z" fill="#b37451"/>
                <path d="M288 335L268 329L282 336Z" fill="#ffc692"/>
                <path d={pose === 'joie' ? 'M298 333q1 -2 3 0' : 'M298 332l3 1'} fill="none" stroke="#372632" strokeWidth="1.3"/>
              </g>
            </g>
            <g style={{transformOrigin:'282px 338px', transform:`rotate(${falling ? 92 : walking ? 18 : 0}deg)`, transition:'transform 200ms'}}>
              <path d="M282 337C260 355 263 390 244 421" fill="none" stroke="#132633" strokeWidth="4"/>
              {[0,1,2,3,4,5,6,7,8].map(i => <path key={i}
                transform={`translate(${278 - i * 4} ${344 + i * 9}) rotate(24) scale(${1.17 - i*.054} 1)`}
                d="M0 -6Q8 0 0 6Q-8 0 0 -6" fill={i%2 ? '#273949' : '#142432'}/>)}
              <path d="M244 419Q235 426 237 440L241 433L241 437L248 421Z" fill={waking ? sapColor : INK}/>
            </g>
            <g style={{transformOrigin:'292px 355px', transform:`rotate(${arm}deg)`, transition:'transform 160ms'}}>
              <path d="M290 376L296 376L296 399L299 409L297 412L293 409L290 394Z" fill="url(#eveil-skin)"/>
              <path filter="url(#eveil-shadow)" d="M285 354Q292 345 298 355L297 380L287 382Z" fill="url(#eveil-hem)"/>
              <path d="M291 352L297 355L297 380L294 380Z" fill="#dc5829"/>
            </g>
            <g style={{transformOrigin:'287px 349px', transform:`rotate(${breeze}deg)`, transition:'transform 180ms'}}>
              <g transform="translate(286 372)">
                <g className="bruine-scarf">
                  <path d="M2 -22C-54 -3 -102 -56 -178 -19C-101 -34 -76 5 2 -22" fill="url(#eveil-silk)"/>
                  <path d="M2 -22C-57 -5 -102 -55 -178 -19C-120 -43 -48 -3 2 -22" fill="#ffcd54"/>
                  <path d="M2 -22C-58 -19 -54 23 -114 25C-62 17 -67 -28 2 -22" fill="url(#eveil-silk)"/>
                  <path d="M2 -22C-58 -19 -54 23 -114 25C-55 28 -47 -17 2 -22" fill="#c8730e"/>
                </g>
              </g>
            </g>
            <path d="M282 348L298 348L297 386L303 459L286 477L278 460L251 462L277 409Z"
              fill="url(#eveil-pulp)" opacity=".72"/>
            <path d="M251 462L278 460L286 477L303 459M282 348L275 401" stroke="#ffb477" strokeOpacity=".65" strokeWidth="1.15" fill="none"/>
            <path d="M281 344L298 345L297 352L278 355Z" fill="url(#eveil-silk)"/>
            {warning && <path d="M253 462L278 460L286 477L303 459" fill="none" stroke="#ff9471" strokeWidth="3"/>}
          </g>
        </g>
      </g>
    </g>
  </g>;
}
