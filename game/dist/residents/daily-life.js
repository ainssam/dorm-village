import {
 BufferGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh,
 MeshStandardMaterial, SphereGeometry, Vector3
} from 'three';
import {timeOfDay} from '../world/time-of-day.js';

const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
const ease=t=>{const x=clamp(t);return x*x*(3-2*x)};
const pulse=(t,start,end,fade)=>ease((t-start)/fade)*ease((end-t)/fade);
const easeAngle=(angle,limit)=>clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-limit,limit);
let lastMinute, daylight;
// Use the same Seoul clock as the sky. Animation runs on the room clock so
// opening a modal pauses the action instead of skipping part of a gesture.
export function residentDay(now=Date.now()){
 const minute=Math.floor(now/60000);
 if(minute!==lastMinute){
  lastMinute=minute;
  daylight=timeOfDay(new Date(now)).id;
 }
 return daylight;
}
function visitor(model,player,range){
 if(!Number.isFinite(player?.x)||!Number.isFinite(player?.z))return 0;
 const x=player.x-model.position.x,z=player.z-model.position.z;
 return easeAngle(Math.atan2(x,z)-model.rotation.y,.48)*ease((range-Math.hypot(x,z))/1.5);
}

// The regular model pose has already restored its rest transforms. Only
// articulate upper joints, leaving the feet, collision and boarding paths alone.
export function guideRoutine(model,player,time,day=residentDay()){
 const {parts:p,id}=model.userData;
 const harbor=id==='harbor-seal',night=day==='night',morning=day==='morning';
 const t=time%(night?21:morning?13:16);
 const check=pulse(t,.5,5.7,1.2),signal=pulse(t,2.1,5,.85),settle=pulse(t,8,10.7,1.1);
 const glance=visitor(model,player,4.5);
 // A seal turns towards the boats on its left, the glider looks up the runway.
 p.HeadRig.rotation.y+=glance+check*(harbor?-.47:.39)*(1-Math.abs(glance)*1.8);
 p.HeadRig.rotation.x+=check*(harbor?.105:-.16)+settle*(night?.18:.085);
 p.BodyRig.rotation.y+=check*(harbor?-.145:.10);
 if(harbor){
  p['Arm.L'].rotation.x-=signal*.82;
  p['Arm.L'].rotation.z-=signal*(.23+.065*Math.sin(t*6));
  p.HeadRig.rotation.z-=settle*.048;
 }else{
  p['Arm.R'].rotation.z+=signal*.84;
  p['Arm.R'].rotation.x-=signal*(.49+.10*Math.sin(t*5));
  if(p.Tail)p.Tail.rotation.z+=.15*Math.sin(time*1.8)+signal*.24;
  if(p['Ear.R'])p['Ear.R'].rotation.z+=pulse(t,1.1,1.75,.25)*.18;
 }
}

function pinwheel(){
 const holder=new Group(),pivot=new Group(),vertices=[],colors=[];
 holder.name='Moa.pinwheel';
 const stick=new Mesh(new CylinderGeometry(.014,.015,.34,7),new MeshStandardMaterial({color:0xb08352}));
 stick.position.y=.105;holder.add(stick);pivot.position.set(0,.275,.018);holder.add(pivot);
 const cap=new Mesh(new SphereGeometry(.034,8,6),new MeshStandardMaterial({color:0xffdc6c}));
 cap.position.z=.024;pivot.add(cap);
 // Four folded paper vanes in one coloured buffer.
 for(let i=0;i<4;i++){
  const angle=i*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
  const paper=[[.94,.30,.21],[.14,.65,.54],[1,.68,.12],[.36,.54,.94]][i];
  const tip=[.12,.115,0],fold=[.027,.145,.045],axis=[0,0,0],edge=[-.036,.082,.012];
  for(const [x,y,z] of [axis,tip,fold,axis,fold,edge]){
   vertices.push(c*x-s*y,s*x+c*y,z);
   colors.push(...paper);
  }
 }
 const geo=new BufferGeometry();
 geo.setAttribute('position',new Float32BufferAttribute(vertices,3));
 geo.setAttribute('color',new Float32BufferAttribute(colors,3));
 geo.computeVertexNormals();
 pivot.add(new Mesh(geo,new MeshStandardMaterial({vertexColors:true,side:DoubleSide,roughness:.88})));
 return {holder,pivot};
}

// A rigid shoulder turn preserves the sleeve's original contour as well as
// its join to the hand. Restore it before the ride/seat solver takes control.
export function resetMoaRoutine(model){
 const {parts:p,armMeshes,windToy}=model.userData;
 if(!windToy)return;
 windToy.holder.visible=false;
 armMeshes.R.position.set(0,0,0);armMeshes.R.rotation.x=0;
 p.BodyRig.rotation.z=0;p.BodyRig.rotation.y=0;
}
export function moaRoutine(model,player,time,cooldown,day=residentDay()){
 const data=model.userData,p=data.parts;
 if(!data.windToy){
  data.windToy=pinwheel();model.add(data.windToy.holder);
 }
 const {holder,pivot}=data.windToy;
 const night=day==='night',t=time%(night?13:9.6);
 const lift=pulse(t,.07,night?3.6:5.3,.67)*ease(cooldown/.55);
 const look=visitor(model,player,4.6);
 p.BodyRig.rotation.y=look*.52;
 p.BodyRig.rotation.z=lift*.038+(night?.047:.025)*pulse(t,6,8,.65);
 holder.visible=lift>.005;
 if(!holder.visible)return;
 const arm=data.armMeshes.R,hand=p['Hand.R'];
 const angle=-lift*(.96+.10*Math.sin(2.3*t)),s=Math.sin(angle),c=Math.cos(angle);
 const y=.49,z=.015;
 arm.rotation.x=angle;
 arm.position.set(0,y-y*c+z*s,z-y*s-z*c);
 hand.position.applyAxisAngle(holder.userData.axis??=new Vector3(1,0,0),angle).add(arm.position);
 hand.rotation.x=angle;
 holder.position.copy(hand.position);holder.position.x-=.026;
 holder.rotation.set(.36*lift,.82,-.06+.055*Math.sin(2.8*t),'YXZ');
 // A gust winds up, then the folded paper coasts in the lull.
 pivot.rotation.z=-(t*(night?2.2:4.7)-.95*Math.sin(1.9*t));
 holder.scale.setScalar(.95*ease(lift*1.55));
}

function waterSpray(){
 const stream=new Group(),geometry=new SphereGeometry(.032,7,5);
 stream.name='Gardener.sprinkle';
 const material=new MeshStandardMaterial({color:0x69cae7,roughness:.32});
 for(let i=0;i<6;i++)stream.add(new Mesh(geometry,material));
 return stream;
}
export function gardenerRoutine(model,player,actor,time,day=residentDay()){
 const {parts:p,restPose:rest}=model.userData;
 const water=actor.careMode==='water'&&!actor.courtesy,inspect=actor.careMode==='inspect'&&!actor.courtesy;
 const t=actor.careTime,lean=inspect?pulse(t,0,2.5,.5):0,pour=water?pulse(t,0,4,.72):0;
 const check=actor.careMode==='idle'?pulse(t,0,3,.75):0;
 p.Head.rotation.y=rest.Head.rotation.y+.35*lean+.19*pour+visitor(model,player,4.6)*(1-lean-pour);
 p.Head.rotation.x=rest.Head.rotation.x+lean*(.28+.035*Math.sin(t*4))+pour*.20+check*(day==='night'?-.14:.06);
 p.Head.rotation.z=rest.Head.rotation.z+.065*lean;
 p['Arm.L'].rotation.z-=lean*.22+check*(day==='morning'?.48:.28);
 // Keep the original arm, hand and can together while tipping the spout.
 p['Arm.R'].position.y=rest['Arm.R'].position.y+.105*pour;
 p['Arm.R'].rotation.x=rest['Arm.R'].rotation.x-.55*pour;
 p.WateringCan.rotation.z=rest.WateringCan.rotation.z+pour*(-.58+.043*Math.sin(3*t));
 p.WaterDrops.visible=false;
 if(pour<=.76)return;
 const stream=model.userData.stream??=waterSpray();
 if(!stream.parent)model.add(stream);
 stream.visible=true;
 // Transform the actual lip into the gardener's frame. The local shower
 // ends inside the east bed and never writes to the player's garden state.
 p.CanBody.updateWorldMatrix(true,false);
 const from=stream.userData.origin??=new Vector3();
 model.worldToLocal(p.CanBody.localToWorld(from.set(.418,.056,.029)));
 const size=ease((pour-.76)/.24);
 for(let i=0;i<stream.children.length;i++){
  const drop=stream.children[i],f=(time*2.15+i/stream.children.length)%1;
  drop.position.set(from.x+f*(.062*Math.sin(i*5)-.01),from.y+f*.04-f*f*(from.y-.065),from.z+f*(.22+.08*Math.cos(i*3)));
  drop.scale.set(size,size*(1+.45*f),size);
 }
}
