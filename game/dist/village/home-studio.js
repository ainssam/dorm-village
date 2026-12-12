import {SLOTS,ITEM_LABELS} from '../world/rooms.js';
import {FLOWER_RECIPES} from '../state/garden.js';
import {reduceProgress} from '../state/progress.js';
import {KEEPSAKES,keepsakeIcon} from './keepsakes.js';
import {PALETTES,paletteAvailable,seasonLabel,sameRoomStyle,currentRoomStyle} from './room-style.js';

const slotIds=Object.keys(SLOTS).sort((a,b)=>SLOTS[a].x-SLOTS[b].x);
const starterIcons={
 plant:'<path d="M27 34V16" stroke="#639051" stroke-width="3"/><path d="M27 25Q10 25 7 9Q25 7 27 25" fill="#75b46a"/><path d="M27 20Q28 2 46 4Q45 20 27 20" fill="#9aca67"/><path d="M12 30H44L39 49Q28 53 17 49Z" fill="#c87550"/><rect x="9" y="26" width="38" height="9" rx="4" fill="#ed9969"/><path d="M25 41Q26 37 29 41Q36 38 28 47Q21 41 25 41" fill="#fff5ca"/>',
 'picture-frame':'<rect x="7" y="4" width="42" height="48" rx="5" fill="#ae6e41"/><rect x="8" y="4" width="40" height="45" rx="4" fill="#edb578"/><rect x="13" y="9" width="30" height="35" rx="2" fill="#d6ebc4"/><path d="M29 20C36 13 20 10 25 19" fill="none" stroke="#26365b" stroke-width="4" stroke-linecap="round"/><ellipse cx="28" cy="33" rx="13" ry="11" fill="#fffaf2"/><circle cx="23" cy="32" r="1.4" fill="#623f28"/><circle cx="33" cy="32" r="1.4" fill="#623f28"/><path d="M26 35Q28 37 30 35" stroke="#613b29" fill="none" stroke-linecap="round"/><path d="M18 35H21M35 35H38" stroke="#efa39a" stroke-width="2" stroke-linecap="round"/>'
};
const icon=id=>Object.hasOwn(KEEPSAKES,id)?keepsakeIcon(id):Object.hasOwn(starterIcons,id)?
 `<svg viewBox="0 0 56 56" aria-hidden="true" focusable="false">${starterIcons[id]}</svg>`:'';
const name=id=>ITEM_LABELS[id]??'비어 있음';
export function openStudio({open,content,callbacks,api,selected}){
 const {getProgress,preview,canSave,decorate,viewShelf}=callbacks;
 let original=getProgress(),palette=original.homePalette;
 const owned=id=>original.ownedItemIds.includes(id);
 const preselected=owned(selected);
 let slotId=preselected?(slotIds.find(id=>original.placements[id]===selected)??slotIds.find(id=>!original.placements[id]))||'home.table':'home.table';
 let itemId=preselected?selected:original.placements[slotId]??null;
 let picked=preselected;
 const restore=()=>{const p=getProgress();preview(p.placements,p.homePalette);};
 const ok=open(`<button class="modal-x" data-close aria-label="꾸미기 취소">×</button>
 <h2 id="modal-title">우리 집 꾸미기</h2>
 <div class="studio-shelf" id="slots" role="group" aria-label="놓을 자리"></div>
 <div class="studio-stock" id="items" role="group" aria-label="보관함에서 고르기"></div>
 <section class="studio-colors"><h3>커튼과 이불, 러그</h3><div id="palettes"></div>
 <small>계절 소품을 하나씩 찾을 때마다 그 계절의 색이 열려요.</small></section>
 <section class="studio-actions"><p id="placement-preview" role="status"></p>
 <div class="journal-pair"><button id="look-item">가까이 보기</button><button class="primary" id="place-item">여기에 놓기</button></div></section>
 <section class="studio-switch"><h3>또 하나의 방 모습</h3><p id="other-style"></p><button id="switch-room"></button></section>
 <section class="garden-summary"><h3>꽃잎으로 만들기</h3><p id="flower-materials"></p><div class="craft-recipes" id="craft-recipes"></div><small>만든 장식은 집 꾸미기를 닫아도 보관돼요.</small></section>
 <p id="craft-result" role="status" aria-live="polite"></p>`,'decoration studio',restore);
 if(!ok)return false;
 const el=id=>content.querySelector('#'+id);
 const action=()=>({type:'STYLE_HOME',palette,slotId,itemId});
 const writable=()=>canSave?.()!==false;
 const say=text=>{el('craft-result').textContent=text;el('craft-result').scrollIntoView({block:'nearest'});};
 function render(){
  const draft=reduceProgress(original,action());
  const changed=draft!==original,old=original.placements[slotId];
  const held=original.ownedItemIds.slice().sort((a,b)=>Number(!!KEEPSAKES[b])-Number(!!KEEPSAKES[a]));
  el('slots').innerHTML=slotIds.map((id,index)=>{
   const shown=draft.placements[id];
   return `<button data-slot="${id}" aria-pressed="${slotId===id}" aria-label="${SLOTS[id].label} · ${name(shown)}"><span>${icon(shown)||name(shown)}</span><small>${['왼 선반','왼 장','탁자','오른 장','오른 선반'][index]}</small></button>`;
  }).join('');
  el('items').innerHTML=held.map(id=>`<button data-item="${id}" aria-pressed="${itemId===id}">${icon(id)}${name(id)}</button>`).join('')+`<button data-item="" aria-pressed="${!itemId}">비우기</button>`;
  el('palettes').innerHTML=Object.entries(PALETTES).map(([id,c])=>{
   const unlocked=paletteAvailable(id,held);
   return `<button style="--paint:${c.color}" data-colorway="${id}" aria-pressed="${id===palette}" ${unlocked?'':'disabled'}><i></i>${unlocked?c.label:seasonLabel[c.season]+' 소품'}</button>`;
  }).join('');
  const elsewhere=slotIds.find(k=>k!==slotId&&original.placements[k]===itemId);
  const text=itemId?(elsewhere?SLOTS[elsewhere].label+'에서 옮겨요':old===itemId?'놓여 있어요':'여기에 놓을까요?'):'비어 있어요';
  const removed=old!==itemId&&old?' · '+name(old)+' 보관':'';
  el('placement-preview').textContent=SLOTS[slotId].label+' · '+(itemId?name(itemId)+' · '+text:old?'보관함에 돌려놓기':text)+removed+(palette!==original.homePalette?' · '+PALETTES[palette].label+' 색':'');
  el('place-item').textContent=changed?(old&&old!==itemId?'바꾸고 저장':'이대로 저장'):'저장됨';
  el('place-item').disabled=!changed||!writable();
  el('look-item').disabled=changed||!old;
  el('flower-materials').textContent='모은 꽃잎 '+original.garden.petals+'개 · 공원에서 수확해요';
  el('craft-recipes').innerHTML=Object.entries(FLOWER_RECIPES).map(([id,r])=>`<button data-craft="${id}" ${owned(id)||original.garden.petals<r.cost||!writable()?'disabled':''}><strong>${r.label}</strong><span>${owned(id)?'만들었어요':'꽃잎 '+r.cost+'개로 만들기'}</span></button>`).join('');
  const memory=original.otherRoom,identical=sameRoomStyle(currentRoomStyle(original),memory);
  el('switch-room').disabled=changed||identical||!writable();
  el('switch-room').textContent=memory?'두 모습 바꾸기':'지금 모습 간직하기';
  el('other-style').textContent=changed?'편집을 먼저 저장하면 방 모습을 간직하거나 바꿀 수 있어요.':!memory?'지금 배치와 색을 간직해 두면 나중에 다시 꺼낼 수 있어요.':identical?'지금 모습을 간직했어요. 다른 소품이나 색을 고르고 저장해 보세요.':`간직한 방 · ${PALETTES[memory.palette].label} 색, 소품 ${Object.keys(memory.placements).length}개. 바꾸면 지금 모습이 대신 보관돼요.`;
  preview(draft.placements,draft.homePalette);
 }
 function refresh(selector){render();content.querySelector(selector)?.focus({preventScroll:true});}
 el('slots').onclick=e=>{
  const b=e.target.closest('[data-slot]');if(!b)return;
  slotId=b.dataset.slot;
  if(!picked)itemId=original.placements[slotId]??null;
  refresh('[data-slot="'+slotId+'"]');
 };
 el('items').onclick=e=>{
  const b=e.target.closest('[data-item]');if(!b)return;
  itemId=b.dataset.item||null;picked=true;refresh('[data-item="'+(itemId??'')+'"]');
 };
 el('palettes').onclick=e=>{
  const b=e.target.closest('[data-colorway]');if(!b||b.disabled)return;
  palette=b.dataset.colorway;refresh('[data-colorway="'+palette+'"]');
 };
 el('craft-recipes').onclick=e=>{
  const b=e.target.closest('[data-craft]');if(!b||b.disabled)return;
  const id=b.dataset.craft;
  if(!decorate({type:'CRAFT_ITEM',itemId:id})){say('저장하지 못해 재료를 쓰지 않았어요.');return;}
  original=getProgress();itemId=id;picked=true;render();
  el('placement-preview').textContent=name(id)+' 완성! '+SLOTS[slotId].label+'에 놓거나 다른 자리를 고르세요.';
  el('place-item').focus();
 };
 el('look-item').onclick=()=>api.switchTo(()=>viewShelf(slotId));
 el('place-item').onclick=()=>{
  if(!decorate(action())){el('placement-preview').textContent='저장할 수 없어요. 이전 방 모습은 그대로예요.';return;}
  if(itemId&&KEEPSAKES[itemId])api.switchTo(()=>viewShelf(slotId));else api.close();
 };
 el('switch-room').onclick=()=>{
  const swap=!!original.otherRoom;
  if(!decorate({type:swap?'SWAP_ROOM_STYLE':'SAVE_ROOM_STYLE'})){say('방 모습을 저장하지 못했어요.');return;}
  if(swap){api.close();api.toast('두 방의 모습을 바꿨어요. 전 모습도 남아 있어요.');return;}
  original=getProgress();render();say('방 모습을 간직했어요.');
 };
 render();
 return true;
}
