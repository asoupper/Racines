// Coordonnées du patron de Bruine. Les deux chevilles sont à sept unités du sol.
export const figureScale = 392 / 941;
export const stepMs = 265;
const stepsPerCell = (compact: boolean) => compact ? 3 : 2;
const leadMs = 60;
export const strideMs = (compact: boolean) => (stepsPerCell(compact)+1)*stepMs;
// La prochaine commande arrive avant le freinage. Laisser finir ce décalage
// et deux images à 60 Hz avant de revenir au repos.
export const walkPoseMs = (compact: boolean) => strideMs(compact)+leadMs+34;
// La première case inclut le départ et l'arrêt. En continu on prolonge
// la trajectoire juste avant le dernier appui, sans dépendre de l'OS.
export function nextWalkBeat(now: number, due: number, repeat: boolean, compact: boolean) {
  if (repeat && now < due) return null;
  const period = stepsPerCell(compact) * stepMs;
  // Tolérer la quantification des événements, sans accumuler de retard.
  return (repeat && now - due < 80 ? due : now - leadMs) + period;
}

export const flightMs = (cells: number) => 145 + 88 * cells;
export const recoveryMs = 260;

export type Frame = {
  x: number; y: number; near: number; far: number; lift: number; backLift: number;
  hip: number; sway: number; toe: number; backToe: number;
  sink: number; lean: number; head: number; arm: number; elbow: number;
  braid: number; silk: number; hem: number; air: number;
};

export function stance(x: number, y: number): Frame {
  return { x, y, near: 0, far: 0, lift: 0, backLift: 0, hip: 0, sway: 0, toe: 0, backToe: 0,
    sink: 0, lean: 0,
    head: 0, arm: 0, elbow: 0, braid: 0, silk: 0, hem: 0, air: 0 };
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => clamp(v)**2 * (3 - 2*clamp(v));
const mix = (a: number, b: number, t: number) => a + (b-a)*t;

// Accélération au départ, vitesse constante entre les appuis, freinage à l'arrivée.
function travel(t: number, n: number): number {
  if (t < 1) return t*t / (2*(n-1));
  if (t > n-1) return 1 - (n-t)**2 / (2*(n-1));
  return (t-.5)/(n-1);
}

// Appui sur l'avant-pied avant de quitter le sol, puis pose douce du talon.
// La hanche avance du côté de la jambe qui s'allonge. Le buste compense
// ce mouvement avec un léger retard pour que la tête reste stable.
export function walk(a: Frame, b: Frame, progress: number, scale: number, direction: number, steps?: number): Frame {
  if (progress <= 0) return a;
  if (progress >= 1) return b;
  const distance = (b.x-a.x)*direction/scale;
  const n = steps ?? Math.max(2, Math.ceil(Math.abs(distance)/80)+1);
  const t = progress*n;
  const u = travel(t,n);
  const span = Math.abs(distance)/(n-1);
  const moving = ease(t)*ease(n-t)*clamp(span/48);
  const f = blend(a,b,ease(t));
  const foot = (first: number, offset: number, height: number, pitch: number) => {
    const step = first + 2*Math.floor((t-first)/2);
    const phase = clamp(t-step);
    const start = step < 2 ? offset : distance*(step-1)/(n-1);
    const end = step < 0 ? offset : distance*Math.min(1,(step+1)/(n-1));
    const length = clamp(Math.abs(end-start)/88);
    // Le pied quitte le sol un peu plus lentement qu'il ne se pose.
    const sweep = ease(phase) * (.85 + .15*ease(phase*3));
    const lift = Math.sin(Math.PI*phase)**2 * (1.25-.62*phase)*9*length;
    const roll = 22*ease(phase/.33)*(1-ease((phase-.33)/.42))
      - 6*ease((phase-.66)/.18)*(1-ease((phase-.84)/.16));
    return {
      x:mix(start,end,sweep)-u*distance,
      y:lift + height*(1-ease(t)),
      angle:mix(pitch,0,ease(t)) + roll*length,
    };
  };
  // Reprendre du pied en retrait quand une commande interrompt le pas.
  const nearFirst = (a.near-a.far)*distance <= 0;
  const near = foot(nearFirst ? 0 : 1,a.near,a.lift,a.toe);
  const far = foot(nearFirst ? 1 : 0,a.far,a.backLift,a.backToe);
  const phase = Math.PI*t;
  const side = nearFirst ? 1 : -1;
  const wave = (delay: number) => -side*Math.cos(phase-delay)*moving;
  const swing = wave(.28);
  const shift = wave(-.14);
  const passing = Math.sin(phase)**2;
  const hip = f.hip + 5*shift;
  const sway = f.sway + 2.4*wave(.72);
  return balance({...f,x:mix(a.x,b.x,u),y:mix(a.y,b.y,ease(progress)),
    near:near.x,far:far.x,lift:near.y,backLift:far.y,toe:near.angle,backToe:far.angle,
    hip,sway,
    sink:f.sink + moving*(1.2 + (1-passing)*span*span*.00105),
    lean:f.lean + 1.8*moving - 1.2*wave(.72),
    arm:f.arm + 14*swing, elbow:f.elbow - 11*moving + 4*wave(.85),
    braid:f.braid + 7*moving - 3*wave(.9),
    silk:f.silk + .19*moving + .105*wave(1.15),
    hem:f.hem + 2*moving + 2.8*wave(.75),
    head:f.head - 2.7*moving + 1.56*wave(.72) });
}

export function blend(a: Frame, b: Frame, progress: number): Frame {
  const f = {...a};
  for (const key of Object.keys(f) as (keyof Frame)[]) f[key] = mix(a[key], b[key], clamp(progress));
  return f;
}

// Longueur de chaque segment de jambe : 41,25. Le bassin descend juste
// assez pour que les pieds ne glissent pas et que les genoux restent souples.
function balance(f: Frame): Frame {
  const lower = (dx: number, up: number) => 82-up-Math.sqrt(Math.max(0,82.5**2-dx**2));
  // Arrondir les changements d'appui avant l'extension maximale du genou.
  const smoothMax = (x: number,y: number) => Math.max(x,y) + Math.max(0,4-Math.abs(x-y))**2/16;
  const limit = Math.max(lower(f.near-f.hip,f.lift),lower(f.far+f.hip,f.backLift));
  f.sink = mix(Math.max(f.sink,limit),smoothMax(f.sink,limit),
    ease((Math.abs(f.near)+Math.abs(f.far))/20));
  return f;
}

export function knee(dx: number, up: number, sink: number) {
  const dy = 82-up-sink;
  const length = Math.max(1,Math.hypot(dx,dy));
  const bend = Math.sqrt(Math.max(0,41.25**2-length**2/4))/length;
  return { x:dx/2+dy*bend, y:dy/2-dx*bend, dy };
}

export function fall(a: Frame, b: Frame, ms: number, cells: number): Frame {
  const duration = flightMs(cells);
  const p = clamp((ms-70)/duration);
  const land = clamp((ms-70-duration)/recoveryMs);
  const impact = (12+Math.min(12,cells*3))*Math.sin(Math.PI*land)*(1-land)*1.65;
  const air = ease(ms/135)*(1-ease((p-.72)/.28));
  const f = blend(a,b,ease(ms/130));
  return balance({...f, x:mix(a.x,b.x,ease(ms/175)),y:mix(a.y,b.y,p*p),
    near:f.near+air*18, far:f.far-air*23,
    lift:f.lift+air*7,backLift:f.backLift+air*18,
    sink:f.sink+impact, lean:f.lean+impact*.38+air*4,
    head:f.head+impact*.19+air*5, arm:f.arm-air*28+impact*.32,
    elbow:f.elbow-air*9, silk:f.silk + (1.08*ease(p/.84))*(1-ease(land/.56)) - impact*.012,
    braid:f.braid+air*39-impact*.46, hem:f.hem+air*8, air });
}

// La pointe et le talon restent au-dessus du plan de contact, y compris
// si un demi-tour interrompt le déroulé du pied.
export function ankleAngle(up: number, pitch: number) {
  return Math.min(up*3.5, Math.max(-up*10,pitch));
}

// Tant que le freinage n'a pas commencé, prolonger la même trajectoire.
// Une case de plus ajoute deux appuis (trois pour le petit patron).
export type WalkPlan = { origin: Frame; goal: number; steps: number; phase: number; sampledAt?: number };

export function extendWalk(previous: WalkPlan | null, start: Frame, end: Frame, cell: number, compact: boolean): WalkPlan {
  const count = stepsPerCell(compact);
  const delta = end.x-start.x;
  if (previous && previous.phase <= previous.steps-1 &&
      Math.abs(end.x-previous.goal) === cell && (end.x-previous.goal)*delta > 0 &&
      previous.origin.y === end.y && start.y === end.y &&
      Math.abs(previous.goal-previous.origin.x) % cell === 0) {
    return {...previous,goal:end.x,steps:previous.steps+count};
  }
  return {origin:start,goal:end.x,phase:0,steps:Math.max(2,1+Math.ceil(Math.abs(delta)*count/cell))};
}

// Une deuxième commande au dernier appui prolonge le mouvement à la
// même vitesse. N'accélérer que si les commandes prennent de l'avance.
export function walkDuration(compact: boolean, distance: number) {
  const lastSupport = 1 + .85/stepsPerCell(compact);
  const hurry = Math.max(0,distance-lastSupport);
  return strideMs(compact)*Math.min(1,.32+.68*distance)/(1+4*hurry*hurry);
}

// À la jonction de deux cases, conserver l'heure de la dernière image.
// Repartir de l'heure du clavier raccourcirait le premier déplacement
// d'une fraction d'image à chaque prolongement.
export function walkClock(plan: WalkPlan, compact: boolean, distance: number, now: number) {
  if (plan.sampledAt !== undefined && plan.phase > 0)
    return { began: plan.sampledAt, duration: (plan.steps-plan.phase)*stepMs };
  return { began: now, duration: walkDuration(compact,distance) };
}
