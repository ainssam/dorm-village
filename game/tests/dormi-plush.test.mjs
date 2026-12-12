import {ROOMS} from '../dist/world/rooms.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createPlush,plushies,nextPlush} from '../dist/dormi/plush.js';
import {createClawMachine} from '../dist/amusement/claw-machine.js';
import {createClawController} from '../dist/amusement/claw-controller.js';
import {mountKeepsakes,plushSpot} from '../dist/dormi/display.js';
import {pocketStore} from '../dist/dormi/store.js';

test('each seasonal run offers every miniature once, even during a single visit',()=>{
 assert.equal(plushies.length,24);
 assert.equal(new Set(plushies.map(p=>p.title)).size,24);
 for(const season of ['spring','summer','autumn','winter']){
  const owned=[];
  assert.equal(nextPlush(owned,season).season,season);
  for(let i=0;i<plushies.length;i++){
   const {id}=nextPlush(owned,season);
   assert(!owned.includes(id));
   owned.push(id);
  }
  assert.equal(nextPlush(owned,season),null);
 }
});
test('a wish chooses a missing plush without changing saved ownership or trapping the next turn',()=>{
 const owned=['plush-snow'];
 assert.equal(nextPlush(owned,'winter','plush-daisy').id,'plush-daisy');
 assert.equal(nextPlush(owned,'winter','plush-snow').id,'plush-santa');
 assert.equal(nextPlush(owned,'winter','unknown').id,'plush-santa');
 assert.deepEqual(owned,['plush-snow']);
 assert.equal(nextPlush(plushies.map(p=>p.id),'winter','plush-daisy'),null);
});
test('album artwork and one-mesh toys are distinct and fit the same bedside spot',()=>{
 const icons=new Set();
 for(const p of plushies){
  assert.match(p.image,/^data:image\/svg\+xml,/);
  assert.doesNotMatch(decodeURIComponent(p.image),/NaN|undefined|Infinity/);
  icons.add(p.image);
  const root=createPlush(p.id);
  assert.equal(root.children.length,1);
  const [m]=root.children;
  const bounds=new THREE.Box3().setFromObject(root,true);
  assert(Math.abs(bounds.min.y)<1e-6&&Math.abs(bounds.max.y-1)<1e-6);
  assert(bounds.min.x>-.5&&bounds.max.x<.5&&bounds.min.z>-.4&&bounds.max.z<.4);
  assert(m.geometry.index.count<30000);
  m.geometry.dispose();m.material.dispose();
 }
 assert.equal(icons.size,plushies.length);
 assert.equal(createPlush('unknown'),null);
});
function panel(){
 const elements=new Map(),classes={add(){},remove(){}};
 const node=()=>Object.assign(new EventTarget(),{classList:classes,setAttribute(){},remove(){},style:{},dataset:{}});
 function el(selector){
  if(!elements.has(selector))elements.set(selector,node());
  return elements.get(selector);
 }
 const doc=Object.assign(node(),{createElement:()=>Object.assign(node(),{querySelector:el}),body:node()});
 return {doc,stage:{classList:classes,appendChild(){}},win:node(),click:key=>el('[data-claw-'+key+']').dispatchEvent(new Event('click')),text:()=>el('[data-claw-status]').textContent};
}
test('a catch is awarded on delivery only, never on miss, pause or reopening the same result',()=>{
 const machine=createClawMachine(THREE,ROOMS.amusementIsland);
 const ui=panel(),source={clawMachine:machine},awards=[];
 const ctl=createClawController({...ui,getRoom:()=>'amusementIsland',getView:()=>source,
  getActors:()=>({player:{position:{x:4.95,z:-1.07}}}),createCamera:()=>({}),
  getPlush:()=>nextPlush(awards,'winter'),onPlush:p=>{awards.push(p.id);return true;}});
 function tick(n){for(let i=0;i<n;i++)ctl.tick(.1);}
 assert(ctl.open());
 assert.equal(machine.model.aimedAt(),null);
 ui.click('grab');tick(50);
 assert.equal(ctl.snapshot().result,'miss');assert.equal(awards.length,0);
 ui.click('repeat');tick(10);
 for(const p of machine.spec.prizes){
  const axis=(x,z,n)=>{machine.model.setInput(x,z);tick(n);};
  const count=awards.length;
  const dx=p.position.x-machine.spec.home.x,dz=p.position.z-machine.spec.home.z;
  axis(Math.sign(dx),0,Math.round(Math.abs(dx)/.024));
  axis(0,Math.sign(dz),Math.round(Math.abs(dz)/.024));
  assert.equal(machine.model.aimedAt(),p.id);
  ui.click('grab');tick(36);assert.equal(awards.length,count);
  ctl.pause();tick(50);assert.equal(awards.length,count);
  ui.click('pause');tick(20);
  assert.equal(awards.length,count+1);assert.match(ui.text(),/보물책/);
  ctl.close();assert(ctl.open());ui.click('pause');tick(5);
  assert.equal(awards.length,count+1);
  ui.click('repeat');tick(65);
 }
 assert.equal(new Set(awards).size,3);
 ctl.dispose();machine.dispose();
});
test('all 24 wishes ride the real claw, reach its tray and fit the saved bedside display',()=>{
 const machine=createClawMachine(THREE,ROOMS.amusementIsland),ui=panel();
 const source={clawMachine:machine},home=new THREE.Group(),saved=new Map();
 const storage={getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)};
 const pocket=()=>pocketStore(storage,()=>true),stand=machine.asset.prizes[0],slot=stand.userData.grip.localBounds;
 let wish='plush-snow',released=0;
 const ctl=createClawController({...ui,getRoom:()=>'amusementIsland',getView:()=>source,
  getActors:()=>({player:{position:{x:4.95,z:-1.07}}}),createCamera:()=>({}),
  getPlush:()=>nextPlush(pocket().current().plush,'winter',wish),onPlush:p=>pocket().win(p.id)});
 const tick=n=>{for(let i=0;i<n;i++)ctl.tick(.1);};
 assert(ctl.open());assert(stand.getObjectByName(wish));ctl.close();
 wish=plushies[0].id;
 assert(ctl.open());ui.click('pause');
 for(const [i,{id}] of plushies.entries()){
  const doll=stand.getObjectByName(id);
  assert(doll,id);
  doll.children[0].geometry.addEventListener('dispose',()=>released++);
  const box=new THREE.Box3().setFromObject(doll.clone(),true);
  assert(slot.clone().expandByScalar(1e-6).containsBox(box),id);
  assert.equal(stand.children[0].visible,false);
  const target=machine.spec.prizes[0],start=machine.spec.home;
  machine.model.setInput(-1,0);tick(Math.round((start.x-target.position.x)/.024));
  machine.model.setInput(0,-1);tick(Math.round((start.z-target.position.z)/.024));
  assert.equal(machine.model.aimedAt(),target.id);
  ui.click('grab');tick(20);assert.equal(ctl.snapshot().held,target.id);
  tick(30);assert.equal(ctl.snapshot().result,'caught');
  assert(stand.position.distanceTo(machine.asset.limits.trayLanding)<1e-6);
  assert.equal(pocket().current().plush.length,i+1);assert(pocket().display(id));
  mountKeepsakes(home,null,pocket().current().bed);
  const bed=home.getObjectByName(id);
  assert(bed&&bed.position.equals(plushSpot));
  assert.equal(home.children.length,1);
  assert.deepEqual(bed.children[0].geometry.attributes.color.array,doll.children[0].geometry.attributes.color.array);
  wish=plushies[i+1]?.id;
  ui.click('repeat');tick(65);
 }
 assert.equal(released,24);
 assert.equal(stand.children[0].visible,true);
 assert.equal(stand.children.length,1);
 mountKeepsakes(home,null,null);assert.equal(home.children.length,0);
 ctl.dispose();machine.dispose();
});
