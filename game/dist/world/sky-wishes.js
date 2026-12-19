import {horizontalFromDirection} from './astronomy/src/sky-projection.js';
import {computeSkySnapshot} from './astronomy/src/astronomy-model.js';
import {localInputValue,resolveObservationEdit,applyObservation} from './sky-observation.js';
import {scientificAtmosphere} from './sky-scientific-draw.js';

const darkEnough=sky=>sky&&scientificAtmosphere(sky.sunAltitudeDeg).stars>=.08;

// Use only complete segments with both catalog stars above the observer's
// horizon. Average their true ENU directions, including across north (0°).
export function visiblePatterns(sky){
 if(!darkEnough(sky))return [];
 const stars=new Map(sky.objects.filter(o=>o.kind==='star'&&o.aboveHorizon).map(o=>[o.id,o]));
 const targets=[];
 for(const {id,labelKo,edges} of sky.guidePatterns??[]){
  const visible=edges.filter(([a,b])=>stars.has(a)&&stars.has(b));
  if(!visible.length)continue;
  const points=Array.from(new Set(visible.flat()),key=>stars.get(key).directionENU);
  const center=horizontalFromDirection([0,1,2].map(i=>points.reduce((sum,p)=>sum+p[i],0)));
  targets.push({id,label:labelKo.replace(/ 안내선$/,''),partial:visible.length<edges.length,
   yawDeg:center.azimuthDeg??0,pitchDeg:center.altitudeDeg,segments:visible.length});
 }
 return targets.sort((a,b)=>Number(a.partial)-Number(b.partial)||b.pitchDeg-a.pitchDeg);
}

// Resolve the selected local calendar date through the same time-zone,
// DST and supported-range rules as the observation form. No synthetic night.
export function nightObservation(observation){
 const date=localInputValue(observation.request).slice(0,10);
 for(const hour of ['22','23','00','01','02','20']){
  const {candidates}=resolveObservationEdit(observation,date+'T'+hour+':00');
  for(const {instantUtcMs} of candidates){
   const state=applyObservation(observation,{type:'selected',instantUtcMs});
   const sky=computeSkySnapshot(state.request);
   if(sky.sunAltitudeDeg<-10&&visiblePatterns(sky).length)return {state,sky};
  }
 }
 return null;
}

export function panCamera(camera,from,to,fraction){
 const p=Math.max(0,Math.min(1,fraction)),t=p*p*(3-2*p);
 const delta=(to.yawDeg-from.yawDeg+540)%360-180;
 camera.yawDeg=(from.yawDeg+delta*t+360)%360;
 camera.pitchDeg=from.pitchDeg+(to.pitchDeg-from.pitchDeg)*t;
 camera.verticalFovDeg=from.verticalFovDeg+(75-from.verticalFovDeg)*t;
}

// The meteor is a short decorative overlay. No geolocation, text entry,
// persistent state or changes to the underlying astronomical snapshot.
export function installSkyWishes({host,node,listen,settings,doc,setTimer,clearTimer,healing,get,show,aim,draw=()=>{}}){
 const find=node('find'),back=node('back'),wish=node('wish'),notice=node('discovery'),meteor=node('meteor');
 if(!find||!wish||!notice||!back||!meteor)return null;
 let preview=null,selected='',idleTimer=null,wishTimer=null,introTimer=null;
 const stop=id=>{if(id!==null)clearTimer(id);};
 function setQuiet(value){
  if(host.dataset.quiet===String(value))return;
  host.dataset.quiet=String(value);
  draw();
 }
 function wake(){
  stop(idleTimer);idleTimer=null;
  setQuiet(false);
  if(settings?.open||doc.hidden)return;
  idleTimer=setTimer(()=>{
   idleTimer=null;
   if(!settings?.open&&!get().drag)setQuiet(true);
  },healing?4500:6500);
 }
 function message(text){notice.textContent=text;}
 function sync(){
  const {sky,observation}=get(),science=observation.displayMode==='scientific';
  find.hidden=!science;back.hidden=!preview;
  if(!science)return;
  const patterns=visiblePatterns(sky);
  if(!patterns.some(p=>p.id===selected))selected='';
  find.textContent=!darkEnough(sky)?'밤 미리보기':selected&&patterns.length>1?'다음 별자리':selected?'다시 찾기':'별자리 찾기';
 }
 function findNext(){
  let {sky,observation}=get();
  if(observation.displayMode!=='scientific')return;
  if(!darkEnough(sky)){
   let night;
   try{night=nightObservation(observation);}catch{}
   if(!night){message('이 날짜에는 별이 보이는 밤을 찾지 못했어요. 장소나 날짜를 바꿔 보세요.');return;}
   const prior=get();
   if(!show(night.state,night.sky))return;
   preview=prior;sky=night.sky;
  }
  const patterns=visiblePatterns(sky);
  if(!patterns.length){message('이 시각에는 지평선 위로 이어지는 별자리가 없어요.');return;}
  const target=patterns[(patterns.findIndex(p=>p.id===selected)+1)%patterns.length];
  selected=target.id;
  message((preview?'밤 미리보기 · ':'')+target.label+(target.partial?' · 일부만 떠 있어요':''));
  aim(target);
  sync();
 }
 function clear(){
  preview=null;selected='';
  message('드래그하거나 방향키로 둘러보세요');
  sync();
 }
 function makeWish(){
  stop(wishTimer);
  meteor.hidden=false;
  // Replay without leaving a timer or another DOM node on repeated taps.
  for(const animation of meteor.getAnimations?.()??[]){animation.currentTime=0;animation.play();}
  wish.textContent='빌고 있어요';
  const text='별똥별이 지나가요 · 마음속으로 소원 하나';
  message(text);
  wishTimer=setTimer(()=>{
   wishTimer=null;meteor.hidden=true;wish.textContent='소원 빌기';
   if(notice.textContent===text)message('오늘의 작은 바람이 이뤄지길!');
  },3300);
 }
 for(const event of ['pointerdown','pointermove','pointerup','pointercancel','focusin','wheel'])listen(host,event,wake);
 listen(doc,'keydown',wake);
 listen(doc,'visibilitychange',wake);
 listen(settings,'toggle',wake);
 listen(find,'click',findNext);
 listen(back,'click',()=>{
  if(preview&&show(preview.observation,null,preview)){clear();message('원래 보던 하늘로 돌아왔어요.');find.focus?.();}
 });
 listen(wish,'click',makeWish);
 sync();wake();
 if(healing){
  findNext();
  introTimer=setTimer(()=>{introTimer=null;if(!doc.hidden&&!settings?.open&&wishTimer===null)makeWish();},1800);
 }
 return {sync,clear,selected:()=>selected,original:()=>preview?.observation,dispose(){stop(idleTimer);stop(wishTimer);stop(introTimer);meteor.hidden=true;host.dataset.quiet='false';}};
}
