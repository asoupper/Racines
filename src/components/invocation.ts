import type { Frame } from './bruineMotion.ts';

export type Invocation = {
  kind: 'grow' | 'retract';
  rootId: string;
  start: number;
  release?: number;
};

const ease = (x: number) => {
  const u = Math.max(0, Math.min(1,x));
  return u*u*(3-2*u);
};

// Durées du rappel à partir du moment où la main remonte (ms).
const heartAt = 620;
const heartUntil = heartAt + 850;
const relax = 480;

const transit = 390;
export const segmentMs = 200;

export function timing(action: Invocation) {
  const recall = action.kind === 'retract';
  const contact = recall ? 480 : 400;
  const flowStart = contact + 290;
  const arrival = flowStart + transit;
  const leave = Math.max(arrival+50, (action.release ?? Infinity)-action.start);
  return {contact, flowStart, arrival, leave, end:leave+(recall ? heartUntil + relax : 490)};
}

// Temps absolu pour qu'une nouvelle pousse, toutes les 200 ms, ne relance
// ni la descente du genou ni la main remontant vers le cœur.
export function invoke(base: Frame, action: Invocation, now: number, reduced = false) {
  const {contact,flowStart,leave} = timing(action);
  const ms = now-action.start;
  const recall = action.kind === 'retract';
  const t = reduced ? contact : Math.max(0,ms);
  const release = t-leave;
  const bend = ease(t/(contact*.82))*(1-ease((release-(recall?heartAt+30:45))/(recall?720:445)));
  const reach = ease((t-70)/(contact-70))*(1-ease(release/(recall?heartAt:340)));
  const heart = recall ? ease(release/heartAt)*(1-ease((release-heartUntil)/relax)) : 0;
  const touch = ease((t-contact+40)/75)*(1-ease(release/105));
  const breath = reduced ? 0 : Math.sin((t-contact)*.005)*touch;
  const lift = recall ? 0 : ease((t-flowStart)/470)*(1-ease((release-95)/375));
  const phase = Math.max(0,(t-flowStart)/transit);
  const flow = ease((t-flowStart)/70)*(1-ease(release/100));
  const stride = ease(t/280)*(1-ease((release-(recall?950:195))/(recall?520:295)));
  const f = {...base};
  // Le genou arrière se pose sous la hanche, la cheville avant sous le genou levé.
  f.sway = base.sway*(1-bend);
  f.hip = base.hip*(1-bend);
  f.sink = base.sink*(1-bend)+43*bend;
  f.near = base.near*(1-stride)+36*stride;
  f.far = base.far*(1-bend)-40*bend;
  f.lift = base.lift*(1-stride)+5*Math.sin(Math.PI*stride);
  f.backLift = base.backLift*(1-bend);
  f.lean = base.lean*(1-bend)+5*bend+13*reach;
  f.head = base.head*(1-bend)+11*bend+3*reach-7*lift+breath+5*heart;
  f.arm = base.arm*(1-bend)*(1-heart)+reach+35*heart;
  f.elbow = base.elbow*(1-bend)*(1-heart)-22*reach-150*heart;
  f.braid = base.braid*(1-bend) + (-f.lean-f.head-6+4*reach)*bend;
  f.silk = base.silk*(1-bend)-.14*bend;
  f.hem = base.hem*(1-bend)-2*bend;
  return { f, bend, reach, touch, heart, recall, phase, flow, breath,
    closed:recall ? ease(release/260)*(1-ease((release-heartUntil)/400)) : 0,
    reduced };
}
export type Prayer = ReturnType<typeof invoke>;

// Des pressions rapprochées peuvent continuer le geste tant que la main
// est encore posée. Un changement de graine déclenche son propre geste.
export function beginInvocation(last: Invocation | null, kind: Invocation['kind'], rootId: string, now: number): Invocation {
  if (last && last.rootId===rootId) {
    const elapsed = now-last.start;
    const before = timing(last);
    if (elapsed <= before.leave) {
      if (last.kind===kind) return {kind,rootId,start:last.start};
      // Inverser le courant sans se relever, y compris pendant la descente.
      const fraction = Math.min(1,elapsed/before.contact);
      const next = timing({kind,rootId,start:now});
      return {kind,rootId,start:now-fraction*next.contact};
    }
  }
  return {kind,rootId,start:now};
}

// Une pression brève survit au relâchement. Seule une interruption du geste
// annule la commande. Ne jamais rattraper plusieurs segments sur la même image.
export function waitForWater(action: Invocation, apply: (last: boolean) => boolean) {
  let due = action.start + timing(action).arrival;
  let taps = 1;
  let frame = 0;
  const tick = (now: number) => {
    if (now >= due) {
      taps--;
      if (!apply(taps === 0) || !taps) return;
      due = now + segmentMs;
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return {
    action,
    addTap() { taps++; },
    get lastArrival() { return due + (taps-1)*segmentMs; },
    cancel() { cancelAnimationFrame(frame); },
  };
}
