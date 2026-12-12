export const moods=['방긋','손 흔드는','꾸벅꾸벅','활짝 웃는','깜짝','윙크','하트를 든','책 읽는','꽃을 든'];
export const cardColors=['#ffcfb7','#cdd3ff','#b2e2ed','#c3e5bc','#ffb8c7','#ffe096','#a5e1d6','#eed0ff','#ffebbe'];
export const songs=[
 {id:'step',name:'사뿐사뿐',notes:[0,1,2]},
 {id:'curl',name:'꼬불꼬불',notes:[2,0,3,1]},
 {id:'bells',name:'별빛 종소리',notes:[3,2,2,1,0]},
 {id:'wings',name:'나비의 춤',notes:[0,2,3,1,0,2]}
];
export const notes=['도','레','미','솔'];

export const sheet=(w,h,contents)=>
 '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+contents+'</svg>';
export const imageURI=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);

// Pose indices in the painted Dormi atlas. Embed the actual pixels in each
// picture so album saves and postcard copies are independent of the source.
export const dance=[1,5,3,6];
export const painting=(uri,x,y,size)=>`<image href="${uri}" x="${x}" y="${y}" width="${size}" height="${size}"/>`;

export function memoryBoard(pairs,random=Math.random){
 if(![3,6,8].includes(pairs))throw new RangeError('pairs');
 const mix=arr=>{
  for(let i=arr.length-1;i>0;i--){
   const j=Math.floor(random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
 };
 const subset=mix(moods.map((_,i)=>i)).slice(0,pairs);
 const cards=mix([...subset,...subset]);
 const found=new Set();
 let open=[],turns=0;
 function choose(index){
  if(!Number.isInteger(index)||index<0||index>=cards.length||found.has(index)||open.includes(index))return 'skip';
  if(open.length===2)open=[];
  open.push(index);
  if(open.length===1)return 'peek';
  turns++;
  if(cards[open[0]]!==cards[index])return 'miss';
  for(const slot of open)found.add(slot);
  open=[];
  return found.size===cards.length?'done':'pair';
 }
 return {cards,found,choose,get turns(){return turns;},visible:i=>found.has(i)||open.includes(i),hideMiss(){if(open.length===2)open=[];}};
}

const decorations={
 bow:'<path d="M0 0Q-62-59-54-1Q-60 54 0 0Q62 56 54-2Q59-58 0 0Z" fill="#ec7593"/><circle r="16" fill="#ffe483"/>',
 star:'<path d="M0-45L16-18L48-12L25 10L31 43L0 28L-31 43L-25 10L-48-12L-16-18Z" fill="#ffba42"/>',
 heart:'<path d="M0 40C-88-8-28-73 0-32C28-73 88-8 0 40Z" fill="#ff708d"/>',
 music:'<path d="M-23 21V-39L34-46V12" fill="none" stroke-width="12"/><ellipse cx="-38" cy="27" rx="19" ry="14" fill="#9472c1"/><ellipse cx="19" cy="15" rx="19" ry="14" fill="#9472c1"/>',
 leaf:'<path d="M-20 34Q-72-30 42-45Q56 53-20 34Z" fill="#6fc676"/><path d="M-42 48L18-17" stroke-width="8"/>',
 snow:'<g stroke-width="13" stroke="#5882be"><path d="M0-40V40M-34-20L34 20M-34 20L34-20"/></g>',
 moon:'<path d="M22-41C-26-25-11 32 40 18C-3 81-85-19 22-41Z" fill="#f7b34c"/>',
 flower:[0,72,144,216,288].map(a=>`<ellipse cy="-23" rx="18" ry="24" transform="rotate(${a})" fill="#ff99ae"/>`).join('')+'<circle r="17" fill="#ffe981"/>'
};
// Each change is on art, not an invisible hit area. Paired clues live in
// one of the sixteen cells for a generous phone hit box and keyboard focus.
export const seasons={
 spring:['봄',[[241,151,'music','','하늘 왼쪽'],[690,185,'','bow','풍차 한가운데'],[438,417,'heart','star','도름이의 볼 아래'],[697,663,'','leaf','오른쪽 꽃밭']]],
 summer:['여름',[[158,131,'','moon','왼쪽 구름'],[730,489,'flower','','소풍 바구니'],[152,462,'star','heart','왼쪽 파도'],[676,702,'','star','오른쪽 불가사리']]],
 autumn:['가을',[[90,110,'heart','star','왼쪽 나무'],[703,292,'','music','오른쪽 나무'],[291,410,'bow','','노란 목도리'],[453,713,'leaf','','두 발 아래']]],
 winter:['겨울',[[130,87,'','snow','왼쪽 전나무'],[638,238,'star','heart','오두막 지붕'],[97,475,'flower','','도름이의 손'],[457,727,'','music','두 친구의 발밑']]]
};
export function differencePair(season,background){
 const [title,targets]=seasons[season];
 const pictures=[2,3].map(side=>{
  const decorationsSVG=targets.map(t=>t[side]?`<g transform="translate(${t[0]} ${t[1]})">${decorations[t[side]]}</g>`:'').join('');
  return sheet(800,800,painting(background,0,0,800)+'<g stroke="#65463b" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">'+decorationsSVG+'</g>');
 });
 return {title,pictures,targets};
}
