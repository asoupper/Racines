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
    assert.equal(invoke(base,tap,leave+620).heart,kind==='grow'?0:1);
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
  test(kind+' : paume immobile avant le départ de l’eau même sur un appui bref',()=>{
    const tap = {...action,start:500,release:540};
    const {flowStart,leave} = timing(tap);
    assert.equal(flowStart-contact,350);
    for (let t=contact+40;t<=flowStart;t+=10) {
      const pose=invoke(base,tap,tap.start+t);
      assert.equal(pose.touch,1);
      assert.equal(pose.flow,0);
      assert.equal(pose.phase,0);
    }
    assert.equal(invoke(base,tap,tap.start+flowStart+100).flow,1);
    assert.ok(leave-flowStart>=390);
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

test('Rappel : remontée progressive, main au cœur pendant le redressement puis détente',()=>{
  const action = {kind:'retract',rootId:'A',start:200,release:2500};
  const pose = ms => invoke(base,action,action.release+ms);
  assert.equal(pose(310).heart,.5);
  assert.equal(pose(620).bend,1);
  for (let ms=620;ms<=1470;ms+=10) {
    assert.equal(pose(ms).heart,1);
    assert.equal(pose(ms).closed,1);
  }
  assert.equal(pose(1470).bend,0);
  assert.equal(pose(1710).heart,.5);
  assert.equal(pose(1950).heart,0);
});
