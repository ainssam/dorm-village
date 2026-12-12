import test from 'node:test';
import assert from 'node:assert/strict';
import {games} from '../dist/dormi/catalog.js';
import {fieldModes,mountFieldPlay} from '../dist/dormi/field.js';
import {ROOMS} from '../dist/world/rooms.js';
import {findInteraction} from '../dist/interactions.js';
import {canMove} from '../dist/physics.js';
import {visitPoint} from '../dist/village/visit-point.js';

function station(mode){
 const [,,roomId,id]=games[mode];
 const room=ROOMS[roomId];
 const at=visitPoint(room,room,[],id);
 assert.ok(at&&canMove(room,at.x,at.z),mode+' needs a walkable approach');
 const target=findInteraction(room,at);
 assert.equal(target?.id,id);
 return {target,roomId};
}
function fixture(mode){
 let active=station(mode),ready=true;
 const opened=[],listeners={};
 const doc={
  addEventListener(name,cb){listeners[name]=cb;},
  createElement(){
   return {style:{},dataset:{},setAttribute(){},append(){}};
  }
 };
 const group={ownerDocument:doc,dataset:{},hidden:true,children:[],replaceChildren(...nodes){this.children=nodes;}};
 const update=mountFieldPlay({group,getRoom:()=>active.roomId,nearby:()=>active.target,canPlay:()=>ready,open:m=>opened.push(m)});
 const refresh=()=>update(active.target);
 refresh();
 return {
  group,opened,refresh,update,
  change:m=>{active=station(m);},enable:b=>{ready=b;},
  hit:(code,flags={})=>listeners.keydown({code,preventDefault(){},...flags})
 };
}

test('each game has a reachable field action at its own stop, preserving the default action',()=>{
 const primary=[],secondary=[];
 const stops=new Set();
 for(const mode of Object.keys(games)){
  const {roomId,target}=station(mode);
  const original=structuredClone(target);
  const extra=fieldModes(roomId,target);
  const standard=target.type==='claw'?'plush':target.type==='treasure'?target.mode:null;
  const ui=fixture(mode);
  assert.equal(ui.group.hidden,!extra.length);
  assert.deepEqual(ui.group.children.map(n=>n.dataset.fieldMode),extra);
  if(standard===mode){
   primary.push(mode);
   assert.ok(!extra.includes(mode));
  }else{
   const index=extra.indexOf(mode);
   assert.ok(index===0||index===1,mode+' should have F or G at its stop');
   ui.group.children[index].onclick();
   ui.hit(index?'KeyG':'KeyF');
   assert.deepEqual(ui.opened,[mode,mode]);
   secondary.push(mode);
  }
  ui.hit('KeyE');ui.hit('KeyM');
  assert.equal(ui.opened.length,mode===standard?0:2);
  assert.deepEqual(fieldModes('another room',target),[]);
  assert.deepEqual(target,original);
  stops.add(target.id);
 }
 assert.deepEqual(primary.sort(),['color','plush','puzzle','trace']);
 assert.equal(secondary.length,20);
 assert.equal(stops.size,21);
});
test('the three library shelves and the two workshop actions remain distinct',()=>{
 const f=fixture('find');
 const before=f.group.children[0];
 f.change('compare');
 before.onclick();f.hit('KeyF');
 assert.deepEqual(f.opened,[],'a late release on a different shelf should do nothing');
 f.refresh();f.hit('KeyF');
 f.change('comic');f.refresh();f.hit('KeyF');
 f.change('outfit');f.refresh();f.hit('KeyF');f.hit('KeyG');
 assert.deepEqual(f.opened,['compare','comic','outfit','sew']);
});
test('locks, walking away, repeats and text input cannot trigger a nearby activity',()=>{
 const f=fixture('shadow');
 const action=f.group.children[0];
 f.enable(false);action.onclick();f.hit('KeyF');f.refresh();
 assert.equal(f.group.hidden,true);
 f.enable(true);f.refresh();
 for(const flags of [{repeat:true},{defaultPrevented:true},{ctrlKey:true},{altKey:true},{metaKey:true},{isComposing:true},{target:{isContentEditable:true}},{target:{closest:()=>true}}])f.hit('KeyF',flags);
 f.update(null);f.hit('KeyF');action.onclick();
 assert.equal(f.group.hidden,true);assert.deepEqual(f.group.children,[]);
 assert.deepEqual(f.opened,[]);
});
