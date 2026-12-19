import {walkingRoute,walkAxes,distance} from './walking-route.js';

// Only passive poses and gestures. No letter, gift, inventory, purchase or quiz action is allowed.
export const outings=[
 ['playground.swing','그네를 타고 바람을 느껴요',8],
 ['playground.slide','미끄럼틀까지 한달음에',4],
 ['park.bench','연못 옆에서 물결 구경',12],
 ['bakeryCafe.motion','카페에서 차 한 모금',12,['TeaSip']],
 ['library.window-chair','창가에 앉아 책 한 권',11],
 ['amusementIsland.carousel','작은 말과 한 바퀴',15],
 ['amusementIsland.motion','구름섬에서 두 손 번쩍',12,['CarouselHooray','Cheer']],
 ['observatoryIsland.bench','바닷바람을 쐬어요',11],
 ['sportsField.motion','운동장에서 가볍게 몸풀기',12,['ShoulderRoll','meshy:326','Stretch','meshy:319','meshy:388']],
 ['playground.seesaw','모아와 번갈아 하늘 높이',11],
 ['schoolGym.motion','음악에 맞춰 신나게 춤춰요',14,['meshy:591','meshy:67','meshy:23','meshy:592','meshy:639','meshy:63','meshy:22','meshy:24']],
 ['courtyard.bench','광장의 작은 쉼표',9],
 ['courtyard.motion','광장에서 친구들과 짝짝',12,['DoubleClap','Wave']],
 ['amusementIsland.carousel','마차에서 바라보는 구름성',14,'carriage'],
 ['home.bed','포근한 이불 속으로',11]
].map(([id,label,seconds,option])=>({id,room:id.split('.')[0],label,seconds,
 seat:option==='carriage'?'carriage':'horse',motions:Array.isArray(option)?option:null}));

const still={x:0,z:0};
export function createAutoPlay({stage,button,view,travel,prepare,stopWalking,finish,activate,exit,ui,perform,cancelMotion,cue}){
 const banner=document.createElement('div');
 banner.id='auto-stroll';banner.hidden=true;
 banner.innerHTML='<span aria-hidden="true">♫</span><div><b>알아서 놀기</b><small></small></div><button type="button">그만</button>';
 const caption=banner.querySelector('small');
 stage.append(banner);
 let awaiting=false,active=false,step='idle',index=0,elapsed=0,trip=0,route=[],lastPlan=-10,skips=0;
 const pick=()=>outings[index];
 const variations=new Map();
 const phase=next=>{awaiting=false;elapsed=0;step=next;route=[];lastPlan=-10;};
 const listeners=new AbortController();
 function stop(user=false){
  if(!active)return;
  if(step==='motion')cancelMotion();
  if(user)cue?.('stop');
  active=false;trip++;phase('idle');
  stage.removeAttribute('data-auto-play');banner.hidden=true;button.setAttribute('aria-pressed','false');
  stopWalking();
  if(user&&view().activity)finish();
 }
 function advance(){
  trip++;index=(index+1)%outings.length;
  phase('rest');
 }
 function skip(){
  if(++skips>=4){stop();ui.toast('여기서 잠깐 쉬어요. 메뉴에서 다시 출발할 수 있어요.');return;}
  advance();
 }
 function begin(){
  const tripId=++trip,where=pick();
  caption.textContent=where.label;
  if(view().room===where.room){phase('walking');return;}
  phase('travel');
  Promise.resolve(travel(where.room)).then(ok=>{
   if(trip!==tripId||!active)return;
   if(ok)phase('walking');else skip();
  },()=>{if(trip===tripId&&active)skip();});
 }
 function start(){
  if(active){stop(true);return;}
  if(!prepare()){ui.toast('지금 하던 놀이를 마치고 다시 눌러 주세요.');return;}
  active=true;skips=0;cue?.('start');button.setAttribute('aria-pressed','true');
  stage.setAttribute('data-auto-play','on');banner.hidden=false;
  const here=view().room;
  const nearest=outings.findIndex(item=>item.room===here);
  index=here==='courtyard'||nearest<0?0:nearest;
  begin();
 }
 function tick(dt){
  if(!active)return null;
  const v=view();
  if(v.paused||step==='travel')return still;
  elapsed+=dt;
  if(step==='rest'){
   if(elapsed>=2.4)begin();
   return still;
  }
  if(step==='motion'){
   if(elapsed>pick().seconds){cancelMotion();advance();}
   else if(elapsed>.4&&!v.motion&&!awaiting)advance();
   return still;
  }
  if(step==='playing'||step==='leaving'){
   if(!v.activity){advance();return still;}
   if(step==='playing'&&v.activity.id===pick().id&&v.time>=pick().seconds){phase('leaving');exit();}
   else if(elapsed>pick().seconds+25){finish();advance();}
   return still;
  }
  if(v.room!==pick().room||v.activity||elapsed>18){skip();return still;}
  if(elapsed<1.2)return still;
  if(pick().motions){
   // Step clear of the bakery door before lifting the cup. If a guest crosses
   // the aisle, wait briefly and drink here instead of walking into them.
   if(pick().room==='bakeryCafe'&&elapsed<4.5&&v.position.y<.4&&
      Math.abs(v.position.x)<.85&&v.position.z>2.05&&v.position.z<6){
    return walkAxes(v.camera,v.position,{x:0,z:1.97});
   }
   const {id,motions}=pick(),n=variations.get(id)??0;
   variations.set(id,(n+1)%motions.length);
   stopWalking();phase('motion');
   awaiting=true;const generation=++trip;
   const valid=()=>active&&generation===trip&&step==='motion';
   // A slow catalog load must not start an action after manual takeover.
   perform(motions[n],valid).then(ok=>{
    if(!valid())return;
    awaiting=false;
    if(!ok){cancelMotion();advance();}
    else skips=0;
   },()=>{if(valid()){cancelMotion();advance();}});
   return still;
  }
  const current=v.nearby();
  if(current?.id===pick().id&&current.type==='pose'&&!current.harvestNodeId){
   stopWalking();
   const target=current.kind==='carousel'?{...current,carouselSeat:pick().seat}:current;
   activate(target);
   if(view().activity?.id===target.id){phase('playing');skips=0;}
   else skip();
   return still;
  }
  if(elapsed-lastPlan>1.3||!route.length&&elapsed-lastPlan>.48){
   lastPlan=elapsed;
   const goal=v.point(pick().id);
   route=walkingRoute(v.ground(),v.position,goal);
   if(!route.length&&elapsed>6)skip();
  }
  while(route.length&&distance(v.position,route[0])<.095)route.shift();
  return route.length?walkAxes(v.camera,v.position,route[0]):still;
 }
 button.onclick=start;
 banner.querySelector('button').onclick=()=>stop(true);
 const interrupt=e=>{
  if(!active||e.type==='pointerdown'&&banner.contains(e.target)||e.type==='keydown'&&(e.repeat||e.ctrlKey||e.altKey||e.metaKey||!(/^(Key[WASDEM]|Arrow\w+|Escape|Space|ShiftLeft|ShiftRight)$/.test(e.code))))return;
  // Do not turn a stop gesture into an immediate second activation.
  if(e.type==='keydown'&&['KeyE','Space','Escape'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();}
  stop(true);
 };
 for(const event of ['keydown','pointerdown','wheel'])window.addEventListener(event,interrupt,{capture:true,signal:listeners.signal});
 return {tick,stop,dispose(){stop();listeners.abort();banner.remove();button.onclick=null;},
  snapshot:()=>active?{step,id:pick().id}:null,get active(){return active;}};
}
