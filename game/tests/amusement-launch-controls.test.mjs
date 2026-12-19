import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {bumperDom} from './helpers/bumper-dom.mjs';
import {BumperRide, BUMPER_ACTIVITY} from '../dist/amusement/bumper-ride.js';
import {KartRaceRide, KART_ACTIVITY} from '../dist/amusement/kart-ride.js';
import {mountBumperInput} from '../dist/amusement/bumper-input.js';
import {mountKartInput} from '../dist/amusement/kart-input.js';
import {createClawController} from '../dist/amusement/claw-controller.js';
import {createClawModel} from '../dist/amusement/claw-model.js';
import {createFishScoopController} from '../dist/amusement/fish-scoop-controller.js';

function fixture(t){
 const dom=bumperDom();
 t.after(dom.restore);
 // Give the shared event fixture just the named controls from each workshop.
 dom.stage.appendChild=node=>{
  dom.stage.append(node);
  for(const [,tag,attrs] of node.innerHTML.matchAll(/<(\w+)([^>]*)>/g)){
   const field=dom.doc.createElement(tag);
   for(const [,key,val] of attrs.matchAll(/\s(id|value|data-[\w-]+)(?:="([^"]*)")?/g))field.setAttribute(key,val??'');
   if(field.attributes.value)field.value=field.attributes.value;
   node.append(field);
  }
 };
 dom.ui={close(){},toast(message){assert.fail(message);},workshop(title,innerHTML,mount){
  const modal=dom.doc.createElement('dialog');
  modal.innerHTML=innerHTML;
  dom.stage.appendChild(modal);
  mount();
  return true;
 }};
 dom.activate=selector=>{
  const button=dom.find(selector);
  assert.ok(button&&!button.disabled&&!button.hidden,selector);
  button.focus();
  button.emit('click',{detail:0});
 };
 return dom;
}

for(const [name,Ride,activity,mount] of [
 ['bumper',BumperRide,BUMPER_ACTIVITY,mountBumperInput],
 ['kart',KartRaceRide,KART_ACTIVITY,mountKartInput]
])test(name+' accepts the first fresh direction when keyup happened in another tab', t=>{
 const dom=fixture(t);
 const ride=new Ride(activity,{...activity.at,y:.05,yaw:0});
 for(let i=0;i<1100;i++)ride.update(1/120);
 const controls=mount({stage:dom.stage,ride});
 t.after(()=>controls.dispose());
 const key=repeat=>controls.element.emit('keydown',{code:'KeyW',repeat});
 key(false);
 assert.equal(ride.throttle,1);
 dom.win.emit('blur');
 assert.equal(ride.throttle,0);
 dom.activate('[data-bumper-pause]');
 key(true);
 assert.equal(ride.throttle,0,'auto-repeat must never restart driving');
 // No keyup was delivered while the user was in the other tab.
 key(false);
 assert.equal(ride.throttle,1);
 controls.element.emit('keyup',{code:'KeyW'});
 assert.equal(ride.throttle,0);
});

for(const name of ['archery','laser','curling','climbing','boxing','stair','gym']){
 test(name+' restores play focus on continue without stealing it on pause',async t=>{
  const module=await import('../dist/gym/'+(name==='gym'?'':name+'-')+'controller.js');
  const create=module['create'+name[0].toUpperCase()+name.slice(1)+'Controller'];
  const dom=fixture(t);
  const source={schoolView:{gymView:{[name==='stair'?'stairs':name]:{},setBelt(){}}}};
  const controller=create({...dom,getView:()=>source,getActors:()=>({}),fitCamera(){},
   sessionFactory:()=>({phase:'ready',ready:true,tick(){},snapshot(){return {};},dispose(){}})});
  t.after(()=>controller.dispose());
  assert.ok(controller.open());
  controller.tick(.016);
  const id='#'+name+'-';
  dom.activate(id+'start');
  dom.activate(id+'pause');
  const pause=dom.find(id+'pause');
  assert.equal(pause.textContent,'계속하기');
  assert.ok(dom.doc.activeElement===pause);
  dom.activate(id+'pause');
  assert.ok(dom.doc.activeElement===dom.find(id+'court'),'continue left the pause button focused');
  if(name==='archery'){
   dom.doc.activeElement.emit('keydown',{code:'Space'});
   assert.equal(controller.snapshot().held,true,'the first Space must draw the bow');
  }
 });
}

test('claw returns to the court on continue and offers a keyboard retry at the result', t=>{
 const dom=fixture(t);
 const model=createClawModel({home:{x:0,y:1,z:0},aim:{x:[-1,1],z:[-1,1]},minimumHeadY:.1,prizes:[]});
 const source={clawMachine:{model,canReach:()=>true,apply(){}}};
 const c=createClawController({...dom,getView:()=>source,getRoom:()=>'amusementIsland',getActors:()=>({}),createCamera:()=>({})});
 t.after(()=>c.dispose());
 assert.ok(c.open());
 dom.win.emit('blur');
 dom.activate('[data-claw-pause]');
 assert.ok(dom.doc.activeElement===dom.find('[data-claw-court]'));
 dom.doc.activeElement.emit('keydown',{code:'Space'});
 for(let i=0;i<70;i++)c.tick(.1);
 assert.equal(c.snapshot().phase,'result');
 assert.ok(dom.doc.activeElement===dom.find('[data-claw-repeat]'));
 dom.activate('[data-claw-repeat]');
 for(let i=0;i<10;i++)c.tick(.1);
 assert.equal(c.snapshot().phase,'aim');
 assert.ok(dom.doc.activeElement===dom.find('[data-claw-court]'));
 dom.doc.activeElement.emit('keydown',{code:'Space'});
 dom.find('[data-claw-exit]').focus();
 for(let i=0;i<70;i++)c.tick(.1);
 assert.ok(dom.doc.activeElement===dom.find('[data-claw-exit]'),'result must not interrupt navigation');
});

test('fish scoop resumes with the catch button ready for Space', t=>{
 const dom=fixture(t);
 const player=new THREE.Group(),model=new THREE.Group(),root=new THREE.Group();
 player.add(model);
 root.add(player);
 const source={root,fishScoopSite:{update(){}}};
 const c=createFishScoopController({...dom,getView:()=>source,getRoom:()=>'amusementIsland',getActors:()=>({player,model})});
 t.after(()=>c.dispose());
 assert.ok(c.open());
 dom.activate('[data-fish-scoop-start]');
 dom.win.emit('blur');
 dom.activate('[data-fish-scoop-pause]');
 assert.ok(dom.doc.activeElement===dom.find('[data-fish-scoop-catch]'));
 dom.activate('[data-fish-scoop-catch]');
 dom.win.emit('blur');
 dom.activate('[data-fish-scoop-pause]');
 assert.ok(dom.find('[data-fish-scoop-catch]').disabled);
 assert.ok(dom.doc.activeElement===dom.find('.fish-scoop-overlay'),'mid-scoop resume must not focus pause');
 for(let i=0;i<30;i++)c.tick(.05);
 dom.doc.activeElement.emit('keydown',{code:'Space'});
 assert.equal(c.snapshot().attempts,2);
});
