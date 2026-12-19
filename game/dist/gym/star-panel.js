import {createStarMission,missionTitle,missionMode} from './star-mission.js';

// Keep all play and input in the existing controller. The separate button
// chooses a manual round without changing what the normal Start button does.
export function mountStarPanel(tool,controller,doc,onWin){
 const prefix=({treadmill:'gym',stairs:'stair'})[tool]||tool;
 const get=id=>doc.querySelector('#'+prefix+'-'+id);
 const panel=get('panel'),start=get('start');
 if(!panel?.parentElement||!start)return;
 const stack=doc.createElement('div');
 stack.className='gym-console';
 stack.innerHTML=`<div class="gym-star">
   <button type="button" id="gym-star-start"><b>★ 별 도전</b><span></span></button>
   <div class="gym-star-play" hidden><b aria-hidden="true"></b><span role="status"></span></div>
  </div>`;
 panel.before(stack);stack.append(panel);
 const ribbon=stack.firstElementChild,button=ribbon.querySelector('button'),label=button.querySelector('b'),title=button.querySelector('span');
 const play=ribbon.querySelector('.gym-star-play'),stars=play.querySelector('b'),cue=play.querySelector('span');
 const mode=missionMode(tool);
 let mission=null,hard=false,last='',best=0,celebrated=false;
 const write=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
 function offer(){
  write(label,last||'★ 별 도전');
  write(title,missionTitle(tool,hard)+' ›');
  if(button.disabled!==start.disabled)button.disabled=start.disabled;
  if(button.hidden){
   play.hidden=true;button.hidden=false;
   stack.classList.remove('gym-challenging');
  }
 }
 function refresh(){
  if(!controller.active)return;
  const s=controller.snapshot();
  if(!s)return;
  const ready=s.state==='ready'||s.state==='stopped'||s.state==='complete'&&tool==='curling';
  if(!mission){
   if(ribbon.hidden===ready)ribbon.hidden=!ready;
   if(ready)offer();
   return;
  }
  if(s.exiting)return;
  if(tool==='laser'&&!s.paused&&!celebrated)s.aim=controller.aimGuide();
  const result=mission(s);
  if(!result)return;
  const {count,goal,won}=result;
  best=Math.max(best,count);
  if(ready&&!s.paused){
   last=won?(celebrated?(hard?'★ 한 번 더':'★ 다음 도전'):'★ '+result.cue):`☆ ${best}/${goal} · 재도전`;
   if(won)hard=true;
   mission=null;offer();panel.scrollTop=0;
   return;
  }
  if(won)celebrated=true;
  write(stars,'★'.repeat(Math.min(count,goal))+'☆'.repeat(Math.max(0,goal-count)));
  write(cue,s.paused?'잠깐 쉬어요':result.cue);
  const status=`${goal}개 중 ${count}개`;
  if(play.getAttribute('aria-label')!==status)play.setAttribute('aria-label',status);
  play.classList.toggle('gym-star-now',!!result.pulse&&!won&&!s.paused);
  play.classList.toggle('gym-star-won',!!won);
 }
 button.onclick=()=>{
  if(mission||!controller.active||start.disabled||button.disabled||doc.hidden)return;
  const s=controller.snapshot();
  if(s.exiting||s.paused||!['ready','stopped','complete'].includes(s.state))return;
  if(mode){
   const control=get('mode');
   if(control.disabled)return;
   control.value=mode;
   control.dispatchEvent(new Event('input',{bubbles:true}));
   if(controller.snapshot().mode!==mode)return;
  }
  start.click();
  if(!['start','active','aiming'].includes(controller.snapshot()?.state))return;
  mission=createStarMission(tool,hard,onWin);best=0;celebrated=false;
  stack.classList.add('gym-challenging');
  button.hidden=true;play.hidden=false;panel.scrollTop=0;
  get('court').focus({preventScroll:true});
  refresh();
 };
 refresh();
 return refresh;
}
