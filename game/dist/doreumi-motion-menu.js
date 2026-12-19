const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let catalogPromise,previousDance;
export function fetchDoreumiMotions(){
 if(!catalogPromise){
  catalogPromise=fetch('./characters/doreumi/motions/index.json').then(async response=>{if(!response.ok)throw Error('Motion catalog unavailable');const data=await response.json();if(data.version!==1||!Array.isArray(data.motions))throw Error('Invalid catalog');return data.motions;});
  catalogPromise.catch(()=>{catalogPromise=null;});
 }
 return catalogPromise;
}
export function suggestedMotion(room){
 if(['bakeryCafe','home','homeKitchen'].includes(room))return 'TeaSip';
 if(['sportsField','schoolGym'].includes(room))return 'ShoulderRoll';
 if(['amusementIsland','coasterGarden','amusementCircuit','bumperCourt','playground'].includes(room))return 'CarouselHooray';
 if(['library','homeStudy','math','science'].includes(room))return 'Think';
 if(['villageAirport','amusementAirport','villageHarbor'].includes(room))return 'Wave';
 if(['park','infirmary','observatoryIsland'].includes(room))return 'Stretch';
 return 'DoubleClap';
}
export function openDoreumiMotionMenu({ui,play,room}){
 let alive=true;
 return ui.workshop('도름이 동작','<p class="motion-intro">도름이랑 어떤 동작을 해 볼까요?</p><div id="motion-choices" aria-live="polite"><p class="motion-loading">동작을 가져오는 중…</p></div><p class="caption">한 번 재생한 뒤 산책으로 돌아와요. 움직이거나 E·Esc를 누르면 언제든 마칠 수 있어요.</p>',()=>{
  const root=document.querySelector('#motion-choices');
  const load=async()=>{
   root.innerHTML='<p class="motion-loading">동작을 가져오는 중…</p>';
   try{
    const motions=await fetchDoreumiMotions();if(!alive)return;
    root.removeAttribute('aria-live');
    const highlight=suggestedMotion(room);
    const group=m=>m.id===highlight?'여기서 해 봐요':m.category;
    const ordered=motions.slice().sort((a,b)=>Number(b.id===highlight)-Number(a.id===highlight));
    const tabs=[['전체',''],['춤','춤추기'],['마음','인사와 마음'],['운동','신나게 움직이기'],['휴식','느긋한 순간']];
    const dances=motions.filter(m=>m.category==='춤추기'&&m.id!==previousDance);
    const start=m=>{if(m.category==='춤추기')previousDance=m.id;ui.switchTo(()=>play(m));};
    root.innerHTML='<div class="motion-tabs" role="group" aria-label="동작 종류">'+
     tabs.map(([label,filter],i)=>`<button type="button" data-filter-motion="${filter}" aria-pressed="${i===0}">${label}</button>`).join('')+
     '</div><button class="motion-shuffle" type="button">♫　깜짝 댄스</button>'+
     [...new Set(ordered.map(group))].map((category,i)=>`<section class="motion-category" aria-labelledby="motion-category-${i}"><h3 id="motion-category-${i}">${escape(category)}</h3><div class="motion-grid">${ordered.filter(m=>group(m)===category).map(m=>`<button class="motion-card${m.id===highlight?' recommended':''}" type="button" data-motion="${escape(m.id)}"><span class="motion-card-heading"><strong>${escape(m.label)}</strong><span class="motion-duration">${Math.round(m.duration)}초</span></span><span>${escape(m.description)}</span></button>`).join('')}</div></section>`).join('');
    root.querySelector('.motion-shuffle').onclick=()=>start(dances[Math.floor(Math.random()*dances.length)]);
    const buttons=root.querySelectorAll('[data-filter-motion]');
    for(const button of buttons)button.onclick=()=>{
     for(const item of buttons)item.setAttribute('aria-pressed',String(item===button));
     const filter=button.dataset.filterMotion;
     root.querySelector('.motion-shuffle').hidden=!!filter&&filter!=='춤추기';
     for(const section of root.querySelectorAll('.motion-category')){
      let visible=false;
      for(const card of section.querySelectorAll('[data-motion]')){
       card.hidden=!!filter&&motions.find(m=>m.id===card.dataset.motion).category!==filter;
       if(!card.hidden)visible=true;
      }
      section.hidden=!visible;
     }
    };
    root.querySelectorAll('[data-motion]').forEach(button=>button.onclick=()=>start(motions.find(m=>m.id===button.dataset.motion)));
   }catch{
    if(!alive)return;root.innerHTML='<p role="alert">동작 목록을 불러오지 못했어요. 연결을 확인하고 다시 눌러 주세요.</p><button type="button" class="secondary" id="motion-catalog-retry">다시 불러오기</button>';
    root.querySelector('button').onclick=load;
   }
  };
  void load();return()=>{alive=false;};
 },{kind:'doreumi-motion-menu',closeLabel:'닫기'});
}
