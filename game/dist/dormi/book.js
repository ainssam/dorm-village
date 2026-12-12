import {games,sections,localModes,friends,giftReply,dailyPick} from './catalog.js';
import {galleryStore,pocketStore} from './store.js';
import {mountKeepsakes} from './display.js';
import {plushies,nextPlush} from './plush.js';
import {photoCastLabel} from '../village/photo-config.js';
import {kstDay} from '../village/season-walk.js';
import {calendarSeason} from '../state/produce-season.js';
import {tile,pictureURL} from './pictures.js';

const seasons={spring:'봄',summer:'여름',autumn:'가을',winter:'겨울'};
function illustration(id){
 const {name,index}=tile(id);
 return `<span aria-hidden="true" class="dt-painting" style="background-image:url('${pictureURL(name)}');background-position:${index%2?'99.5%':'.5%'} ${index>1?'99.5%':'.5%'}"></span>`;
}
async function getActivity(mode){
 switch(mode){
  case 'comic':return (await import('./play-comic.js')).mountComic;
  case 'shadow':case 'sand':return (await import('./play-coast.js')).mountCoast;
  case 'outfit':return (await import('./art-outfit.js')).mountOutfit;
  case 'mirror':case 'stickers':return (await import('./art-extra.js')).mountArtExtra;
  case 'color':case 'trace':return (await import('./art.js')).mountArt;
  case 'puzzle':case 'find':case 'strip':return (await import('./play.js')).mountPlay;
  case 'memory':case 'compare':case 'rhythm':return (await import('./parlor.js')).mountParlor;
  case 'care':case 'sew':return (await import('./parlor-craft.js')).mountCraft;
  default:return (await import('./studio.js')).mountStudio;
 }
}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const tabs={explore:'놀이 지도',shelf:'작품첩',toys:'인형장',mail:'답장'};
function download(work){
 const img=new Image();
 img.onload=()=>{
  const a=document.createElement('a'),canvas=document.createElement('canvas');
  canvas.width=img.width;canvas.height=img.height;
  canvas.getContext('2d').drawImage(img,0,0);
  a.download='도름마을 · '+work.title+'.png';a.href=canvas.toDataURL();a.click();
 };
 img.src=work.image;
}
export function createTreasureBook({ui,audio,getRoom,canWrite,storage,photoStore,getProgress,travel,showAtHome,onClaw,canPlay}){
 const gallery=galleryStore(canWrite),pocket=pocketStore(storage,canWrite);
 let works=[],loading=null,unavailable=false,homeRoot=null,generation=0;
 function updateHouse(){
  if(homeRoot?.parent){
   const p=pocket.current();
   mountKeepsakes(homeRoot,works.find(w=>w.frame),plushies.some(x=>x.id===p.bed)?p.bed:null);
  }
 }
 function load(){
  if(!loading){
   const token=generation;
   loading=gallery.all().then(list=>{
    if(token!==generation)return;
    works=list;unavailable=false;updateHouse();
   }).catch(()=>{unavailable=true;loading=null;});
  }
  return loading;
 }
 function route(mode,payload){
  const [,place,id,activityId]=games[mode];
  ui.switchTo(async()=>{
   if(!await travel(id,{activityId})){ui.toast(place+'에 도착하지 못했어요. 다시 시도해 주세요.');return;}
   if(!canPlay())return;
   if(mode==='plush'){onClaw();return;}
   open(mode,payload);
  });
 }
 function open(page='explore',payload=null){
  if(!canPlay()){ui.toast('지금 하던 놀이를 마치고 보물책을 펼쳐 주세요.');return;}
  return ui.workshop('도름이 보물책',
   '<div class="dt-head"><button id="dt-back" hidden>‹ 보물책</button><strong id="dt-title" tabindex="-1"></strong><button id="dt-close" aria-label="보물책 닫기" data-close>×</button></div><div id="dt-page"></div>',
   ()=>{
    const host=$('#dt-page'),heading=$('#dt-title'),back=$('#dt-back');
    const dialog=host.closest('dialog');
    let scope=null,cleanup=null;
    function stop(){scope?.abort();if(typeof cleanup==="function")cleanup();cleanup=null;}
    const listen=(sel,fn)=>host.querySelectorAll(sel).forEach(el=>el.onclick=()=>fn(el));
    function start(title,previous){
     stop();scope=new AbortController();
     back.hidden=!previous;back.onclick=previous||null;
     heading.textContent=title;$('#modal-title').textContent=title;
     host.replaceChildren();dialog.scrollTop=0;heading.focus({preventScroll:true});
     return scope.signal;
    }
    function go(mode,params){
     if(getRoom()===games[mode][2]&&!['plush','shadow','sand'].includes(mode))play(mode,params);
     else route(mode,params);
    }
    function drawTab(tab){
     const p=pocket.current(),season=calendarSeason(),day=kstDay(),pick=dailyPick(day);
     start('도름이 보물책');
     host.innerHTML='<nav class="dt-tabs" aria-label="보물책 갈피">'+Object.entries(tabs).map(([k,v])=>`<button data-tab="${k}" aria-pressed="${tab===k}">${v}</button>`).join('')+'</nav><section id="dt-list"></section>';
     listen('[data-tab]',b=>drawTab(b.dataset.tab));
     const list=host.querySelector('#dt-list');
     if(tab==='explore'){
      const here=localModes(getRoom()),first=here[0]||pick;
      const order=[...new Set([...here,...Object.keys(games)])];
      list.innerHTML=`<div class="dt-feature">${illustration(season)}<div><small>${seasons[season]} 산책 · ${here.length?'이곳에서 놀아요':'오늘의 추천'}</small><h3>${games[first][0]}</h3><button class="dt-primary" data-go="${first}">${first==='plush'?'뽑기 앞으로':here.length?'여기서 시작':games[first][1]+'에서 시작'} →</button></div></div>
       <div class="dt-row"><b>어디서 놀까요?</b><span>작품 ${works.length}장 · 인형 ${p.plush.length}개</span></div>
       <nav class="dt-filter" aria-label="놀이 종류">${['전체',...Object.keys(sections)].map((label,i)=>`<button data-filter="${label}" aria-pressed="${i===0}">${label}</button>`).join('')}</nav>
       <div class="dt-cards">${order.map(id=>{
        const [name,place,,,text,pic]=games[id],done=id==='plush'?p.plush.length:works.some(w=>w.mode===id);
        return `<button data-go="${id}">${illustration(id==='color'?season:pic)}<span><small>${here.includes(id)?'여기 · ':''}${place}${done?' ✓':''}</small><b>${name}</b><small>${text}</small></span></button>`;
       }).join('')}</div>`;
      listen('[data-filter]',b=>{
       const subset=sections[b.dataset.filter];
       list.querySelectorAll('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
       list.querySelectorAll('.dt-cards [data-go]').forEach(el=>el.hidden=!!subset&&!subset.includes(el.dataset.go));
      });
      listen('[data-go]',b=>go(b.dataset.go));
     }else if(tab==='shelf'){
      list.innerHTML=`<p class="dt-note">${works.length?'작품을 골라 창가에 걸거나 친구에게 그림엽서로 보내세요.':'첫 그림을 그려 볼까요? 완성한 작품은 이 브라우저에 보관해요.'}</p>
        <div class="dt-gallery">${works.map((w,i)=>`<button data-work="${i}"><img alt="" loading="lazy" src="${w.image}">${w.frame?'★ ':''}${escape(w.title)}</button>`).join('')}</div>
        <button class="dt-primary" data-color>미술실에서 색칠하기</button>`;
      listen('[data-work]',b=>details(works[+b.dataset.work]));listen('[data-color]',()=>go('color'));
     }else if(tab==='toys'){
      list.innerHTML=`<div class="dt-row"><b>도름이 인형 ${p.plush.length} / ${plushies.length}</b><button class="dt-primary" data-claw>뽑기 앞으로 →</button></div>
       <p>인형을 뽑으면 첫 친구가 침대에 앉아요. 모은 인형을 눌러 자리를 바꿔 주세요.</p>
       <div class="dt-actions"><button data-visit ${!p.bed?'disabled':''}>침대 보러 가기</button><button data-put="" ${!p.bed?'disabled':''}>인형 쉬게 하기</button></div>
       <div class="dt-gallery dt-toys">${plushies.map(t=>`<button data-put="${t.id}" aria-pressed="${p.bed===t.id}" ${p.plush.includes(t.id)?'':'disabled'}><img alt="" src="${t.image}">${p.bed===t.id?'★ ':''}${escape(t.title)}</button>`).join('')}</div>`;
      listen('[data-claw]',()=>go('plush'));
      listen('[data-visit]',()=>ui.switchTo(()=>showAtHome('bed')));
      listen('[data-put]',b=>{
       if(!pocket.display(b.dataset.put||null)){warn();return;}
       updateHouse();const y=dialog.scrollTop;drawTab('toys');dialog.scrollTop=y;
      });
     }else{
      list.innerHTML='<p>친구마다 마지막으로 받은 답장을 한 장씩 간직해요.</p>'+Object.keys(friends).map(id=>{
       const gift=p.gifts[id];
       return `<div class="dt-letter"><img alt="" src="village/portraits/${id}.webp"><div><b>${friends[id][0]}</b><p>${gift?giftReply(id,gift.kind):'그림엽서나 도름이 쿠키를 기다리고 있어요.'}</p></div></div>`;
      }).join('')+'<div class="dt-actions"><button data-letter>그림엽서 쓰기</button><button data-bake>쿠키 굽기</button></div>';
      listen('[data-letter]',()=>go('postcard'));listen('[data-bake]',()=>go('cookie'));
     }
     if(unavailable||!canWrite()||p.error)warn();
    }
    function warn(text='이 브라우저에서 지금은 저장할 수 없어요. 작품은 PNG로 내려받아 주세요.'){
     let msg=host.querySelector('.dt-error');
     if(!msg){msg=document.createElement('p');msg.className='dt-error';msg.role='alert';host.prepend(msg);}
     msg.textContent=text;dialog.scrollTop=0;
    }
    function photos(){
     return getProgress().village.photos.slice().reverse().map(p=>({title:photoCastLabel(p),image:photoStore.get(p.id)})).filter(p=>p.image);
    }
    function share(w,root){
     const kind=w.mode==='cookie'?'cookie':'postcard';
     root.innerHTML=`<h3>${kind==='cookie'?'쿠키':'그림엽서'}를 누구에게 보낼까요?</h3><p>게임 속 친구에게만 전해져요.</p><div class="dt-actions">${Object.keys(friends).map(id=>`<button data-friend="${id}"><img src="village/portraits/${id}.webp" alt="">${friends[id][0]}</button>`).join('')}</div>`;
     listen('[data-friend]',b=>{
      const id=b.dataset.friend;
      if(!pocket.gift(id,kind,kstDay())){warn();return;}
      root.innerHTML=`<div class="dt-letter" role="status"><img src="village/portraits/${id}.webp" alt=""><div><b>${friends[id][0]}의 답장</b><p>${giftReply(id,kind)}</p></div></div>`;
      root.scrollIntoView({block:'nearest'});
     });
    }
    function details(w,notice=''){
     const signal=start(w.title,()=>drawTab('shelf')),stored=works.includes(w);
     host.innerHTML=`<div class="dt-detail"><img alt="${escape(w.title)}" class="dt-result" src="${w.image}"><section>
       <p role="status" class="dt-note">${notice|| (w.frame?'우리 집 창가에 전시 중이에요.':'보물책에 간직한 작품이에요.')}</p>
       <div class="dt-actions">
       ${stored?`<button class="dt-primary" data-frame>${w.frame?'창가에서 내리기':'우리 집 창가에 걸기'}</button>`:''}
       ${w.frame?'<button data-home>집에서 보기 →</button>':''}
       <button data-png>PNG 저장</button>
       ${stored&&w.mode!=='puzzle'?'<button data-puzzle>이 그림으로 퍼즐</button>':''}
       <button data-share>${w.mode==='cookie'?'쿠키 선물하기':'그림엽서 보내기'}</button>
       <button data-shelf>작품첩</button>
       ${stored?'<button data-remove>작품 삭제</button>':''}</div>
       <div id="dt-share"></div></section></div>`;
     listen('[data-png]',()=>download(w));
     listen('[data-home]',()=>ui.switchTo(()=>showAtHome('frame')));
     listen('[data-shelf]',()=>drawTab('shelf'));
     listen('[data-share]',()=>{share(w,$('#dt-share'));$('#dt-share').scrollIntoView({block:'nearest'});});
     listen('[data-puzzle]',()=>go('puzzle',w));
     listen('[data-frame]',async b=>{
      b.disabled=true;const next=w.frame?null:w.key;
      if(!await gallery.frame(next).catch(()=>false)){if(!signal.aborted){warn();b.disabled=false;}return;}
      for(const a of works)a.frame=a.key===next;
      updateHouse();if(!signal.aborted)details(w,w.frame?'우리 집 창가에 걸었어요.':'작품첩으로 옮겼어요.');
     });
     listen('[data-remove]',()=>{
      const area=$('#dt-share');
      area.innerHTML='<p>이 작품 한 장을 지울까요? 삭제하면 되돌릴 수 없어요.</p><div class="dt-actions"><button data-no>남겨 두기</button><button data-yes>이 작품 지우기</button></div>';
      listen('[data-no]',()=>area.replaceChildren());
      listen('[data-yes]',async b=>{
       b.disabled=true;
       if(!await gallery.remove(w.key).catch(()=>false)){if(!signal.aborted)warn();return;}
       works=works.filter(x=>x!==w);updateHouse();if(!signal.aborted)drawTab('shelf');
      });area.scrollIntoView({block:'nearest'});
     });
    }
    function compose(){
     const all=[...works,...photos()];
     host.innerHTML='<p>내 작품이나 사진을 골라 마을 친구에게 보내세요.</p><div id="dt-share"></div><div class="dt-gallery">'+
      all.map((w,i)=>`<button data-card="${i}"><img src="${w.image}" alt="">${escape(w.title)}</button>`).join('')+
      '</div><button data-start-card>미술실에서 새 그림 그리기 →</button>';
     listen('[data-start-card]',()=>go('color'));
     listen('[data-card]',b=>{
      host.querySelectorAll('[data-card]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      share({...all[+b.dataset.card],mode:'postcard'},$('#dt-share'));dialog.scrollTop=0;
     });
    }
    async function play(mode,params){
     const signal=start(games[mode][0],()=>drawTab('explore'));
     if(mode==='postcard'){compose();return;}
     const root=document.createElement('div');root.className='dt-stage';host.append(root);
     let saving=false;
     const ctx={mode,audio,signal,initialScene:calendarSeason(),photos:photos(),works:params?[params,...works.filter(w=>w.key!==params.key)]:works,
      initialWork:params,finish:async item=>{
       if(saving||signal.aborted)return;
       saving=true;
       const w={...item,mode,key:crypto.randomUUID(),time:Date.now(),frame:false};
       const saved=await gallery.add(w).catch(()=>null);
       if(saved)works.unshift(w);
       if(!signal.aborted)details(w,saved?'작품첩에 새로 간직했어요!':saved===false?'작품첩이 가득 찼어요. PNG로 보관해 주세요.':'저장하지 못했어요. PNG 파일을 내려받아 주세요.');
      }};
     try{
      const mount=await getActivity(mode);
      if(!signal.aborted){
       const release=await mount(root,ctx);
       if(signal.aborted){if(typeof release==='function')release();}
       else cleanup=release;
      }
     }catch(e){if(!signal.aborted){console.error(e);warn('놀이를 불러오지 못했어요. 보물책에서 다시 골라 주세요.');}}
    }
    const signal=start('도름이 보물책');
    host.innerHTML='<p>보물책을 펼치고 있어요…</p>';
    load().then(()=>{if(!signal.aborted)(Object.hasOwn(tabs,page)?drawTab(page):play(page,payload));});
    return stop;
   },{kind:'dt-book',returnButton:false});
 }
 return {
  open,
  refresh(root){
   if(root!==homeRoot){homeRoot=root;if(root){updateHouse();void load();}}
   const local=$('#dt-local'),modes=localModes(getRoom());
   if(!local)return;
   local.hidden=!modes.length&&getRoom()!=='home';
   local.textContent=modes.length===1?games[modes[0]][0]+' ›':modes.length?'도름이 놀이 ›':'내 작품첩 ›';
   local.onclick=()=>getRoom()==='home'?open('shelf'):modes.length!==1?open():modes[0]==='plush'?open('toys'):open(modes[0]);
  },
  getPlush:()=>nextPlush(pocket.current().plush,calendarSeason()),
  onPlush:prize=>pocket.win(prize.id),
  memory:id=>{const gift=pocket.current().gifts[id];return gift?giftReply(id,gift.kind):'';},
  async clear(){
   generation++;loading=null;works=[];const ok=pocket.clear();updateHouse();
   return await gallery.clear().catch(()=>false)&&ok;
  }
 };
}
