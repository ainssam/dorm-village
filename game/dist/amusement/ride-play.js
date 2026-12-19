import {createRidePlayModel} from './ride-play-model.js';
import {createRideCharms} from './ride-charms.js';

const prompts={
 carousel:['꽃 리본을 골라요','별 리본을 골라요'],
 viking:['배가 높이 오르면 톡!','배가 내려오면 톡!'],
 coaster:['초점이 모이면 찰칵!'],
};
const goals={carousel:'리본 3개',viking:'별 2개',coaster:'사진 2장'};
const wins={carousel:'꽃별 리본 완성!',viking:'별자리를 이었어요!',coaster:'구름 사진가!'};
const verbs={carousel:['✿ 꽃','★ 별'],viking:['★ 별 잡기'],coaster:['▣ 찰칵']};
function label(el,text){if(el.textContent!==text)el.textContent=text;}

export function mountRidePlay({stage,kind,ride,player,reduced=false,isAllowed=()=>true,onWin}){
 const doc=stage.ownerDocument??document;
 const model=createRidePlayModel({kind,ride,reduced,onWin}),{state:s,rules}=model;
 const photos=kind==='coaster',listeners=[];
 let alive=true,prior='',charms=null,pending=-1,shots=[];
 const allowed=()=>alive&&!doc.hidden&&doc.hasFocus?.()!==false&&!ride.done&&!ride.exitRequested&&isAllowed();
 function add(parent,tag,cls,text){
  const node=doc.createElement(tag);
  node.className='rp-'+cls;
  if(text)node.textContent=text;
  if(tag==='button')node.type='button';
  parent.append(node);
  return node;
 }
 function listen(node,type,fn,capture=false){
  node.addEventListener(type,fn,capture);listeners.push([node,type,fn,capture]);
 }
 const panel=add(stage,'section','panel');
 panel.setAttribute('data-ride-play',kind);
 panel.setAttribute('aria-label',rules.name);
 const join=add(panel,'button','join',rules.icon+' '+rules.name);
 join.setAttribute('aria-label',rules.name+' 시작 · '+goals[kind]+' 모으기');
 const body=add(panel,'div','body');
 const top=add(body,'div','top'),cue=add(top,'strong','cue');
 cue.setAttribute('role','status');
 const close=add(top,'button','close','×');
 close.setAttribute('aria-label','놀이 접고 편하게 타기');
 const bar=add(body,'div','bar');
 bar.setAttribute('aria-hidden','true');
 const zone=add(bar,'span','zone'),marker=add(bar,'span','marker',rules.icon);
 const marks=add(body,'div','marks'),dots=Array.from({length:rules.count},()=>add(marks,'span','dot','○'));
 const record=add(marks,'span','record');
 const actions=add(body,'div','moves');
 const controls=verbs[kind].map((text,i)=>{
  const b=add(actions,'button','tap',text);
  if(kind==='carousel')b.setAttribute('aria-keyshortcuts',''+(i+1));
  else b.setAttribute('aria-keyshortcuts','Space');
  // Commit on native activation: replacing the last note at pointerdown lets
  // a phone's synthesized click start the next round through the result card.
  listen(b,'click',()=>tap(i));
  return b;
 });
 const album=photos?add(body,'button','album'):null;
 const cards=photos?Array.from({length:rules.count},()=>{
  const canvas=add(album,'canvas','frame');canvas.width=288;canvas.height=200;return canvas;
 }):[];
 if(album){
  add(album,'span','save','엽서 저장');
  album.setAttribute('aria-label','방금 찍은 사진을 엽서로 저장');
  listen(album,'click',savePostcard);
 }
 const again=add(body,'div','again');
 const repeat=add(again,'button','retry','한 번 더'),hard=add(again,'button','hard','도전');
 hard.setAttribute('aria-label','더 어려운 도전');
 for(const b of [join,repeat,hard])listen(b,'click',()=>start(b===hard));
 listen(close,'click',()=>{
  if(!alive)return;
  model.close();pending=-1;shots=[];charms?.dispose();charms=null;
  sync();join.focus?.({preventScroll:true});
 });
 listen(doc,'keydown',e=>{
  if(!allowed()||ride.paused||s.phase!=='play'||e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented)return;
  if(e.target?.closest?.('input,textarea,select,a,[contenteditable="true"]'))return;
  const choice=kind==='carousel'?['Digit1','Digit2'].indexOf(e.code):e.code==='Space'?0:-1;
  if(choice<0||e.target?.closest?.('button')&&!controls.includes(e.target))return;
  e.preventDefault();e.stopPropagation();
  if(!e.repeat)tap(choice);
 },true);
 function start(hard){
  if(!allowed()||!model.start(hard))return;
  if(!charms)charms=createRideCharms(player,kind);
  pending=-1;shots=[];
  sync();
 }
 function tap(i){
  if(!allowed()||!model.hit(i))return;
  const index=s.index-1;
  if(photos)pending=index;
  if(s.combo&&!photos)charms?.pop();
  sync();
 }
 // WebGL's drawing buffer expires at the end of each frame. Copy just the
 // three chosen frames, directly after rendering, without changing the renderer.
 function afterRender(canvas,camera){
  if(pending<0||!alive||!canvas?.width||!canvas.height)return;
  const index=pending;pending=-1;
  const card=cards[index],ctx=card.getContext('2d');
  if(!ctx)return;
  // Wide, portrait, and medium framing. Clamp the rider's projected seat to
  // the source buffer so an edge of the track never produces an empty strip.
  const focus=camera?.isCamera&&player?.isObject3D?
   player.localToWorld(player.position.clone().set(0,.62,0)).project(camera):null;
  const zoom=focus?[1,1.75,1.23][index]:1;
  const scale=Math.min(canvas.width/card.width,canvas.height/card.height)/zoom;
  const w=card.width*scale,h=card.height*scale;
  const x=Math.max(0,Math.min(canvas.width-w,(canvas.width*(1+(focus?.x??0))-w)/2));
  const y=Math.max(0,Math.min(canvas.height-h,(canvas.height*(1-(focus?.y??0))-h)/2));
  try{
   ctx.drawImage(canvas,x,y,w,h,0,0,card.width,card.height);
   shots[index]=true;
  }catch{shots[index]=false;}
  if(s.combo)charms?.pop();
  updateAlbum();
 }
 function updateAlbum(){
  if(!album)return;
  album.hidden=s.phase!=='result'||!shots.some(Boolean);
  for(let i=0;i<cards.length;i++)cards[i].hidden=!shots[i];
 }
 function savePostcard(){
  if(!allowed()||s.phase!=='result'||!shots.some(Boolean))return;
  const chosen=cards.filter((_,i)=>shots[i]),sheet=doc.createElement('canvas');
  sheet.width=chosen.length*312+24;sheet.height=328;
  try{
   const ctx=sheet.getContext('2d');
   ctx.fillStyle='#fff4d7';ctx.fillRect(0,0,sheet.width,sheet.height);
   ctx.textAlign='center';ctx.font='bold 23px sans-serif';ctx.fillStyle='#765236';
   ctx.fillText('도름마을  ✦  구름성 작은 코스터',sheet.width/2,39);
   chosen.forEach((photo,i)=>{
    ctx.fillStyle='#ffffff';ctx.fillRect(18+i*312,56,300,212);
    ctx.drawImage(photo,24+i*312,62);
   });
   ctx.font='18px sans-serif';ctx.fillStyle='#467364';ctx.fillText('도름이와 한 바퀴  ·  원작자 서아인',sheet.width/2,303);
   const a=doc.createElement('a');a.download='도름마을-구름성-엽서.png';a.href=sheet.toDataURL('image/png');a.click();
  }catch{label(cue,'엽서를 저장할 수 없어요');}
 }
 function paintMarks(){
  for(let i=0;i<dots.length;i++){
   const mark=s.marks[i],dot=dots[i];
   const hit=mark==='perfect'||mark==='hit';
   const value=hit?(kind==='carousel'?(s.ribbons[i]?'★':'✿'):rules.icon):mark?'·':'○';
   label(dot,value);
   const style=hit?'won':mark?'miss':'empty';
   if(dot.dataset.mark!==style)dot.dataset.mark=style;
  }
  const text=goals[kind]+' 모으기 · '+s.hits+'개 성공';
  if(marks.getAttribute('aria-label')!==text)marks.setAttribute('aria-label',text);
  label(record,s.phase==='result'?'최고 '+s.best+'연속':s.combo>=2?s.combo+'연속':goals[kind]+' 모으기');
 }
 function paintPlay(){
  const t=model.now(),flash=t<s.feedbackUntil;
  const ready=!flash&&s.aligned;
  const msg=kind==='carousel'&&s.hard&&!s.gentle?((s.target?'별':'꽃')+'이 띠 안에 오면 톡!'):prompts[kind][kind==='carousel'?s.target:s.low?1:0];
  label(cue,flash?s.feedback:s.gentle&&kind!=='carousel'?'편하게 눌러요':ready&&kind!=='carousel'?(kind==='viking'?'지금! 별을 잡아요':'지금! 찰칵'):msg);
  const status=flash?s.combo?'good':'wait':ready?'ready':'aim';
  if(panel.dataset.cue!==status)panel.dataset.cue=status;
  marker.style.left=(s.gentle?50:s.position*100)+'%';
  label(marker,kind==='carousel'?(s.target?'★':'✿'):kind==='coaster'?'◎':'★');
  zone.style.width=s.window/1.6*100+'%';
  if(kind==='carousel')label(controls[0],'✿ 꽃 ¹');
  if(kind==='carousel')label(controls[1],'★ 별 ²');
 }
 function sync(){
  if(!alive)return;
  const hidden=!allowed()||ride.paused;
  if(panel.hidden!==hidden)panel.hidden=hidden;
  if(hidden){charms?.update({phase:'idle'},ride.activeTime);return;}
  model.sync();
  const phase=s.phase,changed=phase!==prior;
  if(changed){
   prior=phase;panel.dataset.phase=phase;panel.dataset.cue='';
   join.hidden=phase!=='idle';body.hidden=phase==='idle';
   bar.hidden=actions.hidden=phase!=='play';marks.hidden=phase==='waiting';
   again.hidden=phase!=='result';
   updateAlbum();
   if(phase==='play'){
    controls[0].focus?.({preventScroll:true});
   }else if(phase==='result'){
    label(cue,s.won?wins[kind]:s.hits+'개 성공 · '+(rules.goal-s.hits)+'개 더!');
    label(hard,s.hard?'다시 도전':kind==='viking'?'파도 도전':kind==='carousel'?'속도 도전':'연사 도전');
    repeat.focus?.({preventScroll:true});
   }
  }
  if(phase==='waiting'){
   label(cue,ride.phase==='entering'?'앉으면 준비 완료!':ride.state==='station'?'출발을 눌러요':ride.state==='lap'?'다음 바퀴에 시작해요':'카메라 준비 중…');
   if(photos&&ride.state==='station'&&doc.activeElement===doc.body)stage.querySelector('[data-coaster-control]')?.focus?.({preventScroll:true});
  }
  if(phase==='play')paintPlay();
  if(phase==='play'||phase==='result')paintMarks();
  charms?.update(s,ride.activeTime);
 }
 sync();
 return{sync,afterRender,element:panel,dispose(){
  if(!alive)return;
  alive=false;pending=-1;shots=[];
  for(const [node,type,fn,capture] of listeners)node.removeEventListener(type,fn,capture);
  panel.remove();charms?.dispose();charms=null;
 }};
}
