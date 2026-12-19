import test from 'node:test';
import assert from 'node:assert/strict';
import {createStarMission} from '../dist/gym/star-mission.js';
import {createTreadmillModel} from '../dist/gym/treadmill-model.js';
import {createStairModel} from '../dist/gym/stair-model.js';
import {curlingResults} from '../dist/gym/curling-model.js';

test('archery needs consecutive hits and only grants the companion once per challenge',()=>{
 let calls=0;
 const run=createStarMission('archery',false,()=>{calls++;return true;});
 const shot=score=>({kind:score?'target':'backstop',score,point:{x:0,y:1}});
 const results=[shot(2),shot(0),shot(6)];
 assert.equal(run({results}).count,1);
 results.push(shot(2));
 assert.equal(run({results,paused:true}).count,1);
 assert.equal(run({results,exiting:true}).count,1);
 assert.match(run({results}).cue,/달토끼/);
 for(let n=0;n<100;n++)assert.ok(run({results}).won);
 assert.equal(calls,1);
 const hard=createStarMission('archery',true);
 assert.equal(hard({results}).count,0);
 results.push(shot(6),shot(8));assert.ok(hard({results}).won);
});

test('light guide highlights the real aim but only actual shots count and alternating targets matter',()=>{
 const run=createStarMission('laser'),hard=createStarMission('laser',true);
 const plate={kind:'target',target:'plate'},star={kind:'target',target:'star'};
 const s={results:[],aim:{hit:'plate'}};
 assert.equal(run(s).pulse,true);
 assert.equal(run(s).count,0);
 s.results.push(plate,plate,{kind:'backstop'});
 assert.equal(run(s).count,1);assert.equal(hard(s).count,0);
 s.results.push(star);assert.ok(run(s).won);
 assert.ok(hard({results:[plate,star,plate]}).won);
});

test('curling uses settled player stones, excluding house targets and moving stones',()=>{
 const run=createStarMission('curling',true);
 const stones=[{team:'target',id:0,x:0,z:17},{team:'player',id:2,x:.8,z:17}];
 assert.equal(run({state:'sliding',stones,results:[]}).count,0);
 assert.equal(run({state:'settled',stones,results:curlingResults(stones)}).count,1);
 stones.push({team:'player',id:3,x:-1.1,z:17});
 assert.ok(run({state:'complete',stones,results:curlingResults(stones)}).won);
});

test('climbing requires the chosen colour and six completed transfers; the second route also needs rhythm',()=>{
 const finish=(hard,firstHold,delay)=>{
  const run=createStarMission('climbing',hard);
  let result;
  for(let i=0;i<=6;i++)result=run({mode:'manual',completed:i,firstHold,elapsed:i*delay});
  return result.won===true;
 };
 assert.equal(finish(false,'left-easy',1),false);
 assert.equal(finish(false,'left-high',3),true);
 assert.equal(finish(true,'left-easy',3),false);
 assert.equal(finish(true,'left-easy',1),true);
});

test('boxing combo breaks on a missed beat and uses measured dodges at the end of their beat',()=>{
 const run=createStarMission('boxing');
 const hit=(slot,contacts,dodges=0)=>run({mode:'manual',elapsed:slot*1.5+.75,contacts,dodges,beat:.75});
 assert.equal(hit(0,1).count,1);
 assert.equal(hit(1,1).count,1);
 assert.equal(hit(2,2).count,1);
 assert.equal(hit(3,3).count,2);
 assert.ok(hit(5,3,1).won);
});

test('manual stairs score actual landings, allow queued steps and reset after waiting',()=>{
 const run=createStarMission('stairs'),m=createStairModel({mode:'manual',tempo:1});
 m.ready();m.start();
 const step=()=>m.setInput({step:m.snapshot().expected});
 function advance(n){let r;for(let i=0;i<n;i++)r=run(m.update(.1));return r;}
 step();assert.equal(advance(9).count,0);
 assert.equal(advance(1).count,1);
 assert.equal(advance(6).count,0);
 step();
 for(let n=0;n<3;n++){advance(5);step();assert.equal(advance(5).count,n+1);}
 assert.ok(advance(10).won);
 assert.equal(createStarMission('stairs')({mode:'easy',transfers:10}),null);
});

test('trail rewards matching in separate sections, never a pause or an automatic walk',()=>{
 const run=createStarMission('treadmill'),m=createTreadmillModel({mode:'trail'});
 m.ready();m.start();
 const match=()=>m.setInput({effortSpeed:m.snapshot().targetSpeed});
 function advance(n){let r;for(let i=0;i<n;i++)r=run(m.update(.1));return r;}
 match();assert.equal(advance(100).count,1);
 match();assert.equal(advance(29).count,1);
 m.pause();assert.equal(advance(100).count,1);
 m.resume();assert.ok(advance(1).won);
 assert.equal(createStarMission('treadmill')({mode:'easy',matchedSeconds:30}),null);
});
