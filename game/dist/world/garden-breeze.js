import * as THREE from 'three';

// The room owns the meshes. No references to a room survive its disposal.
const plants=new WeakMap();
export function registerPlantBatch(mesh,runs,hasBlooms){
 plants.set(mesh,{runs,hasBlooms});
}
const axis=new THREE.Vector3(.43,0,-.9).normalize();
function hinge(x,y,z,flex){
 return {x,y,z,flex,phase:x*.56+z*.28,ripple:x*2.17-z*1.34};
}
function angle(p,time,wind){
 // Long gusts travel across a whole flower bed, with a faster ripple in the leaves.
 const wave=Math.sin(time*2.05-p.phase);
 const gust=.72+.28*Math.sin(time*.83-p.phase*.43);
 return p.flex*wind*(wave*gust+.19*Math.sin(time*3.85-p.ripple));
}

export function createGardenBreeze(root){
 const batches=[],stems=[],flowers=[];
 const turn=new THREE.Matrix4(),original=new THREE.Matrix4(),bent=new THREE.Matrix4();
 root.traverse(node=>{
  if(node.userData.gardenStem){
   const {x,y,z}=node.position;
   stems.push({node,...hinge(x,y,z,.17)});
  }
  const planting=plants.get(node);
  if(!planting)return;
  const attr=node.instanceMatrix,rest=attr.array.slice();
  attr.setUsage(THREE.DynamicDrawUsage);
  const runs=planting.runs.map(({first,count,x,y,z,flex})=>{
   const start=first*16,end=(first+count)*16;
   // The last instance of a bloom is its centre, shared with visiting butterflies.
   const head=planting.hasBlooms?new THREE.Vector3().fromArray(rest,end-4):null;
   if(head)flowers.push(head);
   return {...hinge(x,y,z,flex),start,end,head};
  });
  batches.push({attr,rest,runs});
 });
 let time=0,moving=false;
 function reset(){
  if(!moving)return;
  for(const {attr,rest,runs} of batches){
   attr.array.set(rest);attr.needsUpdate=true;
   for(const run of runs)run.head?.fromArray(rest,run.end-4);
  }
  for(const stem of stems)stem.node.quaternion.identity();
  moving=false;time=0;
 }
 function update(dt,{reduced=false,wind=1}={}){
  if(reduced||!Number.isFinite(wind)||wind<=0){reset();return;}
  if(!Number.isFinite(dt)||dt<=0)return;
  time+=Math.min(.1,dt);
  // Fade into motion after entry or a pause. Always rotate from the original pose.
  const strength=Math.min(1.5,wind)*Math.min(1,time*1.6);
  moving=true;
  for(const stem of stems)stem.node.quaternion.setFromAxisAngle(axis,angle(stem,time,strength));
  for(const {attr,rest,runs} of batches){
   for(const run of runs){
    const {x,y,z,start,end,head}=run;
    turn.makeRotationAxis(axis,angle(run,time,strength));
    const m=turn.elements;
    // Translate by p - R p, so the buried base of the plant stays fixed.
    turn.setPosition(x-(m[0]*x+m[4]*y+m[8]*z),y-(m[1]*x+m[5]*y+m[9]*z),z-(m[2]*x+m[6]*y+m[10]*z));
    for(let i=start;i<end;i+=16){
     original.fromArray(rest,i);
     bent.multiplyMatrices(turn,original).toArray(attr.array,i);
    }
    head?.fromArray(attr.array,end-4);
   }
   attr.needsUpdate=true;
  }
 }
 function dispose(){
  reset();batches.length=stems.length=flowers.length=0;
 }
 return {update,dispose,flowers};
}
