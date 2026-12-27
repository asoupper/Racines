// Coordonnées du patron de Bruine. Les deux chevilles sont à sept unités du sol.
export const figureScale = 392 / 941;
export const strideMs = (compact: boolean) => compact ? 320 : 270;
export const flightMs = (cells: number) => 110 + 75 * cells;
export const recoveryMs = 190;

export type Frame = {
  x: number; y: number; near: number; far: number; lift: number; backLift: number;
  sink: number; lean: number; head: number; arm: number; elbow: number;
  braid: number; silk: number; hem: number; air: number;
};

export function stance(x: number, y: number): Frame {
  return { x, y, near: 0, far: 0, lift: 0, backLift: 0, sink: 0, lean: 0,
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

// Une jambe ne quitte son point d'appui que pendant sa propre phase de vol.
// Les poses sont calculées à partir du temps absolu, indépendamment du débit d'images.
export function walk(a: Frame, b: Frame, progress: number, scale: number, direction: number): Frame {
  const distance = (b.x-a.x)*direction/scale;
  const n = Math.max(3, Math.ceil(Math.abs(distance)/80)+1);
  const t = clamp(progress)*n;
  const u = travel(t,n);
  const span = Math.abs(distance)/(n-1);
  const foot = (first: number, offset: number, height: number) => {
    const step = first + 2*Math.floor((t-first)/2);
    const phase = clamp(t-step);
    const start = step < 2 ? offset : distance*(step-1)/(n-1);
    const end = step < 0 ? offset : distance*Math.min(1,(step+1)/(n-1));
    const lift = Math.sin(Math.PI*phase)**2 * Math.min(15,span*.17);
    return [mix(start,end,ease(phase))-u*distance, lift + height*(1-ease(t))];
  };
  // Si une commande arrive en pleine foulée, repartir du pied en retrait.
  const nearFirst = (a.near-a.far)*distance <= 0;
  const [near,lift] = foot(nearFirst ? 0 : 1,a.near,a.lift);
  const [far,backLift] = foot(nearFirst ? 1 : 0,a.far,a.backLift);
  const moving = ease(t)*ease(n-t);
  const swing = (near-far)*.34*ease(t);
  const bob = Math.sin(Math.PI*t)**2;
  const compression = 1 + (Math.hypot(82,span*.58)-81)*(1-bob);
  const f = blend(a,b,ease(t));
  return balance({...f,x:mix(a.x,b.x,u),y:mix(a.y,b.y,ease(progress)),
    near,far,lift,backLift,
    sink:f.sink + moving*compression, lean:f.lean + moving*4,
    arm:f.arm + swing*.86, elbow:f.elbow-moving*20,
    braid:f.braid + moving*(12 - swing*.16),
    silk:f.silk + moving*(4 + Math.sin(Math.PI*t-1)*1.6),
    hem:f.hem + moving*4 + swing*.12, head:f.head - moving*2 });
}

export function blend(a: Frame, b: Frame, progress: number): Frame {
  const f = {...a};
  for (const key of Object.keys(f) as (keyof Frame)[]) f[key] = mix(a[key], b[key], clamp(progress));
  return f;
}

// Longueur de chaque segment de jambe : 37,25. Le bassin descend juste
// assez pour que les pieds ne glissent pas et que les genoux restent souples.
function balance(f: Frame): Frame {
  const lower = (dx: number, up: number) => 82-up-Math.sqrt(Math.max(0,82.5**2-dx**2));
  // Arrondir les changements d'appui avant l'extension maximale du genou.
  const smoothMax = (x: number,y: number) => Math.max(x,y) + Math.max(0,4-Math.abs(x-y))**2/16;
  const limit = Math.max(lower(f.near,f.lift),lower(f.far,f.backLift));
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
    elbow:f.elbow-air*9, silk:f.silk+air*23-impact*.29,
    braid:f.braid+air*39-impact*.46, hem:f.hem+air*8, air });
}
