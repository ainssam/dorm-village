import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ROOMS} from '../dist/world/rooms.js';
import {newParade,advanceParade,trailPoint,palStore} from '../dist/village/parade-model.js';
import {walkingRoute,nextTurn,walkAxes} from '../dist/village/walking-route.js';
import {lineClear} from '../dist/interactions.js';
import {RADIUS} from '../dist/physics.js';
import {createAutoPlay,outings} from '../dist/village/auto-play.js';
import {roomTracks,gestureSound,poseSound} from '../dist/audio/room-music.js';
import {EFFECTS} from '../dist/audio/village-effects.js';
import {MUSIC_TRACKS,createGameAudio} from '../dist/audio/game-audio.js';
import {suggestedMotion} from '../dist/doreumi-motion-menu.js';

const park=ROOMS.playground;
const origin={x:0,z:4.05};
const catalog=JSON.parse(await readFile('dist/characters/doreumi/motions/index.json')).motions;
const motionIds=new Set(catalog.map(m=>m.id));

test('every room has a real track, suggested pose and sound',async()=>{
 assert.deepEqual(Object.keys(roomTracks).sort(),Object.keys(ROOMS).sort());
 assert.equal(new Set(['bakeryCafe','sportsField','schoolGym','amusementIsland','villageHarbor'].map(s=>roomTracks[s])).size,5);
 for(const [room,id] of Object.entries(roomTracks)){
  assert.ok(MUSIC_TRACKS.some(t=>t.id===id));assert.ok(motionIds.has(suggestedMotion(room)));
 }
 for(const id of new Set(Object.values(roomTracks))){
  assert.ok((await readFile('dist/audio/music/'+id+'.mp3')).length>100000);
 }
 for(const id of motionIds)assert.ok(EFFECTS.includes(gestureSound(id)),id);
 assert.equal(poseSound({kind:'carousel'}),'carousel');
 assert.ok(catalog.filter(m=>m.category==='춤추기').length>=9);
});

test('a returning player can keep effects while music stays muted',async()=>{
 let raw='{"enabled":true}';
 const storage={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
 const a=createGameAudio({storage,Audio:null});
 await a.setLevels({music:0,effects:.4});
 const b=createGameAudio({storage,Audio:null});
 assert.equal(b.snapshot().music,0);assert.equal(b.snapshot().effects,.4);
 assert.equal(b.snapshot().enabled,true);assert.equal(b.effect('cafe'),false);
 await b.setEnabled(false);assert.equal(b.snapshot().playing,null);
 a.dispose();b.dispose();
});

test('all three chick outings are reachable, respect color order, and finish once',()=>{
 for(const level of [0,1,2]){
  const run=newParade(park,origin,level,()=>.72);
  assert.equal(run.birds.length,level===2?5:3);
  if(level)assert.equal(advanceParade(run,run.birds[run.order[1]],park,.02,true),null);
  let p=origin;
  for(const shade of run.order){
   const next=run.birds[shade];
   assert.ok(walkingRoute(park,p,next).length);
   assert.equal(advanceParade(run,next,park,.03,true),shade);
   assert.equal(advanceParade(run,next,park,.03,true),null);
   p=next;
  }
  assert.deepEqual(run.found,run.order);
 }
});

test('guide does not skip the only clear first step past the playground corner',()=>{
 const here={x:-3.869,z:2.9205269},goal={x:2.9,z:.5};
 const route=walkingRoute(park,here,goal);
 assert.equal(lineClear(park,here,goal,RADIUS),false);
 const bend=nextTurn(park,here,route);
 assert.ok(bend.z>here.z);assert.ok(lineClear(park,here,bend,RADIUS));
 const axes=walkAxes({matrixWorld:{elements:{8:0,10:1}}},here,bend);
 assert.ok(axes.z<0&&Math.abs(axes.x)<1e-6);
 assert.equal(trailPoint([{x:0,z:0},{x:1,z:0},{x:1,z:1}],1.5).z,.5);
});

test('pals and best times persist once, respect read-only mode and preserve bad data until reset',()=>{
 let raw=null,allowed=true;
 const open=()=>palStore({getItem:()=>raw,setItem:(_,v)=>{raw=v;},removeItem:()=>{raw=null;}},()=>allowed);
 const state=open();assert.equal(state.select('moon'),false);
 assert.ok(state.earn('chick'));assert.equal(state.earn('chick'),false);
 assert.ok(state.score(1,50));assert.equal(state.score(1,63),false);
 assert.ok(state.earn('moon'));assert.ok(state.select('chick'));assert.equal(open().read().walking,'chick');
 assert.equal(open().read().best[1],50);allowed=false;assert.equal(state.select(null),false);
 allowed=true;raw='{';const broken=open();assert.equal(broken.earn('sky'),false);assert.equal(raw,'{');
 assert.ok(broken.clear());assert.equal(raw,null);assert.deepEqual(broken.read().friends,[]);
});

test('auto play only uses passive seats and known performances, including both carousel seats',()=>{
 const seats=[];
 for(const step of outings){
  if(step.motions){for(const id of step.motions)assert.ok(motionIds.has(id));continue;}
  const target=ROOMS[step.room].interactables.find(i=>i.id===step.id);
  assert.equal(target.type,'pose');assert.ok(!target.harvestNodeId&&!target.bookId);
  if(target.kind==='carousel')seats.push(step.seat);
 }
 assert.deepEqual(seats,['horse','carriage']);
});

test('manual takeover ignores a pending trip and does not start a late dance',async t=>{
 const oldDoc=globalThis.document,oldWin=globalThis.window;
 const banner={querySelector:()=>({}),remove(){}},button={setAttribute(){}};
 globalThis.window=new EventTarget();globalThis.document={createElement:()=>banner};
 t.after(()=>{globalThis.document=oldDoc;globalThis.window=oldWin;});
 let resolve,valid,room='courtyard',paused=false;
 const position={x:0,y:.05,z:5.2},camera={matrixWorld:{elements:{8:0,10:1}}};
 const a=createAutoPlay({stage:{append(){},setAttribute(){},removeAttribute(){}},button,
  view:()=>({room,paused,position,camera}),travel:()=>new Promise(r=>{resolve=r;}),prepare:()=>true,stopWalking(){},
  cancelMotion(){},async perform(id,check){valid=check;return true;}});
 button.onclick();assert.equal(a.snapshot().step,'travel');a.stop(true);resolve(true);await Promise.resolve();
 assert.equal(a.snapshot(),null);
 room='bakeryCafe';button.onclick();
 assert.ok(a.tick(1.3).z>0,'leave the doorway before holding the cup');
 assert.equal(valid,undefined);position.z=2;
 a.tick(.02);assert.ok(valid());a.stop(true);assert.equal(valid(),false);
 room='schoolGym';button.onclick();paused=true;a.tick(20);assert.equal(a.snapshot().step,'walking');
 paused=false;a.tick(1.4);assert.ok(valid());
 window.dispatchEvent(Object.assign(new Event('keydown'),{code:'ArrowRight'}));
 assert.equal(valid(),false);assert.equal(a.tick(.2),null);a.dispose();
});
