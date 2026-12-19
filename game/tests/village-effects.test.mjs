import test from 'node:test';
import assert from 'node:assert/strict';
import {EFFECTS,playVillageEffect} from '../dist/audio/village-effects.js';

function soundDesk(){
 const nodes=[],sources=[],buffers=[];
 function param(){
  const events=[];
  return {events,setValueAtTime:(v,t)=>events.push([v,t]),
   linearRampToValueAtTime:(v,t)=>events.push([v,t]),
   exponentialRampToValueAtTime:(v,t)=>events.push([v,t])};
 }
 function node(fields={}){
  const n={...fields,links:[],disconnects:0,connect(to){this.links.push(to);},disconnect(){this.disconnects++;}};
  nodes.push(n);
  return n;
 }
 function source(fields={}){
  const n=node({...fields,start(t){this.at=t;},stop(t){this.end=t??0;}});
  sources.push(n);
  return n;
 }
 const output={};
 const context={state:'running',currentTime:13,sampleRate:48000,destination:{},
  createGain:()=>node({gain:param()}),createOscillator:()=>source({frequency:param()}),
  createBiquadFilter:()=>node({Q:{},frequency:param()}),createBufferSource:()=>source(),
  createBuffer(channels,length,rate){
   const data=new Float32Array(length);
   const buffer={getChannelData:()=>data,duration:length/rate,channels};
   buffers.push(buffer);return buffer;
  }
 };
 return {context,output,nodes,sources,buffers};
}

test('all 23 village cues have distinct, short envelopes routed only to the supplied output',()=>{
 assert.deepEqual(EFFECTS,'jump land wave cheer stretch dance think bow swing slide carousel coaster viking bumper kart bed page cafe gym goal star stop start'.split(' '));
 assert.ok(Object.isFrozen(EFFECTS));
 const signatures=new Set();
 for(const id of EFFECTS){
  const {context,output,nodes,sources}=soundDesk();
  assert.equal(playVillageEffect(context,output,id),true,id);
  assert.ok(sources.length>0&&sources.length<=6,id);
  const parts=[];
  for(const source of sources){
   assert.ok(source.at>=context.currentTime&&source.end>source.at&&source.end<context.currentTime+1,id);
   const filter=source.buffer?source.links[0]:null;
   if(filter){
    assert.equal(filter.type,'bandpass');
    assert.ok(source.buffer.duration>=source.end-source.at);
   }
   const gain=(filter||source).links[0];
   assert.equal(gain.links[0],output);
   const envelope=gain.gain.events;
   assert.equal(envelope[0][0],.0001);assert.equal(envelope.at(-1)[0],.0001);
   assert.ok(envelope[1][0]>.001&&envelope[1][0]<=.12,id);
   for(let i=1;i<envelope.length;i++)assert.ok(envelope[i][1]>envelope[i-1][1]&&envelope[i][1]<source.end,id);
   const pitch=(filter||source).frequency.events;
   assert.ok(pitch.every(([hz,t])=>hz>0&&hz<context.sampleRate/2&&t>=source.at&&t<=source.end));
   parts.push([source.type,source.at,pitch,envelope]);
  }
  signatures.add(JSON.stringify(parts));
  for(const n of nodes)assert.equal(n.links.length,1);
  for(const source of sources){source.onended();assert.equal(source.onended,null);}
  assert.ok(nodes.every(n=>n.disconnects===1),id);
 }
 assert.equal(signatures.size,EFFECTS.length);
});

test('page rustles reuse one short mono buffer per context and finish independently',()=>{
 for(let i=0;i<2;i++){
  const {context,output,sources,buffers}=soundDesk();
  playVillageEffect(context,output,'page');playVillageEffect(context,output,'swing');
  const brushes=sources.filter(s=>s.buffer);
  assert.equal(buffers.length,1);assert.equal(buffers[0].channels,1);
  assert.equal(brushes.length,4);
  assert.ok(brushes.every(s=>s.buffer===buffers[0]));
  brushes[0].onended();
  assert.equal(brushes[0].disconnects,1);
  assert.equal(brushes[1].disconnects,0);
  assert.notEqual(brushes[0].links[0],brushes[1].links[0]);
 }
});

test('minimal audio engines can still play the full set without noise nodes or linear ramps',()=>{
 const {context,output,sources}=soundDesk();
 delete context.createBiquadFilter;
 const gain=context.createGain;
 context.createGain=()=>{const node=gain();delete node.gain.linearRampToValueAtTime;return node;};
 for(const id of EFFECTS)assert.ok(playVillageEffect(context,output,id),id);
 assert.ok(sources.every(s=>s.frequency&&Number.isFinite(s.end)));
});

test('unsupported, suspended or invalid calls are silent and never wake the audio context',()=>{
 const {context,output,nodes}=soundDesk();
 for(const id of ['constructor','__proto__','unknown',null,['jump']])assert.equal(playVillageEffect(context,output,id),false);
 for(const c of [null,{}, {...context,state:'suspended'},{...context,state:'closed'},{...context,createOscillator:null}]){
  assert.equal(playVillageEffect(c,output,'jump'),false);
 }
 assert.equal(playVillageEffect(context,null,'jump'),false);
 assert.equal(nodes.length,0);
});

test('a failure halfway through a cue cancels scheduled voices and releases all private nodes',()=>{
 const {context,output,nodes,sources}=soundDesk();
 const gain=context.createGain;
 context.createGain=()=>{if(sources.length===3)throw Error('voice unavailable');return gain();};
 assert.equal(playVillageEffect(context,output,'goal'),false);
 assert.equal(sources.length,3);
 assert.ok(sources.every(s=>s.end===0&&s.onended===null));
 assert.ok(nodes.every(n=>n.disconnects===1));
});
