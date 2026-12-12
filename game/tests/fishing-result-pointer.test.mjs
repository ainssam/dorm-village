import test from 'node:test';
import assert from 'node:assert/strict';
import {createFishingController,FISHING_BODY} from '../dist/fishing/controller.js';
import {initialFishingSave,catchFish} from '../dist/state/fishing.js';

class Node extends EventTarget {
 constructor(){super();this.nodes=new Map();this.style={setProperty(){}};this.classList={add(){},remove(){}};this.disabled=false;this.firstChild={textContent:''};}
 querySelector(s){if(!this.nodes.has(s))this.nodes.set(s,new Node());return this.nodes.get(s);}
 appendChild(n){this.child=n;return n;}
 remove(){} setAttribute(){} focus(){} setPointerCapture(){}
}
function event(type,props={}){const e=new Event(type,{cancelable:true});for(const[k,v]of Object.entries(props))Object.defineProperty(e,k,{value:v});return e;}
function fixture({failFirst=false}={}){
 const doc=new Node(),win=new Node(),stage=new Node();doc.hidden=false;doc.body=new Node();doc.createElement=()=>new Node();
 let progress={fishing:initialFishingSave()},saves=0,guides=0;
 const controller=createFishingController({
  doc,win,stage,
  ui:{toast(){},natureGuide(){assert.equal(controller.active,false);guides++;}},
  getView:()=>({root:{}}),getActors:()=>({}),getRoom:()=> 'courtyard',getProgress:()=>progress,
  transact:a=>{
   assert.equal(a.type,'CATCH_FISH');
   if(failFirst){failFirst=false;return false;}
   const next=catchFish(progress,a);assert.notEqual(next,progress);
   progress=next;saves++;return true;
  },
  createView:()=>({update(){},dispose(){}}),random:()=>.25
 });
 assert.equal(controller.open('sea'),true);const button=stage.child.querySelector('[data-fishing-main]');
 const down=()=>button.dispatchEvent(event('pointerdown',{button:0,isPrimary:true,pointerId:1,pointerType:'touch'}));
 const up=()=>{button.dispatchEvent(event('pointerup',{pointerId:1,pointerType:'touch'}));button.dispatchEvent(event('click',{detail:1,pointerId:1,pointerType:'touch'}));};
 const tickUntil=predicate=>{for(let n=0;n<2000&&!predicate();n++)controller.tick(.05);assert(predicate(),'simulation reached expected phase through normal ticks');};
 const cast=()=>{down();for(let n=0;n<12;n++)controller.tick(.05);up();tickUntil(()=>controller.snapshot().phase==='bite');down();};
 const catchWhileHeld=()=>{cast();let held=true;for(let n=0;n<1500&&controller.snapshot().phase!=='caught';n++){const s=controller.snapshot();if(s.phase==='reeling'){if(held&&s.tension>.66){up();held=false;}else if(!held&&s.tension<.27){down();held=true;}}controller.tick(.05);}assert.equal(controller.snapshot().phase,'caught');assert.equal(held,true);};
 return {controller,doc,button,down,up,cast,catchWhileHeld,tickUntil,
  find:name=>stage.child.querySelector('[data-fishing-'+name+']'),
  get guides(){return guides;},get saves(){return saves;}};
}

test('the reel meter grows with distance wound in and the result opens the guide once',()=>{
 const f=fixture();
 assert.match(FISHING_BODY,/data-fishing-distance-label>감은 거리/);
 assert.equal(f.find('guide').hidden,true);
 f.catchWhileHeld();f.up();f.controller.pause();
 assert.equal(f.find('distance').value,1);
 assert.equal(f.find('distance-label').hidden,true);
 assert.equal(f.find('pause').hidden,true);
 assert.equal(f.find('guide').hidden,false);
 assert.match(f.find('help').textContent,/첫 만남! 자연도감 1\/4.*캠핑장 남쪽 물가/);
 f.find('guide').dispatchEvent(event('click'));
 f.find('guide').dispatchEvent(event('click'));
 assert.equal(f.guides,1);
 assert.equal(f.saves,1);
});

test('a failed save does not celebrate discovery and a retry records the first encounter once',()=>{
 const f=fixture({failFirst:true});
 f.catchWhileHeld();f.up();
 assert.equal(f.find('guide').hidden,true);
 assert.doesNotMatch(f.find('help').textContent,/첫 만남|1\/4/);
 f.find('guide').dispatchEvent(event('click'));
 assert.equal(f.guides,0);
 assert.equal(f.saves,0);
 f.down();f.up();
 assert.match(f.find('help').textContent,/첫 만남! 자연도감 1\/4/);
 assert.equal(f.saves,1);
 f.down();f.up();
 assert.equal(f.find('guide').hidden,true);
 assert.equal(f.find('pause').hidden,false);
 f.catchWhileHeld();f.up();
 assert.doesNotMatch(f.find('help').textContent,/첫 만남/);
 assert.match(f.find('help').textContent,/자연도감 1\/4/);
 assert.equal(f.saves,2);
});

test('releasing the reel gesture after landing preserves the caught result; a fresh tap explicitly retries',()=>{
 const f=fixture();f.catchWhileHeld();assert.equal(f.saves,1);f.up();assert.equal(f.controller.snapshot().phase,'caught','the finishing gesture must not also start another cast');assert.match(f.button.textContent,/한 번 더/);assert.equal(f.saves,1);
 f.down();f.up();assert.equal(f.controller.snapshot().phase,'ready','a new tap on the result is an intentional retry');assert.equal(f.saves,1);
});

test('releasing an over-tight reel gesture preserves the escape explanation',()=>{
 const f=fixture();f.cast();f.tickUntil(()=>f.controller.snapshot().phase==='escaped');assert.equal(f.controller.snapshot().reason,'tension');f.up();assert.equal(f.controller.snapshot().phase,'escaped');assert.equal(f.saves,0);f.down();f.up();assert.equal(f.controller.snapshot().phase,'ready');
});

test('keyboard and assistive clicks can explicitly retry a preserved result',()=>{
 for(const input of ['keyboard','assistive']){const f=fixture();f.catchWhileHeld();f.up();if(input==='keyboard'){f.doc.dispatchEvent(event('keydown',{code:'Space',repeat:false}));f.doc.dispatchEvent(event('keyup',{code:'Space'}));}else f.button.dispatchEvent(event('click',{detail:0}));assert.equal(f.controller.snapshot().phase,'ready',input);assert.equal(f.saves,1);}
});
