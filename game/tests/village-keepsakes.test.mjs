import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FRIEND_ITEMS,KEEPSAKES,SEASON_ITEMS,keepsakeIcon} from '../dist/village/keepsakes.js';
import {createVillageKeepsake} from '../dist/village/keepsake-models.js';
import {ROOMS,SLOTS,ITEM_LABELS} from '../dist/world/rooms.js';
import {buildRoom} from '../dist/world/builders.js';
import {canMove} from '../dist/physics.js';
import {shelfCamera} from '../dist/village/shelf-camera.js';

const ids=[...Object.values(SEASON_ITEMS).flat(),...Object.values(FRIEND_ITEMS)];

test('all 18 original keepsakes have distinct illustrated cards and item labels',()=>{
 assert.deepEqual(Object.values(SEASON_ITEMS).map(a=>a.length),[3,3,3,3]);
 assert.equal(Object.keys(FRIEND_ITEMS).length,6);
 assert.equal(new Set(ids).size,18);
 assert.deepEqual(Object.keys(KEEPSAKES).sort(),[...ids].sort());
 const icons=new Set();
 for(const id of ids){
  const {label,description}=KEEPSAKES[id];
  assert.ok(label&&description&&ITEM_LABELS[id]===label,id);
  const icon=keepsakeIcon(id);
  assert.match(icon,/^<svg .*aria-hidden="true".*<\/svg>$/);
  assert.doesNotMatch(icon,/undefined|NaN|<script|href=/);
  icons.add(icon);
 }
 assert.equal(icons.size,ids.length);
 for(const id of [undefined,null,'__proto__','constructor','plant',['moon-mobile']]){
  assert.equal(keepsakeIcon(id),'');
  assert.equal(createVillageKeepsake(id),null);
 }
});

test('each miniature is a single batch, stands on the surface and fits the closeup',()=>{
 const root=new THREE.Group();
 for(const id of ids){
  const mesh=createVillageKeepsake(id);
  try{
   assert.ok(mesh.isMesh&&mesh.material.vertexColors,id);
   assert.equal(mesh.name,'keepsake.'+id);
   assert.ok(mesh.geometry.attributes.position.count<=12000,id);
   mesh.geometry.computeBoundingBox();
   const {min,max}=mesh.geometry.boundingBox;
   assert.ok(Math.abs(min.y)<.001&&max.y<.88&&max.y>.4,id);
   assert.ok(min.x>-.43&&max.x<.43&&min.z>-.35&&max.z<.35,id);
   for(const slot of Object.values(SLOTS)){
    const view=shelfCamera(root,slot);
    for(const [w,h] of [[320,568],[960,440]]){
     const camera=view.fit(w,h);
     for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
      const v=new THREE.Vector3(x+slot.x,y+slot.y,z+slot.z).project(camera);
      assert.ok(Math.abs(v.x)<.9&&Math.abs(v.y)<.9&&Math.abs(v.z)<1,id);
     }
    }
   }
  }finally{mesh.material.dispose();mesh.geometry.dispose();}
 }
});

test('both new stands block walking through their footprint while keeping the home actions accessible',()=>{
 const home=ROOMS.home;
 assert.equal(Object.keys(SLOTS).length,5);
 for(const {x,z} of Object.values(SLOTS))assert.equal(canMove(home,x,z),false);
 for(const id of ['home.bed','home.decorate','home.photo-wall']){
  const {x,z}=home.interactables.find(a=>a.id===id).at;
  assert.ok(canMove(home,x,z),id);
 }
 for(let z=1.55;z>=-1.25;z-=.05)assert.ok(canMove(home,0,z));
});

test('furniture preview and removal release owned resources and leave other room props intact',()=>{
 const slots=Object.keys(SLOTS),placements=Object.fromEntries(slots.map((slot,i)=>[slot,ids[i]]));
 const room=buildRoom(ROOMS.home,{placements});
 const registry=new Map();
 const watch=()=>{
  room.decorationRoot.traverse(child=>{
   if(!child.isMesh)return;
   for(const item of [child.geometry,child.material]){
    registry.set(item,0);item.addEventListener('dispose',()=>registry.set(item,registry.get(item)+1));
   }
  });
 };
 try{
  watch();assert.equal(registry.size,10);
  for(const [slot,id] of Object.entries(placements)){
   const mesh=room.decorationRoot.getObjectByName(slot).getObjectByName('keepsake.'+id);
   const p=SLOTS[slot];
   assert.deepEqual(mesh.position.toArray(),[p.x,p.y,p.z]);
  }
  room.updateDecorations({...placements});
  assert.ok([...registry.values()].every(n=>n===0));
  room.updateDecorations({'home.stand-left':'berry-cake','home.stand-right':'book-owl'});
  assert.ok([...registry.values()].every(n=>n===1));
  watch();assert.equal(registry.size,14);
  assert.ok(room.root.getObjectByName('home.cabinet-plush'));
 }finally{room.dispose();room.dispose();}
 assert.ok([...registry.values()].every(n=>n===1));
});

test('all five fabric palettes change the textile set together without recolouring the toys',()=>{
 const room=buildRoom(ROOMS.home,{placements:{},homePalette:'night'});
 const colors=part=>{
  const out=[];
  room.root.getObjectByName(part).traverse(o=>{if(o.material)out.push(o.material.color.getHexString());});
  return out.join(',');
 };
 try{
  assert.equal(room.root.userData.homePalette,'night');
  const plush=colors('home.cabinet-plush'),curtains=new Set(),quilts=new Set(),rugs=new Set();
  const rug=room.root.children.find(o=>o.geometry?.type==='CylinderGeometry'&&o.position.y===.083);
  for(const id of ['sage','blossom','sea','apricot','night']){
   room.updateHomePalette(id);
   assert.equal(room.root.userData.homePalette,id);
   assert.equal(colors('home.cabinet-plush'),plush);
   curtains.add(colors('home.window-curtains'));quilts.add(colors('home.quilt'));rugs.add(rug.material.color.getHexString());
  }
  assert.deepEqual([curtains.size,quilts.size,rugs.size],[5,5,5]);
  room.updateHomePalette('unknown');
  assert.equal(room.root.userData.homePalette,'sage');
 }finally{room.dispose();}
});
