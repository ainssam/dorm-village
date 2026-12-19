import test from 'node:test';
import assert from 'node:assert/strict';
import {initialObservation,applyObservation,localInputValue} from '../dist/world/sky-observation.js';
import {computeSkySnapshot} from '../dist/world/astronomy/src/astronomy-model.js';
import {directionFromHorizontal} from '../dist/world/astronomy/src/sky-projection.js';
import {prepareScientificSky} from '../dist/world/sky-scientific-draw.js';
import {nightObservation,visiblePatterns,panCamera,installSkyWishes} from '../dist/world/sky-wishes.js';

test('night preview computes a real sky for the same observer and local day',()=>{
 const original=initialObservation(new Date('2026-12-12T03:00:00Z'));
 assert.deepEqual(visiblePatterns(computeSkySnapshot(original.request)),[]);
 const {state,sky}=nightObservation(original);
 assert.equal(localInputValue(state.request),'2026-12-12T22:00');
 assert.equal(state.request.mode,'selected');
 assert.deepEqual(state.request.observer,original.request.observer);
 assert.equal(sky.computedForUtcMs,state.request.instantUtcMs);
 assert.equal(original.request.mode,'now');
 const targets=visiblePatterns(sky);
 assert.equal(targets[0].id,'orion');
 assert.ok(targets.length>1);
 for(const target of targets){
  const view=prepareScientificSky(sky,{width:370,height:820,...target,variant:'telescope'});
  assert.ok(view.guides.some(x=>x.id===target.id&&x.segments.length>0));
  assert.ok(view.bodies.every(b=>b.id!=='Sun'));
 }
});
test('a polar day does not get a fabricated night',()=>{
 const o=applyObservation(initialObservation(new Date('2026-06-20T12:00:00Z')),{type:'city',id:'tromso'});
 assert.equal(nightObservation(o),null);
});
test('only above-horizon pairs are targeted and the camera crosses north by the short route',()=>{
 const sky={sunAltitudeDeg:-20,objects:[359,1,150].map((az,i)=>({id:i,kind:'star',aboveHorizon:i<2,directionENU:directionFromHorizontal(i<2?30:-20,az)})),
  guidePatterns:[{id:'north',labelKo:'두 별',edges:[[0,1],[1,2]]},{id:'hidden',labelKo:'가려짐',edges:[[0,2]]}]};
 const targets=visiblePatterns(sky);assert.equal(targets.length,1);
 assert.equal(targets[0].partial,true);assert.equal(targets[0].yawDeg,0);
 const camera={};panCamera(camera,{yawDeg:358,pitchDeg:20,verticalFovDeg:10},{yawDeg:2,pitchDeg:30},.5);
 assert.equal(camera.yawDeg,0);assert.equal(camera.pitchDeg,25);
});
test('idle UI wakes by touch or keyboard, respects settings and releases all timers',()=>{
 const host=new EventTarget(),doc=new EventTarget(),settings=new EventTarget();
 host.dataset={};
 const fields=new Map(),node=id=>{if(!fields.has(id))fields.set(id,new EventTarget());return fields.get(id);};
 const timers=new Map(),start=(fn,ms)=>{timers.set(fn,ms);return fn;};
 const run=duration=>{for(const [fn,ms] of [...timers])if(ms===duration){timers.delete(fn);fn();}};
 const observation=initialObservation(new Date('2026-12-12T13:00:00Z')),sky=computeSkySnapshot(observation.request);
 const api=installSkyWishes({host,node,doc,settings,listen:(el,event,fn)=>el.addEventListener(event,fn),get:()=>({observation,sky}),
  setTimer:start,clearTimer:id=>timers.delete(id),healing:true,aim:()=>{}});
 run(1800);assert.equal(node('meteor').hidden,false);
 run(4500);assert.equal(host.dataset.quiet,'true');
 doc.dispatchEvent(new Event('keydown'));assert.equal(host.dataset.quiet,'false');
 run(4500);host.dispatchEvent(new Event('pointerdown'));assert.equal(host.dataset.quiet,'false');
 settings.open=true;settings.dispatchEvent(new Event('toggle'));run(4500);
 assert.equal(host.dataset.quiet,'false');
 node('wish').dispatchEvent(new Event('click'));
 api.dispose();assert.equal(node('meteor').hidden,true);assert.equal(timers.size,0);
});
