import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {buildVillageBuilding,VILLAGE_BUILDINGS} from '../dist/world/landmarks.js';
import {applyEnvironmentMood} from '../dist/world/sky-view.js';
import {createToyKit,disposeToyTree} from '../dist/world/toy-kit.js';

test('village trim follows the six local façades without covering the sign or doorway',()=>{
 const kit=createToyKit(),ray=new T.Raycaster();
 let triangles=0;
 assert.equal(VILLAGE_BUILDINGS.length,6);
 for(const config of VILLAGE_BUILDINGS){
  const {id,depth,width,yaw}=config,house=buildVillageBuilding(kit,config);
  const mesh=part=>house.getObjectByName('village.'+id+'.'+part);
  const wood=mesh('joinery'),glass=mesh('side-panes');
  assert(wood?.isMesh&&glass?.isMesh,id);
  assert(wood.material.vertexColors);
  for(const obj of [wood,glass]){
   const g=obj.geometry;
   triangles+=g.index.count/3;
   for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
   g.computeBoundingBox();
   assert(g.boundingBox.min.y>0&&g.boundingBox.max.y<(config.height??2.45)+1.84);
   assert(g.boundingBox.max.z<depth/2+.72);
   assert(g.boundingBox.max.x<width/2+.38);
  }
  house.updateMatrixWorld(true);
  const direction=new T.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  for(const [part,y,offsets] of [['door',.84,[-.36,0,.36]],['sign',mesh('sign').position.y,[-.95,0,.95]]]){
   for(const x of offsets){
    ray.set(house.localToWorld(new T.Vector3(x,y,depth/2+2)),direction);
    assert.equal(ray.intersectObjects([wood,glass,mesh(part)],false)[0]?.object?.name,mesh(part).name,id+' '+part);
   }
  }
 }
 assert(triangles<5200,'two detail meshes per façade must stay small');
 disposeToyTree(kit.root);
});

test('side windows share dusk lighting, restore daylight, and release their geometry',()=>{
 const kit=createToyKit();
 const houses=VILLAGE_BUILDINGS.map(c=>buildVillageBuilding(kit,c));
 const windows=houses.map(h=>h.getObjectByName(h.name+'.side-panes'));
 const day=windows.map(m=>m.material.color.getHex());
 applyEnvironmentMood(kit.root,{glow:1});
 assert(windows.every(m=>m.material.emissiveIntensity>0));
 applyEnvironmentMood(kit.root,{glow:0});
 let freed=0;
 for(const [i,m] of windows.entries()){
  assert.equal(m.material.color.getHex(),day[i]);
  m.geometry.addEventListener('dispose',()=>freed++);
  m.material.addEventListener('dispose',()=>freed++);
 }
 disposeToyTree(kit.root);
 assert.equal(freed,windows.length*2);
});
