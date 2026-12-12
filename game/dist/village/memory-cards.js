// A pair of discoveries tells a short story. Derive the collection from the
// original save so earlier visitors receive the same keepsakes, in either order.
const walks=[
 {id:'breeze', title:'바람이 데려온 구름',
  note:'그네에서 발끝으로 밀어 보낸 구름이 연못에 내려앉았어. 네 옆에 잠깐 더 있고 싶었나 봐.',
  stops:[
   {moment:'cloud-swing',roomId:'playground',activityId:'playground.swing',label:'그네에서 바람 쐬기',arrival:'그네에 올라 잠깐 바람을 느껴 봐요'},
   {moment:'pond-sky',roomId:'park',activityId:'park.bench',label:'연못 곁 벤치에서 쉬기',arrival:'벤치에 앉아 물 위의 하늘을 바라봐요'}
  ]},
 {id:'friends',title:'모아의 모래 그림',
  note:'시소 아래 모래에 모아가 발로 동그라미 두 개를 그렸어. 미끄럼틀에서 내려다보니 꼭 우리 둘 같았어.',
  stops:[
   {moment:'together-seesaw',roomId:'playground',activityId:'playground.seesaw',label:'모아와 시소 타기',arrival:'시소에 앉아서 모아와 박자를 맞춰 봐요'},
   {moment:'cloud-slide',roomId:'playground',activityId:'playground.slide',label:'미끄럼틀에서 내려다보기',arrival:'계단을 올라 미끄럼틀을 타 봐요'}
  ]},
 {id:'starlight',title:'이불 속의 별',
  note:'칠판에 그린 별 하나가 소매 끝에 묻어 왔어. 이불을 살짝 들춰 보니, 작은 밤하늘이 반짝여.',
  stops:[
   {moment:'chalk-star',roomId:'classroom',activityId:'classroom.board',label:'교실 칠판에 별 그리기',arrival:'분필로 칠판에 별을 그려 보세요'},
   {moment:'home-dream',roomId:'home',activityId:'home.bed',label:'집 침대에 누워 쉬기',arrival:'침대에 누워 오늘의 풍경을 떠올려 봐요'}
  ]}
];

export function memoryCards(found=[]){
 const drawn=[],open=[];
 for(const walk of walks){
  const missing=walk.stops.filter(stop=>!found.includes(stop.moment));
  if(missing.length)open.push({...walk,missing});
  else drawn.push({...walk,at:Math.max(...walk.stops.map(stop=>found.indexOf(stop.moment)))});
 }
 // A half-finished walk comes before a fresh one. A later discovery wins a tie.
 open.sort((a,b)=>a.missing.length-b.missing.length||
  Math.max(...b.stops.map(s=>found.indexOf(s.moment)))-Math.max(...a.stops.map(s=>found.indexOf(s.moment))));
 return {drawn:drawn.sort((a,b)=>b.at-a.at),next:open[0]??null};
}
export function memoryNotice(before,after){
 const {drawn,next}=memoryCards(after);
 if(drawn.length>memoryCards(before).drawn.length)return '도름이가 그림엽서를 남겼어요 · 메뉴 → 기록';
 if(next?.missing.length===1&&next.stops.some(s=>!before.includes(s.moment)&&after.includes(s.moment)))
  return '메뉴 → 기록에서 그림엽서의 다음 장소를 만나요';
 return '';
}

function postcard({id,title,note}){
 return `<figure class="memory-card"><img src="village/cards/${id}.svg" alt="" width="456" height="154"><figcaption><h3>${title}</h3><p>${note}</p><span>도름이가</span></figcaption></figure>`;
}
export function memoryAlbum({drawn,next}){
 return `<section class="memory-album" aria-label="도름이의 그림엽서">
  <h3>도름이의 그림엽서</h3>
  ${drawn.length?postcard(drawn[0]):''}
  ${drawn.length>1?`<details><summary>전에 받은 엽서 ${drawn.length-1}장 펼쳐 보기</summary>${drawn.slice(1).map(postcard).join('')}</details>`:''}
  ${next?`<p>${next.missing.length===2?'두 순간이 만나면 도름이가 엽서를 써요.':'이제 한 장면이 더해지면 엽서가 와요.'}</p>
  <div class="memory-trail">${next.stops.map(s=>next.missing.includes(s)?`<button type="button" data-memory-stop="${s.activityId}">${s.label} →</button>`:`<span>✓ ${s.label}</span>`).join('')}</div>`:''}
 </section>`;
}
