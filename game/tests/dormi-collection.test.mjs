import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {games} from '../dist/dormi/catalog.js';
import {collections,byTreasure,allTreasures,findStamps,workTreasure,bonusFor,nextItem} from '../dist/dormi/collection.js';
import {pocketStore,BOOK_KEY} from '../dist/dormi/store.js';
import {tile} from '../dist/dormi/pictures.js';
import {puzzleSizes} from '../dist/dormi/play-model.js';
function fixture(data){
 const memory=new Map(data?[[BOOK_KEY,JSON.stringify(data)]]:[]);
 const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
 return (canWrite=true)=>pocketStore(storage,()=>canWrite);
}
test('the seven shelves have 116 distinct destinations, visible art and follow-ups from every game',()=>{
 assert.deepEqual(collections.map(s=>s.items.length),[24,20,24,12,16,12,8]);
 assert.equal(byTreasure.size,116);
 assert.deepEqual(Object.keys(nextItem).sort(),Object.keys(games).sort());
 for(const t of allTreasures){
  assert(t.id&&t.title&&games[t.mode]);assert.equal(byTreasure.get(t.id),t);
  if(t.scene)assert(tile(t.scene).name);
  if(t.scenes)for(const id of t.scenes)assert(tile(id).name);
  if(t.mode==='stars'||t.mode==='cookie'){
   const file=readFileSync(new URL('../dist/dormi/previews/'+t.id+'.webp',import.meta.url));
   assert.equal(file.toString('ascii',8,12),'WEBP');
  }
 }
 for(const id of [...Object.values(nextItem),...Object.values(bonusFor)])assert(byTreasure.has(id),id);
});
test('old works and all five puzzle sizes map once, without assigning personal art an unrelated slot',()=>{
 const person={mode:'puzzle',id:'puzzle-my-spring-4'};
 assert.equal(workTreasure(person),undefined);
 for(const s of puzzleSizes)assert.equal(workTreasure({mode:'puzzle',id:'puzzle-spring-'+s*s}).id,'puzzle-spring');
 assert.equal(workTreasure({mode:'cookie',id:'color-winter'}),undefined);
 const works=['color-summer','cookie-2','strip-lilac','stars-1','puzzle-boat-16','puzzle-boat-4'].map(id=>({id,mode:id.split('-')[0]}));
 const ids=findStamps(works,{plush:['plush-snow','plush-snow']},{capybara:{talks:2,shares:0}});
 assert.deepEqual(ids,new Set(['color-summer','cookie-2','strip-lilac','stars-1','puzzle-boat','plush-snow','color-baker','puzzle-space','card-friends','color-hedgehog']));
});
test('all 116 entries survive reload, gallery cleanup and duplicate rewards without lost gifts or extra figures',()=>{
 const read=fixture({plush:['plush-blossom'],bed:'plush-blossom',gifts:{capybara:{kind:'cookie',day:33}}});
 const w=read();
 for(const t of allTreasures){
  if(t.mode==='plush')w.win(t.id);
  else if(t.mode==='postcard')assert(w.gift('moa-playmate','postcard',77,t.id));
  else{
   const raw={mode:t.mode,id:t.id+(t.mode==='puzzle'?'-4':'')};
   assert.equal(workTreasure(raw).id,t.id);
   assert(w.record([t.id,t.id]));
  }
 }
 const p=read().current();
 assert.equal(p.plush.length,24);assert.equal(p.stamps.length,92);assert.equal(p.bed,'plush-blossom');
 assert.equal(p.gifts.capybara.kind,'cookie');assert.equal(p.gifts['moa-playmate'].cardId,'card-camp');
 assert.equal(findStamps([],p,{}).size,116);
 assert(!read(false).clear());assert(read().clear());assert.equal(findStamps([],read().current(),{}).size,0);
});
test('a read-only tab or malformed stamp history cannot overwrite data or report an unknown item',()=>{
 const read=fixture({plush:[],bed:null,gifts:{},stamps:['obsolete','plush-daisy']});
 assert(!read(false).gift('capybara','postcard',13,'card-rain'));assert(!read(false).record(['color-spring']));
 assert.equal(findStamps([],read().current(),{}).size,0);
 const broken=fixture({plush:[],bed:null,gifts:{},stamps:'broken'});
 assert.equal(broken().current().error,true);assert(!broken().record(['puzzle-garden']));
 assert.equal(broken().current().error,true);
});
