import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3} from 'three';
import {buildIslandScenery} from '../dist/island-connections/scenery.js';
import {ISLAND_LANDMARKS} from '../dist/island-connections/layout.js';
import {disposeToyTree} from '../dist/world/toy-kit.js';

test('the distant islands keep their anchors and footprints with one small detail batch each',()=>{
 const scenery=buildIslandScenery();
 let triangles=0,released=0;
 for(const [slug,key]of [['cloud-castle','cloudCastle'],['observatory','observatory']]){
  const island=scenery.getObjectByName('island-connections.'+slug);
  assert.deepEqual(island.position.toArray(),[...ISLAND_LANDMARKS[key].anchor]);
  const detail=island.getObjectByName(island.name+'.details');
  assert(detail.isMesh&&detail.material.vertexColors&&!detail.children.length);
  const geometry=detail.geometry;
  triangles+=geometry.index.count/3;
  const bounds=new Box3();
  for(const child of island.children)if(child!==detail)bounds.expandByObject(child);
  const extra=new Box3().setFromObject(detail);
  for(const axis of ['x','z'])assert(extra.min[axis]>=bounds.min[axis]&&extra.max[axis]<=bounds.max[axis]);
  assert(extra.min.y>=bounds.min.y);
  geometry.addEventListener('dispose',()=>released++);
  detail.material.addEventListener('dispose',()=>released++);
 }
 assert(triangles<=2200);
 disposeToyTree(scenery);
 assert.equal(released,4);
});
