import {test} from 'node:test';
import assert from 'node:assert/strict';
import {guideMatches,guidePlaces,guideStop,guideTour} from '../dist/play-guide.js';
import {games} from '../dist/dormi/catalog.js';
import {illustration} from '../dist/dormi/pictures.js';
import {FRIENDS} from '../dist/village/friendships.js';
import {friendDestination} from '../dist/village/journal.js';
import {ROOMS} from '../dist/world/rooms.js';

const places=Object.values(ROOMS).filter(r=>r.map);

test('all 24 game titles have illustrations and can be found without knowing the room',()=>{
 assert.deepEqual(guideMatches('보물 책').modes,Object.keys(games));
 assert.equal(Object.keys(games).length,24);
 for(const [id,[name,,roomId,,,pic]] of Object.entries(games)){
  assert.ok(guideMatches(name).modes.includes(id),name);
  assert.ok(ROOMS[roomId].map);
  assert.match(illustration(pic),/\.webp/);
 }
 assert.ok(guideMatches('틀린 그림 찾기').modes.includes('compare'));
 assert.ok(guideMatches('네컷').modes.includes('strip'));
 assert.ok(guideMatches('옷 입히기').modes.includes('outfit'));
 assert.ok(!guideMatches('쿠키','rest').modes.includes('cookie'));
 assert.ok(guideMatches('쿠키','learn').modes.includes('cookie'));
 assert.deepEqual(guideMatches('  '),{modes:[],friends:[]});
 assert.deepEqual(guideMatches('<img src=x>'),{modes:[],friends:[]});
});

test('search and journal share the same 21 destinations including the principal',()=>{
 assert.deepEqual(guideMatches('친구'),{modes:[],friends:Object.keys(FRIENDS)});
 assert.equal(Object.keys(FRIENDS).length,21);
 for(const [id,f] of Object.entries(FRIENDS)){
  assert.ok(guideMatches(f.name).friends.includes(id),f.name);
  const stop=friendDestination(id);
  assert.equal(stop.roomId,f.roomId);
  assert.equal(stop.activityId,id==='principal-bear'?'principalOffice.greeting':'resident.'+id);
 }
 assert.equal(friendDestination('constructor'),null);
});

test('25 nearby activity buttons point to unique existing interactions in their own room',()=>{
 for(const [query,n] of [['운동',16],['놀이 공원',7],['낚시',2]]){
  const tour=guideTour(places,query);
  assert.equal(tour.length,n);
  assert.equal(new Set(tour.map(t=>t.activityId)).size,n);
  for(const stop of tour){
   const t=ROOMS[stop.roomId].interactables.find(x=>x.id===stop.activityId);
   assert.equal(t.label,stop.label);
   assert.ok(stop.arrival.includes(t.label));
  }
 }
 assert.deepEqual(guideTour(places,'운동','rest'),[]);
 assert.deepEqual(guideTour(places,'constructor'),[]);
});

test('directed searches approach an activity but a room name keeps the usual entrance',()=>{
 for(const [query,id] of [['피아노','music.piano'],['트레드밀','schoolGym.treadmill'],['레이저','schoolGym.laser'],['양궁','schoolGym.archery'],['롤러코스터','coasterGarden.car']]){
  const room=ROOMS[id.split('.')[0]];
  assert.ok(guidePlaces(places,{query}).includes(room),query);
  assert.equal(guideStop(room,query)?.activityId,id);
  assert.equal(guideStop(room,room.label),null);
 }
 assert.equal(guideStop(ROOMS.park,'물 주기',{phase:'growing'}).activityId,'park.bench');
 assert.equal(guideStop(ROOMS.music,''),null);
});
