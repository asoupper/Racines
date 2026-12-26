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
  compact?: boolean;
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
  compact = false,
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
        transition: paper ? 'transform 180ms linear' : 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      pointerEvents="none"
      data-pose={pose}
    >
      <g
        style={{
          transform: `translateY(${top + cell - (paper ? 0 : 4)}px)`,
          transition: falling
            ? `transform ${fallMs}ms cubic-bezier(0.45, 0, 0.75, 0.7) 70ms`
            : paper ? 'transform 180ms ease-in-out' : 'transform 130ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        onTransitionEnd={paper ? event => {
          if (!falling || event.target !== event.currentTarget || event.propertyName !== 'transform') return;
          const figure = event.currentTarget.firstElementChild;
          if (!figure) return;
          figure.classList.add('eveil-land');
        } : undefined}
        onAnimationEnd={paper ? event => {
          if (event.animationName === 'eveil-settle') event.currentTarget.firstElementChild?.classList.remove('eveil-land');
        } : undefined}
      >
        {paper ? (
          <g transform={compact ? "scale(.58)" : undefined}>
          <PaperFigure direction={look ?? facing} pose={pose} body={body} head={head} tilt={tilt}
            crouching={crouching} hurried={hurried} warning={warning} sapColor={sapColor}/>
          </g>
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
  const arm = crouching ? -50 : falling ? -26 : 0;
  const breeze = falling ? 55 : walking ? 11 : 0;
  // Les articulations suivent les hanches, les épaules et la nuque du patron.
  const leg = (front: boolean) => falling ? (front ? -12 : -39) : 0;
  const legStyle = (front: boolean) => ({
    transformOrigin: front ? '294px 451px' : '284px 451px',
    transform: `rotate(${leg(front)}deg)`,
    transition: 'transform 100ms ease-out',
  });
  return <g transform={`scale(${direction} 1)`}>
    <ellipse rx={falling ? 5 : 10} ry="1.1" fill="#47291d" opacity=".37"/>
    <g filter="url(#eveil-cast)" className={walking ? 'eveil-walk' : undefined}>
      <g transform={`scale(${figureScale}) translate(-290 -532)`}>
        <g style={legStyle(false)}>
          <g className="eveil-far">
            {crouching ? <path d="M277 445L289 445L302 483L287 522L300 531H282L283 520L291 484Z" fill="#ae6744"/> : (
              <path d="M278 446L291 449Q288 468 287 478C283 490 286 508 288 520L289 524Q293 527 299 529L300 531H283Q280 530 281 526L282 522C281 507 275 495 277 482Z" fill="#ae6744"/>
            )}
          </g>
        </g>
        <g style={legStyle(true)}>
          <g className={hurried ? 'eveil-near bruine-tap' : 'eveil-near'}>
            {crouching ? <path d="M289 445L301 445L315 483L296 523L309 532H290L291 522L304 483Z" fill="url(#eveil-skin)"/> : <>
              <path d="M288 448L300 448L299 471C301 486 295 504 296 521C297 525 301 527 307 529Q311 532 305 532H292Q289 532 290 527L291 521C291 505 285 494 288 480Z" fill="url(#eveil-skin)"/>
              <path d="M288 481Q285 492 292 512L291 525Q289 500 288 481" fill="#ad6041"/>
            </>}
          </g>
        </g>
      </g>
      <g style={{transformOrigin:'0px -44px', transform:body, transition:'transform 160ms ease-out'}}>
        <g className={pose === 'repos' ? 'bruine-breath' : undefined}>
          <g transform={`scale(${figureScale}) translate(-290 -532)`}>
            <g className="eveil-cloth">
            <path d="M281 381C274 408 271 437 242 470L266 461L286 477L301 462L296 386Z" fill="#752c20"/>
            <path d="M284 349Q292 345 297 351C301 359 305 363 302 369Q298 377 298 385C299 412 304 435 302 459L286 477L278 461L251 462C268 445 274 426 276 407Q276 397 281 386C285 372 276 360 284 349Z" fill="url(#eveil-dress)"/>
            <path d="M285 352C291 368 290 380 283 396L271 432Q276 417 276 407Q276 397 281 386Q284 379 280 364Z" fill="#872e1c"/>
            <path d="M298 379C295 421 278 445 251 462L279 460L294 410Z" fill="#d7451b"/>
            <path d="M298 386C297 421 290 438 278 460L286 477Q297 456 298 386" fill="url(#eveil-hem)"/>
            <path d="M298 385Q305 442 302 459L286 477Q299 443 298 385" fill="#c44b23"/>
            <path d="M278 460Q294 432 298 393Q294 437 278 460M252 461Q270 444 279 422Q272 445 252 461" fill="#f89045"/>
            <path d="M284 349L297 351L298 385L302 459L286 477L278 461L251 462Q271 438 276 407Z" fill="url(#eveil-pulp)" opacity=".66"/>
            <path d="M252 461L278 460L286 476L301 459" fill="none" stroke="#f29556" strokeWidth=".8"/>
            </g>
            <path d="M292 349Q285 377 271 404L268 405Q282 375 289 349Z" fill="#5c331e"/>
            <path d="M274 395C261 403 249 407 250 420C251 432 267 437 277 428Q282 422 274 395" fill="#8c451e" filter="url(#eveil-shadow)"/>
            <path d="M274 395C262 403 250 407 251 419Q253 431 268 429L276 424Q279 413 274 395" fill="url(#eveil-gourd)"/>
            <path d="M253 420Q249 410 273 396Q255 411 253 420" fill="#ffd275"/>
            <path d="M262 420Q257 414 267 408Q267 416 262 420M264 421Q265 414 272 414Q271 420 264 421" fill="#746829"/>
            <path d="M287 334L296 337Q293 345 297 349L282 352Q288 345 287 334" fill="#c88055"/>
            <g style={{transformOrigin:'291px 345px', transform:head, transition:'transform 200ms'}}>
              <g transform={`rotate(${tilt} 291 345)`}>
                <path d="M283 329L299 322Q302 324 302 329L305.7 334L303.4 334.7L303 337L302 338Q303 343 299 342.8L294 341L287 337Z" fill="url(#eveil-skin)"/>
                <path d="M278 338C275 328 282 317 294 318C299 318 301 322 302 325Q298 324 295 328Q291 333 289 341L284 345Z" fill="#122339"/>
                <path d="M278 334Q278 319 295 318Q284 321 278 334M281 338Q286 321 300 323Q289 324 281 338" fill="#394457"/>
                <path d="M302 326Q300 324 298 327Q292 335 291 337L290 334Q298 320 302 326" fill="#1e2939"/>
                <path d="M289 334L268 329Q274 334 284 338L288 337Z" fill="#b87553"/>
                <path d="M289 334L268 329L282 335L285 334L287 337Z" fill="#f7be86"/>
                <path d="M297 330L301 329M298 332L301 332.6" stroke="#332128" strokeWidth="1.05" fill="none"/>
                <path d="M300 336.5L303 336.2L302 337Z" fill="#a94e39"/>
                <g style={{transformOrigin:'282px 338px', transform:`rotate(${falling ? 92 : walking ? 18 : 0}deg)`, transition:'transform 200ms'}}>
                  <g className="eveil-plait">
                  <path d="M284 335C265 341 267 367 258 383Q255 397 245 417" fill="none" stroke="#112434" strokeWidth="4"/>
                  <path d="M285 337C278 335 270 344 272 353Q283 352 285 337M272 350Q261 356 265 365Q275 361 272 350M265 363Q257 369 261 378Q271 374 265 363M261 376Q252 380 257 390Q265 386 261 376M257 388Q248 393 253 401Q261 397 257 388M253 399Q245 402 248 411Q255 408 253 399M249 409Q242 412 244 420Q250 416 249 409" fill="#16283a"/>
                  <path d="M273 349L281 341L278 347ZM266 362L271 355L270 359ZM262 374L265 366L265 371ZM257 387L260 379L260 384Z" fill="#394654"/>
                  <path d="M242 417L248 419L247 421L241 419Z" fill="#c68838"/>
                  <path d="M242 419C235 424 239 431 235 441L242 433L241 437Q249 429 247 420Z" fill={waking ? sapColor : INK}/>
                  </g>
                </g>
              </g>
            </g>
            <g className="eveil-arm" style={{transformOrigin:'292px 355px', transform:`rotate(${arm}deg)`, transition:'transform 160ms'}}>
              <path d="M287 373L294 373Q294 383 296 391L298 399L301 405L299 404L298 410L296 413L293 409L293 400Q288 391 287 382Z" fill="url(#eveil-skin)"/>
              <path d="M285 352Q292 345 296 356L294 375L295 381L286 383L284 373Z" fill="url(#eveil-hem)" filter="url(#eveil-shadow)"/>
              <path d="M291 351Q296 354 295 361L293 377L291 382Q294 361 291 351" fill="#e66a31"/>
              <path d="M286 381L295 379L295 382L286 384Z" fill="#bc4523"/>
            </g>
            <g style={{transformOrigin:'287px 349px', transform:`rotate(${breeze}deg)`, transition:'transform 180ms'}}>
              <g transform="translate(286 372)">
                <g className="bruine-scarf">
                  <g transform="translate(-286 -372)">
                    <path d="M286 351C245 368 204 336 153 341Q131 342 108 354C167 345 224 383 286 351" fill="#c26c12"/>
                    <path d="M286 351C238 365 211 332 151 341Q126 344 108 354C166 334 230 379 286 351" fill="url(#eveil-silk)"/>
                    <path d="M281 353Q244 358 211 347C165 334 123 346 108 354Q156 340 202 352Q254 365 281 353" fill="#ffce52"/>
                    <path d="M289 350C231 346 225 390 171 397C232 402 246 357 289 350" fill="#b75e0c"/>
                    <path d="M289 350C231 346 225 390 171 397C228 398 241 351 289 350" fill="url(#eveil-silk)"/>
                    <path d="M289 350C251 346 232 374 211 382Q244 357 258 354Z" fill="#ffce5c"/>
                  </g>
                </g>
              </g>
            </g>
            <path d="M281 344Q291 342 298 346L297 352L278 355L281 349Z" fill="url(#eveil-silk)"/>
            <path d="M280 348Q288 344 298 347L283 348Z" fill="#ffdf79"/>
            {warning && <path d="M253 462L278 460L286 477L303 459" fill="none" stroke="#ff9471" strokeWidth="3"/>}
          </g>
        </g>
      </g>
    </g>
  </g>;
}
