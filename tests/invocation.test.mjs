import test from 'node:test';
import assert from 'node:assert/strict';
import { stance, knee } from '../src/components/bruineMotion.ts';
import { beginInvocation, invoke, timing } from '../src/components/invocation.ts';

const base = stance(300,400);
for (const kind of ['grow','retract']) {
  const action = beginInvocation(null,kind,'A',0);
  const contact = timing(action).contact;
  test(kind+' : un seul agenouillement pour une pression longue', () => {
    for (let ms=contact+100;ms<6000;ms+=17) {
      const pose=invoke(base,action,ms);
      assert.equal(pose.bend,1);
      assert.equal(pose.touch,1);
      assert.equal(pose.f.y,400);
      const rear=knee(pose.f.far-pose.f.sway,0,pose.f.sink);
      const ground=443+pose.f.sink+rear.y+5;
      assert.ok(Math.abs(ground-532)<2);
      assert.ok(Object.values(pose.f).every(Number.isFinite));
    }
  });
  test(kind+' : contact au sol même pour un appui bref, puis retour au repos',()=>{
    const tap = {...action,release:40};
    const {end,leave} = timing(tap);
    assert.equal(invoke(base,tap,contact+100).touch,1);
    assert.equal(invoke(base,tap,leave+380).heart,kind==='grow'?0:1);
    const rest=invoke(base,tap,end);
    assert.ok(rest.bend===0 && rest.touch===0 && rest.flow===0);
    for (const field in base) assert.ok(Math.abs(rest.f[field]-base[field])<1e-6);
  });
  test(kind+' : les pressions rapprochées continuent sur la même graine',()=>{
    const last={...action,release:100};
    assert.equal(beginInvocation(last,kind,'A',220).start,0);
    assert.equal(beginInvocation(last,kind,'B',220).start,220);
    assert.equal(beginInvocation(last,kind,'A',3000).start,3000);
  });
  test(kind+' : pose stable en mouvement réduit',()=>{
    assert.deepEqual(invoke(base,action,20,true),invoke(base,action,2500,true));
  });
}

test('Inversion du courant en gardant le genou au sol',()=>{
  const before={kind:'grow',rootId:'A',start:0,release:1000};
  const next=beginInvocation(before,'retract','A',1000);
  const touch=invoke(base,next,1000);
  assert.equal(touch.bend,1);
  assert.equal(touch.recall,true);
  assert.equal(touch.f.sink,invoke(base,before,1000).f.sink);
});
