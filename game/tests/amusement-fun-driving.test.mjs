import test from 'node:test';
import assert from 'node:assert/strict';
import {bumperDom} from './helpers/bumper-dom.mjs';
import {BumperRide,BUMPER_ACTIVITY} from '../dist/amusement/bumper-ride.js';
import {mountBumperInput} from '../dist/amusement/bumper-input.js';
import {buildBumperView} from '../dist/amusement/bumper-view.js';
import {BUMPER_ROOM} from '../dist/amusement/bumper-layout.js';
import {KartRaceRide,KART_ACTIVITY} from '../dist/amusement/kart-ride.js';
import {KART_TRACK as track,kartTrackPoint} from '../dist/amusement/kart-track.js';
import {buildKartView} from '../dist/amusement/kart-view.js';
import {KART_ROOM} from '../dist/amusement/kart-layout.js';

function seated(Type,a){
 const ride=new Type(a,{...a.at,y:.05,yaw:0});
 for(let i=0;i<1000;i++)ride.update(1/120);
 assert.equal(ride.phase,'active');
 return ride;
}

test('four colours require four distinct real wall contacts, then offer a clean replay',t=>{
 const view=buildBumperView(BUMPER_ROOM);t.after(()=>view.dispose());
 const {stage,find,restore}=bumperDom();t.after(restore);
 const ride=seated(BumperRide,BUMPER_ACTIVITY);
 const controls=mountBumperInput({stage,ride});
 t.after(()=>controls.dispose());
 find('[data-bumper-colors]').emit('click');
 const render=()=>view.setBumperFrame(ride.sample());
 render();
 const light=view.root.getObjectByName('bumper.cushion.0');
 const color=light.material.color.getHex();
 assert.ok(light.visible);
 for(const [i,yaw] of [Math.PI,1.3,-.12,-1.61].entries()){
  for(let n=0;n<550;n++){
   const d=Math.atan2(Math.sin(yaw-ride.yaw),Math.cos(yaw-ride.yaw));
   if(Math.abs(d)<1e-6)break;
   ride.setIntent(0,Math.max(-1,Math.min(1,d*120)));ride.update(1/120);
  }
  for(let n=0;n<850&&ride.cushions.length<=i;n++){
   ride.setIntent(1,0);ride.update(1/120);
  }
  assert.equal(ride.cushions.length,i+1);
  render();
  if(i===0){
   assert.notEqual(light.material.color.getHex(),color);
   for(let n=0;n<40;n++)ride.update(1/120);
   assert.deepEqual(ride.cushions,[0]);
  }
 }
 assert.equal(ride.practiceState,'rainbow');
 controls.sync();
 const retry=find('[data-bumper-again]');
 assert.equal(retry.hidden,false);
 retry.emit('click');assert.deepEqual(ride.cushions,[]);
 find('[data-bumper-free]').emit('click');render();
 assert.equal(light.visible,false);
 assert.equal(ride.practiceState,'free');
});

test('assisted first lap catches six stars, then alternating lanes reward deliberate steering',t=>{
 const ride=seated(KartRaceRide,KART_ACTIVITY);
 ride.restart('practice');ride.setAssistance(true);
 for(let i=0;i<6000&&ride.practiceLaps===0;i++){ride.setIntent(1,0);ride.update(1/120);}
 assert.equal(ride.bestStars,track.gates);
 assert.equal(ride.practiceLaps,1);assert.equal(ride.stars,0);assert.equal(ride.raceTime,0);
 const view=buildKartView(KART_ROOM);t.after(()=>view.dispose());
 const star=view.root.getObjectByName('kart.lane-star');
 for(let i=1;i<=track.gates;i++){
  view.setKartFrame(ride.sample());assert.ok(star.visible);
  const current=kartTrackPoint(i*track.length/track.gates),lane=ride.starLane;
  assert.equal(Math.sign(lane),i%2?1:-1);
  const point=(d,shift)=>({
   x:current.x+d*Math.sin(current.yaw)-shift*Math.cos(current.yaw),
   z:current.z+d*Math.cos(current.yaw)+shift*Math.sin(current.yaw),
  });
  const p=point(0,lane);
  assert.ok(Math.hypot(star.position.x-p.x,star.position.z-p.z)<1e-7);
  const chosen=i===2?-lane:lane;
  ride.passGate(point(-.05,chosen),point(.05,chosen));
  if(i===2){assert.equal(ride.stars,1);assert.equal(ride.starCombo,0);}
  if(i===4)assert.equal(ride.starCombo,2);
 }
 assert.equal(ride.practiceLaps,2);assert.equal(ride.bestStars,6);
 ride.restart('challenge');
 view.setKartFrame(ride.sample());
 assert.equal(star.visible,false);assert.equal(ride.raceState,'countdown');
});
