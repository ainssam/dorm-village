import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from 'three';
import {bumperDom} from './helpers/bumper-dom.mjs';
import {createRidePlayModel} from '../dist/amusement/ride-play-model.js';
import {mountRidePlay} from '../dist/amusement/ride-play.js';
import {CarouselRide,VikingRide} from '../dist/amusement/ride.js';
import {CoasterRide} from '../dist/amusement/coaster-ride.js';
import {mountCoasterControls} from '../dist/amusement/coaster-controls.js';

const origin={x:0,y:.05,z:0,yaw:0};
function board(kind,reduced=false){
 const Driver={carousel:CarouselRide,viking:VikingRide,coaster:CoasterRide}[kind];
 const ride=new Driver({exit:origin},origin);
 ride.setReduced(reduced);
 return ride;
}
function runUntil(ride,fn,sync=()=>{}){
 for(let i=0;i<4200&&!fn();i++){
  ride.update(1/60);sync();
 }
 assert.ok(fn(),'ride reached requested state');
}
const seated=r=>runUntil(r,()=>r.phase==='active');

test('carousel waits for boarding, awards once at 3/5, then changes both sequence and tempo',()=>{
 const ride=board('carousel');
 let wins=0;
 const m=createRidePlayModel({kind:'carousel',ride,onWin:()=>++wins===1}),s=m.state;
 assert.ok(m.start());
 assert.equal(s.phase,'waiting');
 assert.equal(m.hit(),false);
 seated(ride);m.sync();
 const order=s.ribbons,period=s.times[1]-s.times[0];
 for(let i=0;i<5;i++){
  runUntil(ride,()=>s.until<=0,m.sync);
  assert.ok(m.hit(i<3?s.target:1-s.target));
  assert.equal(m.hit(),false);
 }
 assert.equal(wins,1);assert.equal(s.hits,3);assert.equal(s.best,3);
 assert.equal(s.won,true);assert.equal(s.unlocked,true);
 assert.ok(m.start(true));assert.notDeepEqual(order,s.ribbons);
 assert.ok(period>s.times[1]-s.times[0]);
 runUntil(ride,()=>s.phase==='result',m.sync);
 assert.equal(s.won,false);assert.equal(s.best,3);assert.equal(wins,1);
 assert.equal(ride.phase,'active','missing every note leaves free riding intact');
});

test('Viking rising and falling catches coincide with the actual boat, including first ramp',()=>{
 const ride=board('viking');seated(ride);
 const m=createRidePlayModel({kind:'viking',ride}),s=m.state;
 for(const hard of [false,true]){
  assert.ok(m.start(hard));
  for(let i=0;i<4;i++){
   runUntil(ride,()=>s.until<=0,m.sync);
   if(s.low)assert.ok(Math.abs(ride.angle)<.02);
   else assert.ok(Math.abs(ride.speed)<.025);
   assert.ok(m.hit());
  }
  assert.equal(s.phase,'result');assert.equal(s.chain,4);
  assert.deepEqual(s.marks,['perfect','perfect','perfect','perfect']);
 }
});

test('coaster waits for real departure, freezes on pause and queues a late retry for the next lap',()=>{
 const ride=board('coaster');seated(ride);
 let wins=0;
 const m=createRidePlayModel({kind:'coaster',ride,onWin:()=>{wins++;}}),s=m.state;
 assert.ok(m.start());assert.equal(s.phase,'waiting');
 assert.equal(ride.state,'station');
 ride.startLap();
 runUntil(ride,()=>s.phase==='play',m.sync);
 assert.ok(m.hit());assert.equal(s.marks[0],'early');
 ride.pause();const until=s.until;
 for(let i=0;i<180;i++){ride.update(.05);m.sync();}
 assert.equal(s.until,until);assert.equal(m.hit(),false);
 ride.resume();
 for(let i=0;i<2;i++){
  runUntil(ride,()=>s.until<=0,m.sync);
  assert.ok(m.hit());
 }
 assert.equal(s.hits,2);assert.equal(wins,1);
 runUntil(ride,()=>ride.lapTime>37,m.sync);
 assert.ok(m.start());assert.equal(s.phase,'waiting');
 runUntil(ride,()=>ride.state==='station',m.sync);
 assert.equal(s.phase,'waiting');
 ride.startLap();runUntil(ride,()=>ride.state==='lap',m.sync);
 assert.equal(s.phase,'play');
 ride.requestExit();m.sync();assert.equal(m.hit(),false);
 assert.equal(wins,1);
});

test('reduced-motion Viking can play without chasing a moving boat or a countdown',()=>{
 const ride=board('viking',true);seated(ride);
 const game=createRidePlayModel({kind:'viking',ride});game.start();
 for(let i=0;i<4;i++){
  for(let j=0;j<160;j++){ride.update(.05);game.sync();}
  assert.equal(ride.angle,0);
  assert.ok(game.hit());
 }
 assert.equal(game.state.won,true);
});

test('native coaster controls share input ownership with the shutter; captures only requested frames',t=>{
 const {stage,find,restore}=bumperDom();t.after(restore);
 const ride=board('coaster');seated(ride);
 const brake=mountCoasterControls({stage,ride});t.after(()=>brake.dispose());
 const player=new Group(),game=mountRidePlay({stage,kind:'coaster',player,ride});
 t.after(()=>game.dispose());
 const frames=[],canvas={width:800,height:500};
 for(const card of stage.querySelectorAll('canvas'))card.getContext=()=>({drawImage:source=>frames.push(source)});
 const join=find('.rp-join');
 join.emit('pointerdown');join.focus();join.emit('click');
 assert.equal(ride.paused,false);
 assert.equal(player.children.length,1);
 find('[data-coaster-control]').emit('click');
 runUntil(ride,()=>ride.lapTime>=2.3,game.sync);
 const shutter=find('.rp-tap');
 shutter.emit('pointerdown');shutter.emit('click');
 assert.equal(ride.paused,false);
 game.afterRender(canvas);game.afterRender(canvas);
 assert.deepEqual(frames,[canvas]);
 find('.rp-close').emit('click');
 assert.equal(player.children.length,0);
 assert.equal(ride.state,'lap');
 game.dispose();game.sync();
 assert.equal(find('.rp-panel'),null);
});

test('free rides remain opt-in and a modal, exit or stale control cannot award a prize',t=>{
 const {stage,find,restore}=bumperDom();t.after(restore);
 const ride=board('carousel');seated(ride);
 let allowed=true,wins=0;const player=new Group();
 const game=mountRidePlay({stage,kind:'carousel',player,ride,isAllowed:()=>allowed,onWin:()=>wins++});
 for(let i=0;i<300;i++){ride.update(.05);game.sync();}
 assert.equal(player.children.length,0);assert.equal(game.element.dataset.phase,'idle');
 find('.rp-join').emit('click');
 const button=find('.rp-tap');allowed=false;game.sync();button.emit('pointerdown');
 assert.equal(game.element.hidden,true);
 allowed=true;ride.requestExit();game.sync();game.dispose();button.emit('pointerdown');
 assert.equal(wins,0);assert.equal(player.children.length,0);
});
