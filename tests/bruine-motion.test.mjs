// node --experimental-strip-types --test tests/bruine-motion.test.mjs
import { makeScarf } from '../src/components/bruineScarf.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextWalkBeat, stepMs, strideMs, walkClock, walkPoseMs, walkDuration, ankleAngle, extendWalk, stance, walk, fall, knee, figureScale, flightMs, recoveryMs } from '../src/components/bruineMotion.ts';

const close = (a,b) => assert.ok(Math.abs(a-b)<1e-6, a+' ≠ '+b);
const legs = [['near','lift'],['far','backLift']];

function check(frame) {
  assert.ok(Object.values(frame).every(Number.isFinite));
  assert.ok(frame.sink < 28, 'flexion excessive');
  for (const [x,h] of legs) {
    const dx = frame[x] + (x === "near" ? -frame.hip : frame.hip);
    const joint = knee(dx,frame[h],frame.sink);
    close(Math.hypot(joint.x,joint.y),41.25);
    close(Math.hypot(dx-joint.x,joint.dy-joint.y),41.25);
    assert.ok(frame[h]>=0);
  }
}

for (const scale of [figureScale,figureScale*.58]) {
  for (const dir of [1,-1]) {
    const a = stance(0,0), b = stance(dir*56,0);
    test('Appui stable, échelle '+scale+' sens '+dir, () => {
      let prev = a;
      for (let i=0;i<=360;i++) {
        const f = walk(a,b,i/360,scale,dir);
        check(f);
        for (const [x,h] of legs) {
          if (prev[h]<1e-8 && f[h]<1e-8)
            close(prev.x+dir*prev[x]*scale, f.x+dir*f[x]*scale);
        }
        prev=f;
      }
      for (const key of Object.keys(b)) close(prev[key],b[key]);
    });
    test('Reprise et demi-tour, échelle '+scale+' sens '+dir, () => {
      for (let i=0;i<=100;i++) {
        const f = walk(a,b,i/100,scale,dir);
        for (const sign of [1,-1]) {
          const start = {...f,hip:sign*f.hip,near:sign*f.near,far:sign*f.far};
          const goal = stance(b.x+sign*dir*56,0);
          for (let j=0;j<=100;j++)
            check(walk(start,goal,j/100,scale,dir*sign));
        }
      }
    });
  }
}

test('Chute, appui et récupération de 1 à 12 cases', () => {
  for (let n=1;n<=12;n++) {
    const a=stance(0,0), b=stance(56,56*n);
    const impact=70+flightMs(n);
    let prev=a;
    for (let ms=0;ms<=impact+recoveryMs;ms++) {
      const f=fall(a,b,ms,n);
      check(f);
      assert.ok(f.y>=prev.y && f.y<=b.y);
      if (ms>=impact) {
        close(f.y,b.y);
        close(f.lift+f.backLift,0);
      }
      prev=f;
    }
    for (const key of Object.keys(b)) close(prev[key],b[key]);
  }
});

for (const compact of [false,true]) {
  const scale = figureScale*(compact ? .58 : 1);
  test('Prolongement sans rupture des appuis et du buste, compact='+compact, () => {
    for (const dir of [1,-1]) {
      const a=stance(0,0), b=stance(dir*56,0), c=stance(dir*112,0);
      const first=extendWalk(null,a,b,56,compact);
      const contact=walk(a,b,1-1/first.steps,scale,dir,first.steps);
      close(walkDuration(compact,Math.abs(c.x-contact.x)/56),strideMs(compact));
      for (let ms=0;ms<=200;ms++) {
        first.phase=(first.steps-1)*ms/200;
        const f=walk(a,b,first.phase/first.steps,scale,dir,first.steps);
        const next=extendWalk(first,f,c,56,compact);
        const g=walk(next.origin,c,next.phase/next.steps,scale,dir,next.steps);
        assert.equal(next.origin,a);
        for (const key of Object.keys(f)) close(f[key],g[key]);
      }
    }
  });
  test('Déroulé du pied et stabilité du regard, compact='+compact, () => {
    for (let i=0;i<=360;i++) {
      const f=walk(stance(0,0),stance(56,0),i/360,scale,1);
      assert.ok(f.sink < 10);
      assert.ok(Math.abs(f.head+f.lean)<2);
      for (const [up,pitch] of [[f.lift,f.toe],[f.backLift,f.backToe]]) {
        const angle=ankleAngle(up,pitch)*Math.PI/180;
        for (const edge of [-5,16])
          assert.ok(edge*Math.sin(angle)+7*Math.cos(angle) <= 7+up+1e-6);
      }
    }
  });
}

test('Le foulard se soulève en chute et continue après impact', () => {
  for (const cells of [1,2,6]) {
    const a = stance(0,0), b = stance(56,cells*56);
    const cloth = makeScarf(), still = makeScarf();
    const touch = 70 + flightMs(cells);
    const tip = path => Number(path.split('Q')[7].split(' ')[3]);
    const heights = [];
    for (let ms=0; ms<=touch+500; ms+=5) {
      const moving = cloth(5,fall(a,b,ms,cells));
      const idle = still(5,a);
      assert.ok(moving.every(path => path.startsWith('M286 350') && !path.includes('NaN')));
      heights.push(tip(idle[0])-tip(moving[0]));
    }
    const i = Math.floor(touch/5);
    assert.ok(heights[i]>40);
    assert.ok(heights[i+6]>30);
    assert.ok(Math.abs(heights.at(-1))<3);
  }
});

test('Les deux pans évoluent séparément et supportent une reprise après pause', () => {
  const cloth = makeScarf(), f = stance(0,0);
  const first = cloth(0,f);
  const after = cloth(60000,f);
  assert.notEqual(first[0],after[0]);
  assert.notEqual(first[2],after[2]);
  assert.notEqual(after[0],after[2]);
  assert.ok(after.every(d=>!d.includes('NaN')));
});

test('Maintenir une direction garde la cadence, même avec un clavier très rapide', () => {
  for (const compact of [false,true]) {
    for (const interval of [8,16,33,50]) {
      const times = [];
      let due = 0;
      for (let ms=0;ms<6000;ms+=interval) {
        const next = nextWalkBeat(ms,due,ms>0,compact);
        if (next===null) continue;
        times.push(ms);
        due = next;
      }
      const period = compact ? 795 : 530;
      for (let i=1;i<times.length;i++) {
        assert.ok(times[i] >= i*period-60);
        assert.ok(times[i] < i*period);
      }
      assert.notEqual(nextWalkBeat(20,900,false,compact),null);
    }
  }
});

for (const compact of [false,true]) {
  test('Raccord sans perte de temps entre deux cases, compact='+compact, () => {
    const scale = figureScale*(compact ? .58 : 1);
    const count = compact ? 3 : 2;
    for (const fps of [30,60,120]) {
      for (const dir of [-1,1]) {
        const start = stance(0,0);
        const end = stance(56*dir,0);
        const goal = stance(112*dir,0);
        const plan = extendWalk(null,start,end,56,compact);
        const due = nextWalkBeat(0,0,false,compact);
        const frameMs = 1000/fps;
        for (const late of [0,17,49]) {
          const command = due+late;
          const last = Math.floor(command/frameMs)*frameMs;
          plan.sampledAt = last;
          plan.phase = last/stepMs;
          const before = walk(start,end,plan.phase/plan.steps,scale,dir,plan.steps);
          const next = extendWalk(plan,before,goal,56,compact);
          const clock = walkClock(next,compact,Math.abs(goal.x-before.x)/56,command);
          const time = last+frameMs;
          const phase = next.phase+(next.steps-next.phase)*(time-clock.began)/clock.duration;
          const after = walk(next.origin,goal,phase/next.steps,scale,dir,next.steps);
          close(phase,time/stepMs);
          close((after.x-before.x)*dir,56*frameMs/(count*stepMs));
          assert.ok(command+walkPoseMs(compact)>clock.began+clock.duration);
        }
      }
    }
  });
}
