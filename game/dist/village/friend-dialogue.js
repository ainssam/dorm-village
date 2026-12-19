import {mountAwards} from './principal-awards.js';
import {FRIENDS,friendInfo,friendStory,giftedItems,friendReaction} from './friendships.js';
import {FRIEND_ITEMS,KEEPSAKES,keepsakeIcon} from './keepsakes.js';

const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const journal=(tab,label)=>`<button type="button" class="friend-link" data-friend-journal="${tab}">${label} →</button>`;
const closing='<div class="modal-actions"><button type="button" class="primary" data-close>이야기 마치기</button></div>';
const dismiss='<button type="button" class="modal-x" data-close aria-label="대화 마치기">×</button>';

export function openFriendDialogue({giftMemory,visitPlace,target,open,content,getProgress,canSave,dispatch,day,openJournal}){
 const id=target.id==='principalOffice.greeting'?'principal-bear':target.residentId;
 const guide=`<p class="resident-dialogue">${safe(target.text)}</p>`;
 if(typeof id!=='string'||!Object.hasOwn(FRIENDS,id)){
  return open(`${dismiss}<span class="map-eyebrow">${safe(target.role)}</span><h2 id="modal-title">${safe(target.name)}</h2>${guide}${closing}`,'resident-conversation');
 }
 const profile=FRIENDS[id],giftId=FRIEND_ITEMS[profile.theme];
 const title=`<header class="friend-intro" data-theme="${profile.theme}">
  <img width="72" height="72" src="village/portraits/${id}.webp" alt="">
  <div><span class="map-eyebrow">${safe(target.role)}</span><h2 id="modal-title">${safe(profile.name)}</h2></div>${dismiss}
 </header>`;
 if(!open(`${title}<div data-friend-chat></div>${guide}${closing}`,'friend-dialogue'))return false;
 const chat=content.querySelector('[data-friend-chat]');
 const thanks=giftMemory?.(id);
 if(thanks){
  const line=document.createElement('p');line.className='friend-memory';line.textContent='지난 선물 이야기 · '+thanks;
  chat.after(line);
 }
 function render({gift=false,notice='',focus=false}={}){
  const now=day(),p=getProgress(),s=p.friends?.[id];
  const {level,stage,talked,shared,points,next}=friendInfo(p.friends,id,now);
  const {memory,question,choices,answer}=friendStory(p.friends,id,now);
  const itemId=p.walk?.day===now?p.walk.itemId:null;
  const item=itemId&&Object.hasOwn(KEEPSAKES,itemId)?KEEPSAKES[itemId]:null;
  const writable=canSave?.()!==false,backdated=s?.day>now;
  const disabled=!writable||backdated?'disabled':'';
  const status=!writable?'지금은 저장이 어려워요. 저장 안내를 확인해 주세요.':
   backdated?'이미 나눈 이야기를 지켜 두었어요. 기기의 날짜를 확인해 주세요.':notice;
  const meter=`<div class="friend-stage" aria-label="${stage} · ${level}단계">
    <span aria-hidden="true">${'♥'.repeat(level)}<i>${'♡'.repeat(4-level)}</i></span>
    <strong>${stage}</strong>${next?`<small>다음까지 ${next-points}칸</small>`:''}
   </div>`;
  const exchange=talked?`<p class="friend-answer">“${safe(answer.label)}”</p>
    <p class="friend-line" tabindex="-1">${safe(answer.reply)}</p>`:
    `${memory?`<p class="friend-memory">${safe(memory)}</p>`:''}
    <p class="friend-line" tabindex="-1">${safe(question)}</p>
    <div class="friend-choices">${choices.map((c,i)=>`<button type="button" data-friend-choice="${i}" ${disabled}>${safe(c.label)}</button>`).join('')}</div>`;
  let sharing='';
  if(talked&&item&&shared){
   sharing=`<div class="friend-shared">${keepsakeIcon(itemId)}<div><strong>${safe(item.label)} · 함께 본 이야기</strong><p>${safe(friendReaction(p.friends,id,itemId,p.placements))}</p></div></div>`;
  }else if(talked&&item){
   sharing=`<button type="button" data-friend-share ${disabled}>${keepsakeIcon(itemId)}<span>${safe(item.label)} 보여 주기<small>소품은 내게 그대로 남아요</small></span></button>`;
  }else if(talked){
   sharing=journal('today','오늘의 산책을 마치고 소품 보여 주기');
  }
  const prize=gift?`<button type="button" data-friend-journal="collection" class="friend-gift">${keepsakeIcon(giftId)}<span>친구의 선물 · ${safe(KEEPSAKES[giftId].label)}<small>소품장 열기 →</small></span></button>`:'';
  const secret=level===4?`<details class="friend-secret"${focus&&points===9?' open':''}><summary>단짝에게만 하는 이야기</summary><p>${safe(profile.secret)}</p></details>`:'';
  const hint=level===3?'단짝이 되면 비밀 이야기를 들려줄게요.':talked&&shared?'다른 날 다시 만나면 오늘 이야기가 이어져요.':!talked?'어느 쪽을 골라도 좋아요. 다른 날 다시 만나면 이야기가 이어져요.':'';
  const awards=id==='principal-bear'&&s&&visitPlace?'<section class="principal-awards" aria-label="교장선생님의 상장"></section>':'';
  const race=id==='athletic-rabbit'&&talked&&visitPlace?'<button class="friend-link" type="button" data-rabbit-race>토끼와 나란히 달리러 가기 →</button>':'';
  chat.innerHTML=`${meter}<div class="friend-bubble">${exchange}</div>
   <p class="friend-status" role="status" tabindex="-1"${status?'':' hidden'}>${safe(status)}</p>
   ${awards}${race}${sharing}${prize}${secret}${hint?`<p class="friend-hint">${hint}</p>`:''}`;
  if(awards)mountAwards(chat.querySelector('.principal-awards'),p,visitPlace);
  if(race)chat.querySelector('[data-rabbit-race]').onclick=()=>visitPlace('sportsField',{activityId:'sportsField.race',arrival:'나란히 달리기를 눌러 토끼와 함께 출발해요.'});
  function act(action){
   if(chat!==content.querySelector('[data-friend-chat]')||!chat.closest('dialog[open]'))return;
   if(day()!==now)return render({notice:'새날이 왔어요. 오늘의 이야기를 다시 골라 주세요.',focus:true});
   if(canSave?.()===false||!dispatch({...action,residentId:id,day:now})){
    render({notice:'이야기를 저장하지 못했어요. 다시 시도해 주세요.',focus:true});return;
   }
   const updated=getProgress().friends;
   const gotGift=!giftedItems(p.friends).includes(giftId)&&giftedItems(updated).includes(giftId);
   render({gift:gotGift||gift,focus:true});
  }
  chat.querySelectorAll('[data-friend-choice]').forEach(b=>b.onclick=()=>act({type:'FRIEND_TALK',choice:Number(b.dataset.friendChoice)}));
  const share=chat.querySelector('[data-friend-share]');
  if(share)share.onclick=()=>act({type:'FRIEND_SHARE'});
  chat.querySelectorAll('[data-friend-journal]').forEach(b=>b.onclick=()=>openJournal(b.dataset.friendJournal));
  if(focus){
   const nextFocus=chat.querySelector(status?'.friend-status':'.friend-line');
   nextFocus.focus({preventScroll:true});
   nextFocus.scrollIntoView({block:'nearest'});
  }
 }
 render();
 return true;
}
