import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createCampViewModes} from '../dist/plaza/camp-view-modes.js';
import {CAMP_CHAIRS} from '../dist/plaza/tent-layout.js';
import {createOceanView} from '../dist/plaza/ocean-view.js';

const chair=CAMP_CHAIRS.find(c=>c.seaView);
function setup(reduced=false){
 const scene=new T.Scene(),source=new T.OrthographicCamera(-15,15,10,-10,.1,400);
 source.position.set(-17,14,37);source.lookAt(-18,0,25);
 scene.background=new T.Color('#54777b');
 let mood='day';
 const camp=createCampViewModes({sourceCamera:source,getMood:()=>mood,reduced});
 const seat={roomId:'courtyard',position:chair.anchor,activity:chair,activityState:'active',scene};
 const enter=()=>camp.update(seat);
 const draw=()=>camp.render(scene,()=>scene.getObjectByName('plaza.ocean.water').material);
 const tick=n=>{for(let i=0;i<n;i++)camp.tick(.05);};
 camp.fit(390,844);
 return {camp,source,scene,seat,enter,draw,tick,setMood:value=>{mood=value;}};
}

test('outdoor seating opens on water immediately and never turns the source camera or changes the other seat',()=>{
 const {camp,source,scene,enter,draw,tick,seat}=setup(),before=source.clone();
 assert.equal(chair.label,'바다 보며 쉬기');
 assert.match(CAMP_CHAIRS.find(c=>!c.seaView).label,/텐트/);
 enter();
 assert.equal(camp.mode,'beach');assert.equal(camp.seascape,'live');
 assert.ok(camp.snapshot().duration<=1);
 const visible=()=>{const h=draw().uniforms.uHorizon.value;assert.ok(h>.45&&h<.68,'sky and water are both in frame');};
 visible();tick(8);visible();camp.fit(1000,560);visible();
 assert.equal(scene.getObjectByName('plaza.ocean-view'),undefined);
 camp.update({...seat,activityState:'exiting'});
 assert.equal(camp.blocksMovement,true);tick(8);
 assert.equal(camp.active,false);assert.equal(camp.blocksMovement,false);
 assert.ok(source.position.equals(before.position)&&source.quaternion.equals(before.quaternion));
 assert.ok(source.projectionMatrix.equals(before.projectionMatrix));
 camp.dispose();
});

test('four seascapes reuse the same sky, water and sailboat and live follows the latest village mood',()=>{
 const {camp,draw,enter,tick,setMood}=setup();
 enter();tick(24);
 const material=draw(),u=material.uniforms;
 assert.equal(camp.setSeascape('rain'),true);
 tick(5);assert.ok(u.uRain.value>0&&u.uRain.value<1);
 tick(20);assert.equal(u.uRain.value,1);
 setMood('morning');draw();assert.equal(camp.snapshot().seaCue.mood,'rain');
 for(const [mode,mood] of [['sunset','sunset'],['night','night'],['live','morning']]){
  assert.equal(camp.setSeascape(mode),true);tick(20);
  assert.equal(draw(),material);
  const s=camp.snapshot().seaCue;
  assert.equal(s.mood,mood);assert.equal(s.rain,0);assert.equal(s.seascape,mode);
  assert.equal(s.drawCalls,3);assert.equal(s.renderTargets,0);assert.equal(s.textures,0);
  assert.equal(u.uNight.value,Number(mode==='night'));
  assert.equal(u.uEvening.value,Number(mode==='sunset'));
 }
 assert.equal(camp.setSeascape('constructor'),false);assert.equal(camp.seascape,'live');
 let disposed=0;material.addEventListener('dispose',()=>disposed++);
 camp.dispose();camp.dispose();assert.equal(disposed,1);
 assert.equal(camp.setSeascape('night'),false);
});

test('pause and reduced motion freeze rain and boat time; the world is restored even on a draw error',()=>{
 const {camp,draw,enter,seat,scene,tick}=setup(true);
 camp.setSeascape('rain');enter();tick(30);
 const material=draw(),bg=scene.background;
 assert.equal(material.uniforms.uRain.value,1);
 assert.equal(camp.snapshot().seaCue.time,0);
 camp.setSeascape('night');assert.equal(material.uniforms.uNight.value,1);
 assert.throws(()=>camp.render(scene,()=>{throw Error('interrupted');}),/interrupted/);
 assert.equal(scene.background,bg);assert.equal(scene.children.length,0);
 camp.update({...seat,activity:null});assert.equal(camp.active,false);
 enter();assert.equal(camp.snapshot().seaCue.mood,'night');
 camp.dispose();
 const active=setup();active.enter();active.tick(6);
 const stationary=active.camp.snapshot().seaCue;
 active.camp.update({...active.seat,paused:true});active.tick(16);
 assert.deepEqual(active.camp.snapshot().seaCue,stationary);
 active.camp.dispose();
});

test('ordinary flight and travel ocean materials never enable chair-only weather',()=>{
 const view=createOceanView({mood:'day'});
 view.update(.05,{seascape:'rain'});
 assert.equal(view.snapshot().mood,'day');
 for(const mesh of view.root.children){
  assert.equal(mesh.material.defines.CAMP_SEA,undefined);
  assert.equal(mesh.material.uniforms.uRain,undefined);
 }
 view.dispose();
});
