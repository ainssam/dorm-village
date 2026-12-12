import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Group} from 'three';
import {ROOMS} from '../dist/world/rooms.js';
import {buildRoom} from '../dist/world/builders.js';
import {initialProgress} from '../dist/state/progress.js';
import {canMove} from '../dist/physics.js';
import {findInteraction} from '../dist/interactions.js';
import {attachSquareStroll} from '../dist/residents/square-stroll.js';
import {FRIENDS} from '../dist/village/friendships.js';

const room=ROOMS.courtyard,spawn=room.spawns.square;
async function fixture(id){
 const raw=await readFile(new URL('../dist/residents/'+id+'.glb',import.meta.url));
 const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
 const model=new Group(),parts={},restPose={};model.add(scene);
 scene.traverse(n=>{
  const role=n.userData.role;
  if(!role)return;
  parts[role]=n;
  restPose[role]={position:n.position.clone(),rotation:n.rotation.clone()};
 });
 model.userData={parts,restPose};
 return model;
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
test('two square visitors stroll outside the exercise area, spawns, stars, flowerbeds and activity targets',async()=>{
 const v=attachSquareStroll(buildRoom(room,initialProgress()),room,fixture);
 try{
  await v.strollReady;
  v.updateResidents(.05,spawn);
  assert.equal(v.residents.residents.length,2);
  const before=v.residents.snapshot();
  for(let i=0;i<80;i++)v.updateResidents(.05,spawn,true);
  for(let i=0;i<80;i++)v.updateResidents(.05,spawn,false,true);
  assert.deepEqual(v.residents.snapshot(),before);
  for(let i=0;i<720;i++){
   v.updateResidents(.05,spawn);
   for(const r of v.residents.residents){
    assert(canMove(room,r.x,r.z,r.spec.radius));
    assert(Math.hypot(r.x,r.z-1)>3.67+r.spec.radius);
    for(const p of [...Object.values(room.spawns),...room.collectibles.map(c=>c.at),...room.interactables.map(i=>i.at),...room.portals.map(i=>i.at)])
     assert(distance(r,p)>1.5);
    for(const [x,z,rad] of [[-5.7,.28,.83],[-4.65,-2.85,1.04],[4.15,-3.25,1.02]])
     assert(distance(r,{x,z})>rad+r.spec.radius);
    assert.equal(r.model.userData.parts.Book.visible,r.id==='capybara');
   }
  }
  for(const r of v.residents.residents){
   assert(r.distance>2);
   const p={x:r.x-Math.sign(r.x)*1.5,z:r.z};
   assert(canMove(v.collisionWorld(),p.x,p.z));
   assert(!canMove(v.collisionWorld(),r.x,r.z));
   const target=findInteraction(v.interactionWorld(),p);
   assert.equal(target?.residentId,r.id);
   assert.equal(target.name,FRIENDS[r.id].name);
   const start={x:r.x,z:r.z};
   for(let i=0;i<100;i++)v.updateResidents(.05,p);
   assert.equal(distance(r,start),0);
   assert.equal(r.moving,false);
  }
 }finally{v.dispose()}
 assert.equal(v.residents.residents.length,0);
});
test('an unavailable visitor never blocks setup, and a late model waits for space',async()=>{
 const root=new Group(),v=attachSquareStroll({root,dispose(){}},room,id=>{
  if(id==='capybara')throw new Error('offline');
  return fixture(id);
 });
 await v.strollReady;
 v.updateResidents(.05,{x:-4.23,z:-.18});
 assert.deepEqual(v.residents.interactions(),[]);
 v.updateResidents(.05,spawn);
 assert.deepEqual(v.residents.interactions().map(i=>i.residentId),['armadillo']);
 v.dispose();
 assert.equal(root.children.length,0);
});
test('models resolving after exit release resources and do not attach to another visit',async()=>{
 const root=new Group();
 let released=0;
 const v=attachSquareStroll({root,dispose(){}},room,async id=>{
  const model=await fixture(id);
  model.getObjectByProperty('isMesh',true).geometry.addEventListener('dispose',()=>released++);
  return model;
 });
 v.dispose();v.dispose();
 await v.strollReady;
 assert.equal(released,2);
 assert.equal(root.children.length,0);
});
