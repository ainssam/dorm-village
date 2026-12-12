import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Vector3} from 'three';
import {ROOMS} from '../dist/world/rooms.js';
import {GARDEN_BEDS} from '../dist/world/garden-layout.js';
import {residentDay} from '../dist/residents/daily-life.js';
import {GardenerController} from '../dist/residents/gardener-controller.js';
import {prepareGardener,poseGardener,disposeGardener} from '../dist/residents/gardener-hedgehog.js';
import {prepareMoaPlaymate,poseMoaPlaymate,disposeMoaPlaymate} from '../dist/residents/moa-playmate.js';
import {prepareTransportStaff,poseTransportStaff,disposeTransportStaff} from '../dist/residents/transport-staff.js';

async function source(id){
 const data=await readFile(new URL('../dist/residents/'+id+'.glb',import.meta.url));
 // Decode the actual rig and vertex data. Image elements are browser-only.
 const loader=new GLTFLoader().register(()=>({name:'noImages',loadTexture:()=>Promise.resolve(null)}));
 return (await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')).scene;
}
function farthest(root){
 root.updateMatrixWorld(true);
 const point=new Vector3();
 let d=0;
 root.traverseVisible(node=>{
  if(!node.isMesh)return;
  const attr=node.geometry.attributes.position;
  for(let i=0;i<attr.count;i++){
   point.fromBufferAttribute(attr,i).applyMatrix4(node.matrixWorld);
   d=Math.max(d,Math.hypot(point.x,point.z));
  }
 });
 return d;
}
test('resident routines use the same Seoul day boundaries as the sky',()=>{
 assert.deepEqual([5,6,11,17,20].map(h=>residentDay(Date.UTC(2026,1,6,h-9))),['night','morning','day','evening','night']);
});

test('Tori turns smoothly, inspects the flowerbed, pours into its footprint and returns',async()=>{
 const controller=new GardenerController(ROOMS.park),actor=controller.residents[0],player={x:0,z:3.45};
 const model=prepareGardener(await source(actor.id));
 const bed=GARDEN_BEDS.find(b=>b.id==='park.flowers'),modes=new Set();
 let sprays=0;
 for(let step=0;step<410;step++){
  const yaw=actor.yaw;
  controller.update(.05,player);
  assert(Math.abs(yaw-actor.yaw)<.126);
  modes.add(actor.careMode);
  model.position.set(actor.x,.04,actor.z);
  model.rotation.y=actor.yaw;
  poseGardener(model,{actor,player,mode:actor.careMode,time:step*.05});
  const spray=model.userData.stream;
  if(!spray?.visible)continue;
  assert.equal(actor.careMode,'water');sprays++;
  for(const drop of spray.children){
   const {x,y,z}=drop.getWorldPosition(new Vector3());
   assert(y>.05&&y<.64);
   assert(Math.abs(x-bed.center.x)<bed.hx&&Math.abs(z-bed.center.z)<bed.hz);
  }
 }
 assert(sprays>35);
 assert.deepEqual([...modes].sort(),['idle','inspect','walk','water']);
 assert.equal(model.userData.stream.visible,false);
 const snapshot=controller.snapshot();controller.update(.05,player,true);
 assert.deepEqual(controller.snapshot(),snapshot);
 actor.careTime=1.2;actor.careMode='water';
 poseGardener(model,{actor,player,mode:'water',time:1,reducedMotion:true});
 assert.equal(model.userData.stream.visible,false);
 assert.equal(model.userData.parts.WaterDrops.visible,false);
 disposeGardener(model);
});

test('Moa holds a spinning pinwheel within the existing body radius and frees both hands for rides',async()=>{
 const model=prepareMoaPlaymate(await source('moa-playmate')),player={x:0,z:2.5};
 const daily={daily:true,player,cooldown:2};
 poseMoaPlaymate(model,{...daily,time:1});
 const {windToy,parts,armMeshes}=model.userData;
 assert(windToy.holder.visible);
 const start=windToy.pivot.rotation.z;
 for(let i=0;i<18;i++){
  poseMoaPlaymate(model,{...daily,time:1+i*.12});
  assert(farthest(model)<=.65);
  assert(windToy.holder.position.distanceTo(parts['Hand.R'].position)<.04);
 }
 assert.notEqual(windToy.pivot.rotation.z,start);
 poseMoaPlaymate(model,{time:2,ride:'swing',seated:1});
 assert(!windToy.holder.visible);
 assert.equal(armMeshes.R.rotation.x,0);assert.equal(armMeshes.R.position.length(),0);
 assert.deepEqual(parts['Hand.R'].position.toArray(),[.605,.59,.06]);
 poseMoaPlaymate(model,{...daily,time:2,reducedMotion:true});
 assert(!windToy.holder.visible);
 let released=0;
 windToy.holder.traverse(n=>n.geometry?.addEventListener('dispose',()=>released++));
 disposeMoaPlaymate(model);
 assert.equal(released,3);
});

for(const id of ['harbor-seal','airport-sugar-glider'])test(id+' looks toward work, responds to the player and keeps feet planted',async()=>{
 const model=prepareTransportStaff(await source(id),{id}),parts=model.userData.parts;
 const foot=parts['Foot.L'].getWorldPosition(new Vector3());
 poseTransportStaff(model,{time:3,player:{x:0,z:4}});
 const yaw=parts.HeadRig.rotation.y;
 assert(id==='harbor-seal'?yaw<-.35:yaw>.3);
 poseTransportStaff(model,{time:3,player:{x:1,z:1.5}});
 assert.notEqual(parts.HeadRig.rotation.y,yaw);
 for(let i=0;i<12;i++){
  poseTransportStaff(model,{time:2+i*.22,player:{x:0,z:2},mode:'greeting'});
  assert(farthest(model)<=.7);
  assert.deepEqual(parts['Foot.L'].getWorldPosition(new Vector3()),foot);
 }
 poseTransportStaff(model,{time:3,player:{x:0,z:2},reducedMotion:true});
 const idle=parts.HeadRig.quaternion.clone();
 poseTransportStaff(model,{time:9,player:{x:0,z:2},reducedMotion:true});
 assert(parts.HeadRig.quaternion.equals(idle));
 disposeTransportStaff(model);
});
