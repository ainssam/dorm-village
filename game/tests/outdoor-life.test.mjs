import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {plantVillage,plantFair,plantObservatory,plantPlaySpace} from '../dist/world/island-gardens.js';
import {addCoastalGroves} from '../dist/world/coastal-groves.js';
import {MILL,COPSES} from '../dist/world/grove-layout.js';
import {VILLAGE_LAYOUT as layout} from '../dist/world/village-layout.js';
import {attachOutdoorLife} from '../dist/world/outdoor-life.js';
import {pointInPolygon} from '../dist/world/path-union.js';
import {disposeToyTree} from '../dist/world/toy-kit.js';
import {canMove} from '../dist/physics.js';
import {ROOMS} from '../dist/world/rooms.js';

const now=Date.parse('2026-12-12T13:00:00+09:00');
function create(id){
 const root=new T.Group();
 if(id==='courtyard'){plantVillage(root,layout);addCoastalGroves(root,layout)}
 else if(id==='amusementIsland')plantFair(root);
 else if(id==='observatoryIsland')plantObservatory(root);
 else plantPlaySpace(root,id==='park');
 return attachOutdoorLife({root,dispose(){disposeToyTree(root)}},id);
}
test('trees, colour washes and the mill stay on land and keep walking routes open',()=>{
 const root=new T.Group(),group=addCoastalGroves(root,layout),m=new T.Matrix4(),p=new T.Vector3();
 const r=ROOMS.courtyard;
 for(const t of [...COPSES,MILL]){
  assert(r.obstacles.some(o=>o.id===t.id));
  assert(!canMove(r,t.x,t.z));
  for(const path of layout.paths)for(let i=1;i<path.points.length;i++){
   const [x,z]=path.points[i-1],[a,b]=path.points[i],dx=a-x,dz=b-z;
   const f=Math.max(0,Math.min(1,((t.x-x)*dx+(t.z-z)*dz)/(dx*dx+dz*dz||1)));
   assert(Math.hypot(x+f*dx-t.x,z+f*dz-t.z)>t.hx+path.width/2,t.id+' / '+path.id);
  }
 }
 let draws=0;
 group.updateMatrixWorld(true);group.traverse(mesh=>{
  if(!mesh.isMesh)return;
  draws++;
  if(mesh.name==='coast.shallows')return;
  const pos=mesh.geometry.attributes.position;
  for(let i=0;i<(mesh.count??1);i++){
   if(mesh.isInstancedMesh)mesh.getMatrixAt(i,m);else m.copy(mesh.matrixWorld);
   for(let j=0;j<pos.count;j++){
    p.fromBufferAttribute(pos,j).applyMatrix4(m);
    assert(pointInPolygon(layout.island.shorePolygon,[p.x,p.z]),mesh.name+' #'+i);
   }
  }
 });
 assert(draws<=9);disposeToyTree(root);
});
for(const id of ['courtyard','park','playground','amusementIsland','observatoryIsland']){
 test(id+' flower visitors take off, settle, pause, respect reduced motion and release once',()=>{
  const v=create(id),life=v.ambience,group=v.root.getObjectByName('garden.butterflies');
  assert.equal(group.children.length,3);
  let disposed=0;
  group.children.forEach(m=>m.addEventListener('dispose',()=>disposed++));
  const start=life.snapshot();
  assert(start.wings.length>=2&&start.wings.length<=(id==='courtyard'?6:3));
  let low=Infinity,high=-Infinity,fold=Infinity,spread=-Infinity;
  for(let i=0;i<122;i++){
   life.update(.05,{now});
   const {wings}=life.snapshot();
   for(const [x,y,z,angle]of wings){
    assert(Number.isFinite(x+z+angle)&&y>.1&&y<2.3);
    low=Math.min(y,low);high=Math.max(y,high);fold=Math.min(angle,fold);spread=Math.max(angle,spread);
   }
  }
  assert(high-low>.6&&spread-fold>.75);
  const free=life.snapshot();assert.notDeepEqual(free.flower,start.flower);
  if(id==='courtyard')assert.notEqual(free.mill,start.mill);
  life.update(.05,{paused:true,now});assert.deepEqual(life.snapshot(),free);
  life.update(.05,{overview:true,now});assert.deepEqual(life.snapshot().wings,[]);
  life.update(.05,{reduced:true,now});const still=life.snapshot();assert.deepEqual(still.flower,start.flower);
  for(let i=0;i<50;i++)life.update(.05,{reduced:true,now:now+i*1200});
  assert.deepEqual(life.snapshot(),still);
  life.update(.05,{now:now+8*3600000});assert(life.snapshot().night);
  v.dispose();v.dispose();assert.equal(disposed,3);
 });
}
test('only enabled, valid local precipitation hides the butterflies',()=>{
 const view=create('park'),snapshot={city:{id:'seoul'},fetchedAtUtcMs:now,validAtUtcMs:now,intervalSec:900,rainMm:1,showersMm:0,snowfallCm:0,cloudCoverPct:80,windSpeedMps:4,windFromDeg:0};
 let enabled=true;
 const weather={getState:()=>({enabled,visualsEnabled:true,snapshot,selectedCityId:'seoul'})};
 view.ambience.update(.06,{now,weather});assert.deepEqual(view.ambience.snapshot().wings,[]);
 enabled=false;view.ambience.update(.06,{now:now+1000,weather});assert(view.ambience.snapshot().wings.length);
 enabled=true;view.ambience.update(.06,{now:now+86400000,weather});assert(view.ambience.snapshot().wings.length);view.dispose();
});
