import test from 'node:test';
import assert from 'node:assert/strict';
import {ROOMS} from '../dist/world/rooms.js';
import {DISCOVERIES} from '../dist/world/activities.js';
import {FRIENDS} from '../dist/village/friendships.js';
import {tile} from '../dist/dormi/pictures.js';
import {awardAlbum} from '../dist/village/principal-awards.js';
import {rabbitPromise} from '../dist/school/rabbit-promise.js';

test('each principal invitation matches its real scene, activity and discovery',()=>{
 const empty=awardAlbum({});
 assert.equal(empty.cards.length,4);
 assert.equal(empty.earned,0);
 for(const card of empty.cards){
  assert.equal(ROOMS[card.roomId].interactables.find(t=>t.id===card.activityId)?.discoveryId,card.moment);
  assert(DISCOVERIES[card.moment]);assert(tile(card.picture));assert.equal(card.ready,false);
 }
 for(const choice of [0,1]){
  const album=awardAlbum({friends:{'principal-bear':{talks:1,choice}}});
  assert.equal(album.cards[album.selected].title,FRIENDS['principal-bear'].story.choices[choice].label);
 }
});
test('past play awards remain available and revisits select the latest new moment',()=>{
 const cards=awardAlbum({}).cards;
 const state=Object.freeze({discoveryIds:Object.freeze(['quiet-seat',cards[2].moment,cards[1].moment])});
 assert.equal(awardAlbum(state).selected,1);
 assert.equal(awardAlbum(state).earned,2);
 const all=awardAlbum({discoveryIds:cards.map(c=>c.moment).reverse()});
 assert.equal(all.earned,4);
 assert.equal(all.cards.length,5);
 assert.equal(all.selected,4);
 assert(tile(all.cards[4].picture));
 assert(all.cards.every(c=>c.ready));
});
test('race remembers only the actual starting signal or finish greeting',()=>{
 assert.equal(rabbitPromise(),null);
 for(const choice of [0,1]){
  assert.equal(rabbitPromise({talks:1,choice}).start,FRIENDS['athletic-rabbit'].story.choices[choice].label);
  assert.equal(rabbitPromise({talks:2,choice}).finish,FRIENDS['athletic-rabbit'].sequel.choices[choice].label);
  assert.equal(rabbitPromise({talks:3,choice}),null);
 }
});
