import test from 'node:test';
import assert from 'node:assert/strict';
import {games,sections,localModes,dailyPick,giftReply} from '../dist/dormi/catalog.js';
import {BOOK_KEY,pocketStore,validWork} from '../dist/dormi/store.js';
import {ROOMS,mapDestination} from '../dist/world/rooms.js';
import {canMove} from '../dist/physics.js';
import {findInteraction} from '../dist/interactions.js';
import {sprite} from '../dist/dormi/pixels.js';
import {patterns} from '../dist/dormi/studio.js';
import {tile} from '../dist/dormi/pictures.js';

test('all 24 activities have a unique category, real destination and real point of interest',()=>{
 const keys=Object.values(sections).flat();
 assert.equal(keys.length,24);assert.deepEqual(keys.sort(),Object.keys(games).sort());
 for(const [k,[,,room,stop,,scene]] of Object.entries(games)){
  const r=ROOMS[room],dest=mapDestination(room);
  assert.ok(r?.spawns[dest.spawnId],k);
  assert.ok(r.interactables.some(t=>t.id===stop),stop);
  assert.ok(tile(scene).name);
 }
 assert.equal(new Set(Array.from({length:23},(_,i)=>dailyPick(i))).size,23);
 assert.deepEqual(localModes('courtyard'),[]);
});
test('the two painted books and puzzle box are usable from the aisle',()=>{
 for(const room of [ROOMS.art,ROOMS.homePlayroom]){
  for(const t of room.interactables.filter(t=>t.type==='treasure')){
   assert.ok(canMove(room,t.at.x,t.at.z),t.id);
   assert.equal(findInteraction(room,t.at)?.id,t.id);
  }
 }
});
test('prizes, placements and replies survive reload without touching the existing save',()=>{
 const m=new Map([['dormi.world.save.v2','untouched']]);
 const storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 let ok=true;
 const init=()=>pocketStore(storage,()=>ok);
 assert.equal(init().win('plush-snow'),true);assert.equal(init().win('plush-snow'),false);
 assert.equal(init().win('plush-melon'),true);assert.equal(init().current().bed,'plush-snow');
 assert.equal(init().display('absent'),false);assert.equal(init().display('plush-melon'),true);
 assert.equal(init().gift('moa-playmate','cookie',17),true);
 assert.match(giftReply('moa-playmate',init().current().gifts['moa-playmate'].kind),/꼬불/);
 ok=false;assert.equal(init().display(null),false);assert.equal(init().clear(),false);
 assert.equal(init().current().bed,'plush-melon');
 ok=true;m.set(BOOK_KEY,'broken');assert.equal(init().current().error,true);
 assert.equal(init().win('plush-snow'),false);assert.equal(m.get(BOOK_KEY),'broken');
 assert.equal(init().clear(),true);assert.deepEqual([...m.keys()],['dormi.world.save.v2']);
});
test('gallery only renders local bitmap records, never markup or untrusted urls',()=>{
 const w={key:'ab-12',mode:'color',id:'color-winter',title:'눈사람',image:'data:image/png;base64,YnQ=',time:1};
 assert.ok(validWork(w));
 for(const image of ['https://example.org/a.png','data:image/svg+xml;base64,YnQ=','data:image/png;base64,"',''])assert.ok(!validWork({...w,image}));
});
test('pixel stencil is square and all constellations have reachable star centers',()=>{
 assert.equal(sprite.length,16);assert.ok(sprite.every(line=>/^[.0-9]{16}$/.test(line)));
 for(const path of patterns)assert.ok(path.flat().every(n=>n>=26&&n<=574));
});
