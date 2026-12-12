import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProgress, reduceProgress, validateProgress, startInSquare} from '../dist/state/progress.js';
import {loadSave, commitSave, SAVE_KEY, BACKUP_KEY} from '../dist/state/save.js';
import {PHOTO_STORE_KEY, createPhotoStore} from '../dist/village/photo-storage.js';
import {kstDay, walkFor} from '../dist/village/season-walk.js';
import {FRIENDS, friendInfo, friendStory} from '../dist/village/friendships.js';
import {FRIEND_ITEMS, SEASON_ITEMS} from '../dist/village/keepsakes.js';

// Captured from the v7 reducer and commitSave at 5a9c3db, with a furnished
// house and a photo on the wall. Keep this independent of initialProgress().
const v7={
 schemaVersion:7,
 cafeFood:{"packed":{"milkRoll":0,"croissant":0,"miniCake":0},"made":{"americano":0,"latte":0,"appleJuice":0,"strawberryJuice":0,"peachJuice":0,"pearJuice":0,"mandarinJuice":0,"tomatoBowl":0,"pumpkinBowl":0,"leafyBowl":0},"consumed":{"milkRoll":0,"croissant":0,"miniCake":0,"americano":0,"latte":0,"appleJuice":0,"strawberryJuice":0,"peachJuice":0,"pearJuice":0,"mandarinJuice":0,"tomatoBowl":0,"pumpkinBowl":0,"leafyBowl":0}},
 produce:{"season":"calendar","nodes":{"park.produce.strawberry":{"harvests":0,"phase":"seed"},"park.produce.tomato":{"harvests":0,"phase":"seed"},"park.produce.pumpkin":{"harvests":0,"phase":"seed"},"park.produce.leafy":{"harvests":0,"phase":"seed"},"park.produce.peach":{"harvests":0,"phase":"seed"},"park.produce.pear":{"harvests":0,"phase":"seed"},"park.produce.mandarin":{"harvests":0,"phase":"seed"}}},
 revision:11,
 savedAt:"2026-12-12T04:51:20.103Z",
 location:{"roomId":"home","spawnId":"from-courtyard"},
 collectedIds:["classroom.star.01","courtyard.star.01","courtyard.star.02"],
 ownedItemIds:["plant","picture-frame","star-lamp"],
 rewardClaimIds:["first-stars.star-lamp.v1"],
 completedActivityIds:["first-stars"],
 discoveryIds:["pond-sky"],
 garden:{"phase":"seed","moments":[],"petals":0,"harvests":0,"harvestedBedIds":[]},
 gathering:{"epoch":1,"nodes":{"park.tree.west":{"harvests":0,"pickedAt":0,"moments":[]},"park.tree.east":{"harvests":0,"pickedAt":0,"moments":[]},"courtyard.shell.west":{"harvests":0,"pickedAt":0,"moments":[]},"courtyard.shell.middle":{"harvests":0,"pickedAt":0,"moments":[]},"courtyard.shell.east":{"harvests":0,"pickedAt":0,"moments":[]},"park.leaves.west":{"harvests":0,"pickedAt":0,"moments":[]}}},
 fishing:{"total":0,"counts":{"petal-minnow":0,"moon-carp":0,"ribbon-mackerel":0,"star-bream":0},"consumed":{"petal-minnow":0,"moon-carp":0,"ribbon-mackerel":0,"star-bream":0},"meals":{"petal-minnow":0,"moon-carp":0,"ribbon-mackerel":0,"star-bream":0},"firstCatch":{"petal-minnow":null,"moon-carp":null,"ribbon-mackerel":null,"star-bream":null}},
 library:{"selectedBookId":"pocket-star","borrowedBookId":null,"readBookIds":[]},
 libraryQuest:{"completed":[]},
 village:{"cafe":{"schemaVersion":1,"day":1,"phase":"idle","activeMs":0,"nextArrivalMs":3000,"nextOrdinal":1,"jobSerial":0,"orders":[],"settled":[],"stock":{"milkRoll":0,"croissant":0,"miniCake":0,"herbTea":0,"cocoa":0},"qualityStock":{"milkRoll":0,"croissant":0,"miniCake":0,"herbTea":0,"cocoa":0},"dough":null,"oven":null,"drink":null,"upgrades":{"warmOven":false,"wideDisplay":false,"cozyCorner":false},"coins":0,"ledger":{"sold":{"milkRoll":0,"croissant":0,"miniCake":0,"herbTea":0,"cocoa":0},"served":0,"revenue":0,"materials":0,"fastTips":0,"qualityTips":0,"cozyTips":0,"spent":0},"today":{"served":0,"revenue":0,"materials":0,"tips":0}},"bakery":{"phase":"empty","decoration":null,"completed":0,"pastries":0},"mailbox":{"letters":[]},"photos":[{"id":"photo_wintersky","background":"night","pose":"sit","companion":"moa-playmate","createdAt":"2026-12-08T09:30:26.512Z"}],"wallPlacements":{"home.wall-left":"photo_wintersky"}},
 homeRobot:{"schemaVersion":1,"selected":"first-route","completed":[],"programs":{},"best":{}},
 homeBuild:{"schemaVersion":1,"selected":"tower","completed":[],"builds":{}},
 homeCooking:{"version":1,"draft":{"recipe":"salad","phase":"measure","amounts":[0,0,0],"order":[],"turns":0,"circuits":0,"rotation":0,"quadrant":null,"level":2,"seconds":0,"energy":0,"flipEnergy":null,"running":false},"previous":null},
 placements:{"home.table":"star-lamp","home.shelf-left":"plant","home.shelf-right":"picture-frame"},
 settings:{"quality":"medium"}
};

const day=kstDay(Date.parse('2026-12-12T12:00:00+09:00'));
const moa='moa-playmate', snow=SEASON_ITEMS.winter[0], gift=FRIEND_ITEMS.play;
const talk=(date,id=moa,choice=1)=>({type:'FRIEND_TALK',day:date,residentId:id,choice});
const show=(date,id=moa)=>({type:'FRIEND_SHARE',day:date,residentId:id});
const find=(date,index=0)=>({type:'DISCOVER',id:walkFor(date).stops[index].moment});
const style=(palette,slotId,itemId)=>({type:'STYLE_HOME',palette,slotId,itemId});
const jpeg='data:image/jpeg;base64,/9j/'+ 'A'.repeat(64);
const photoId=v7.village.photos[0].id;

function storage(previous){
 const data=new Map();
 const db={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
 if(previous){
  db.setItem(SAVE_KEY,JSON.stringify(previous));
  assert.equal(createPhotoStore(db).put(photoId,jpeg).status,'saved');
 }
 return db;
}

// Reload between actions, including between finding an object and showing it.
function save(db,state,base){
 const result=commitSave(db,state,base);
 assert.equal(result.status,'saved');
 const loaded=loadSave(db);
 assert.equal(loaded.status,'loaded');
 assert.equal(loaded.needsUpgrade,false);
 assert.deepEqual(loaded.state,{...state,revision:base.revision+1,savedAt:result.savedState.savedAt});
 return loaded.state;
}
function act(db,action,date=day){
 const base=loadSave(db);
 if(action.type==='DISCOVER')action={...action,gatheringEpoch:base.state.gathering.epoch+1};
 const next=reduceProgress(base.state,action,{day:date});
 assert.notEqual(next,base.state,action.type);
 return save(db,next,base);
}
function unchanged(state,action,date=day){
 assert.equal(reduceProgress(state,action,{day:date}),state,action.type);
}

test('v7 main and backup upgrade to v8 without losing the star lamp, photo, settings or house',()=>{
 for(const recovered of [false,true]){
  const db=storage(v7),bytes=db.getItem(PHOTO_STORE_KEY);
  if(recovered){
   db.setItem(BACKUP_KEY,db.getItem(SAVE_KEY));
   db.setItem(SAVE_KEY,'{');
  }
  const base=loadSave(db);
  assert.equal(base.status,recovered?'recovered':'migrated');
  assert.equal(base.needsUpgrade,true);
  assert.deepEqual(base.state,{...v7,schemaVersion:8,homePalette:'sage',otherRoom:null,
   walk:{day:null,itemId:null,moment:null,earned:[],memories:[]},friends:{}});
  const adopted=save(db,base.state,base);
  assert.deepEqual(JSON.parse(db.getItem(BACKUP_KEY)),base.state);
  assert.deepEqual(startInSquare(adopted),{...adopted,location:{roomId:'courtyard',spawnId:'square'}});
  // Already discovered on v7. Visiting again still earns today's find, once.
  const result=act(db,find(day));
  assert.deepEqual(result.discoveryIds,v7.discoveryIds);
  assert.equal(result.walk.itemId,snow);
  assert.deepEqual(result.village,v7.village);
  assert.deepEqual(result.placements,v7.placements);
  assert.equal(db.getItem(PHOTO_STORE_KEY),bytes);
  assert.equal(createPhotoStore(db).get(photoId),jpeg);
 }
});

test('a daily find can be shown to several residents, but cannot be spent, duplicated or backdated',()=>{
 const db=storage();
 const hello=act(db,talk(day));
 assert.equal(friendInfo(hello.friends,moa,day).level,1);
 unchanged(hello,show(day));
 unchanged(hello,talk(day,moa,0));
 const found=act(db,find(day));
 unchanged(found,show(day,'athletic-rabbit'));
 unchanged(found,show(day),day+1);
 assert.equal(reduceProgress(found,show(day)),found);
 const shared=act(db,show(day));
 assert.deepEqual(shared.ownedItemIds,['plant','picture-frame',snow,gift]);
 assert.equal(friendInfo(shared.friends,moa,day).level,2);
 unchanged(shared,show(day));
 assert.deepEqual(act(db,find(day,1)).walk,found.walk);
 act(db,talk(day,'athletic-rabbit'));
 const again=act(db,show(day,'athletic-rabbit'));
 assert.deepEqual(again.ownedItemIds,shared.ownedItemIds);
 assert.equal(again.friends['athletic-rabbit'].shares,1);
 assert.deepEqual(again.walk,found.walk);
 const later=day+40;
 assert.equal(friendStory(again.friends,moa,later).memory,FRIENDS[moa].story.choices[1].memory);
 const next=act(db,talk(later),later);
 unchanged(next,show(later),later); // yesterday's item cannot stand in for today's
 unchanged(next,talk(day),day);
 unchanged(next,show(day),day);
 const fresh=act(db,find(later),later);
 const old=reduceProgress(fresh,find(day),{day});
 assert.deepEqual(old.walk,fresh.walk);
 assert.deepEqual(old.ownedItemIds,fresh.ownedItemIds);
 const four=act(db,show(later),later);
 assert.equal(friendInfo(four.friends,moa,later).points,4);
 for(let n=1;n<=5;n++){
  const date=later+n;
  const state=act(db,talk(date),date);
  assert.equal(friendInfo(state.friends,moa,date).level,n===5?4:3);
  assert.deepEqual(state.ownedItemIds,four.ownedItemIds);
 }
});

test('after all twelve first finds, repeat finds can still be shared without replacing memories',()=>{
 const db=storage();
 let completed;
 for(let n=0;n<13;n++){
  const date=day+n;
  act(db,find(date),date);
  act(db,talk(date),date);
  const state=act(db,show(date),date);
  assert.equal(state.friends[moa].shares,n+1);
  if(n===11)completed=state;
 }
 const latest=loadSave(db).state;
 assert.equal(latest.walk.day,day+12);
 assert.equal(latest.walk.earned.length,12);
 assert.deepEqual(latest.walk.memories,completed.walk.memories);
 assert.deepEqual(latest.ownedItemIds,completed.ownedItemIds);
 unchanged(latest,show(day+12),day+12);
});

test('season palettes unlock with their first keepsake and two room layouts swap both ways across reloads',()=>{
 const db=storage(v7),base=loadSave(db);
 const original=save(db,base.state,base);
 const snapshot={palette:'sage',placements:v7.placements};
 unchanged(original,{type:'SWAP_ROOM_STYLE'});
 const stored=act(db,{type:'SAVE_ROOM_STYLE'});
 assert.deepEqual(stored.otherRoom,snapshot);
 assert.notEqual(stored.placements,stored.otherRoom.placements);
 unchanged(stored,{type:'SWAP_ROOM_STYLE'});
 for(const [n,palette] of [[0,'night'],[3,'blossom'],[4,'sea'],[5,'apricot']]){
  const slot='home.stand-left';
  unchanged(loadSave(db).state,style(palette,slot,'plant'));
  const p=act(db,find(day+n),day+n);
  unchanged(p,style(palette,'home.wall-left',p.walk.itemId));
  unchanged(p,style(palette,slot,gift));
  const changed=act(db,style(palette,slot,p.walk.itemId));
  assert.equal(changed.homePalette,palette);
  assert.deepEqual(changed.placements,{...v7.placements,[slot]:p.walk.itemId});
  assert.deepEqual(changed.otherRoom,snapshot);
  unchanged(changed,{type:'SAVE_ROOM_STYLE'});
  if(n===0){
   act(db,find(day+1),day+1);
   act(db,find(day+2),day+2);
  }
 }
 act(db,talk(day+5),day+5);
 act(db,show(day+5),day+5);
 const both=act(db,style('night','home.stand-right',gift));
 assert.equal(Object.keys(both.placements).length,5);
 const prev=act(db,{type:'SWAP_ROOM_STYLE'});
 assert.deepEqual(prev.placements,v7.placements);
 assert.equal(prev.homePalette,'sage');
 assert.deepEqual(prev.otherRoom,{palette:both.homePalette,placements:both.placements});
 const back=act(db,{type:'SWAP_ROOM_STYLE'});
 assert.deepEqual(back,{...both,revision:both.revision+2,savedAt:back.savedAt});
 assert.deepEqual(back.village,v7.village);
 assert.equal(createPhotoStore(db).get(photoId),jpeg);
 const moved=act(db,style('night','home.table',gift));
 assert.equal(moved.placements['home.stand-right'],undefined);
 assert.equal(moved.placements['home.table'],gift);
 assert.deepEqual(moved.completedActivityIds,['first-stars']);
 const removed=act(db,style('sage','home.table',null));
 assert.equal(removed.placements['home.table'],undefined);
 assert.deepEqual(removed.ownedItemIds,both.ownedItemIds);
 assert.deepEqual(removed.otherRoom,snapshot);
});

test('read-only guests cannot write or adopt v7, unknown visitors receive no progress',()=>{
 for(const db of [storage(),storage(v7),storage(initialProgress())]){
  const base=loadSave(db,{writerReady:false});
  assert.equal(base.blocked,true);
  const changed=reduceProgress(base.state,find(day),{day});
  assert.equal(commitSave(db,changed,base).status,'blocked');
  assert.equal(commitSave(db,changed,base,{reset:true}).status,'blocked');
  assert.equal(db.getItem(SAVE_KEY),base.raw);
  assert.equal(db.getItem(BACKUP_KEY),base.backupRaw);
  unchanged(changed,talk(day,'guest'));
  unchanged(changed,show(day,'guest'));
  unchanged(changed,talk(day,'__proto__'));
 }
});

test('failed writes and stale tabs cannot roll back a find or repeat a friendship reward',()=>{
 const db=storage();
 act(db,talk(day));
 const stale=loadSave(db);
 const found=act(db,find(day));
 const base=loadSave(db),next=reduceProgress(found,show(day),{day});
 const full={...db,setItem(key,value){
  if(key===SAVE_KEY)throw new Error('full');
  db.setItem(key,value);
 }};
 const failed=commitSave(full,next,base);
 assert.equal(failed.status,'failed');
 assert.deepEqual(loadSave(db).state,found);
 const saved=save(db,next,failed.baseline);
 assert.equal(commitSave(db,stale.state,stale).status,'conflict');
 assert.deepEqual(loadSave(db).state,saved);
 unchanged(saved,show(day));
 assert.deepEqual(saved.ownedItemIds,['plant','picture-frame',snow,gift]);
 db.setItem(SAVE_KEY,'{');
 const backup=loadSave(db);
 assert.equal(backup.status,'recovered');
 assert.deepEqual(backup.state,found);
});

test('reject mixed schema fields, unearned items, altered memories and invalid room layouts',()=>{
 const db=storage();
 act(db,find(day));
 act(db,talk(day));
 act(db,show(day));
 const good=act(db,{type:'SAVE_ROOM_STYLE'});
 const base=loadSave(db);
 const shared=good.friends[moa];
 const invalid=[
  {walk:null},{friends:null},{homePalette:'sea'},{otherRoom:{...good.otherRoom,palette:'sea'}},
  {friends:{}},{friends:{[moa]:{...shared,shares:2}}},
  // Otherwise consistent friend records must also be supported by real walks.
  {walk:initialProgress().walk,ownedItemIds:['plant','picture-frame',gift]},
  {friends:{[moa]:{...shared,day:day+1}}},
  {friends:{[moa]:{...shared,talks:2,shares:2}}},
  {walk:initialProgress().walk},{discoveryIds:[]},{walk:{...good.walk,memories:[]}},
  {ownedItemIds:good.ownedItemIds.filter(id=>id!==gift)},
  {ownedItemIds:good.ownedItemIds.filter(id=>id!==snow)},
  {ownedItemIds:[...good.ownedItemIds,FRIEND_ITEMS.cafe]},
  {ownedItemIds:[...good.ownedItemIds,snow]}
 ];
 for(const placements of [{'home.table':'plant','home.stand-left':'plant'},{'home.wall-right':gift},{'home.table':FRIEND_ITEMS.cafe}]){
  invalid.push({placements},{otherRoom:{palette:'sage',placements}});
 }
 for(const patch of invalid){
  const bad={...good,...patch};
  assert.equal(validateProgress(bad).valid,false,JSON.stringify(patch));
  assert.equal(commitSave(db,bad,base).status,'invalid');
  assert.equal(db.getItem(SAVE_KEY),base.raw);
  assert.equal(db.getItem(BACKUP_KEY),base.backupRaw);
 }
 for(const key of ['homePalette','otherRoom','friends','walk']){
  const missing={...good};
  delete missing[key];
  assert.equal(loadSave(storage(missing)).status,'corrupted');
  assert.equal(loadSave(storage({...v7,[key]:good[key]})).status,'corrupted');
 }
 db.setItem(BACKUP_KEY,JSON.stringify({...good,schemaVersion:9}));
 const future=loadSave(db);
 assert.equal(future.status,'future-version');
 assert.equal(commitSave(db,good,future).status,'blocked');
});
