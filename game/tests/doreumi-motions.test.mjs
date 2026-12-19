import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Vector3} from 'three';
import {doreumiModel} from './helpers/doreumi-model.mjs';
import {createDoreumiMotionPlayer} from '../dist/doreumi-motion-player.js';

const catalog=JSON.parse(await readFile('dist/characters/doreumi/motions/index.json','utf8')).motions;
const loadClip=entry=>readFile('dist/'+entry.url.replace('./',''),'utf8').then(JSON.parse);
const joints=model=>{const data=[];model.traverse(o=>{if(o.isBone)data.push([o.name,...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()]);});return data;};
test('all imported performances animate real joints and restore the village pose',async()=>{
 const {model,poser}=await doreumiModel(),player=createDoreumiMotionPlayer({model,poser,loadClip});
 poser.reset();const rest=joints(model);
 for(const entry of catalog){
  assert.equal(await player.play(entry),true,entry.id);
  let moved=false;
  for(let i=0;i<12;i++){player.tick(entry.duration/13);moved ||= JSON.stringify(joints(model))!==JSON.stringify(rest);}
  assert.ok(moved,entry.id+' did not animate');
  player.tick(entry.duration);
  assert.equal(player.active,false,entry.id+' did not finish');
  const after=joints(model);for(let j=0;j<rest.length;j++)for(let k=1;k<rest[j].length;k++)assert.ok(Math.abs(rest[j][k]-after[j][k])<1e-6,entry.id+' left '+rest[j][0]+' changed');
 }
 player.dispose();
});
test('cancelling during a load never starts a late performance',async()=>{
 const {model,poser}=await doreumiModel();let resolve;
 const player=createDoreumiMotionPlayer({model,poser,loadClip:()=>new Promise(r=>{resolve=r;})});
 const pending=player.play(catalog[0]);assert.equal(player.snapshot().phase,'loading');
 player.cancel();resolve(await loadClip(catalog[0]));assert.equal(await pending,false);assert.equal(player.active,false);
 player.dispose();
});
test('a failed clip can be retried; stopping mid-dance restores the actual bones',async()=>{
 const {model,poser}=await doreumiModel();let fail=true;
 const player=createDoreumiMotionPlayer({model,poser,loadClip:entry=>{if(fail)throw Error('offline');return loadClip(entry);}});
 assert.equal(await player.play(catalog[4]),false);assert.equal(player.snapshot().phase,'error');
 fail=false;poser.reset();const rest=joints(model);assert.equal(await player.play(catalog[4]),true);player.tick(2);player.cancel();assert.deepEqual(joints(model),rest);
 poser.setPose('run',.25,.2);assert.notDeepEqual(joints(model),rest);player.dispose();
});
test('original Jump keeps its airborne arc and lands at the same position',async()=>{
 const {model,poser}=await doreumiModel(),player=createDoreumiMotionPlayer({model,poser,loadClip});
 const foot=model.getObjectByName('footL'),p=new Vector3();model.updateMatrixWorld(true);const start=foot.getWorldPosition(p).y;let highest=start;
 const entry=catalog.find(x=>x.id==='Jump');await player.play(entry);
 for(let i=0;i<56;i++){player.tick(.05);model.updateMatrixWorld(true);highest=Math.max(highest,foot.getWorldPosition(p).y);}
 assert.ok(highest-start>.15,'Jump must lift the actual feet');player.tick(.1);model.updateMatrixWorld(true);assert.ok(Math.abs(foot.getWorldPosition(p).y-start)<1e-5);player.dispose();
});
test('standing gestures keep the native feet at the village floor instead of the desktop stage height',async()=>{
 const {model,poser}=await doreumiModel(),player=createDoreumiMotionPlayer({model,poser,loadClip});
 const p=new Vector3(),feet=['footL','footR'].map(n=>model.getObjectByName(n));model.updateMatrixWorld(true);
 const floor=Math.min(...feet.map(f=>f.getWorldPosition(p).y));
 for(const id of ['Wave','Bow','Think','HeadTilt','ShoulderRoll','DoubleClap','TeaSip']){
  const entry=catalog.find(x=>x.id===id);await player.play(entry);
  for(let i=0;i<8;i++){player.tick(entry.duration/10);model.updateMatrixWorld(true);const support=Math.min(...feet.map(f=>f.getWorldPosition(p).y));assert.ok(Math.abs(support-floor)<.08,id+' floated above the village floor');}
  player.cancel();
 }player.dispose();
});

test('switching between native motions on the same mixer plays the requested action',async t=>{
 const {model,poser}=await doreumiModel(),player=createDoreumiMotionPlayer({model,poser,loadClip});
 t.after(()=>player.dispose());
 // Original desktop files omit UUIDs. A mixer keyed by undefined replays
 // the first clip even though every subsequent request reports success.
 const sample=async id=>{
  assert.ok(await player.play(catalog.find(entry=>entry.id===id)));
  player.tick(1.2);
  const y=name=>model.getObjectByName(name).getWorldPosition(new Vector3()).y;
  return {hand:y('wristL'),foot:y('footL')};
 };
 const wave=await sample('Wave');
 assert.ok((await sample('Cheer')).hand>wave.hand+.35);
 assert.ok((await sample('Jump')).foot>wave.foot+.15);
 assert.deepEqual(await sample('Wave'),wave);
});

test('the four village motions have distinct timing and contacts on the playable rig',async t=>{
 const {model,poser}=await doreumiModel(),player=createDoreumiMotionPlayer({model,poser,loadClip});
 t.after(()=>player.dispose());
 const position=name=>model.getObjectByName(name).getWorldPosition(new Vector3());
 const frames=async(id,times)=>{
  assert.ok(await player.play(catalog.find(entry=>entry.id===id)));
  let last=0;
  return times.map(time=>{
   player.tick(time-last);last=time;
   const l=position('wristL'),r=position('wristR');
   return {gap:l.distanceTo(r),hands:Math.min(l.y,r.y),forward:Math.min(l.z,r.z),
    feet:Math.min(position('footL').y,position('footR').y),
    tilt:position('shoulderL').y-position('shoulderR').y};
  });
 };
 const tea=await frames('TeaSip',[1.68,2.06,2.44]);
 assert.ok(tea.every(f=>f.gap>.18&&f.gap<.3&&f.forward>.34),'cupped hands stay in front');
 assert.ok(tea[0].hands>tea[1].hands+.08&&tea[2].hands>tea[1].hands+.08,'two small sips');
 const [left,right]=await frames('ShoulderRoll',[1,3]);
 assert.ok(left.tilt>.09&&right.tilt<-.09,'alternate shoulders');
 const [up,land,again]=await frames('CarouselHooray',[.72,1.6,2.52]);
 assert.ok(land.feet<.1&&[up,again].every(f=>f.feet>.23&&f.hands>1.1),'land between jumps');
 const [first,apart,second]=await frames('DoubleClap',[1.01,1.28,1.61]);
 assert.ok(apart.gap>.5&&[first,second].every(f=>f.gap<.12&&f.forward>.34),'two separate claps');
});

test('tea cup follows both hands and releases its resources on every exit',async()=>{
 const {model,poser}=await doreumiModel(),player=createDoreumiMotionPlayer({model,poser,loadClip});
 model.position.set(10,3,-8);model.rotation.y=.85;model.scale.multiplyScalar(1.25);
 const cup=()=>model.getObjectByName('DoreumiTeaCup');
 const world=name=>model.getObjectByName(name).getWorldPosition(new Vector3());
 const tea=catalog.find(e=>e.id==='TeaSip');
 for(const exit of ['cancel','end','replace','dispose']){
  assert.ok(await player.play(tea));
  const prop=cup();assert.equal(prop.visible,false);
  let freed=0;
  for(const part of prop.children){
   for(const item of [part.material,part.geometry])item.addEventListener('dispose',()=>freed++);
  }
  for(const dt of [1.1,.58,.4,.36]){
   player.tick(dt);
   const middle=world('wristL').lerp(world('wristR'),.5);
   assert.ok(prop.visible&&prop.getWorldPosition(new Vector3()).distanceTo(middle)<.03);
  }
  if(exit==='end'){player.tick(1);assert.equal(prop.visible,false);player.tick(1);}
  if(exit==='cancel')player.cancel();
  if(exit==='replace')await player.play(catalog.find(e=>e.id==='Wave'));
  if(exit==='dispose')player.dispose();
  assert.equal(cup(),undefined,exit);
  assert.ok(freed>0&&freed===prop.children.length*2,exit);
 }
});
