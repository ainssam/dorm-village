import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createPhotoArrivalCamera} from '../dist/village/photo-arrival.js';
import {WALL_SLOTS} from '../dist/village/photo-config.js';

test('the complete saved frame remains visible when visiting either wall and rotating the viewport',()=>{
 const house=new THREE.Group(),wall=new THREE.Group();
 house.position.set(3,0,6);
 house.rotation.y=.45;
 house.add(wall);
 for(const slot of Object.values(WALL_SLOTS)){
  const view=createPhotoArrivalCamera(wall,slot);
  for(const [width,height] of [[1280,720],[390,844],[320,568],[844,390]]){
   const camera=view.fit(width,height);
   for(const dx of [-.71,.71])for(const dy of [-.56,.56]){
    const screen=wall.localToWorld(new THREE.Vector3(slot.x+dx,slot.y+dy,slot.z+.12)).project(camera);
    assert.ok(Math.abs(screen.x)<.8&&Math.abs(screen.y)<.8,JSON.stringify({slot:slot.label,width,height,screen}));
   }
  }
 }
});
