import * as THREE from 'three';
import {campLanterns} from './camp-lanterns.js';
import {PLAZA} from '../plaza/layout.js';

const fireSeat=PLAZA.seats[0].id,seaSeat='courtyard.camp-chair.1';
export const scenes=[
 ['fire','불멍','친구들과 모닥불 곁에',19],
 ['sea','바다 멍','노을부터 밤바다까지',22],
 ['show','불꽃놀이','피아노에 맞춰 피는 꽃',Infinity],
 ['sky','별자리','별똥별에 소원 빌기',30]
];
const coasts={live:'지금',sunset:'노을',rain:'비',night:'밤바다'};
const picker=`<p>도름이와 어디에서 쉴까요?</p>
 <div class="quiet-picks">${scenes.map(([id,title,desc])=>`<button data-quiet="${id}"><i aria-hidden="true"><em></em></i><strong>${title}</strong><small>${desc}</small></button>`).join('')}</div>
 <button data-quiet="tour"><b>☾　알아서 놀기 · 밤 산책</b><small>네 풍경을 차례로 돌아봐요</small></button>
 <div class="quiet-info"><button data-quiet-music></button><small>잠시 기다리면 안내가 사라져요.<br>화면을 톡 누르면 다시 보여요.</small></div>`;

// Use a second camera so leaving the log restores the player's own zoom and heading.
function fireFrame(source,stage,scene,reduced){
 let view=null,elapsed=0,tent=null,lanterns=null;
 const light=new THREE.PointLight(0xff983b,0,6,1.65);
 light.position.set(PLAZA.fire.x,1.22,PLAZA.fire.z);
 const dest=new THREE.OrthographicCamera();
 dest.position.set(-22.25,10,7.5);dest.lookAt(-12.25,1,27.5);
 function update(active,dt,burning){
  if(!active){if(view){view=null;tent=null;elapsed=0;light.removeFromParent();lanterns.group.removeFromParent();delete stage.dataset.byFire;}return;}
  if(!view){
   view=source.clone();tent=scene.getObjectByName('plaza.campsite-tent');
   lanterns??=campLanterns();scene.add(light,lanterns.group);stage.dataset.byFire='';
  }
  elapsed+=dt;
  const ratio=stage.clientWidth/Math.max(1,stage.clientHeight);
  const h=Math.max(6.5,8.85/ratio),w=h*ratio,t=reduced?1:Math.min(1,elapsed/1.2),f=t*t*(3-2*t);
  view.position.lerpVectors(source.position,dest.position,f);
  view.quaternion.slerpQuaternions(source.quaternion,dest.quaternion,f);
  view.zoom=1;
  for(const [key,value] of [['top',h/2],['bottom',-h/2],['left',-w/2],['right',w/2]])
   view[key]=THREE.MathUtils.lerp(source[key]/source.zoom,value,f);
  view.updateProjectionMatrix();view.updateMatrixWorld();
  light.intensity=burning?f*(11+(reduced?0:.4*Math.sin(elapsed*7)+.23*Math.sin(elapsed*17))):0;
 }
 return {update,get camera(){return view;},
  render(renderer){
   const wasVisible=tent?.visible;
   if(tent)tent.visible=false;
   try{renderer.render(scene,view);}finally{if(tent)tent.visible=wasVisible;}
  },
  dispose(){update(false);lanterns?.dispose();}
 };
}

export function createQuietTime({stage,ui,audio,stroll,prepare,travel,seat,leave,view,camera,scene,reduced}){
 const listeners=new AbortController(),opts={signal:listeners.signal,capture:true};
 const frame=fireFrame(camera,stage,scene,reduced);
 const dock=document.createElement('section');
 dock.id='quiet-dock';dock.hidden=true;dock.setAttribute('aria-label','힐링 모드');
 dock.innerHTML=`<div class="quiet-coast">${Object.entries(coasts).map(([key,name])=>`<button data-sea="${key}">${name}</button>`).join('')}</div>
 <div class="quiet-bar"><b></b><button data-quiet-sound></button><button data-quiet-hold></button><button data-quiet-next>다음</button><button data-quiet-end>그만</button></div>`;
 stage.append(dock);
 const bar=dock.querySelector('.quiet-bar'),coast=dock.querySelector('.quiet-coast');
 const hold=bar.querySelector('[data-quiet-hold]'),sound=bar.querySelector('[data-quiet-sound]');
 const trigger=document.querySelector('#quiet-open'),walk=document.createElement('button');
 walk.textContent='밤 산책';walk.type='button';walk.id='night-stroll';
 document.querySelector('#auto-stroll')?.append(walk);
 let pendingWalk=false,trip=null,gone=false,resting=false,hidden=false,still=0,coastChoice='sunset',mood=null;
 const wake=()=>{still=0;if(hidden){hidden=false;delete stage.dataset.quietIdle;}};
 function soundLabel(button,long=false){
  const {enabled,error}=audio.snapshot();
  button.textContent=(long?'♫  ':'')+(error?'재시도':enabled?'소리 끄기':'소리 켜기');
  button.setAttribute('aria-pressed',String(enabled));
 }
 function paint(){
  const {camp}=view(),id=trip?.id,sea=id==='sea'||(!trip&&camp?.mode==='beach');
  dock.hidden=!trip&&!sea;bar.hidden=!trip||id==='sky';coast.hidden=!sea;
  if(sea)for(const btn of coast.children)btn.setAttribute('aria-pressed',String(btn.dataset.sea===camp?.seascape));
  if(!trip)return;
  bar.querySelector('b').textContent=scenes[trip.index][1];
  hold.textContent=trip.hold?(trip.tour?'이어가기':'밤 산책'):'머물기';
  const skyHold=document.querySelector('[data-sky-hold]');
  if(skyHold)skyHold.textContent=hold.textContent;
  soundLabel(sound);
 }
 function toggleHold(){
  if(!trip)return;
  trip.tour=true;trip.hold=!trip.hold;trip.age=0;
  if(trip.id==='show')view().plaza.setRepeat(trip.hold);
  paint();wake();
 }
 function cleanSeat(t){
  const {camp,plaza,pose}=view();
  if(pose===seaSeat||pose===fireSeat){camp?.cancel({suppressReentry:true});leave();}
  if(t.lit&&plaza.snapshot()?.burning)void plaza.toggleFire();
  if(t.fromMuted!=null)plaza.setMuted(t.fromMuted);
  t.lit=false;t.fromMuted=null;plaza.close();
 }
 function exit(next=false){
  if(!trip)return;
  const t=trip;
  if(t.leaving){if(!next)t.next=false;return;}
  t.leaving=true;t.next=next;
  const {plaza}=view();
  if(t.id==='sky'&&ui.skyActive){ui.close();return;}
  if(t.id==='show'&&plaza.busy){plaza.stopFireworks();return;}
  finish(t);
 }
 function suspend(){
  pendingWalk=false;walk.textContent='밤 산책';
  if(trip?.fromMuted!=null)view().plaza.setMuted(trip.fromMuted);
  trip=null;wake();delete stage.dataset.quiet;frame.update(false);dock.hidden=true;
  resting=false;audio.night(null);mood=null;
 }
 function finish(t){
  if(t!==trip)return;
  cleanSeat(t);trip=null;wake();delete stage.dataset.quiet;paint();
  if(t.next&&!gone)void visit((t.index+1)%scenes.length,t.tour,t.hold);
  else {audio.night(null);mood=null;document.querySelector('#scene')?.focus({preventScroll:true});}
 }
 function fail(t){
  if(t!==trip)return;exit();ui.toast('지금은 자리에 앉기 어려워요. 잠시 후 다시 시도해 주세요.');
 }
 function mixCamp(){
  if(!trip||!['fire','show'].includes(trip.id))return;
  const {enabled,effects}=audio.snapshot();
  view().plaza.setMuted(!enabled||!effects||trip.fromMuted);
 }
 async function visit(index,tour,stay){
  const [id]=scenes[index],t=trip={index,id,tour,hold:stay,age:0,waiting:true};
  stage.dataset.quiet=id;wake();paint();
  try{
   if(id!=='sky'&&view().room!=='courtyard'&&!await travel('courtyard'))return fail(t);
   if(trip!==t||gone)return;
   const {camp,plaza}=view();
   if(id==='sky'){
    ui.sky({healing:true});
    if(!ui.skyActive)return fail(t);
    {
     const controls=document.createElement('div');controls.className='sky-holds';
     controls.innerHTML='<button data-sky-hold>머물기</button><button data-sky-next>다음 풍경</button>';
     controls.firstChild.onclick=toggleHold;controls.lastChild.onclick=()=>exit(true);
     document.querySelector('#sky-content .sky-heading div').append(controls);
    }
   }else{
    if(id==='sea')camp.setSeascape(tour?'night':coastChoice);
    if(id==='fire'||id==='show'){
     t.fromMuted=plaza.snapshot()?.audio?.muted??false;mixCamp();
     if(id==='fire'&&!plaza.snapshot()?.burning){t.lit=true;void plaza.toggleFire();}
    }
    if(!seat(id==='sea'?seaSeat:fireSeat))return fail(t);
   }
   t.waiting=false;paint();
  }catch(error){console.warn('힐링 모드',error);fail(t);}
 }
 function start(key){
  if(trip||gone||!prepare())return;
  const tour=key==='tour';void visit(tour?0:scenes.findIndex(([id])=>id===key),tour,!tour);
 }
 function open(){
  if(!prepare())return;
  ui.workshop('힐링 모드',picker,()=>{
   const button=document.querySelector('[data-quiet-music]');soundLabel(button,true);
   button.onclick=async()=>{await audio.toggle();soundLabel(button,true);};
   for(const b of document.querySelectorAll('#modal button[data-quiet]'))
    b.onclick=()=>{void audio.gesture();ui.switchTo(()=>start(b.dataset.quiet));};
  },{kind:'quiet-picker',returnButton:false});
 }
 trigger.onclick=open;
 walk.onclick=()=>{
  if(view().locked){pendingWalk=true;walk.textContent='도착 후 출발';return;}
  stroll.stop(true);start('tour');
 };
 hold.onclick=toggleHold;bar.querySelector('[data-quiet-next]').onclick=()=>exit(true);
 bar.querySelector('[data-quiet-end]').onclick=()=>exit();
 sound.onclick=async()=>{await audio.toggle();mixCamp();paint();};
 for(const btn of coast.children)btn.onclick=()=>{
  coastChoice=btn.dataset.sea;view().camp?.setSeascape(coastChoice);paint();wake();
 };
 function interact(e){
  if(!trip&&!resting)return;
  const covered=hidden;wake();
  if(ui.modalOpen){
   if(trip?.id==='sky'&&e.type!=='pointermove'&&!e.target.closest?.('.sky-holds'))trip.age=0;
   return;
  }
  if(e.type==='pointermove'||e.type==='focusin')return;
  if(e.type==='keydown'){
   if(!trip||e.altKey||e.ctrlKey||e.metaKey||e.key==='Tab'||e.key==='Shift')return;
   if(dock.contains(e.target)&&['Enter',' '].includes(e.key))return;
   if(['Escape','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','e','W','A','S','D','E'].includes(e.key))exit();
  }else if((!covered&&!trip)||dock.contains(e.target))return;
  e.stopImmediatePropagation();e.preventDefault();
 }
 for(const type of ['pointerdown','pointermove','keydown','focusin','wheel'])window.addEventListener(type,interact,opts);
 function tick(dt){
  if(gone||document.hidden)return;
  if(pendingWalk&&(!stroll.active||!view().locked)){
   pendingWalk=false;walk.textContent='밤 산책';
   if(stroll.active){stroll.stop(true);start('tour');}
  }
  const {pose,phase,plaza,camp,room,blocked}=view();
  const fire=pose===fireSeat,sea=camp?.mode==='beach',show=plaza.busy;
  const next=room==='courtyard'&&!blocked&&(fire||sea||show);
  if(next!==resting){resting=next;wake();paint();}
  frame.update(fire&&!blocked,dt,fire&&plaza.snapshot()?.burning);
  const music=show?'show':ui.skyActive?'sky':sea?(camp.seascape==='rain'?'rain':'sea'):fire?'fire':null;
  if(music!==mood){mood=music;audio.night(music);}
  const t=trip;
  if(t?.leaving){if(!show&&!ui.modalOpen&&!view().locked)finish(t);return;}
  if(t&&!t.waiting){
   if(t.id==='sky'){
    if(!ui.skyActive){exit();return;}
    if(document.querySelector('#sky-content [data-sky-settings][open]')){t.age=0;return;}
   }else{
    if(room!=='courtyard'||!pose||blocked){exit();return;}
    if(phase!=='active')return;
    if(t.id==='show'){
     if(!t.started){
      plaza.setRepeat(t.hold);t.started=plaza.startFireworks();
      if(!t.started)return fail(t);
     }else if(!show){exit(true);return;}
    }
   }
   if(!t.hold&&(t.age+=dt)>=scenes[t.index][3]){exit(true);return;}
  }
  if(!resting||ui.modalOpen||!document.querySelector('#hud-panel').hidden){wake();return;}
  if(!hidden&&(still+=dt)>4.5){hidden=true;stage.dataset.quietIdle='';}
 }
 return {tick,suspend,render:frame.render,get camera(){return frame.camera;},get active(){return !!trip;},
  dispose(){gone=true;trip=null;wake();delete stage.dataset.quiet;frame.dispose();listeners.abort();dock.remove();walk.remove();trigger.onclick=null;}};
}
