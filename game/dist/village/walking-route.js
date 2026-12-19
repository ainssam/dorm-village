import {canMove,RADIUS} from '../physics.js';
import {lineClear} from '../interactions.js';

export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const steps=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]];
// Plan on the collision surface, then drop waypoints that have a clear sightline.
// The actual walk still passes through the game's frame-by-frame foot collision.
export function walkingRoute(world,origin,destination){
 if(!destination||!origin||distance(origin,destination)>46)return [];
 const end={x:destination.x,z:destination.z};
 if(lineClear(world,origin,end,RADIUS))return [end];
 const queue=[{x:origin.x,z:origin.z,i:0,j:0}],seen=new Set([0]),step=.34;
 for(let k=0;k<queue.length&&k<3400;k++){
  const p=queue[k];
  if(distance(p,end)<.86&&lineClear(world,p,end,RADIUS)){
   const raw=[end];
   for(let prev=p;prev.parent;prev=prev.parent)raw.push({x:prev.x,z:prev.z});
   const route=[];let here=origin;
   while(raw.length){
    let at=raw.findIndex(t=>lineClear(world,here,t,RADIUS+.015));
    if(at===-1)at=raw.length-1;
    here=raw[at];route.push(here);raw.length=at;
   }
   return route;
  }
  for(const [di,dj] of steps){
   const i=p.i+di,j=p.j+dj,key=1024*i+j;
   if(seen.has(key))continue;
   const x=origin.x+i*step,z=origin.z+j*step;
   if(!canMove(world,x,z)){seen.add(key);continue;}
   if(di&&dj&&(!canMove(world,x,p.z)||!canMove(world,p.x,z)))continue;
   seen.add(key);queue.push({x,z,i,j,parent:p});
  }
 }
 return [];
}
// A short first step can be the only way out of a corner.
export function nextTurn(world,position,route){
 while(route.length>1&&distance(position,route[0])<.54&&lineClear(world,position,route[1],RADIUS))route.shift();
 return route.length>1?route[0]:null;
}
export function walkAxes(camera,position,target){
 const x=target.x-position.x,z=target.z-position.z,n=Math.hypot(x,z);
 if(n<.008)return {x:0,z:0};
 // Orthographic camera basis, projected onto the ground plane.
 const fx=-camera.matrixWorld.elements[8],fz=-camera.matrixWorld.elements[10];
 const scale=Math.min(.77,n*5.6)/((Math.hypot(fx,fz)||1)*n);
 return {x:(-fz*x+fx*z)*scale,z:(fx*x+fz*z)*scale};
}
