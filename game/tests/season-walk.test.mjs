import {test} from 'node:test';
import assert from 'node:assert/strict';
import {completeWalk,initialWalk,kstDay,nextKeepsake,seasonFor,validateWalk,walkFor} from '../dist/village/season-walk.js';
import {KEEPSAKES,SEASON_ITEMS} from '../dist/village/keepsakes.js';
import {ACTIVITIES,DISCOVERIES} from '../dist/world/activities.js';
import {ROOMS,mapDestination} from '../dist/world/rooms.js';
import {ActivitySession} from '../dist/activities.js';
import {findInteraction} from '../dist/interactions.js';
import {canMove} from '../dist/physics.js';
import {reduceProgress} from '../dist/state/progress.js';
import {loadSave,commitSave} from '../dist/state/save.js';
import {calendarSeason} from '../dist/state/produce-season.js';

const dayOf=date=>kstDay(Date.parse(date+'T00:00:00+09:00'));
const start=dayOf('2026-12-12');
const finish=(walk,day,lane=0)=>completeWalk(walk,day,walkFor(day).stops[lane].moment);

test('a Korean midnight changes the walk and follows the calendar seasons even on leap years',()=>{
 assert.equal(kstDay(Date.parse('2026-12-11T14:59:59.999Z')),start-1);
 assert.equal(kstDay(new Date('2026-12-11T15:00:00Z')),start);
 assert.equal(kstDay(Date.parse('2026-12-12T14:59:59.999Z')),start);
 for(const year of [2026,2027,2028,2100]){
  for(const month of [3,6,9,12]){
   const midnight=Date.UTC(year,month-1,1)-9*3600000;
   assert.notEqual(seasonFor(kstDay(midnight-1)),seasonFor(kstDay(midnight)));
   for(const ms of [midnight-1,midnight,midnight+1]){
    assert.equal(seasonFor(kstDay(ms)),calendarSeason(new Date(ms)));
   }
  }
 }
});

test('twenty pairs of two distinct choices rotate without repeating either stop tomorrow',()=>{
 const pairs=new Set(),allStops=new Map(),stories=new Set();
 for(let day=start;day<start+366;day++){
  const walk=walkFor(day),next=walkFor(day+1);
  assert.deepEqual(walk,walkFor(day));
  assert.notEqual(walk.title,next.title);
  assert.ok(walk.text.length);
  assert.equal(walk.stops.length,2);
  assert.notEqual(walk.stops[0].roomId,walk.stops[1].roomId);
  assert.ok(walk.stops.every(s=>!next.stops.some(t=>s.moment===t.moment)));
  stories.add(walk.title);
  if(day<start+20)pairs.add(walk.stops.map(s=>s.activityId).join('/'));
  for(const s of walk.stops){
   assert.ok(s.label&&s.arrival&&s.memory);
   if(!allStops.has(s.activityId))allStops.set(s.activityId,new Set());
   allStops.get(s.activityId).add(s.memory);
  }
 }
 assert.equal(pairs.size,20);
 assert.equal(stories.size,28);
 assert.equal(allStops.size,9);
 for(const memories of allStops.values())assert.equal(memories.size,4);
});

test('every walk stop has one real interaction, a clear arrival point and a repeatable discovery',()=>{
 const tested=new Set(),session=new ActivitySession();
 for(let day=start;day<start+5;day++){
  for(const {roomId,activityId,moment} of walkFor(day).stops){
   if(tested.has(activityId))continue;
   const room=ROOMS[roomId],activity=ACTIVITIES[activityId];
   assert.ok(DISCOVERIES[moment]&&!DISCOVERIES[moment].retired);
   assert.equal(activity.discoveryId,moment);
   assert.equal(mapDestination(roomId).roomId,roomId);
   assert.deepEqual(Object.values(ROOMS).flatMap(r=>r.interactables.filter(t=>t.discoveryId===moment).map(t=>t.id)),[activityId]);
   assert.equal(canMove(room,activity.at.x,activity.at.z),true,activityId);
   assert.equal(findInteraction(room,activity.at)?.id,activityId);
   for(let i=0;i<2;i++){
    assert.equal(session.start(activity,{...activity.at,yaw:0}),true);
    assert.equal(session.claimDiscovery(),null);
    for(let tick=0;tick<160&&session.activeTime<2;tick++)session.update(.05);
    assert.equal(session.claimDiscovery(),moment);
    assert.equal(session.claimDiscovery(),null);
    session.cancel();
   }
   tested.add(activityId);
  }
 }
 assert.equal(tested.size,9);
});

test('either activity earns exactly one previewed souvenir, even across gaps and clock changes',()=>{
 const empty=initialWalk(),before=structuredClone(empty),today=walkFor(start);
 const first=finish(empty,start),other=finish(empty,start,1);
 assert.deepEqual(empty,before);
 assert.equal(first.itemId,nextKeepsake(empty,start));
 assert.equal(first.itemId,other.itemId);
 assert.notEqual(first.moment,other.moment);
 assert.deepEqual(first.memories,[{day:start,moment:today.stops[0].moment}]);
 assert.equal(completeWalk(empty,start,'flower-water'),empty);
 assert.equal(completeWalk(first,start,other.moment),first);
 assert.equal(nextKeepsake(first,start),first.itemId);
 assert.equal(finish(first,start-1),first);
 assert.equal(nextKeepsake(first,start-1),null);
 const later=finish(first,start+10);
 assert.deepEqual(later.earned,SEASON_ITEMS.winter.slice(0,2));
 assert.deepEqual(later.memories[0],first.memories[0]);
 assert.deepEqual(validateWalk(later),later);
});

test('completing the current season lets a visitor find missed seasons in turn without duplicates',()=>{
 let walk=initialWalk();
 for(let i=0;i<12;i++){
  const day=start+i,preview=nextKeepsake(walk,day);
  assert.ok(KEEPSAKES[preview]&&!walk.earned.includes(preview));
  walk=finish(walk,day,i%2);
  assert.equal(walk.itemId,preview);
  assert.equal(walk.earned.length,i+1);
  assert.equal(walk.earned[i],preview);
  assert.deepEqual(validateWalk(walk),walk);
 }
 assert.deepEqual(walk.earned.slice(0,3),SEASON_ITEMS.winter);
 assert.deepEqual(walk.earned.slice(3,6),[SEASON_ITEMS.spring[0],SEASON_ITEMS.summer[0],SEASON_ITEMS.autumn[0]]);
 const firstFinds=structuredClone(walk.memories),repeats=new Set();
 for(let i=12;i<15;i++){
  walk=finish(walk,start+i,1);
  assert.deepEqual(validateWalk(walk),walk);
  assert.deepEqual(walk.memories,firstFinds);
  assert.equal(walk.earned.length,12);
  repeats.add(walk.itemId);
 }
 assert.deepEqual(repeats,new Set(SEASON_ITEMS.winter));
});

test('a season change immediately offers the new season and keeps older finds',()=>{
 let walk=finish(initialWalk(),dayOf('2028-02-29'));
 walk=finish(walk,dayOf('2028-03-01'));
 walk=finish(walk,dayOf('2028-12-01'));
 assert.deepEqual(walk.earned,[SEASON_ITEMS.winter[0],SEASON_ITEMS.spring[0],SEASON_ITEMS.winter[1]]);
 assert.deepEqual(validateWalk(walk),walk);
});

test('only chronological, replayable first finds survive save validation',()=>{
 assert.deepEqual(validateWalk(undefined),initialWalk());
 const first=finish(initialWalk(),start),valid=finish(first,start+1);
 assert.deepEqual(validateWalk({...valid,extra:'ignored'}),valid);
 assert.notEqual(validateWalk(valid).memories[0],valid.memories[0]);
 for(const invalid of [null,[],{},false,{...initialWalk(),day:start},{...valid,earned:[first.itemId,first.itemId]},
  {...valid,itemId:'plant'},{...valid,moment:first.moment},{...valid,day:start},{...valid,memories:[]},
  {...valid,memories:[null,valid.memories[1]]},{...valid,memories:[...valid.memories].reverse()},
  {...valid,memories:[{day:start,moment:'bogus'},valid.memories[1]]},
  {...valid,memories:[first.memories[0],first.memories[0]]},{...valid,earned:['plant',valid.itemId]}]){
  assert.equal(validateWalk(invalid),null);
 }
 for(const invalidDay of [NaN,Infinity,1e12,null,-1,1.5,'20799']){
  assert.equal(completeWalk(first,invalidDay,first.moment),first);
  assert.equal(nextKeepsake(first,invalidDay),null);
  assert.equal(walkFor(invalidDay),null);
 }
});

test('real save round-trips keep a single first memory per piece even on already familiar walks',()=>{
 const records=new Map();
 const storage={getItem:key=>records.get(key)??null,setItem:(key,value)=>records.set(key,value)};
 let baseline=loadSave(storage);
 let state=baseline.state;
 // Already discovered before opening the seasonal journal.
 for(const activity of Object.values(ACTIVITIES)){
  if(activity.discoveryId)state=reduceProgress(state,{type:'DISCOVER',id:activity.discoveryId});
 }
 assert.deepEqual(state.walk,initialWalk());
 const originalMoments=[...state.discoveryIds];
 for(let i=0;i<16;i++){
  const day=start+i,stops=walkFor(day).stops;
  const visit=reduceProgress(state,{type:'DISCOVER',id:stops[0].moment},{day});
  const again=reduceProgress(visit,{type:'DISCOVER',id:stops[1].moment},{day});
  assert.equal(again.walk,visit.walk);
  assert.equal(again.walk.day,day);
  const committed=commitSave(storage,again,baseline);
  assert.equal(committed.status,'saved');
  baseline=loadSave(storage);
  assert.equal(baseline.status,'loaded');
  state=baseline.state;
  assert.deepEqual(state.discoveryIds,originalMoments);
  assert.deepEqual(state.walk,visit.walk);
  assert.equal(state.ownedItemIds.filter(id=>id===state.walk.itemId).length,1);
 }
 assert.equal(state.walk.memories.length,12);
 assert.deepEqual(state.walk.memories[0],{day:start,moment:walkFor(start).stops[0].moment});
});
