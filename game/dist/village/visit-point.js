import {findInteraction} from '../interactions.js';
import {canMove} from '../physics.js';

// Residents wander. Use the live interaction list in world coordinates and
// test the same collision + target priority that the action button uses.
export function visitPoint(world,ground,extra,activityId){
 const target=[...world.interactables,...extra].find(t=>t.id===activityId);
 if(!target)return null;
 const talking=target.type==='resident';
 const available=(x,z)=>canMove(ground,x,z)&&
  findInteraction(world,{x,z},extra,ground)?.id===activityId;
 const {x,z}=target.at;
 if(!talking&&available(x,z))return {x,z};
 const radii=talking?[1.38,1.44,1.52,1.29,1.62,1.80,1.88,1.95,2,1.18,1.06,.94,.8,.6,.4,0]:[.25,.5,.75,1,1.25,1.5];
 for(const r of radii){
  if(r>target.radius)continue;
  for(let n=0;n<32;n++){
   const a=n*Math.PI/16,px=x+r*Math.sin(a),pz=z+r*Math.cos(a);
   if(available(px,pz))return {x:px,z:pz,yaw:Math.atan2(x-px,z-pz)};
  }
 }
 return null;
}
