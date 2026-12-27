import test from 'node:test';
import assert from 'node:assert/strict';
import { nextLesson } from '../src/components/tutorial.ts';

function cue(room, x, y, rootLengths, target, action) {
  return nextLesson(room, {creaturePos: {x,y}, rootLengths}, target, {action}, true);
}

test('Éveil : rejoindre la graine, monter, puis marcher vers la sortie', () => {
  assert.equal(cue(1,1,1,{},'A','right').firstSteps,true);
  assert.equal(cue(1,3,1,{},'A','grow:A').keycap,'↑');
  assert.equal(cue(1,3,3,{A:2},'A','right').keycap,'→');
  assert.equal(cue(1,4,1,{A:1},'A','retract:A').button,'Rétracter');
});

test('Corniche : récupérer les gouttes avant de viser le losange', () => {
  assert.equal(cue(2,6,5,{A:4},'B','retract:A').button,'Cible');
  assert.equal(cue(2,6,5,{A:4},'A','retract:A').keycap,'↓');
  assert.equal(cue(2,9,5,{A:2},'B','grow:B').seed,'B');
});

test('Trappe : maintenir la pousse, sélectionner la racine puis rappeler le pont', () => {
  assert.equal(cue(3,2,5,{H:1},'H','right').keycap,'↑');
  assert.equal(cue(3,6,5,{H:3},'H','grow:C').keycap,'Tab');
  assert.equal(cue(3,6,5,{H:3},'C','grow:C').keycap,'↑');
  assert.equal(cue(3,5,5,{H:3,C:1},'H','retract:H').keycap,'↓');
});

test('En cas de blocage, tenir compte de l’historique et limiter le guide aux salles 1 à 3', () => {
  assert.equal(nextLesson(3,{},null,undefined,true).keycap,'U');
  assert.equal(nextLesson(3,{},null,undefined,false).keycap,'R');
  assert.equal(cue(4,1,5,{},'H','right'),undefined);
});
