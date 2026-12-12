import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {memoryAlbum,memoryCards,memoryNotice} from '../dist/village/memory-cards.js';
import {parkStart,GUIDE_STARTS} from '../dist/play-guide.js';
import {ROOMS} from '../dist/world/rooms.js';
import {findInteraction} from '../dist/interactions.js';
import {canMove} from '../dist/physics.js';

test('saved moments pair up in either order, with no new save fields or duplicate rewards',()=>{
 for(const found of [['pond-sky','cloud-swing'],['cloud-swing','pond-sky']]){
  Object.freeze(found);
  const before=found.slice(0,1);
  assert.equal(memoryCards(before).next.missing[0].moment,found[1]);
  assert.match(memoryNotice(before,found),/그림엽서/);
  assert.equal(memoryNotice(found,found),'');
  assert.equal(memoryCards(found).drawn.length,1);
  assert.equal(memoryCards(found).drawn[0].id,'breeze');
  assert.doesNotMatch(memoryAlbum(memoryCards(found)),/data-memory-stop="park.bench"/);
 }
 assert.equal(memoryNotice([],['school-balance']),'');
 assert.equal(memoryCards(['chalk-star','cloud-slide']).next.id,'friends');
});

test('walk buttons select real unobstructed activities and reveal every illustrated letter',()=>{
 const found=[];
 while(memoryCards(found).next){
  const {next}=memoryCards(found);
  for(const stop of next.missing){
   const room=ROOMS[stop.roomId],target=room.interactables.find(t=>t.id===stop.activityId);
   assert.equal(target.discoveryId,stop.moment);
   assert.ok(canMove(room,target.at.x,target.at.z));
   assert.equal(findInteraction(room,target.at)?.id,stop.activityId);
   found.push(stop.moment);
  }
  assert.match(readFileSync('dist/village/cards/'+next.id+'.svg','utf8'),/<svg /);
  assert.ok(found.length<=6);
 }
 const cards=memoryCards(found);
 assert.deepEqual(cards.drawn.map(c=>c.id),['starlight','friends','breeze']);
 assert.doesNotMatch(memoryAlbum(cards),/data-memory-stop/);
});

test('guided starts respect already picked beds, with default map arrivals unchanged',()=>{
 assert.equal(parkStart().activityId,'park.flowers');
 assert.equal(parkStart({phase:'growing'}).activityId,'park.bench');
 assert.equal(parkStart({phase:'ready',harvestedBedIds:['park.flowers']}).activityId,'park.flowers-west');
 for(const s of GUIDE_STARTS){
  const r=ROOMS[s.roomId],t=r.interactables.find(t=>t.id===s.activityId);
  assert.ok(canMove(r,t.at.x,t.at.z));
  assert.equal(findInteraction(r,t.at)?.id,t.id);
  assert.notDeepEqual(r.spawns[r.mapSpawnId],t.at);
 }
});
