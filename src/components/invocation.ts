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

export function timing(action: Invocation) {
  const recall = action.kind === 'retract';
  const contact = recall ? 570 : 470;
  const leave = Math.max(contact+440, (action.release ?? Infinity)-action.start);
  return {contact, leave, end:leave+(recall ? 850 : 490)};
}

// Temps absolu pour qu'une nouvelle pousse, toutes les 200 ms, ne relance
// ni la descente du genou ni la main remontant vers le cœur.
export function invoke(base: Frame, action: Invocation, now: number, reduced = false) {
  const {contact,leave} = timing(action);
  const ms = now-action.start;
  const recall = action.kind === 'retract';
  const t = reduced ? contact : Math.max(0,ms);
  const release = t-leave;
  const bend = ease(t/(contact*.82))*(1-ease((release-(recall?360:45))/(recall?410:445)));
  const reach = ease((t-70)/(contact-70))*(1-ease(release/(recall?345:340)));
  const heart = recall ? ease(release/330)*(1-ease((release-530)/320)) : 0;
  const touch = ease((t-contact+40)/75)*(1-ease(release/105));
  const breath = reduced ? 0 : Math.sin((t-contact)*.005)*touch;
  const lift = recall ? 0 : ease((t-contact)/470)*(1-ease((release-95)/375));
  const phase = Math.max(0,(t-contact)/390);
  const flow = ease((t-contact+35)/40)*(1-ease(release/100));
  const stride = ease(t/280)*(1-ease((release-(recall?470:195))/(recall?380:295)));
  const f = {...base};
  f.sway = base.sway*(1-bend)-25*bend;
  f.sink = base.sink*(1-bend)+58*bend;
  f.near = base.near*(1-stride)+33*stride;
  f.far = base.far*(1-bend)-98*bend;
  f.lift = base.lift*(1-stride)+5*Math.sin(Math.PI*stride);
  f.backLift = base.backLift*(1-bend);
  f.lean = base.lean*(1-bend)+9*bend+58*reach;
  f.head = base.head*(1-bend)+14*bend-33*reach-14*lift+breath+5*heart;
  f.arm = base.arm*(1-bend)-57*reach+35*heart;
  f.elbow = base.elbow*(1-bend)-14*reach-141*heart;
  f.braid = base.braid*(1-bend) + (-f.lean-f.head-6+16*reach)*bend;
  f.silk = base.silk*(1-bend)-.14*bend;
  f.hem = base.hem*(1-bend)-2*bend;
  return { f, bend, reach, touch, heart, recall, phase, flow, breath,
    closed:recall ? ease(release/150)*(1-ease((release-540)/310)) : 0,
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
