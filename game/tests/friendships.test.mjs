import test from 'node:test';
import assert from 'node:assert/strict';
import {ROOMS} from '../dist/world/rooms.js';
import {FRIENDS,initialFriends,validateFriends,reduceFriends,friendInfo,giftedItems,friendStory,friendReaction} from '../dist/village/friendships.js';
import {FRIEND_ITEMS,KEEPSAKES,SEASON_ITEMS} from '../dist/village/keepsakes.js';

const now=20799;
const oa='moa-playmate';
const chat=(friends,id,day,choice=0)=>reduceFriends(friends,{type:'FRIEND_TALK',residentId:id,day,choice},day,null);
const show=(friends,id,day,item=SEASON_ITEMS.winter[0])=>reduceFriends(friends,{type:'FRIEND_SHARE',residentId:id,day},day,item);

test('every speaking resident has a home, an original story and two remembered choices',()=>{
 const residents=Object.values(ROOMS).flatMap(room=>(room.residents??[]).map(person=>[person.id,room.id,person.name]));
 for(const [id,room,name] of residents){
  assert.equal(FRIENDS[id].roomId,room);
  assert.equal(FRIENDS[id].name,name);
 }
 assert.deepEqual(Object.keys(FRIENDS).sort(),[...residents.map(r=>r[0]),'harbor-seal','airport-sugar-glider'].sort());
 const prompts=new Set();
 for(const [id,profile] of Object.entries(FRIENDS)){
  assert.ok(KEEPSAKES[FRIEND_ITEMS[profile.theme]]);
  assert.ok(profile.secret.length>8);
  for(const scene of [profile.story,profile.sequel]){
   prompts.add(scene.question);
   for(const key of ['label','reply','memory']){
    assert.equal(new Set(scene.choices.map(c=>c[key])).size,2);
    assert(scene.choices.every(c=>!!c[key]));
   }
  }
 }
 assert.equal(prompts.size,42);
});

test('only one answer and one non-consuming show-and-tell count per resident and Korean day',()=>{
 const empty=initialFriends();
 assert.equal(show(empty,oa,now),empty);
 const a=chat(empty,oa,now);
 assert.deepEqual(empty,{});
 assert.equal(chat(a,oa,now,1),a);
 assert.equal(show(a,oa,now,null),a);
 assert.equal(show(a,oa,now,'plant'),a);
 assert.equal(show(a,oa,now,FRIEND_ITEMS.play),a);
 assert.equal(show(a,oa,now+1),a);
 const b=show(a,oa,now);
 assert.equal(show(b,oa,now),b);
 assert.equal(chat(b,oa,now),b);
 assert.equal(chat(b,oa,now-1),b);
 assert.equal(reduceFriends(b,{type:'FRIEND_TALK',residentId:oa,day:now,choice:1},now+1),b);
 assert.deepEqual(friendInfo(b,oa,now),{level:2,stage:'반가운 이웃',points:2,next:5,talked:true,shared:true});
 const next=friendInfo(b,oa,now+365);
 assert.equal(next.level,2);
 assert.equal(next.talked,false);
 assert.equal(next.shared,false);
 assert.deepEqual(giftedItems(b),[FRIEND_ITEMS.play]);
});

test('a remembered answer changes the next visit even after months away and after saving',()=>{
 for(const id of Object.keys(FRIENDS)){
  const a=chat(initialFriends(),id,now,0), b=chat(initialFriends(),id,now,1);
  const restored=validateFriends(JSON.parse(JSON.stringify(a)));
  assert.deepEqual(restored,a);
  assert.notEqual(restored[id],a[id]);
  assert.equal(friendStory(restored,id,now).answer.reply,FRIENDS[id].story.choices[0].reply);
  const next=friendStory(restored,id,now+90);
  assert.equal(next.memory,FRIENDS[id].story.choices[0].memory);
  assert.notEqual(next.memory,friendStory(b,id,now+90).memory);
  assert.equal(next.question,FRIENDS[id].sequel.question);
 }
});

test('talk alone reaches every stage, including gifts and the closest-friend secret, without a streak',()=>{
 let friends=initialFriends();
 const questions=new Set();
 for(let i=0;i<11;i++){
  const day=now+10*i;
  const story=friendStory(friends,oa,day);
  questions.add(story.question);
  const outcome=story.choices[i%2];
  friends=chat(friends,oa,day,i%2);
  assert.equal(friendStory(friends,oa,day).answer,outcome);
  assert.equal(friendStory(friends,oa,day+1).memory,outcome.memory);
  const info=friendInfo(friends,oa,day);
  assert.equal(info.level,i<1?1:i<4?2:i<8?3:4);
  assert.equal(info.next,i<1?2:i<4?5:i<8?9:null);
  assert.equal(giftedItems(friends).length,i<1?0:1);
 }
 assert.equal(questions.size,11);
});

test('the whole village earns six unique gifts and keeps a bounded save over many visits',()=>{
 let all=initialFriends();
 for(let n=0;n<50;n++)for(const id of Object.keys(FRIENDS)){
  const day=now+n;
  all=show(chat(all,id,day,n%2),id,day);
 }
 assert.equal(Object.keys(all).length,21);
 assert.deepEqual(giftedItems(all).sort(),Object.values(FRIEND_ITEMS).sort());
 assert.ok(JSON.stringify(all).length<2048);
 assert.deepEqual(validateFriends(all),all);
 for(const id of Object.keys(all))assert.equal(friendInfo(all,id,now+50).level,4);
});

test('reject invented residents, malformed choices, contradictory counts and invalid dates',()=>{
 const empty=initialFriends(),good=chat(empty,oa,now)[oa];
 assert.deepEqual(validateFriends(undefined),empty);
 for(const raw of [null,3,'x',[],{toString:good},JSON.parse('{"__proto__":{}}'),{guest:good},{[oa]:null}])assert.equal(validateFriends(raw),null);
 for(const patch of [{day:'1'},{day:NaN},{day:-1},{day:Infinity},{choice:false},{choice:2},{talks:1.1},{talks:0},{talks:now+2},{shares:2},{shares:-1},{shares:1},{shared:true},{shared:1}]){
  assert.equal(validateFriends({[oa]:{...good,...patch}}),null);
 }
 for(const id of ['guest','__proto__','toString',undefined,[oa]])assert.equal(chat(empty,id,now),empty);
 for(const c of ['0',null,NaN,0.5,-1,2])assert.equal(chat(empty,oa,now,c),empty);
 for(const d of [null,'1',NaN,0.5,-1,100000001])assert.equal(chat(empty,oa,d),empty);
});

test('showing a find elicits personal, home-display and item-specific responses',()=>{
 const one=show(chat(initialFriends(),oa,now),oa,now);
 const two=show(chat(one,oa,now+1),oa,now+1);
 const [snow,cabin]=SEASON_ITEMS.winter;
 assert.equal(friendReaction(one,oa,snow,{}),FRIENDS[oa].reaction);
 assert.match(friendReaction(one,oa,snow,{'home.table':FRIEND_ITEMS.play}),/바람개비/);
 assert.notEqual(friendReaction(two,oa,snow,{}),friendReaction(two,oa,cabin,{}));
 const replies=Object.values(SEASON_ITEMS).flat().map(id=>friendReaction(two,oa,id,{}));
 assert.equal(new Set(replies).size,12);
});
