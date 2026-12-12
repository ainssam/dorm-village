import test from 'node:test';
import assert from 'node:assert/strict';
import {KartRaceRide,KART_ACTIVITY} from '../dist/amusement/kart-ride.js';
import {kartTrackPoint,kartTrackProgress} from '../dist/amusement/kart-track.js';
import {CarouselRide} from '../dist/amusement/ride.js';
import {CAROUSEL_ACTIVITY} from '../dist/amusement/layout.js';
import {BumperRide,BUMPER_ACTIVITY} from '../dist/amusement/bumper-ride.js';
import {bumperSafeArea} from '../dist/amusement/bumper-camera.js';
import {mountKartInput} from '../dist/amusement/kart-input.js';
import {mountBumperInput} from '../dist/amusement/bumper-input.js';
import {bumperDom} from './helpers/bumper-dom.mjs';
const dt=1/120,tick=(r,t)=>{for(let n=0;n<Math.round(t/dt);n++)r.update(dt);};
const kart=()=>{const r=new KartRaceRide(KART_ACTIVITY,{...KART_ACTIVITY.at,y:.05,yaw:0});tick(r,9);return r;};
const bumper=()=>{const r=new BumperRide(BUMPER_ACTIVITY,{...BUMPER_ACTIVITY.at,y:.05,yaw:0});tick(r,6);return r;};
const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function finish(r){for(let n=0;n<6000&&r.raceState!=='finished';n++){const p=kartTrackPoint(kartTrackProgress(r)+2.2);r.setIntent(1,Math.max(-1,Math.min(1,angle(r.yaw,Math.atan2(p.x-r.x,p.z-r.z))*2.5)));r.update(dt);}assert.equal(r.raceState,'finished');}
test('a finished lap can restart without boarding and keeps comparable session records',()=>{const r=kart();finish(r);const first=r.lastTime;assert(first>0);assert.equal(r.bestTime,first);assert.equal(r.previousTime,null);assert.equal(r.restart(),true);assert.equal(r.phase,'active');assert.equal(r.raceState,'countdown');assert.equal(r.raceTime,0);assert.equal(r.lap.nextGate,1);assert.equal(r.speed,0);tick(r,3.1);finish(r);assert.equal(r.previousTime,first);assert.equal(r.bestTime,Math.min(first,r.lastTime));r.requestExit();assert.equal(r.restart(),false);});
test('slow practice has no clock pressure and optional steering assistance completes a loop with only forward input',()=>{const r=kart();assert.equal(r.restart('practice'),true);assert.equal(r.setAssistance(true),true);for(let n=0;n<10000&&r.practiceLaps===0;n++){r.setIntent(1,0);r.update(dt);assert(r.speed<=2.5+1e-8);}assert(r.practiceLaps>0);assert.equal(r.raceTime,0);assert.equal(r.lastTime,null);assert.equal(r.raceState,'practice');});
test('bumper first forward input heads into the court and a voluntary untimed route can finish',()=>{const r=bumper();assert(Math.abs(angle(r.yaw,Math.PI))<1e-8);r.setIntent(1,0);tick(r,1.4);assert(r.z<.6);assert.equal(r.practiceState,'free');assert.equal(r.startPractice(),true);for(let n=0;n<16000&&r.practiceState!=='complete';n++){const p=r.practiceTarget,d=angle(r.yaw,Math.atan2(p.x-r.x,p.z-r.z));r.setIntent(Math.abs(d)<.25?1:0,Math.max(-1,Math.min(1,d*3)));r.update(dt);}assert.equal(r.practiceState,'complete');assert.equal(r.practiceIndex,3);assert.match(r.notice,/모두/);assert.equal(r.startPractice(),true);assert.equal(r.practiceIndex,0);r.pause();const before=r.practiceIndex;tick(r,2);assert.equal(r.practiceIndex,before);r.stopPractice();assert.equal(r.practiceState,'free');});
test('the upper-right activity guide does not collapse the driving viewport',()=>{const rect=(left,top,width,height)=>({left,top,right:left+width,bottom:top+height,width,height});const boxes={'.scene-tools':rect(1000,12,260,40),'#activity-note':rect(944,76,320,208),'.bumper-controls':rect(14,654,156,48),'.action-area':rect(1090,760,176,96)};const stage={clientWidth:1280,clientHeight:900,getBoundingClientRect:()=>rect(0,0,1280,900),querySelector:s=>boxes[s]?{hidden:false,getClientRects:()=>[1],getBoundingClientRect:()=>boxes[s]}:null};const safe=bumperSafeArea(stage);assert(safe.top+safe.bottom<650,JSON.stringify(safe));assert(safe.bottom>=246);});
test('native vehicle controls select practice, announce results, and retry without held input',t=>{const dom=bumperDom();t.after(dom.restore);const r=kart(),h=mountKartInput({stage:dom.stage,ride:r,walking:{clear(){}},isAllowed:()=>true});t.after(()=>h.dispose());dom.find('[data-kart-practice]').emit('click');assert.equal(r.raceState,'practice');dom.find('[data-kart-assist]').emit('click');assert.equal(r.assistance,true);dom.find('[data-kart-challenge]').emit('click');tick(r,3.1);finish(r);h.sync();assert.match(dom.find('[data-vehicle-result]').textContent,/완주/);assert.equal(dom.find('[data-vehicle-result]').getAttribute('aria-live'),'polite');h.element.emit('keydown',{code:'KeyW'});dom.find('[data-kart-retry]').emit('click');assert.equal(r.raceState,'countdown');assert.equal(r.throttle,0);assert.equal(dom.doc.activeElement,h.element);});
test('bumper route uses native buttons and returns to free play without affecting movement ownership',t=>{const dom=bumperDom();t.after(dom.restore);const r=bumper(),h=mountBumperInput({stage:dom.stage,ride:r,walking:{clear(){}},isAllowed:()=>true,showDirections:false});t.after(()=>h.dispose());dom.find('[data-bumper-route]').emit('click');assert.equal(r.practiceState,'playing');assert.equal(dom.doc.activeElement,h.element);dom.find('[data-bumper-free]').emit('click');assert.equal(r.practiceState,'free');h.element.emit('keydown',{code:'KeyW'});assert.equal(r.throttle,1);});
test('a real new kart boarding defaults to calm assisted practice until the user chooses timing',t=>{const dom=bumperDom();t.after(dom.restore);const r=new KartRaceRide(KART_ACTIVITY,{...KART_ACTIVITY.at,y:.05,yaw:0}),h=mountKartInput({stage:dom.stage,ride:r,walking:{clear(){}},isAllowed:()=>true});t.after(()=>h.dispose());tick(r,10);h.sync();assert.equal(r.raceState,'practice');assert.equal(r.assistance,true);assert.equal(r.raceTime,0);dom.find('[data-kart-challenge]').emit('click');assert.equal(r.raceState,'countdown');assert.equal(r.mode,'challenge');});

test('kart records each challenge sector and compares a fresh lap with the previous complete lap',()=>{
 const r=kart();
 finish(r);
 assert.equal(r.sectorTimes.length,6);
 assert.ok(Math.abs(r.sectorTimes.reduce((sum,time)=>sum+time,0)-r.lastTime)<1e-8);
 assert.equal(r.previousSectors,null);
 const first=[...r.sectorTimes];
 r.restart('practice');
 assert.deepEqual(r.sectorTimes,[]);
 r.restart('challenge');
 tick(r,3.1);
 finish(r);
 assert.deepEqual(r.previousSectors,first);
 assert.equal(r.sectorTimes.length,first.length);
});

test('an early carousel exit brakes, returns to the same boarding point and dismounts within nine seconds',()=>{
 const activity={...CAROUSEL_ACTIVITY,exit:{...CAROUSEL_ACTIVITY.exit}};
 const ride=new CarouselRide(activity,{...activity.at,y:.05,yaw:0});
 tick(ride,6.4);
 assert.equal(ride.phase,'active');
 const departed=ride.angle;
 assert.ok(departed>0);
 assert.equal(ride.requestExit(),true);
 tick(ride,.18);
 assert.ok(ride.angle>departed,'the carriage first brakes without jumping back');
 tick(ride,8.8);
 assert.equal(ride.done,true);
 assert.equal(ride.sample().carouselAngle,0);
 assert.equal(ride.sample().z,activity.exit.z);
});

test('bumper directional cues are sufficient for both routes and a second lap, using the native retry button',t=>{
 const dom=bumperDom();
 t.after(dom.restore);
 const r=bumper(),h=mountBumperInput({stage:dom.stage,ride:r,walking:{clear(){}},showDirections:false});
 t.after(()=>h.dispose());
 dom.find('[data-bumper-route]').emit('click');
 const first=r.practiceTarget;
 for(let lap=0;lap<3;lap++){
  if(lap===1)assert.notDeepEqual(r.practiceTarget,first);
  if(lap===2)assert.deepEqual(r.practiceTarget,first);
  let held=null;
  for(let n=0;n<500&&r.practiceState==='playing';n++){
   h.sync(.1);
   const cue=dom.find('.vehicle-play-status').textContent;
   const code=cue.includes('↑')?'ArrowUp':cue.includes('→')?'ArrowRight':cue.includes('←')?'ArrowLeft':null;
   assert.ok(code,cue);
   if(code!==held){
    if(held)h.element.emit('keyup',{code:held});
    h.element.emit('keydown',{code});
    held=code;
   }
   r.update(.1);
  }
  if(held)h.element.emit('keyup',{code:held});
  h.sync();
  assert.equal(r.practiceState,'complete');
  assert.equal(r.sample().routeIndex,lap%2);
  const next=dom.find('[data-bumper-again]');
  assert.equal(next.hidden,false);
  assert.ok(next.textContent.includes(r.nextRoute.name));
  next.emit('click');
  assert.equal(r.practiceIndex,0);
  assert.equal(r.throttle,0);
 }
 r.requestExit();
 assert.equal(r.startPractice(true),false);
});

test('bumper markers match the active course and disappear on return to free driving',async t=>{
 const {buildBumperView}=await import('../dist/amusement/bumper-view.js');
 const {BUMPER_ROOM,BUMPER_ROUTES}=await import('../dist/amusement/bumper-layout.js');
 const view=buildBumperView(BUMPER_ROOM);
 t.after(()=>view.dispose());
 for(const [routeIndex,route] of BUMPER_ROUTES.entries()){
  view.setBumperFrame({practiceState:'playing',practiceIndex:0,routeIndex});
  for(const [index,p] of route.points.entries()){
   const marker=view.root.getObjectByName('bumper.practice.'+(index+1));
   assert.equal(marker.visible,true);
   assert.deepEqual(marker.position.toArray(),[p.x,0,p.z]);
  }
 }
 view.setBumperFrame({practiceState:'free'});
 assert.equal(view.root.getObjectByName('bumper.practice.1').visible,false);
});
