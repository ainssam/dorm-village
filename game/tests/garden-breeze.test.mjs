import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createGardenBreeze,plantFair,plantVillage,plantPlaySpace,plantObservatory} from '../dist/world/island-gardens.js';
import {VILLAGE_LAYOUT} from '../dist/world/village-layout.js';
import {createToyKit,disposeToyTree} from '../dist/world/toy-kit.js';
import {buildGarden} from '../dist/world/garden-scene.js';
import {applySeasonalAppearance} from '../dist/world/seasonal-appearance.js';

function advance(breeze){
 for(let i=0;i<32;i++)breeze.update(1/30);
}
const centre=(data,index)=>new THREE.Vector3().fromArray(data,16*index+12);

test('each flower moves with its five petals and its landing point without adding draws or disturbing paving',()=>{
 for(const plant of [r=>plantVillage(r,VILLAGE_LAYOUT),plantFair,plantObservatory,r=>plantPlaySpace(r,true),r=>plantPlaySpace(r,false)]){
  const root=new THREE.Group(),group=plant(root),count=group.children.length;
  const base=group.children.map(o=>o.instanceMatrix.array.slice());
  const breeze=createGardenBreeze(root);
  const first=breeze.flowers[0],start=first.clone();
  advance(breeze);
  assert.equal(group.children.length,count);
  assert.equal(breeze.flowers[0],first);
  assert(first.distanceTo(start)>.0001);
  for(const [n,mesh] of group.children.entries()){
   const data=mesh.instanceMatrix.array,original=base[n];
   assert(data.every(Number.isFinite));
   if(!/\.(bud|round|bough)$/.test(mesh.name)){
    assert.deepEqual(data,original);
    continue;
   }
   assert(data.some((v,i)=>v!==original[i]));
   const petals=mesh.userData.seasonalInstances.filter(s=>s.role==='flower.decorative');
   const moving=new Set(mesh.userData.seasonalInstances.map(s=>s.index));
   if(petals.length){
    assert.equal(petals.length,5*breeze.flowers.length);
    let max=0;
    for(let i=0;i<petals.length;i+=5){
     const k=petals[i].index,head=k+5,p=centre(data,head);
     moving.add(head);
     assert.deepEqual(p,breeze.flowers[i/5]);
     max=Math.max(max,p.distanceTo(centre(original,head)));
     for(let j=k;j<head;j++){
      const distance=centre(original,j).distanceTo(centre(original,head));
      assert(Math.abs(centre(data,j).distanceTo(p)-distance)<.00001);
     }
    }
    assert(max>.025&&max<.12);
   }
   // Untagged stones, fruit, lanterns and balloons share the same instance buffers.
   for(let i=0;i<mesh.count;i++)if(!moving.has(i))assert.deepEqual(data.subarray(i*16,i*16+16),original.subarray(i*16,i*16+16));
  }
  applySeasonalAppearance(root,'winter');
  const colors=group.children.map(m=>m.instanceColor.array.slice());
  breeze.update(0,{reduced:true});
  assert.deepEqual(first,start);
  for(const [i,m] of group.children.entries()){
   assert.deepEqual(m.instanceMatrix.array,base[i]);
   assert.deepEqual(m.instanceColor.array,colors[i]);
  }
  advance(breeze);
  breeze.dispose();breeze.dispose();advance(breeze);
  assert.equal(breeze.flowers.length,0);
  group.children.forEach((m,i)=>assert.deepEqual(m.instanceMatrix.array,base[i]));
  disposeToyTree(root);
 }
});

test('atlas and still settings do not stream matrix updates',()=>{
 for(const atlas of [true,false]){
  const root=new THREE.Group(),group=plantVillage(root,VILLAGE_LAYOUT,atlas),breeze=createGardenBreeze(root);
  assert.equal(breeze.flowers.length===0,atlas);
  if(atlas)advance(breeze);
  for(const options of [{reduced:true},{wind:0},{wind:NaN}])breeze.update(.1,options);
  for(const mesh of group.children)assert.equal(mesh.instanceMatrix.version,0);
  breeze.dispose();disposeToyTree(root);
 }
});

test('watered flowers turn at the soil with their stems and leaves while preserving the harvest scale',()=>{
 const kit=createToyKit(),{root}=kit;
 const {blooms}=buildGarden({...kit,ring:()=>new THREE.Group()});
 const breeze=createGardenBreeze(root),positions=blooms.map(b=>b.getWorldPosition(new THREE.Vector3()));
 for(const b of blooms)b.scale.setScalar(.28);
 advance(breeze);
 assert(blooms.some((b,i)=>b.getWorldPosition(new THREE.Vector3()).distanceTo(positions[i])>.04));
 for(const b of blooms){
  const pivot=b.parent,top=b.getWorldPosition(new THREE.Vector3());
  assert.equal(pivot.children.length,4);
  assert(Math.abs(top.distanceTo(pivot.position)-b.position.y)<.00001);
  assert.deepEqual(b.scale.toArray(),[.28,.28,.28]);
 }
 breeze.update(0,{wind:0});
 blooms.forEach((b,i)=>assert.deepEqual(b.getWorldPosition(new THREE.Vector3()),positions[i]));
 breeze.dispose();disposeToyTree(root);
});
