import {ResidentController} from '../residents.js';
import {createResident,poseResident,disposeResident} from './residents.js';
import {residentDay} from './daily-life.js';
import {RADIUS} from '../physics.js';

// These short walks stay on opposite verges. Their complete swept body
// envelopes clear the exercise circle, house doors and collectable stars.
const visitors=[
 {id:'capybara',name:'카피바라',role:'광장에서 책 읽는 친구',text:'도서관에서 한 쪽만 더 읽으려다 여기까지 왔어요. 별 모양 바닥을 보니 책 속의 별도 반짝이는 것 같아요.',
  home:{x:4.4,z:-.05,yaw:-.55},away:{x:4.91,z:-1.47,yaw:-.9},radius:.65,interactionRadius:1.8,rest:7.8,speed:.39},
 {id:'armadillo',name:'아르마딜로',role:'꽃길을 걷는 친구',text:'방금 이쪽 꽃들이 나란히 고개를 숙였어요. 가만히 기다리면 다음 바람이 어느 쪽에서 오는지 보여요.',
  home:{x:-4.23,z:-.18,yaw:-.65},away:{x:-3.88,z:-1.34,yaw:-1.96},radius:.65,interactionRadius:1.8,rest:5.3,speed:.35}
];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const ease=t=>{const x=clamp(t,0,1);return x*x*(3-2*x)};
function turn(r,angle,dt){
 const delta=wrap(angle-r.yaw);
 r.yaw+=clamp(delta,-2*dt,2*dt);
 return Math.abs(delta)<.08;
}
class SquareStroll extends ResidentController{
 constructor(room){
  super(room);
  this.waiting=[];
 }
 collisionWorld(){
  return {...this.room,circles:[...(this.room.circles??[]),...this.residents.map(r=>({
   x:r.x,z:r.z,radius:r.spec.radius,residentId:r.id
  }))]};
 }
 interactions(){
  const targets=super.interactions();
  if(residentDay()==='night')for(const t of targets)t.text=t.residentId==='capybara'
   ?'오늘 마지막으로 읽은 문장은 별을 세는 이야기였어요. 이제 진짜 별을 찾아보려고요.'
   :'해가 지니까 낮에는 못 보던 밝은 꽃잎이 보여요. 가로등 아래서 잠시 쉬어 갈래요?';
  return targets;
 }
 update(dt,player,paused,reduced){
  if(!Number.isFinite(player?.x)||!Number.isFinite(player?.z))return;
  // Delayed models never pop into the player's current space.
  for(let i=this.waiting.length-1;i>=0;i--){
   const r=this.waiting[i];
   if(Math.hypot(r.x-player.x,r.z-player.z)<1.85)continue;
   this.waiting.splice(i,1);
   r.model.visible=true;this.residents.push(r);
  }
  if(paused||!Number.isFinite(dt)||dt<=0)return;
  dt=Math.min(.05,dt);
  for(const r of this.residents){
   const {spec,model}=r;
   const dx=player.x-r.x,dz=player.z-r.z,d=Math.hypot(dx,dz);
   r.moving=false;
   if(!reduced){
    r.elapsed+=dt;
    const attention=ease((3.3-d)/1.26);
    const face=wrap(Math.atan2(dx,dz)-r.yaw);
    r.glance+=(attention*clamp(face,-.45,.45)-r.glance)*(1-Math.exp(-dt*4));
    if(d>2.04){
     if(r.wait>0){
      const stop=r.outbound?spec.home:spec.away;
      if(turn(r,stop.yaw,dt))r.wait=Math.max(0,r.wait-dt);
     }else{
      const goal=r.outbound?spec.away:spec.home;
      const x=goal.x-r.x,z=goal.z-r.z,remaining=Math.hypot(x,z);
      if(remaining<.002){
       r.outbound=!r.outbound;r.speed=0;
       r.wait=spec.rest+(residentDay()==='night'?2.5:0);
      }else if(turn(r,Math.atan2(x,z),dt)){
       r.speed=Math.min(spec.speed,r.speed+.85*dt,Math.sqrt(1.8*remaining));
       const step=Math.min(remaining,dt*r.speed);
       if(Math.hypot(dx-step*x/remaining,dz-step*z/remaining)>RADIUS+spec.radius+.08){
        r.x+=step*x/remaining;r.z+=step*z/remaining;r.distance+=step;r.moving=true;
       }
      }
     }
    }else{
     r.speed=0;
     turn(r,r.yaw+face,dt);
    }
   }
   model.position.set(r.x,.045,r.z);model.rotation.y=r.yaw;
   poseWalker(r,reduced,d);
  }
 }
}
function poseWalker(r,reduced,d){
 const {model,moving}=r,reading=r.id==='capybara';
 const t=reduced?0:r.elapsed,step=r.distance/.52*Math.PI*2;
 const pause=reduced||moving?0:ease((d-1.9)/1.4);
 const lean=pause*(.5-.5*Math.cos(t*(reading?1.15:1.65)));
 const {parts:p,restPose:rest}=model.userData;
 poseResident(model,{time:step/5,walking:moving,headYaw:reduced?0:r.glance+pause*Math.sin(t*.85)*.17,showBook:reading});
 p.Head.rotation.x+=reading?.075+lean*.12:lean*.25;
 p.Head.rotation.z+=lean*(reading?.035:-.08);
 if(reading){
  p.Book.position.y=rest.Book.position.y+lean*.018;
  p.Book.rotation.x=rest.Book.rotation.x-.13*lean;
 }
 for(const [side,sign] of [['L',-1],['R',1]]){
  const foot='Foot.'+side,arm='Arm.'+side;
  p[foot].position.z=rest[foot].position.z+(moving?sign*.076*Math.cos(step):0);
  p[arm].rotation.copy(rest[arm].rotation);
  p[arm].rotation.x-=reading?lean*.065:moving?sign*.12*Math.cos(step):lean*.18;
 }
}

// The square and its portals are usable even if a visitor cannot load.
export function attachSquareStroll(view,room,load=createResident){
 const controller=new SquareStroll(room);
 let alive=true;
 view.residents=controller;
 view.updateResidents=(dt,player,paused=false,reduced=false)=>controller.update(dt,player,paused,reduced);
 view.strollReady=Promise.allSettled(visitors.map(async spec=>{
  const model=await load(spec.id,{showBook:spec.id==='capybara'});
  if(!alive){disposeResident(model);return;}
  const {x,z,yaw}=spec.home;
  const actor={id:spec.id,spec,model,x,z,yaw,outbound:true,wait:spec.rest*.69,speed:0,moving:false,elapsed:0,distance:0,glance:0};
  model.position.set(x,.045,z);model.rotation.y=yaw;model.visible=false;
  view.root.add(model);controller.waiting.push(actor);
 }));
 const dispose=view.dispose.bind(view);
 view.dispose=()=>{
  if(!alive)return;
  alive=false;
  for(const r of [...controller.residents,...controller.waiting])disposeResident(r.model);
  controller.residents.length=controller.waiting.length=0;
  dispose();
 };
 return view;
}
