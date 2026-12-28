import type { Frame } from './bruineMotion.ts';

// Deux rubans inextensibles. Le premier angle suit l'encolure, les suivants
// amortissent la traction transmise par le pli précédent.
const count = 8;
const makeTail = () => ({ turn: Array<number>(count).fill(0), speed: Array<number>(count).fill(0) });
type Tail = ReturnType<typeof makeTail>;

function step(tail: Tail, short: boolean, dt: number, force: number) {
  for (let i=0; i<count; i++) {
    const k = (short ? 58 : 48) - i*2;
    const target = i ? .88*tail.turn[i-1]+.12*force : force;
    tail.speed[i] += (k*k*(target-tail.turn[i]) - 1.55*k*tail.speed[i])*dt;
    tail.turn[i] += tail.speed[i]*dt;
  }
}

// Le bord éclairé et le revers utilisent les mêmes normales que le tissu.
function ribbon(tail: Tail, short: boolean, time: number, foldAmount: number) {
  let x = 286, y = 350;
  type Point = [number, number];
  const edge: Point[] = [], fold: Point[] = [], back: Point[] = [];
  const point = (x: number,y: number) => Math.round(x*10)/10+' '+Math.round(y*10)/10;
  const start = point(x,y);
  for (let i=0;i<count;i++) {
    const u = (i+.5)/count;
    const wave = time*3.1 - u*5.7 + (short ? 1.3 : 0);
    const rest = short ? .34-.27*Math.cos(6*u) : .06+.29*Math.cos(6*u);
    // À genoux, les pans retombent dans le dos. Le pli de l'encolure
    // s'ouvre en premier et les extrémités restent libres de frémir.
    const hanging = .58 + .98*(1-Math.exp(-5*u)) + .115*Math.sin(wave) - .09*tail.turn[i];
    const flying = rest - tail.turn[i] + (.12+.15*u)*Math.sin(wave)
      + .085*Math.sin(1.7*wave+.7);
    const angle = flying + (hanging-flying)*foldAmount;
    const c = Math.cos(angle), s = Math.sin(angle);
    const length = (short ? 114 : 163)*(1-.28*foldAmount)/count;
    x -= c*length;
    y += s*length;
    if (i===count-1) break;
    const width = (short ? 5.6 : 7.4)*Math.sin(Math.PI*(i+1)/count)**.64;
    edge.push([x-s*width,y-c*width]);
    fold.push([x-s*width*.48,y-c*width*.48]);
    back.push([x+s*width,y+c*width]);
  }
  const end = point(x,y);
  function curve(points: Point[], last: string) {
    return points.map((p,i) => {
      const next = points[i+1];
      if (!next) return 'Q'+point(...p)+' '+last;
      const [ax,ay] = p, [bx,by] = next;
      return 'Q'+point(...p)+' '+point((ax+bx)/2,(ay+by)/2);
    }).join('');
  }
  const top = 'M'+start+curve(edge,end);
  return [top+curve(back.reverse(),start)+'Z',top+curve(fold.reverse(),start)+'Z'];
}

export function makeScarf() {
  const long = makeTail(), short = makeTail();
  let time = 0;
  let foldAmount = 0;
  return (elapsedMs: number, f: Frame, gathered = false, reduced = false) => {
    // Pas bornés pour que la soie reste stable après un changement d'onglet.
    let remaining = Math.min(.1,Math.max(0,elapsedMs/1000));
    // Après le geste, la soie reprend le vent sur 420 ms.
    foldAmount = gathered ? 1 : reduced ? 0 : Math.max(0,foldAmount-remaining/.42);
    while (remaining>0) {
      const dt = Math.min(remaining,1/180);
      step(long,false,dt,f.silk);
      step(short,true,dt,f.silk*.89);
      time += dt;
      remaining -= dt;
    }
    return [...ribbon(long,false,time,foldAmount), ...ribbon(short,true,time,foldAmount)];
  };
}
