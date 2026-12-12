const glint=(x,y,r)=>`<path fill="#fffdd4" transform="translate(${x} ${y}) scale(${r})" d="M0 -12Q2 -1 11 0Q2 1 0 12Q-2 1 -11 0Q-2 -1 0 -12"/>`;
const field='<defs><linearGradient id="ds-sky" x2="0" y2="1"><stop stop-color="#8bcce1"/><stop offset="1" stop-color="#ffefd5"/></linearGradient><radialGradient id="ds-soap"><stop stop-color="#eafffa" stop-opacity=".2"/><stop offset=".78" stop-color="#c8c3ff" stop-opacity=".48"/><stop offset="1" stop-color="#fff5fa" stop-opacity=".92"/></radialGradient></defs><rect width="600" height="600" fill="url(#ds-sky)"/><path d="M0 116Q117 10 225 124L0 165M600 300Q470 235 398 307Z" fill="#fafff9" opacity=".6"/><path d="M0 414Q118 284 312 433Q435 290 600 333V600H0" fill="#89bb91"/><path d="M0 441Q194 351 600 455V600H0" fill="#cbe2a3"/>';
function bubble(mascot,x,y,r,i){
 return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="url(#ds-soap)" stroke="#fff" stroke-width="4"/>${mascot(0,r*.09,r/335,['laugh','sleep','smile'][i],i===2)}<path d="M${-r*.8} ${-r*.31}q${r*.08} ${-r*.26} ${r*.28} ${-r*.33}" fill="none" stroke="#fff" stroke-width="8"/>${glint(.63*r,-.53*r,.93)}</g>`;
}
export function bubbles({mascot,paper,actions,button,save,paint,listen,tell,tools},ctx){
 const goals=[62,92,120],reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let count=0,r=22,frame=0,last=0,rate=1;
 const stage=()=>field+mascot(140,413,.52,'smile',true)+
   [[78,92],[264,140],[465,162]].slice(0,count).map(([x,y],i)=>bubble(mascot,x,y,goals[i],i)).join('')+
   (count===3?Array.from({length:15},(_,i)=>glint((i*147+47)%600,(i*191+28)%400,i%2+.8)).join(''):'<path d="M249 422L328 381" stroke="#aa6334" stroke-width="14"/><circle cx="364" cy="361" r="41" stroke="#f28c63" stroke-width="10" fill="#fff" fill-opacity=".3"/>');
 function draw(){
  const hit=Math.abs(goals[count]-r)<=15;
  const hoop=`<circle r="${goals[count]}" cx="380" cy="347" fill="none" stroke="${hit?'#38794c':'#b06e35'}" stroke-dasharray="10 12" stroke-width="8"/>`;
  paint(stage()+bubble(mascot,380,347,r,count)+hoop);
  release.textContent=hit?'딱 맞아요 · 날리기':'날리기';
 }
 function stop(){cancelAnimationFrame(frame);frame=0;}
 function fly(){
  if(count===3)return;
  stop();
  if(Math.abs(r-goals[count])>15){tell(r<goals[count]?'조금 더 크게 불어 볼까요?':'조금만 작게 줄여 볼까요?');return;}
  count++;r=22;rate=1;
  if(count<3){tell(count+' / 3 · 다음 도름이를 더 크게 불어 봐요!');draw();return;}
  actions.replaceChildren();paint(stage());tell('도름이 셋이 하늘 위에서 만났어요!');
  save('bubbles-three','비눗방울 삼총사',stage);button('한 번 더',start);
 }
 function tick(now){
  const old=r;r=Math.max(22,Math.min(151,r+rate*Math.min(now-last,100)*.063));last=now;
  if(r>=151||r<=22)rate*=-1;
  if(Math.round(old)!==Math.round(r))draw();
  frame=requestAnimationFrame(tick);
 }
 function change(d){if(count===3)return;stop();r=Math.min(151,Math.max(22,r+d));draw();}
 let release;
 function start(){
  stop();count=0;r=22;rate=1;actions.replaceChildren();
  button('− 작게',()=>change(-10));button('+ 크게',()=>change(10));
  release=button('날리기',fly,true);
  tools.innerHTML='<h3>점선 고리에 크기를 맞춰요</h3>';
  tell(reduced?'버튼으로 크기를 맞추고 날려 보세요.':'그림을 꾹 눌러 불다가 고리가 초록색일 때 손을 떼요. 버튼으로 맞춰도 돼요.');draw();
 }
 listen(paper,'pointerdown',e=>{
  if(!e.isPrimary||count===3||reduced)return;
  stop();paper.setPointerCapture(e.pointerId);last=performance.now();frame=requestAnimationFrame(tick);
 });
 listen(paper,'pointerup',e=>{if(e.isPrimary&&frame)fly();});
 listen(paper,'lostpointercapture',stop);listen(document,'visibilitychange',stop);
 paper.ariaLabel='비눗방울. 위아래 방향키로 크기 조절, Space로 날리기';
 listen(paper,'keydown',e=>{
  if(!['ArrowUp','ArrowDown','Space'].includes(e.code))return;
  e.preventDefault();if(e.code==='Space')fly();else change(e.code==='ArrowUp'?10:-10);
 });
 start();return stop;
}

export function silhouette({mascot,paper,actions,tools,choices,button,save,paint,listen,tell}){
 // Each piece turns about its own joint. Its full silhouette is the target.
 const pieces=[
  [0,-228,'<path d="M0 0C-130 -120 85 -160 70 -53C60 -9 -4 -22 5 -57Q14 -80 34 -62" stroke-width="34" fill="none"/>'],
  [-136,47,'<ellipse cx="-32" cy="22" rx="41" ry="68" transform="rotate(33 -32 22)"/>'],
  [130,12,'<ellipse cx="44" cy="-4" rx="80" ry="42" transform="rotate(-32 44 -4)"/>'],
  [-76,170,'<ellipse cx="-18" cy="26" rx="47" ry="65" transform="rotate(18 -18 26)"/>'],
  [76,170,'<ellipse cx="18" cy="26" rx="47" ry="65" transform="rotate(-18 18 26)"/>']
 ];
 const back='<rect width="600" height="600" fill="#35355a"/><circle cx="300" cy="300" r="279" fill="#ffe8a9"/><circle cx="300" cy="300" r="261" fill="#fff2c9"/>';
 const whole=()=>back+mascot(300,337,.85,'laugh',true)+glint(200,142,2)+glint(469,194,1.6);
 let selected=0,angles=[];
 const labels=['꼬불머리','왼팔','오른팔','왼발','오른발'];
 const tabs=choices('어느 그림자를 돌릴까요?',labels,0,i=>{selected=i;draw();});
 function draw(){
  const remaining=angles.filter(Boolean).length;
  if(!remaining){
   paint(whole());actions.replaceChildren();tools.hidden=true;
   tell('다섯 조각이 모여 손 흔드는 도름이가 됐어요!');
   save('shade-wave','불빛에 인사하는 도름이',whole);button('다시 섞기',start);return;
  }
  const piece=([x,y,shape],i,outline)=>{
   const ink=outline?'#e9a963':angles[i]?(selected===i?'#bd616b':'#766d97'):'#383151';
   return `<g transform="translate(${x} ${y}) rotate(${outline?0:angles[i]*45})" stroke="${ink}" fill="${ink}" stroke-width="4">${shape}</g>`;
  };
  const group=pieces.map((p,i)=>piece(p,i,true)).join('')+
   '<rect x="-153" y="-235" width="306" height="425" rx="143" fill="#383151"/>'+
   pieces.map((p,i)=>piece(p,i,false)).join('');
  paint(back+'<g transform="translate(300 334) scale(.8)">'+group+'</g>');
  tabs.forEach((b,i)=>{b.setAttribute('aria-pressed',String(selected===i));b.textContent=labels[i]+(angles[i]?'':' ✓');});
  tell((5-remaining)+' / 5 · '+labels[selected]+'를 돌려 살구색 그림자에 포개요. 그림을 눌러도 돌아가요.');
 }
 function move(step){
  if(!angles.some(Boolean))return;
  angles[selected]=(angles[selected]+step+8)%8;
  if(!angles[selected]){const next=angles.findIndex(Boolean);if(next>=0)selected=next;}
  draw();
 }
 function start(){
  tools.hidden=false;selected=0;angles=pieces.map(()=>[1,2,6,7][Math.floor(Math.random()*4)]);
  actions.replaceChildren();button('↶ 왼쪽',()=>move(-1));button('오른쪽 ↷',()=>move(1));
  button('방향 힌트',()=>tell(labels[selected]+(angles[selected]?angles[selected]<=4?'를 왼쪽으로 '+angles[selected]+'번 돌려요.':'를 오른쪽으로 '+(8-angles[selected])+'번 돌려요.':'는 이미 맞았어요.')));
  draw();
 }
 paper.ariaLabel='손전등 아래 도름이 그림자. 좌우 방향키로 돌리기';
 listen(paper,'click',()=>move(1));
 listen(paper,'keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();move(e.code==='ArrowLeft'?-1:1);}});
 start();
}
