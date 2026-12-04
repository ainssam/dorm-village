import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ROOMS} from '../dist/world/rooms.js';
import {GUIDE_STARTS,guidePlaces,guideQueryMatches} from '../dist/play-guide.js';

test('guide searches real activity labels and familiar synonyms without dropping destinations',()=>{
 const places=Object.values(ROOMS);
 assert.ok(guidePlaces(places,{query:'피아노'}).some(r=>r.id==='music'));
 assert.ok(guidePlaces(places,{query:'코딩',hints:{homeStudy:'로봇 공방'}}).some(r=>r.id==='homeStudy'));
 assert.equal(guidePlaces(places,{query:'not-a-village-place'}).length,0);
 assert.ok(guideQueryMatches('도름이  사진','도름이사진'));
 assert.equal(guidePlaces(places).length,places.length);
});
test('optional moods and short starts point to existing reachable rooms',()=>{
 const places=Object.values(ROOMS);
 for(const start of GUIDE_STARTS){const room=ROOMS[start.roomId];assert.ok(room?.spawns[room.mapSpawnId]);assert.ok(guidePlaces(places,{mood:start.mood}).includes(room));}
 assert.ok(guidePlaces(places,{mood:'rest'}).includes(ROOMS.park));
 assert.ok(!guidePlaces(places,{mood:'rest'}).includes(ROOMS.homeStudy));
 assert.deepEqual(guidePlaces(places,{mood:'learn',query:'없는장소'}),[]);
});

test('transport searches prioritize the boarding locations named in the query',()=>{
 const places=Object.values(ROOMS);
 assert.deepEqual(guidePlaces(places,{query:'공항'}).map(r=>r.id),['villageAirport','amusementAirport']);
 for(const mood of ['all','play']){
  assert.equal(guidePlaces(places,{query:'선착장',mood})[0]?.id,'villageHarbor');
 }
});

test('both names for the plaza rope activity lead to the plaza',()=>{
 for(const query of ['단체 줄넘기','줄넘기']){
  assert.equal(guidePlaces(Object.values(ROOMS),{query,mood:'play'})[0]?.id,'courtyard');
 }
});

test('the short play route introduces the photo studio and keeps the fish scoop discoverable',()=>{
 assert.equal(GUIDE_STARTS.find(start=>start.mood==='play')?.roomId,'photoStudio');
 assert.ok(guidePlaces(Object.values(ROOMS),{mood:'play',query:'뜰채'}).some(room=>room.id==='amusementIsland'));
});
