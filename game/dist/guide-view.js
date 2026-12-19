import {guidePlaces,guideQueryMatches,guideMatches,guideTour,guideStop,GUIDE_MOODS} from './play-guide.js';
import {games} from './dormi/catalog.js';
import {illustration} from './dormi/pictures.js';
import {friendDestination,friendRow} from './village/journal.js';
import {kstDay} from './village/season-walk.js';

function playCard(mode){
 const [title,place,,,description,picture]=games[mode];
 return `<button data-guide-game="${mode}">${illustration(picture)}
  <span><small>${place}</small><strong>${title}</strong><span>${description}</span></span>
  <b aria-hidden="true">›</b></button>`;
}

export function mountGuide({content,places,mood,hints,starts,callbacks,travel,escapeHTML}){
 const $=selector=>content.querySelector(selector);
 const on=(selector,action)=>content.querySelectorAll(selector).forEach(button=>button.onclick=()=>action(button.dataset));
 const search=$('#guide-search');
 function render(){
  const query=search.value.trim();
  const tour=guideTour(places,query,mood);
  const rooms=guidePlaces(places,{query,mood,hints}).filter(r=>!tour.some(t=>t.roomId===r.id));
  const {modes,friends}=guideMatches(query,mood);
  const p=callbacks.getProgress(),day=kstDay();
  const playCount=modes.length+tour.length;
  const empty=!rooms.length&&!playCount&&!friends.length;
  $('#guide-empty').hidden=!empty;
  $('#guide-starts').hidden=!!query;
  $('#guide-quick').hidden=!!query;
  content.querySelectorAll('[data-guide-start]').forEach(b=>{b.hidden=mood!=='all'&&b.dataset.guideStartMood!==mood;});
  content.querySelectorAll('[data-guide-mood]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.guideMood===mood)));
  const count=[playCount&&'놀이 '+playCount+'가지',friends.length&&'친구 '+friends.length+'명',rooms.length&&'장소 '+rooms.length+'곳'].filter(Boolean);
  $('#guide-count').textContent=empty?'':count.join(' · ')+' · '+GUIDE_MOODS.find(m=>m.id===mood).label;
  $('#guide-matches').innerHTML=(tour.length?`<section class="guide-tour" aria-label="놀이 앞까지 이동">${tour.map(stop=>
   `<button data-guide-stop="${stop.activityId}"><small>${escapeHTML(stop.place)} · 앞까지 가기 →</small><strong>${escapeHTML(stop.label)}</strong></button>`).join('')}</section>`:'')+(friends.length?`<section aria-label="친구 만나기">${friends.map(id=>friendRow(id,p,day)).join('')}</section>`:'')+
   (modes.length?`<section class="guide-games" aria-label="보물책 놀이 시작하기">${modes.map(playCard).join('')}</section>`:'');
  $('#guide-places').innerHTML=rooms.map(room=>{
   const labels=query?(room.interactables??[]).map(t=>t.label).filter(t=>t&&guideQueryMatches(t,query)):[];
   const stop=guideStop(room,query,p.garden);
   const current=callbacks.isMapDestinationCurrent?.(room.id);
   const hint=stop?.title||(stop?labels[0]:[...new Set(labels)].slice(0,3).join(' · '))||hints[room.id]||room.map.caption||'둘러보기';
   return `<button data-guide-place="${room.id}"><strong>${escapeHTML(room.label)}</strong><span>${escapeHTML(hint)}</span><small>${stop?'바로 앞까지 →':current?'지금 여기':'이곳으로 가기 →'}</small></button>`;
  }).join('');
  on('[data-guide-stop]',({guideStop:id})=>{
   const stop=tour.find(t=>t.activityId===id);
   if(stop)travel(stop.roomId,stop);
  });
  on('[data-guide-place]',({guidePlace:id})=>{
   const room=rooms.find(r=>r.id===id);
   if(room)travel(id,guideStop(room,query,callbacks.getProgress().garden)??undefined);
  });
  on('[data-guide-game]',({guideGame})=>callbacks.startFromGuide(guideGame));
  on('[data-visit-friend]',({visitFriend})=>{
   const dest=friendDestination(visitFriend);
   if(dest)travel(dest.roomId,dest);
  });
  $('#guide-unfilter').hidden=mood==='all'||!query;
 }
 on('[data-guide-mood]',({guideMood})=>{mood=guideMood;render();});
 on('[data-guide-start]',({guideStart:id})=>travel(id,starts.find(start=>start.roomId===id)));
 // Keep a stable focus target when a preset hides the button that opened it.
 function preset(value){
  search.value=value;mood='all';render();
  $('#guide-count').focus({preventScroll:true});
  $('.guide-search').scrollIntoView({block:'start',behavior:'instant'});
 }
 on('[data-guide-query]',({guideQuery})=>preset(guideQuery));
 $('#guide-unfilter').onclick=()=>preset(search.value);
 $('#guide-reset').onclick=()=>{mood='all';search.value='';render();search.focus();};
 search.oninput=render;
 search.addEventListener('keydown',event=>{
  if(event.key==='Enter'&&!event.isComposing){
   event.preventDefault();search.blur();
   const first=$('#guide-matches button, #guide-places button')||$('#guide-empty button:not([hidden])');
   first?.focus();
  }
 });
 render();
}
