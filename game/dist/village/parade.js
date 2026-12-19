import {walkingRoute,nextTurn} from './walking-route.js';
import {Vector3} from 'three';
import {ROOMS} from '../world/rooms.js';
import {PETS,COLORS,newParade,advanceParade,trailPoint,palStore} from './parade-model.js';
import {makePal} from './pal-model.js';

const names=['삐약이 소풍','색깔 줄서기','다섯 빛깔 행진'];
const picture=id=>`<img alt="" src="village/portraits/pal-${id}.webp" width="72" height="72">`;
const dot=id=>`<i class="chick-${id}">${COLORS[id]}</i>`;
const routes={
 sky:[['amusementIsland','amusementIsland.carousel','리본 맞추기'],['amusementIsland','amusementIsland.viking','별 잡기'],['coasterGarden','coasterGarden.car','코스터 사진']],
 moon:[['schoolGym','schoolGym.archery','양궁'],['schoolGym','schoolGym.climbing','클라이밍'],['schoolGym','schoolGym.boxing','복싱'],['schoolGym','schoolGym.curling','컬링'],['schoolGym','schoolGym.laser','빛 표적'],['schoolGym','schoolGym.treadmill','러닝머신'],['schoolGym','schoolGym.stairs','천국의 계단']]
};
const mapRooms=new Set(['courtyard','playground','park','amusementIsland','observatoryIsland','amusementCircuit','bumperCourt','coasterGarden','schoolGym','sportsField']);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const fixed=t=>(t/10).toFixed(1)+'초';

export function createParade({ui,stage,player,scene,camera,getRoom,canPlay,storage,canSave,travel,reduced,chime}){
 const save=palStore(storage,canSave),$=s=>document.querySelector(s);
 let run=null,flock=[],friend=null,trail=[],clock=0,roomBefore='',notice='',cheer=0,finish=0;
 const banner=document.createElement('aside'),arrow=document.createElement('div');
 banner.id='pal-banner';banner.hidden=true;arrow.id='pal-arrow';arrow.hidden=true;
 banner.innerHTML='<div><b></b><span role="status"></span></div><button type="button" aria-label="병아리 행진 그만하기">그만</button>';
 arrow.setAttribute('aria-hidden','true');
 arrow.innerHTML='<span>➤</span>';
 stage.append(banner,arrow);
 const score=banner.querySelector('b'),note=banner.querySelector('span'),pointer=arrow.querySelector('span');
 const projected=new Vector3();
 function updateMenu(){
  const state=save.read();
  $('#pal-open small').textContent=state.walking?PETS[state.walking].name+'와 산책 중 · '+state.friends.length+' / 3':'놀이터 · 놀이섬 · 체육관';
  $('#pal-open img').src='village/portraits/pal-'+(state.walking||'chick')+'.webp';
 }
 function win(id){
  if(save.read().friends.includes(id))return false;
  const won=save.earn(id);
  notice=won?PETS[id].name+'와 단짝이 됐어요! 메뉴에서 산책 단짝을 골라요':'단짝을 저장하지 못했어요. 저장 가능한 창에서 다시 만나요.';
  updateMenu();if(won)chime(4);return won;
 }
 function stop(){
  run=null;finish=0;trail=[];stage.removeAttribute('data-parade');
  banner.hidden=arrow.hidden=true;
  for(const pet of flock)scene.remove(pet.root);
  flock=[];
 }
 banner.querySelector('button').onclick=()=>{stop();ui.toast('도름이 곁에서 잠깐 쉬어요. 메뉴에서 다시 만나요.');};
 function pick(id){
  if(!save.select(id)){ui.toast('단짝을 바꿀 수 없어요. 저장 안내를 확인해 주세요.');return;}
  stop();updateMenu();ui.close();
 }
 function open(){
  const state=save.read();
  const cards=Object.entries(PETS).map(([id,{name,where,task}])=>{
   const met=state.friends.includes(id),active=state.walking===id;
   const choice=met?`<button data-pal-pick="${id}" aria-pressed="${active}">${active?'함께 산책 중':'함께 걷기'}</button>`:'';
   const plays=id==='chick'?[0,...(met?[1,2]:[])].map(level=>`<button data-parade="${level}">${names[level]}${state.best[level]?' · '+fixed(state.best[level]):''} ›</button>`).join(''):
    routes[id].map((r,i)=>`<button data-pal-trip="${id}" data-spot="${i}">${r[2]} ›</button>`).join('');
   return `<article class="pal-${id}"><div class="pal-id">${picture(id)}<div><small>${where}</small><h3>${name}</h3></div>${choice}</div>
    <p>${task}</p><div class="pal-choices">${plays}</div></article>`;
  }).join('');
  ui.workshop('산책 단짝',`<p>같이 놀면 작은 단짝이 생겨요. 한 마리씩 데리고 마을을 걸어 보세요.</p>
   ${save.writable()?'':'<p role="alert">이 창에서는 만난 단짝과 기록을 저장할 수 없어요.</p>'}
   ${cards}${state.walking?'<button class="secondary" data-alone>잠시 혼자 걷기</button>':''}`,()=>{
    document.querySelectorAll('[data-pal-pick]').forEach(b=>b.onclick=()=>pick(b.dataset.palPick));
    if($('[data-alone]'))$('[data-alone]').onclick=()=>pick(null);
    document.querySelectorAll('[data-parade]').forEach(b=>b.onclick=()=>ui.switchTo(()=>start(Number(b.dataset.parade))));
    document.querySelectorAll('[data-pal-trip]').forEach(b=>b.onclick=()=>ui.switchTo(()=>{
     if(!canPlay()){ui.toast('지금 하던 놀이를 마친 뒤 다시 골라요.');return;}
     stop();const id=b.dataset.palTrip,[room,activityId]=routes[id][Number(b.dataset.spot)];
     return travel(room,{activityId,arrival:id==='moon'?'행동 버튼을 누르고 별 도전을 골라요':'탑승해서 도전 버튼을 눌러요'});
    }));
   },{kind:'pal-book',returnButton:false});
 }
 async function start(level){
  if(!canPlay()){ui.toast('먼저 지금 하던 놀이를 마쳐 주세요.');return;}
  stop();
  if(!await travel('playground')||!canPlay()||getRoom()!=='playground')return;
  run=newParade(ROOMS.playground,player.position,level);
  if(!run){ui.toast('놀이터 입구에서 다시 시작해 주세요.');return;}
  stage.setAttribute('data-parade','on');
  flock=run.birds.map(b=>{
   const pet=makePal('chick',b.shade);scene.add(pet.root);
   pet.root.position.set(b.x,.05,b.z);return pet;
  });
  banner.hidden=false;cheer=0;
  if(friend)friend.root.visible=false;
  if($('#message'))$('#message').classList.remove('show');
  updateGoal();
 }
 function updateGoal(){
  const n=run.found.length;
  score.textContent=names[run.level]+'　'+n+' / '+run.birds.length;
  if(n===run.birds.length)note.textContent='모두 모였어요! 삐약삐약!';
  else if(!run.level)note.textContent=n?'다른 병아리 곁으로 달려가요!':'병아리에게 다가가면 따라와요';
  else note.innerHTML=run.order.slice(n).map(dot).join(' → ');
 }
 function results(){
  const {level,seconds}=run,amount=Math.max(1,Math.round(seconds*10)),best=save.score(level,amount);
  stop();let won=false;
  if(!save.read().friends.includes('chick'))won=win('chick');
  notice='';const next=(level+1)%3;
  const msg=!save.read().friends.includes('chick')?'산책 단짝을 저장하지 못했어요.':won?'이제 삐약이가 마을 산책을 따라가요.':best?'가장 빠른 행진이에요!':'최고 기록 '+fixed(save.read().best[level]||amount);
  ui.workshop('다 같이 삐약!',`<div class="pal-medal">${picture('chick')}<b>${names[level]} · ${fixed(amount)}</b><p>${msg}</p></div>
   <p>${next?'이번엔 색깔 순서대로 모아 볼까요?':'세 마리를 더 빠른 길로 데려와 볼까요?'}</p>
   <div class="pal-choices"><button id="pal-next">${names[next]} ›</button><button id="pal-again">한 번 더</button><button data-close>산책하러 가기</button></div>`,()=>{
    $('#pal-next').onclick=()=>ui.switchTo(()=>start(next));$('#pal-again').onclick=()=>ui.switchTo(()=>start(level));
   },{kind:'pal-book pal-prize',returnButton:false});
 }
 function move(pet,goal,scale,dt,wave=0){
  const root=pet.root;
  const d=dist(root.position,goal);
  const dx=goal.x-root.position.x,dz=goal.z-root.position.z;
  const factor=d>3.2?1:1-Math.exp(-dt*12);
  root.position.x+=dx*factor;root.position.z+=dz*factor;root.position.y=.053;
  const turn=d>.041?Math.atan2(dx,dz):goal.yaw??.25;
  const diff=turn-root.rotation.y;
  root.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*Math.min(1,dt*13);
  root.scale.setScalar(scale);pet.pose(clock,d>.06,reduced,wave);
 }
 function guide(b){
  const box=stage.getBoundingClientRect(),half=box.width/2,mid=box.height/2;
  const bend=b===run.turn;
  projected.set(b.x,bend?.85:1.72,b.z).project(camera);
  arrow.classList.toggle('bend',bend);
  const dx=projected.x*half,dz=-projected.y*mid;
  const top=Math.min(154,mid*.66),bottom=Math.min(196,mid*.71);
  const x=Math.max(26,Math.min(box.width-26,half+dx)),y=Math.max(top,Math.min(box.height-bottom,mid+dz));
  const outside=Math.abs(half+dx-x)>4||Math.abs(mid+dz-y)>4;
  arrow.style.transform='translate3d('+Math.round(x-17)+'px,'+Math.round(y-17)+'px,0)';
  pointer.style.transform='rotate('+(outside?Math.atan2(dz,dx):Math.PI/2)+'rad)';
  arrow.hidden=false;
 }
 function tick(dt,visible){
  const room=getRoom(),position=player.position;
  if(room!==roomBefore){if(run&&room!=='playground')stop();trail=[];roomBefore=room;}
  if(friend)friend.root.visible=false;
  if(!visible||document.hidden){banner.hidden=arrow.hidden=true;return;}
  if(notice){ui.toast(notice,4700);notice='';cheer=1;}
  if(!run&&(!save.read().walking||!mapRooms.has(room)))return;
  clock+=dt;cheer=Math.max(0,cheer-dt*1.6);
  if(trail.length&&dist(position,trail[0])>1.8)trail=[];
  if(!trail.length||dist(position,trail[0])>.055){
   trail.unshift({x:position.x,z:position.z,yaw:player.rotation.y});
   if(trail.length>88)trail.pop();
  }
  const follow=(pet,n,scale,wave)=>{
   const gap=1.06+n*.84;
   let target=trailPoint(trail,gap);
   if(trail.length<2||dist(target,position)<.39){
    const a=player.rotation.y-.65;
    target={x:position.x-Math.sin(a)*gap,z:position.z-Math.cos(a)*gap,yaw:player.rotation.y};
   }
   move(pet,target,scale,dt,wave);
  };
  if(run){
   banner.hidden=false;
   if(finish>0){finish-=dt;if(finish<=0){results();return;}}
   else{
    const caught=advanceParade(run,position,ROOMS.playground,dt,reduced);
    if(caught!==null){
     chime(run.found.length);cheer=1;updateGoal();
     if(run.found.length===flock.length){finish=1.35;arrow.hidden=true;}
    }
   }
   for(const b of run.birds){
    const pet=flock[b.shade],slot=run.found.indexOf(b.shade);
    if(slot<0)move(pet,b,1,dt);
    else follow(pet,slot,.8,slot===run.found.length-1?cheer:0);
   }
   if(run.target){
    // Lead around the slide rather than pointing through it.
    if(clock>=(run.replanAt??0)||run.target.shade!==run.lastShade){
     run.route=walkingRoute(ROOMS.playground,position,run.target);
     run.lastShade=run.target.shade;run.replanAt=clock+.62;
    }
    run.turn=nextTurn(ROOMS.playground,position,run.route);
    guide(run.turn??run.target);
   }
  }else{
   const id=save.read().walking;
   if(!id)return;
   if(id!==friend?.id){if(friend)scene.remove(friend.root);friend={...makePal(id),id};scene.add(friend.root);}
   if(room==='courtyard'&&Math.abs(position.y-.05)>.35)return;
   friend.root.visible=true;follow(friend,0,.86,cheer);
  }
 }
 function clear(){
  stop();if(friend)scene.remove(friend.root);friend=null;notice='';
  const ok=save.clear();updateMenu();return ok;
 }
 function dispose(){stop();if(friend)scene.remove(friend.root);friend=null;banner.remove();arrow.remove();}
 $('#pal-open').onclick=open;updateMenu();
 return {open,tick,win,clear,dispose,stop,get active(){return !!run;},
  snapshot:()=>({walking:save.read().walking,friends:[...save.read().friends],visible:!!friend?.root.visible,
   parade:run?{level:run.level,count:run.found.length,total:run.birds.length,corner:run.turn?{...run.turn}:null,target:run.target&&{x:run.target.x,z:run.target.z,shade:run.target.shade}}:null})};
}
