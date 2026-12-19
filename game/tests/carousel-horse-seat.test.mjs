import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createDormiPoser} from '../dist/dormi-poses.js';
import {ActivitySession} from '../dist/activities.js';
import {updateActivityRigs} from '../dist/activity-rigs.js';
import {buildAmusementView} from '../dist/amusement/view.js';
import {CAROUSEL as C,CAROUSEL_ACTIVITY as stop,AMUSEMENT_ROOM} from '../dist/amusement/layout.js';
import {carouselFrame} from '../dist/amusement/ride.js';

const point=p=>new THREE.Vector3(p.x,p.y,p.z);
function ride(seat='horse'){
 const session=new ActivitySession();
 assert(session.start({...stop,carouselSeat:seat},{...stop.exit,y:.05}));
 return session;
}
function advance(session,seconds,reduced=false){
 for(let i=0;i<Math.round(seconds*60);i++){session.update(1/60);session.sample(reduced);}
}
test('the original coach still boards in the same pose, while a separate saddle rises with the turn',()=>{
 const coach=ride('carriage'),pony=ride();
 advance(coach,C.mountDuration);advance(pony,C.mountDuration);
 assert.equal(coach.active.poseName,'seesaw');
 assert.deepEqual(coach.sample(),carouselFrame(0));
 assert.equal(pony.active.poseName,'carouselHorse');
 const first=pony.sample();assert(first.y>coach.sample().y+.35);
 advance(pony,3.1);
 assert(pony.sample().y>first.y+.06);
 assert.equal(pony.active.id,coach.active.id);
});
test('a horse rider follows the actual saddle through each quadrant and returns to the ground',async t=>{
 const view=buildAmusementView(AMUSEMENT_ROOM);
 t.after(()=>view.dispose());
 const session=ride(),horse=view.root.getObjectByName('amusement.carousel.horse.2');
 const b=fs.readFileSync(new URL('../dist/dormi.glb',import.meta.url));
 const avatar=(await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')).scene;
 const poser=createDormiPoser(avatar);
 advance(session,C.mountDuration);
 poser.setPose(session.active.poseName,1,0);
 const {seatContactY,anchors}=poser.getState();
 assert(Math.abs(anchors.leftFoot[0])>.34&&Math.abs(anchors.rightFoot[0])>.34);
 assert.equal(avatar.scale.x,1);
 let last=0;
 for(let i=0;i<34;i++){
  const p=session.sample();
  updateActivityRigs(view,session.active,p);
  const expected=horse.localToWorld(new THREE.Vector3(-.21,1.295,0));
  assert(point(p).add(new THREE.Vector3(0,seatContactY,0)).distanceTo(expected)<.012);
  const look=new THREE.Vector3(Math.sin(p.yaw),0,Math.cos(p.yaw));
  assert(look.dot(new THREE.Vector3(1,0,0).transformDirection(horse.matrixWorld))>.9999);
  assert(p.y+poser.getState().bounds.max[1]<3.08,'curl clears the canopy');
  assert(session.carousel.angle>=last);last=session.carousel.angle;
  advance(session,.55);
 }
 assert(last>Math.PI*2);
 session.requestExit();
 for(let i=0;i<2000&&session.active;i++)session.update(1/60);
 assert(!session.active);
 view.setCarouselAngle(0);
 assert.equal(horse.position.y,0);
});
test('horse boarding reverses from the current frame and quiet mode holds still',()=>{
 for(const seconds of [.2,1.7,3.4,4.1,4.9,5.6]){
  const session=ride();advance(session,seconds);
  const start=session.sample();
  session.requestExit();
  const reversed=session.sample();
  assert(point(start).distanceTo(point(reversed))<1e-8);
  assert.equal(start.yaw,reversed.yaw);
  advance(session,seconds+.2);
  assert(!session.active);
 }
 const quiet=ride();advance(quiet,C.mountDuration,true);
 const p=quiet.sample(true);advance(quiet,2,true);
 assert.deepEqual(quiet.sample(true),p);
 quiet.requestExit();advance(quiet,C.mountDuration+.1,true);assert(!quiet.active);
});
