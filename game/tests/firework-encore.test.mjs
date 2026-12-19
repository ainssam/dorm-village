import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createPlazaController} from '../dist/plaza/controller.js';
import {PLAZA} from '../dist/plaza/layout.js';
import {SHOW_DURATION,PROGRAM_COUNT,fireworkScore,SHOW_BPM} from '../dist/plaza/firework-score.js';
import {createFireworkPool,writeFireworks,QUALITY} from '../dist/plaza/night-model.js';
import {BURST_RATE,BURST_DURATION,BURST_PEAK,fillFireworkBurst,fireworkBurstCues,createFireworkAudio} from '../dist/plaza/firework-audio.js';

function rig(t,{seated=true,reduced=false}={}){
 class Node{
  constructor(){this.dataset={};this.style={};this.fields=new Map();}
  setAttribute(k,v){this[k]=v;}
  querySelector(name){if(!this.fields.has(name))this.fields.set(name,new Node());return this.fields.get(name);}
  focus(){}
  remove(){this.removed=true;}
 }
 const stage={clientWidth:390,clientHeight:844,appendChild(node){this.panel=node;},prepend(){}};
 const doc={hidden:false,createElement:()=>new Node()};
 const camera=new THREE.OrthographicCamera(-14,14,12,-12,.01,200);
 camera.position.set(5,8,-11);camera.lookAt(0,1,0);
 const view={root:new THREE.Group()},calls=[];
 const actor={state:'active',activity:PLAZA.seats[0]};
 const session=createPlazaController({
  doc,stage,reduced,getActors:()=>({player:{position:PLAZA.control.at}}),getView:()=>view,getRoom:()=>'courtyard',getCamera:()=>camera,getQuality:()=>'low',
  getActivity:()=>seated?actor:null,onSit:()=>assert.fail('existing seat should not be claimed twice'),
  onBusy:value=>calls.push(value?'enter':'exit'),onBurstStart:()=>calls.push('music'),
  getShowSource:()=>seated?{camera,activityId:actor.activity.id,forceCovered:true,
   getReturnCamera:()=>camera,getReturnViewport:()=>null,resumeFrom:()=>calls.push('resume'),dispose:()=>calls.push('dispose')}:null,
 });
 t.after(()=>session.dispose());
 session.setMuted(true);
 function until(check){
  for(let i=0;i<300&&!check(session.snapshot());i++)session.tick(.1);
  assert.ok(check(session.snapshot()),'show reached requested phase');
 }
 return {session,doc,view,calls,stage,until,actor};
}

test('encores share the same camera, sky and music clock, then restore the original seat once',t=>{
 const {session:c,until,calls,view,doc,stage}=rig(t);
 c.setRepeat(true);
 assert.equal(c.startFireworks(),true);
 assert.equal(c.startFireworks(),false);
 until(s=>!!s.fireworks);
 const cam=c.camera,sky=view.root.getObjectByName('plaza.show-sky-veil');
 assert.deepEqual(calls,['enter','music']);
 assert.equal(c.snapshot().fireworks.round,0);
 assert.equal(c.snapshot().audio.muted,true);
 for(let i=0;i<119;i++)c.tick(.045,{showDt:.201});
 const before=c.snapshot().fireworks;
 assert.ok(before.elapsed>23.9&&before.elapsed<24);
 const opacity=sky.material.uniforms.opacity.value;
 doc.hidden=true;c.tick(.045,{showDt:.25});doc.hidden=false;
 assert.deepEqual(c.snapshot().fireworks,before);
 c.tick(.045,{showDt:.201});
 const next=c.snapshot();
 assert.equal(next.fireworks.round,1);
 assert.ok(Math.abs(next.fireworks.elapsed-.12)<1e-8,'carry overshoot without drifting behind the piano');
 assert.notEqual(next.fireworks.edition,before.edition);
 assert.equal(next.coverOpacity,0);assert.equal(next.showCameraPhase,'active');
 assert.equal(next.busy,true);assert.equal(c.camera,cam);
 assert.equal(sky.material.uniforms.opacity.value,opacity);
 assert.deepEqual(calls,['enter','music']);
 c.stopFireworks();c.stopFireworks();
 assert.equal(c.snapshot().fireworks,null);assert.equal(c.snapshot().repeat,false);
 until(s=>!s.busy);
 assert.deepEqual(calls,['enter','music','exit','resume','dispose']);
 assert.equal(stage.panel.dataset.mode,'seat');
 assert.equal(c.snapshot().seatControls,true);
 c.dispose();assert.equal(view.root.children.length,0);
});

test('the repeat switch can finish the current 24-second performance without a forced exit',t=>{
 const {session:c,until,stage,calls}=rig(t,{seated:false,reduced:true});
 assert.ok(c.open());
 const press=id=>stage.panel.querySelector('[data-plaza-'+id+']').onclick();
 press('repeat');press('show');until(s=>!!s.fireworks);
 assert.equal(c.snapshot().repeat,true);press('repeat');
 assert.equal(c.snapshot().repeat,false);
 until(s=>s.fireworks?.elapsed>=23.85);
 assert.equal(c.snapshot().fireworks.round,0);
 until(s=>!s.busy);
 assert.equal(c.snapshot().fireworks,null);
 assert.deepEqual(calls,['enter','music','exit']);
 press('show');until(s=>!!s.fireworks);
 assert.equal(c.snapshot().fireworks.edition,1);
 press('show');until(s=>!s.busy);
 assert.equal(c.snapshot().showCameraPhase,'idle');
});

test('cancelling during camera entry never launches a show or starts music',t=>{
 const {session:c,calls,until}=rig(t);
 c.setRepeat(true);c.startFireworks();c.tick(.05);c.stopFireworks();
 until(s=>!s.busy);
 assert.ok(!calls.includes('music'));assert.equal(c.snapshot().repeat,false);
});

test('all scores stay on eighth notes, retain the three cameos, and fit the phone particle budget',()=>{
 assert.equal(SHOW_DURATION,24);
 const signatures=new Set(),shapes=new Set(),pool=createFireworkPool({plaza:PLAZA,quality:'low'});
 for(let i=0;i<PROGRAM_COUNT;i++){
  const cues=fireworkScore(i);
  signatures.add(cues.map(c=>c.kind+'-'+c.burstAt+'-'+c.palette).join());
  assert.deepEqual(cues.filter(c=>c.resident).map(c=>c.resident).sort(),['chinchilla','dormi','moa-playmate']);
  for(const mode of [false,true]){
   const audio=fireworkBurstCues(mode,i);
   for(let j=0;j<cues.length;j++){
    const c=cues[j];shapes.add(c.kind);
    assert.equal(audio[j].at,c.burstAt);
    assert.equal(c.at+c.rise,c.burstAt);
    assert.ok(Number.isInteger(c.burstAt*SHOW_BPM/30));
    assert.ok(c.burstAt<SHOW_DURATION-2);
    writeFireworks(pool,c.burstAt+1.18,{edition:i,compact:true,reduced:mode});
    if(c.resident)assert.equal(pool.stats.cameo,QUALITY.low.facePoints);
    assert.ok(pool.count>0);assert.equal(pool.overflow,0);
    if(mode)assert.equal(pool.rocketCount,0);
   }
  }
  writeFireworks(pool,24,{edition:i});assert.equal(pool.count,0);
 }
 assert.equal(signatures.size,PROGRAM_COUNT);
 for(const kind of ['planet','butterfly','flower','heart','star','ring'])assert.ok(shapes.has(kind));
});

test('different burst timbres are bounded and each strike plays only once, even after wrapping',()=>{
 const clips=Array.from({length:4},(_,voice)=>fillFireworkBurst(new Float32Array(Math.ceil(BURST_DURATION*BURST_RATE)),BURST_RATE,{voice}));
 for(const [i,clip] of clips.entries()){
  assert.equal(clip[0],0);assert.equal(clip.at(-1),0);
  assert.ok(clip.every(x=>Number.isFinite(x)&&Math.abs(x)<=BURST_PEAK+.00001));
  if(i)assert.ok(clip.some((x,j)=>x!==clips[0][j]));
 }
 const played=[];
 const context={
  currentTime:0,state:'running',
  createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)}),
  createGain:()=>({gain:{cancelScheduledValues(){},setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){}},connect(){},disconnect(){}}),
  createBufferSource:()=>({connect(){},disconnect(){},start(){played.push(this.buffer);this.onended();}}),
 };
 const fx=createFireworkAudio({context,output:{}});
 fx.settings({enabled:true,volume:.3});
 for(const edition of [0,1]){
  fx.update({elapsed:0,edition});
  for(const cue of fireworkScore(edition)){
   const event={elapsed:cue.burstAt,edition};
   fx.update(event);fx.update(event);
  }
 }
 assert.equal(played.length,fireworkScore(0).length*2);
 assert.equal(new Set(played).size,4);
 fx.dispose();
});
