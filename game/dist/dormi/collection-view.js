import {collections,allTreasures,giftText,workTreasure} from './collection.js';
import {games} from './catalog.js';
export {mountCollection,mountLetter};
function mountCollection(root,{illustration,stampSet,openItem,works,details,openToys,scroll,initialGroup}){
 const size=stampSet.size,total=allTreasures.length;
 const archive=new Map();
 for(const w of works){const t=workTreasure(w);if(t&&!archive.has(t.id))archive.set(t.id,w);}
 const count=g=>g.items.filter(x=>stampSet.has(x.id)).length;
 const badge=(n,max)=>`<span class="dc-meter"><i style="width:${100*n/max}%"></i></span>`;
 const bind=(selector,fn)=>root.querySelectorAll(selector).forEach(b=>b.onclick=()=>fn(b));
 function overview(){
  scroll();
  root.innerHTML=`<section class="dc-banner">${illustration(size===total?'party':'rain')}<div>
   <small>${size===total?'일곱 갈래의 추억을 다 모았어요!':'도름이와 모은 추억'}</small>
   <h3>${size} <span>/ ${total}</span></h3>${badge(size,total)}
   <p>${size===total?'완성한 보물책을 다시 펼쳐 볼까요?':'종류와 그림을 고르면 놀이로 바로 떠나요.'}</p></div></section>
   <div class="dc-shelves">${collections.map(g=>`<button data-series="${g.mode}">${illustration(g.cover)}<span><b>${g.label}</b><small>${count(g)} / ${g.items.length}${count(g)===g.items.length?' ✓':''}</small>${badge(count(g),g.items.length)}</span></button>`).join('')}</div>
   <p class="dc-foot">같은 그림은 한 번만 세요. 작품첩에서 작품을 지워도 모은 기록은 남아요.</p>`;
  bind('[data-series]',b=>series(collections.find(g=>g.mode===b.dataset.series)));
 }
 function thumb(t){
  if(t.mode==='plush')return `<img alt="" src="${t.image}">`;
  if(t.scene)return illustration(t.scene);
  if(t.mode==='strip')return `<span class="dc-mosaic" style="background:${t.color}">${t.scenes.map(s=>illustration(s)).join('')}</span>`;
  return `<img alt="" loading="lazy" src="${new URL('./previews/'+t.id+'.webp',import.meta.url).href}">`;
 }
 function series(g,missing=false){
  scroll();
  const n=count(g),place=games[g.mode][1];
  root.innerHTML=`<div class="dc-path"><button data-index>‹ 수집함</button><b>${g.label} ${n} / ${g.items.length}</b><button data-missing aria-pressed="${missing}">남은 것만</button></div>
  <p class="dt-note">${place} · ${g.goal}</p>
  <div class="dc-items">${g.items.map(t=>{
   const have=stampSet.has(t.id);
   if(have&&missing)return '';
   return `<div class="dc-item ${have?'dc-owned':''}"><button data-treasure="${t.id}" aria-label="${t.title} · ${have?'모음':'아직 없음'} · ${have&&g.mode==='plush'?'인형장':g.action}">
    <span class="dc-thumb">${thumb(t)}<small>${have?'✓ 모음':String(t.number).padStart(2,'0')}</small></span><b>${t.title}</b>
    <span>${have&&g.mode==='plush'?'인형장 열기':g.action} ›</span></button>
    ${!have&&giftText[t.id]?`<small class="dc-tip">${giftText[t.id]}</small>`:''}
    ${archive.has(t.id)?`<button class="dc-view" data-archive="${t.id}">내 작품 보기</button>`:''}</div>`;
  }).join('')}</div>
  ${n===g.items.length?`<p class="dt-note">${g.label} ${n}종을 모두 모았어요!</p>`:''}`;
  bind('[data-index]',overview);bind('[data-missing]',()=>series(g,!missing));
  bind('[data-treasure]',b=>{
   const id=b.dataset.treasure;
   if(g.mode==='plush'&&stampSet.has(id))openToys();
   else openItem(id);
  });
  bind('[data-archive]',b=>details(archive.get(b.dataset.archive)));
 }
 const first=collections.find(g=>g.mode===initialGroup);
 if(first)series(first);else overview();
}
function mountLetter(root,{all,initialId,useFirst,signal,postcards,makePostcard,send,go,download,puzzle}){
 let revision=0,chosen=null;
 root.innerHTML=`<div class="dc-letter"><section><img class="dc-preview" alt="미리 보는 그림엽서" hidden>
   <p role="status"></p></section><section>
   <label>편지지 고르기<select aria-label="그림엽서">${postcards.map(c=>`<option value="${c.id}">${c.number}. ${c.title}</option>`).join('')}</select></label>
   <label>앞면에 담을 그림<select aria-label="엽서 그림"><option value="">도름이 그림책</option></select></label>
   <div class="dt-actions"><button data-prev-letter>‹ 이전</button><button data-next-letter>다음 ›</button><button data-letter-png disabled>PNG 저장</button></div>
   <button data-letter-puzzle disabled>이 엽서로 조각 퍼즐</button>
   <h3>누구에게 보낼까요?</h3><div id="dt-share"></div>
   <button data-start-card>미술실에서 새 그림 그리기 →</button>
  </section></div>`;
 const q=s=>root.querySelector(s);
 const paper=q('select'),pick=q('[aria-label="엽서 그림"]'),preview=q('img'),note=q('[role="status"]'),people=q('#dt-share');
 const png=q('[data-letter-png]'),play=q('[data-letter-puzzle]');
 for(const [i,w] of all.entries())pick.add(new Option(w.title,String(i)));
 if(useFirst&&all.length)pick.value="0";
 const card=id=>postcards.find(c=>c.id===id);
 if(card(initialId))paper.value=initialId;
 function choose(shift){
  paper.selectedIndex=(postcards.length+paper.selectedIndex+shift)%postcards.length;
  refresh();
 }
 q('[data-prev-letter]').onclick=()=>choose(-1);
 q('[data-next-letter]').onclick=()=>choose(1);
 q('[data-start-card]').onclick=()=>go('color');
 png.onclick=()=>{if(chosen)download(chosen);};
 play.onclick=()=>{if(chosen)puzzle(chosen);};
 paper.onchange=pick.onchange=refresh;
 async function refresh(){
  const ticket=++revision,theme=card(paper.value);
  people.replaceChildren();chosen=null;png.disabled=play.disabled=true;
  preview.hidden=true;note.textContent='엽서를 준비하고 있어요.';
  try{
   const image=await makePostcard(theme.id,pick.value===''?null:all[Number(pick.value)].image);
   if(signal.aborted||ticket!==revision)return;
   preview.src=image;preview.alt=theme.title+' · '+theme.message;preview.hidden=false;
   note.textContent=theme.message;png.disabled=play.disabled=false;
   chosen={mode:'postcard',id:theme.id,collectible:theme.id,title:theme.title+' · 그림엽서',image};
   send(chosen,people,true,()=>ticket===revision&&!signal.aborted);
  }catch{if(ticket===revision&&!signal.aborted)note.textContent='그림을 가져오지 못했어요. 다른 그림을 골라 주세요.';}
 }
 refresh();
}
