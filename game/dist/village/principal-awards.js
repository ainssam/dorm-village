import {illustration} from '../dormi/pictures.js';

// The shelf is derived from discoveries. A returning player can always reprint
// a card, even if their conversation with the principal has moved on.
const outings=[
 {title:'잘 기다려 준 상',place:'구름 놀이터',roomId:'playground',activityId:'playground.seesaw',moment:'together-seesaw',
  invitation:'모아와 시소를 타며 서로 발이 땅에 닿을 때까지 기다려 줄래요?',action:'모아의 시소로',arrival:'시소에 앉아 모아와 박자를 맞춘 뒤 교장실로 와요.',
  picture:'friends',ink:'#286655',paper:'#d2e6cf',line1:'시소가 내려올 때마다 모아를 기다려 주었어요.',line2:'친구와 나란히 웃는 법을 아는 도름이에게.'},
 {title:'다시 웃은 상',place:'구름 놀이터',roomId:'playground',activityId:'playground.slide',moment:'cloud-slide',
  invitation:'미끄럼틀 꼭대기에서 두근두근, 내려오면서 활짝! 한 번 타 볼까요?',action:'미끄럼틀로',arrival:'계단을 올라 미끄럼틀을 타고 교장실로 와요.',
  picture:'balloon',ink:'#a34540',paper:'#ffdbb9',line1:'두근거리는 마음을 안고 한 계단씩 올라갔어요.',line2:'미끄럼틀 끝에서 다시 활짝 웃은 도름이에게.'},
 {title:'별을 남긴 상',place:'별빛 교실',roomId:'classroom',activityId:'classroom.board',moment:'chalk-star',
  invitation:'내일 제일 먼저 교실에 올 친구를 위해 칠판에 별을 하나 그려 줄래요?',action:'교실 칠판으로',arrival:'칠판에 분필로 별을 그린 뒤 교장실로 와요.',
  picture:'space',ink:'#485792',paper:'#dbdef8',line1:'아무도 없는 칠판에 별 하나를 그려 놓았어요.',line2:'내일 아침의 첫 친구를 반겨 준 도름이에게.'},
 {title:'내 걸음으로 달린 상',place:'햇살 운동장',roomId:'sportsField',activityId:'sportsField.run',moment:'school-run',
  invitation:'운동장 트랙에서 발소리를 들어 봐요. 내 걸음으로 달리면 어떤 소리가 날까요?',action:'운동장 트랙으로',arrival:'트랙 한 바퀴 달리기를 해 보고 교장실로 와요.',
  picture:'spring',ink:'#8a5124',paper:'#f6e5a5',line1:'발끝에 닿는 바람이 살랑살랑 따라왔어요.',line2:'다른 누구도 아닌 자기 속도로 달린 도름이에게.'}
];
const finale={title:'별빛 학교의 친구상',picture:'teddy',ink:'#984367',paper:'#fbdad9',line1:'시소와 미끄럼틀, 칠판과 운동장을 지나',line2:'네 가지 추억을 이 학교에 선물한 도름이에게.'};

export function awardAlbum(progress){
 const memories=progress.discoveryIds??[];
 const cards=outings.map(card=>({...card,ready:memories.includes(card.moment)}));
 const earned=cards.filter(c=>c.ready).length;
 const chat=progress.friends?.['principal-bear'];
 const latest=cards.reduce((best,c,i)=>memories.indexOf(c.moment)>memories.indexOf(cards[best].moment)?i:best,0);
 if(earned===cards.length){
  cards.push({...finale,ready:true});
  return {cards,earned,selected:cards.length-1};
 }
 return {cards,earned,selected:earned?latest:chat?.talks===1&&chat.choice===1?1:0};
}

export function mountAwards(host,progress,visitPlace,preferred){
 const {cards,earned,selected}=awardAlbum(progress);
 const complete=earned===outings.length;
 const title=complete?'특별상까지 받았어요!':'도름이의 작은 상장';
 host.innerHTML='<div class="award-top"><strong>'+title+'</strong><b>'+earned+' / '+outings.length+'</b></div>'+
  '<div class="award-stamps" role="group" aria-label="상장 고르기">'+cards.map((card,i)=>
   '<button type="button" data-award="'+i+'" aria-label="'+card.title+' · '+(card.ready?'받음':'초대장')+'">'+illustration(card.picture)+(card.ready?'<span aria-hidden="true">✓</span>':'')+'</button>'
  ).join('')+'</div><div class="award-body"></div>';
 const body=host.querySelector('.award-body');
 const tabs=[...host.querySelectorAll('[data-award]')];
 let active;
 function show(i){
  active=i;
  const card=cards[i];
  tabs.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
  const next=cards.findIndex(c=>!c.ready);
  if(!card.ready){
   body.innerHTML='<p class="award-title" role="status">'+card.title+'</p><p>'+card.invitation+'</p>'+
    '<button type="button" class="award-act" data-outing>'+card.action+' →</button>'+
    '<small>놀고 나서 지도에서 별빛 학교 → 큰나무 교장실을 찾아와요.</small>';
   body.querySelector('[data-outing]').onclick=()=>visitPlace(card.roomId,{activityId:card.activityId,arrival:card.arrival});
   return;
  }
  const label=card.title+'. '+card.line1+' '+card.line2;
  body.innerHTML='<p class="award-title" role="status">'+card.title+'</p>'+
   '<div class="award-art"><p>상장에 도장을 찍고 있어요…</p></div>'+
   '<div class="award-buttons"><button type="button" class="award-act" data-save-award disabled>상장 PNG 저장</button>'+
   (next<0?'':'<button type="button" data-next-award>다음 초대장</button>')+'</div>'+
   '<small role="status" data-award-status>교장실에 다시 오면 언제든 꺼낼 수 있어요.</small>';
  const art=body.querySelector('.award-art'),save=body.querySelector('[data-save-award]'),status=body.querySelector('[data-award-status]');
  if(next>=0)body.querySelector('[data-next-award]').onclick=()=>{show(next);tabs[next].focus();};
  import('./award-print.js').then(module=>module.printAward(card,i+1)).then(canvas=>{
   if(active!==i||!art.isConnected)return;
   canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label);
   art.replaceChildren(canvas);
   save.disabled=false;
   save.onclick=()=>{
    try{
     const a=document.createElement('a');
     a.href=canvas.toDataURL('image/png');a.download='도름마을 · 도름이의 '+card.title+'.png';
     a.click();
     status.textContent='다운로드한 이미지에서 상장을 확인해 보세요.';
    }catch{status.textContent='그림을 저장하지 못했어요. 이 상장은 교장실에 남아 있어요.';}
   };
  }).catch(()=>{
   if(!art.isConnected)return;
   art.textContent=label;
   status.textContent='그림을 불러오지 못했어요. 위 그림을 다시 골라 주세요.';
  });
 }
 tabs.forEach((button,i)=>button.onclick=()=>show(i));
 show(cards[preferred]?preferred:selected);
}
