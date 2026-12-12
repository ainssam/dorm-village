import test from 'node:test';
import assert from 'node:assert/strict';
import {createTreadmillModel} from '../dist/gym/treadmill-model.js';

function advance(model,seconds){
 for(let n=0;n<Math.round(seconds*10);n++)model.update(.1);
 return model.snapshot();
}

test('three-stage walk changes pace on visible time, accepts adjustments, and settles with an accurate result',()=>{
 const m=createTreadmillModel({mode:'trail'});
 assert.equal(m.start().targetSpeed,.6);
 m.setInput({effortSpeed:.55});
 const brisk=advance(m,10);
 assert.equal(brisk.trailIndex,1);
 assert.equal(brisk.targetSpeed,.95);
 assert.equal(brisk.matchedSeconds,10);
 assert.equal(brisk.matched,false);
 m.setInput({faster:true});
 const paused=m.pause();
 assert.deepEqual(advance(m,10),paused);
 m.resume();
 assert.equal(advance(m,2).effortSpeed,.55);
 m.setInput({effortSpeed:.95});
 const calm=advance(m,8);
 assert.equal(calm.trailIndex,2);
 assert.equal(calm.targetSpeed,.5);
 assert.equal(calm.matchedSeconds,18);
 assert.equal(calm.beltSpeed,.95,'speed changes continuously through the stage boundary');
 m.setInput({effortSpeed:.5});
 const end=advance(m,11);
 assert.equal(end.completed,true);
 assert.equal(end.matchedSeconds,28);
 assert.equal(end.beltSpeed,0);
 const retry=m.continueSet();
 assert.equal(retry.trailIndex,0);
 assert.equal(retry.matchedSeconds,0);
 assert.equal(retry.beltDistance,end.beltDistance);
 assert.equal(retry.gaitDistance,0);
});

test('walking without adjustments still finishes and changing modes restores the chosen pace',()=>{
 const m=createTreadmillModel({targetSpeed:.75});
 m.ready();
 m.setMode('trail');
 m.continueSet();
 const end=advance(m,31);
 assert.equal(end.completed,true);
 assert.equal(end.matchedSeconds,0);
 const automatic=m.setMode('easy');
 assert.equal(automatic.targetSpeed,.75);
 assert.equal(automatic.beltDistance,end.beltDistance);
 m.continueSet();
 const active=advance(m,12);
 assert.equal(active.effortSpeed,.75);
 assert.equal(active.trailIndex,null);
 m.stop();
 assert.equal(advance(m,1).completed,false);
 const manual=m.continueSet({mode:'standard',targetSpeed:.85});
 m.setInput({effortSpeed:.85});
 const steady=advance(m,22);
 assert.equal(steady.targetSpeed,manual.targetSpeed);
 assert.equal(steady.paceScore,100);
});

test('phone framing keeps the belt in view and opens back up to show the boarding aisle',async()=>{
 const {fitGymCamera}=await import('../dist/gym/session.js');
 const {OrthographicCamera,Group,Vector3}=await import('three');
 const camera=new OrthographicCamera(),machine=new Group(),viewport={width:304,height:365};
 machine.position.set(-1.5,0,10);
 machine.rotation.y=Math.PI;
 const framed=(x,y,z)=>{
  const p=machine.localToWorld(new Vector3(x,y,z)).project(camera);
  assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1&&Math.abs(p.z)<1);
 };
 fitGymCamera(camera,machine,viewport,{closeUp:true});
 const closeWidth=camera.right-camera.left;
 for(const x of [-1,1])for(const y of [0,2.1])for(const z of [-1.7,1.7])framed(x,y,z);
 fitGymCamera(camera,machine,viewport);
 assert.ok(camera.right-camera.left>closeWidth*1.4);
 framed(0,0,-4);
 framed(0,2,-4);
});
