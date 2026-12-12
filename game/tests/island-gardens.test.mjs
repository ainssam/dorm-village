import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {pointInPolygon} from '../dist/world/path-union.js';
import {OUTDOOR_SHORES} from '../dist/world/outdoor-layout.js';
import {OBSERVATORY_SHORE} from '../dist/observatory/layout.js';
import {AMUSEMENT_ISLAND_SHORE} from '../dist/amusement/layout.js';
import {VILLAGE_LAYOUT} from '../dist/world/village-layout.js';
import {plantVillage,plantPlaySpace,plantFair,plantObservatory} from '../dist/world/island-gardens.js';
import {applySeasonalAppearance} from '../dist/world/seasonal-appearance.js';
import {disposeToyTree} from '../dist/world/toy-kit.js';

for(const [name,build] of [
 ['village',root=>plantVillage(root,VILLAGE_LAYOUT)],
 ['atlas',root=>plantVillage(root,VILLAGE_LAYOUT,true)],
 ['observatory',plantObservatory],
 ['fair',plantFair],
 ['pond',root=>plantPlaySpace(root,true)],
 ['play',root=>plantPlaySpace(root,false)]
]){
 test(name+' uses bounded scenery batches, seasonal colors and releases instance buffers',()=>{
  const root=new THREE.Group(),group=build(root);
  assert(group.children.length<=7);
  let released=0,triangles=0;
  const colors=[];
  const shore=({fair:AMUSEMENT_ISLAND_SHORE,pond:OUTDOOR_SHORES.park,play:OUTDOOR_SHORES.playground,observatory:OBSERVATORY_SHORE})[name]??VILLAGE_LAYOUT.island.shorePolygon;
  const matrix=new THREE.Matrix4(),location=new THREE.Vector3();
  for(const mesh of group.children){
   assert(mesh.isInstancedMesh);
   mesh.addEventListener('dispose',()=>released++);
   mesh.computeBoundingBox();
   assert(!mesh.boundingBox.isEmpty()&&Number.isFinite(mesh.boundingBox.max.length()));
   assert(mesh.boundingBox.max.y<4);
   assert(mesh.instanceMatrix.array.every(Number.isFinite));
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix);
    location.setFromMatrixPosition(matrix);
    if(location.y>0)assert(pointInPolygon(shore,[location.x,location.z]),mesh.name+' outside shore at '+location.toArray());
   }
   colors.push(mesh.instanceColor.array.slice());
   triangles+=mesh.count*(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3;
  }
  assert(triangles<(name==='atlas'||name==='village'?125000:36000),String(triangles));
  for(const season of ['spring','winter','autumn']){
   applySeasonalAppearance(root,season);
   assert(group.children.some((m,i)=>m.instanceColor.array.some((c,k)=>c!==colors[i][k])));
  }
  applySeasonalAppearance(root,'summer');
  group.children.forEach((m,i)=>assert.deepEqual(m.instanceColor.array,colors[i]));
  const count=group.children.length;
  disposeToyTree(root);
  assert.equal(released,count);
 });
}
test('exercise clearing keeps all new garden elements flat inside its marked radius',()=>{
 const root=new THREE.Group(),scene=plantVillage(root,VILLAGE_LAYOUT);
 const mat=new THREE.Matrix4(),pos=new THREE.Vector3(),{center:[x,z]}=VILLAGE_LAYOUT.clearing;
 for(const batch of scene.children)for(let i=0;i<batch.count;i++){
  batch.getMatrixAt(i,mat);pos.setFromMatrixPosition(mat);
  if(Math.hypot(pos.x-x,pos.z-z)<3.7)assert(pos.y<.065&&/disc|star/.test(batch.name));
 }
 disposeToyTree(root);
});
