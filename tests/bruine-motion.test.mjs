// node --experimental-strip-types --test tests/bruine-motion.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { stance, walk, fall, knee, figureScale, flightMs, recoveryMs } from '../src/components/bruineMotion.ts';

const close = (a,b) => assert.ok(Math.abs(a-b)<1e-6, a+' ≠ '+b);
const legs = [['near','lift'],['far','backLift']];

function check(frame) {
  assert.ok(Object.values(frame).every(Number.isFinite));
  assert.ok(frame.sink < 28, 'flexion excessive');
  for (const [x,h] of legs) {
    const joint = knee(frame[x],frame[h],frame.sink);
    close(Math.hypot(joint.x,joint.y),37.25);
    close(Math.hypot(frame[x]-joint.x,joint.dy-joint.y),37.25);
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
          const start = {...f,near:sign*f.near,far:sign*f.far};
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
