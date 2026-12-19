import {ROOMS,SLOTS} from '../world/rooms.js';
import {kstDay,walkFor,nextKeepsake} from './season-walk.js';
import {KEEPSAKES,SEASON_ITEMS,FRIEND_ITEMS,keepsakeIcon} from './keepsakes.js';
import {FRIENDS,friendInfo} from './friendships.js';
import {PALETTES,seasonLabel} from './room-style.js';

const panes={today:'오늘의 산책',friends:'친구들',collection:'소품장'};
const entries=Object.entries(FRIENDS);
const giftBy=id=>entries.filter(([,f])=>FRIEND_ITEMS[f.theme]===id);
const seasonOf=id=>Object.keys(SEASON_ITEMS).find(s=>SEASON_ITEMS[s].includes(id));
const dateText=day=>{const d=new Date(day*86400000);return (d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일';};
const where=f=>ROOMS[f.roomId].label;
const ownedCount=p=>p.ownedItemIds.filter(id=>Object.hasOwn(KEEPSAKES,id)).length;
const portrait=id=>`<img alt="" width="60" height="60" src="village/portraits/${id}.webp">`;
const shelfButton=(id,label='우리 집에 놓기')=>`<button class="primary" data-put="${id}">${label}</button>`;
export function friendDestination(id){
 if(!Object.hasOwn(FRIENDS,id))return null;
 const {roomId,name}=FRIENDS[id];
 const activityId=id==='principal-bear'?'principalOffice.greeting':'resident.'+id;
 return {roomId,activityId,arrival:name+' 곁이에요. 행동 버튼이나 E로 말을 걸어요'};
}
export function friendRow(id,p,day){
 const f=FRIENDS[id], info=friendInfo(p.friends,id,day);
 const hint=info.shared?'오늘의 발견을 봤어요':info.talked?(day===p.walk.day?'소품 보여주기':'오늘 인사했어요'):'만나러 가기';
 return `<button class="friend-visit" data-visit-friend="${id}">
  <span class="journal-avatar">${portrait(id)}</span>
  <span><strong>${f.name}</strong><small>${where(f)}</small>
  <span class="journal-affinity">${info.stage}<span aria-hidden="true">${[1,2,3,4].map(n=>`<i class="${n<=info.level?'known':''}"></i>`).join('')}</span></span></span>
  <span class="journal-next">${hint} →</span></button>`;
}
function featuredFriend(p,day,stops){
 const local=entries.filter(([,f])=>stops.some(stop=>stop.roomId===f.roomId));
 const priority=[...local,...entries.slice(day%entries.length),...entries.slice(0,day%entries.length)];
 const fresh=priority.find(([id])=>!friendInfo(p.friends,id,day).shared);
 return (fresh||priority[0])[0];
}

function today(p,day){
 const {season,title,text,stops}=walkFor(day),done=p.walk.day===day;
 const id=nextKeepsake(p.walk,day),piece=KEEPSAKES[id],remembered=stops.find(s=>s.moment===p.walk.moment);
 const friend=featuredFriend(p,day,stops);
 const repeat=p.walk.earned.includes(id)&&!done;
 return `<article class="journal-scene j-${season}">
   <div><small>${dateText(day)} · ${seasonLabel[season]} 산책</small>
   <h3>${title}</h3><p>${done?remembered.memory:text}</p></div>
   ${piece?`<button data-look="${id}" aria-label="${piece.label} 자세히 보기">${keepsakeIcon(id)}<strong>${piece.label}</strong></button>`:''}
  </article>
  ${!piece?'<p>마지막 산책보다 이른 날짜예요. 기기 날짜를 확인해 주세요.</p>':done?`
  <p class="journal-text">오늘의 발견을 간직했어요. 친구에게 보여 줘도 소품은 그대로 남아요.</p>
  <div class="journal-pair">${shelfButton(id)}<button data-jump="collection">소품장 · ${ownedCount(p)} / 18</button></div>`:`
  <p class="journal-text">${repeat?'두 곳 중 한 곳에서 잠시 놀면 오늘의 소품을 친구에게 보여 줄 수 있어요.':'두 곳 중 한 곳에서 잠시 놀면 그림 속 소품을 받아요.'}</p>
  <div class="journal-stops">${stops.map((s,i)=>`<button data-walk-stop="${s.activityId}"><small>${i?'신나게':'느긋하게'} · ${ROOMS[s.roomId].label}</small><strong>${s.label} →</strong></button>`).join('')}</div>
  <small class="journal-clue">도착하면 행동 버튼이나 E 키를 누르고 잠시 머물러요.</small>`}
  <div class="journal-subhead"><h3>오늘 만날 친구</h3><button data-jump="friends">모두 보기 →</button></div>
  ${friendRow(friend,p,day)}
  <small class="journal-clue">한국 시간 자정에 산책길이 바뀌어요. 며칠 쉬어도 괜찮아요.</small>`;
}

function friends(p,day){
 const met=entries.filter(([id])=>friendInfo(p.friends,id,day).points>0).length;
 const ordered=entries.slice().sort(([a],[b])=>friendInfo(p.friends,b,day).points-friendInfo(p.friends,a,day).points);
 return `<h3>이야기를 나눈 친구 · ${met} / ${entries.length}</h3>
 <p class="journal-text">대답을 고르면 친구가 기억해요. 산책에서 찾은 소품도 보여 주세요. 자주 만날수록 선물과 비밀 이야기가 열려요.</p>
 <div class="journal-roster">${ordered.map(([id])=>friendRow(id,p,day)).join('')}</div>`;
}
function collection(p){
 function shelf(label,ids){
  return `<section class="journal-shelf"><h3>${label} <small>${ids.filter(id=>p.ownedItemIds.includes(id)).length} / ${ids.length}</small></h3>
  <div>${ids.map(id=>{
   const have=p.ownedItemIds.includes(id),onShow=Object.values(p.placements).includes(id);
   return `<button data-look="${id}" class="${have?'collected':'unseen'}">${keepsakeIcon(id)}<span>${KEEPSAKES[id].label}</span><small>${!have?'얻는 방법':onShow?'집에 전시 중':'보관 중'}</small></button>`;
  }).join('')}</div></section>`;
 }
 return `<div class="journal-subhead"><h3>모은 소품 · ${ownedCount(p)} / 18</h3>
 <button data-put="">집 꾸미기 →</button></div>
 <p class="journal-text">이번 계절의 소품 세 개를 모으면 다른 계절의 소품도 찾아와요. 소품을 눌러 추억과 얻는 방법을 살펴보세요.</p>
 ${shelf('친구들의 선물',Object.values(FRIEND_ITEMS))}
 ${Object.entries(SEASON_ITEMS).map(([season,ids])=>shelf(seasonLabel[season]+' 산책',ids)).join('')}`;
}
function detail(p,id,day){
 const {label,description}=KEEPSAKES[id],gift=giftBy(id),season=seasonOf(id);
 const own=p.ownedItemIds.includes(id),slot=Object.keys(p.placements).find(k=>p.placements[k]===id);
 const memory=p.walk.memories[p.walk.earned.indexOf(id)];
 const occasion=memory&&walkFor(memory.day).stops.find(s=>s.moment===memory.moment);
 const palette=season&&Object.values(PALETTES).find(style=>style.season===season);
 const familiar=gift.filter(([key])=>friendInfo(p.friends,key,day).level>=2);
 return `<button data-jump="collection" class="journal-back">← 소품장 전체 보기</button>
 <article class="journal-scene j-${season||'gifts'}"><div><small>${slot?SLOTS[slot].label+'에 전시 중':own?'내 소품장':'아직 만나지 못했어요'}</small><h3>${label}</h3><p>${description}</p></div>${keepsakeIcon(id)}</article>
 ${occasion?`<h3>${dateText(memory.day)} · ${ROOMS[occasion.roomId].label}</h3><p>${occasion.memory}</p>`:''}
 ${season?`<p class="journal-text">${own?`이 소품 덕분에 우리 집을 ‘${palette.label}’ 색으로 꾸밀 수 있어요.`:`${seasonLabel[season]} 산책에서 만날 수 있어요. 다른 계절에도 그 계절의 세 소품을 모으면 차례로 찾아와요.`}</p>`:''}
 ${own?`<div class="journal-pair">${shelfButton(id,slot?'다른 자리에 놓기':'우리 집에 놓기')}${slot?`<button data-see="${slot}">가까이 보기</button>`:''}</div>`:season?'<button class="primary" data-jump="today">오늘의 산책 보기</button>':''}
 ${gift.length?`<p class="journal-text">${own?'이 선물과 연결된 친구예요.': '아래 친구 중 한 명과 두 번째 단계까지 가까워지면 선물을 받아요. 대화 후 오늘의 발견을 보여 줘도 좋아요.'}</p>${(own?familiar:gift).map(([k])=>friendRow(k,p,day)).join('')}`:''}`;
}

export function openJournal({tab='today',open,content,getProgress,canSave,switchTo,travelMap,decorate,viewShelf}){
 if(!Object.hasOwn(panes,tab))tab='today';
 let timer;
 if(!open(`<button class="modal-x" data-close aria-label="산책 수첩 닫기">×</button>
  <h2 id="modal-title" tabindex="-1" autofocus>산책 수첩</h2>
  <nav class="journal-tabs" aria-label="산책 수첩">${Object.entries(panes).map(([id,label])=>`<button data-pane="${id}">${label}</button>`).join('')}</nav>
  <section id="journal-page"></section>`,'village-journal',()=>clearTimeout(timer)))return false;
 const dialog=content.closest('dialog'),page=content.querySelector('#journal-page');
 let day,chosen=null;
 function render(focus=false){
  day=kstDay();
  const p=getProgress();
  for(const button of content.querySelectorAll('[data-pane]'))button.setAttribute('aria-pressed',String(button.dataset.pane===tab));
  const hint=canSave()?'':'<p class="journal-warning" role="status">지금은 둘러보기만 가능해요. 저장할 수 있는 탭에서 이어서 놀아 주세요.</p>';
  page.innerHTML=hint+(chosen?detail(p,chosen,day):tab==='friends'?friends(p,day):tab==='collection'?collection(p):today(p,day));
  if(focus){page.tabIndex=-1;page.focus({preventScroll:true});}
  dialog.scrollTop=0;
 }
 function refresh(){
  if(!dialog.open||!page.isConnected)return;
  if(day!==kstDay())render();
  timer=setTimeout(refresh,Math.min(60000,Math.max(500,(kstDay()+1)*86400000-32400000-Date.now()+50)));
 }
 function go(tabId){chosen=null;tab=tabId;render(true);}
 for(const b of content.querySelectorAll('[data-pane]'))b.onclick=()=>go(b.dataset.pane);
 page.onclick=e=>{
  const b=e.target.closest('button');if(!b||!page.contains(b))return;
  if(kstDay()!==day){render(true);return;}
  const d=b.dataset;
  if(d.jump){go(d.jump);return;}
  if(d.look){tab='collection';chosen=d.look;render(true);return;}
  if(d.walkStop){
   const stop=walkFor(day).stops.find(s=>s.activityId===d.walkStop);
   if(stop)switchTo(()=>travelMap(stop.roomId,stop));
  }else if(d.visitFriend){
   const destination=friendDestination(d.visitFriend);
   if(destination)switchTo(()=>travelMap(destination.roomId,destination));
  }else if('put' in d||d.see){
   switchTo(async()=>{
    if(!await travelMap('home',{activityId:'home.decorate'}))return;
    if(d.see)viewShelf(d.see);else decorate(d.put);
   });
  }
 };
 render();refresh();
 return true;
}
