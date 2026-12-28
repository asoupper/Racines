import test from 'node:test';
import assert from 'node:assert/strict';
import { makeScarf } from '../src/components/bruineScarf.ts';
import { stance, knee, figureScale } from '../src/components/bruineMotion.ts';
import { beginInvocation, invoke, timing, waitForWater } from '../src/components/invocation.ts';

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
    assert.equal(flowStart,kind==='grow' ? 690 : 770);
    assert.equal(flowStart-contact,290);
    assert.equal(timing(tap).arrival-flowStart,390);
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

// Horloge contrôlée, y compris le cas où une image est sautée.
function frames(t) {
  const callbacks = new Map();
  let id = 0;
  const oldRAF = globalThis.requestAnimationFrame;
  const oldCancel = globalThis.cancelAnimationFrame;
  globalThis.requestAnimationFrame = cb => { callbacks.set(++id,cb); return id; };
  globalThis.cancelAnimationFrame = key => callbacks.delete(key);
  t.after(() => {
    globalThis.requestAnimationFrame = oldRAF;
    globalThis.cancelAnimationFrame = oldCancel;
  });
  return now => {
    const batch = Array.from(callbacks.values());
    callbacks.clear();
    for (const cb of batch) cb(now);
  };
}

for (const kind of ['grow','retract']) {
  test(kind+' : aucune modification avant la première arrivée, même après relâchement', t => {
    const frame = frames(t);
    const action = {kind,rootId:'A',start:110,release:130};
    const {arrival} = timing(action);
    const due = action.start + arrival;
    const changes = [];
    waitForWater(action,last => { changes.push(last); return true; });
    frame(due-1);
    assert.ok(invoke(base,action,due-1).phase < 1);
    assert.deepEqual(changes,[]);
    frame(due);
    assert.equal(invoke(base,action,due).phase,1);
    frame(due+200);
    assert.deepEqual(changes,[true]);
  });
}

test('Les appuis répétés restent espacés, une interruption annule la suite', t => {
  const frame = frames(t);
  const action = beginInvocation(null,'grow','A',0);
  const changes = [];
  const pending = waitForWater(action,last => { changes.push(last); return true; });
  pending.addTap();
  pending.addTap();
  const due = timing(action).arrival;
  assert.equal(pending.lastArrival,due+400);
  frame(due+60);
  frame(due+259);
  assert.deepEqual(changes,[false]);
  frame(due+260);
  pending.cancel();
  frame(due+500);
  assert.deepEqual(changes,[false,false]);
});

test('Invocation : un seul genou posé et les deux pieds dans la case', () => {
  const limit = 28 / figureScale;
  for (const kind of ['grow','retract']) {
    const action = {...beginInvocation(null,kind,'A',0),release:2400};
    const scarf = makeScarf();
    for (let ms=0;ms<=timing(action).end;ms+=16) {
      const {f,bend} = invoke(base,action,ms);
      assert.ok(f.lean <= 18);
      assert.ok(f.near+18+5 < limit && f.far-18-7 > -limit);
      if (bend === 1) {
        const front = knee(f.near,f.lift,f.sink);
        const rear = knee(f.far,f.backLift,f.sink);
        assert.ok(rear.y-front.y > 35);
        assert.ok(Math.abs(443+f.sink+rear.y+5-532) < 1);
      }
      for (const path of scarf(16,f,true)) {
        const coords = path.match(/-?[0-9.]+/g).map(Number);
        const neck = -4*Math.cos(f.lean*Math.PI/180)+101*Math.sin(f.lean*Math.PI/180);
        for (let i=0;i<coords.length;i+=2)
          assert.ok(Math.abs(neck+coords[i]-286) < limit);
      }
    }
  }
});
