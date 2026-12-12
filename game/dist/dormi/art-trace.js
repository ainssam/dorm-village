import {loadDormi} from './pictures.js';
// Line coordinates and tolerances live in the 800 × 800 drawing, independent of DPR.
export const traceSteps=[
 ['동그란 몸과 두 발','M400 181C556 181 584 268 578 399C570 528 612 603 557 644Q550 652 540 655C537 746 445 762 441 676Q400 684 359 676C355 762 263 746 260 655Q250 652 243 644C188 603 230 528 222 399C216 268 244 181 400 181Z','#fffdf5',15],
 ['왼쪽 팔','M232 459C140 474 139 589 199 573Q228 562 252 520','#fffdf5',15],
 ['손을 흔드는 오른팔','M566 470C623 366 708 426 646 491Q604 542 554 521','#fffdf5',15],
 ['얼굴 테두리','M400 241C587 241 612 453 400 453C188 453 213 241 400 241Z','#fff0de',12],
 ['왼쪽 눈','M331 340Q326 358 331 378','none',26],
 ['오른쪽 눈','M469 340Q464 358 469 378','none',26],
 ['방긋 웃는 입','M375 397Q400 415 425 397','none',11],
 ['배에 그리는 소용돌이','M390 637C259 598 347 431 447 494C534 557 416 645 382 562Q381 520 423 540','none',34],
 ['빙글빙글 꼬불머리','M356 183C268 60 465 -15 476 108C482 170 375 177 392 112Q406 80 433 113','none',30]
];
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

// Track arc coverage, not time or tap count. Interpolate across sparse touchscreen events.
// A fast line crossing the guide only covers the short section it really followed.
export function markSegment(samples,marks,start,end,tolerance) {
 const length=distance(start,end);
 if(!length)return;
 const dx=end.x-start.x,dy=end.y-start.y;
 samples.forEach((sample,index)=>{
  const t=((sample.x-start.x)*dx+(sample.y-start.y)*dy)/(length*length);
  const actual=lerp(start,end,Math.min(1,Math.max(0,t)));
  const offset=distance(actual,sample);
  if(offset<=tolerance&&offset<(marks[index]?.offset??Infinity)){
   // Keep the artist's variation in the line; lightly steady the nib for small screens.
   marks[index]={...lerp(sample,actual,.44),offset};
  }
 });
}
function pathD(points,closed=false){
 return points.map(({x,y},i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join('')+(closed?'Z':'');
}
function liveD(marks){
 // Avoid closing small gaps with a straight segment through the middle of the picture.
 let lift=true,d='';
 for(const m of marks){
  if(m){d+=(lift?'M':'L')+m.x.toFixed(1)+' '+m.y.toFixed(1);lift=false;}
  else lift=true;
 }
 return d;
}
function outline(samples,marks,loop){
 const points=samples.map((p,i)=>marks[i]||p);
 return pathD(points.map((p,i)=>{
  const last=points[i-1],next=points[i+1];
  return last&&next?lerp(p,lerp(last,next,.5),.45):p;
 }),loop);
}

const sketch=`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800" stroke-linejoin="round" stroke-linecap="round">
<rect width="800" height="800" fill="#fffdf5"/>
<ellipse cx="400" cy="723" rx="203" ry="27" fill="#efdbb5" opacity=".63"/>
<g fill="#ffc555"><path d="M108 101Q111 153 158 156Q112 159 108 207Q103 160 57 156Q105 152 108 101"/><path d="M709 500Q712 553 755 556Q714 559 709 605Q704 559 663 556Q705 554 709 500"/></g>
<g fill="#e7b2a2"><circle cx="153" cy="97" r="11"/><circle cx="659" cy="595" r="11"/></g>
<g fill="#a5cfae"><circle cx="704" cy="214" r="18"/><circle cx="125" cy="651" r="14"/></g>
<g class="da-steps">${traceSteps.map(([,d],i)=>`<path class="da-stroke-${i}" d="${d}" fill="none" stroke="#d9d2c4" stroke-width="9" stroke-dasharray="5 16"/>`).join('')}</g>
<g class="da-stars" opacity="0"><ellipse cx="296" cy="390" rx="20" ry="14" fill="#ffb7a9"/><ellipse cx="504" cy="390" rx="20" ry="14" fill="#ffb7a9"/>
<path d="M666 389l17 -35m9 58l38 -16" fill="none" stroke="#ef9462" stroke-width="13"/></g>
<g class="da-guides" fill="none"><path class="da-zone" stroke="#ffc67d" opacity=".28"/><path class="da-live"/>
<circle class="da-start" r="15" fill="#ea7450" stroke="#fff" stroke-width="6"/></g></svg>`;

export function mountTrace(ui){
 const {board,controls,listen,track,notify,save}=ui;
 board.innerHTML=sketch;
 loadDormi(1).then(pose=>{
  if(!board.isConnected)return;
  // The sample stays off the artist's finished paper.
  const img=document.createElement('img');
  img.className='da-pose-reference';img.alt='손을 흔드는 도름이 그리기 예시';
  img.src=pose.toDataURL('image/png');
  board.append(img);
 }).catch(()=>{});
 controls.innerHTML=`<div class="da-lesson" aria-live="polite"></div>
 <div class="da-tally" aria-hidden="true">${traceSteps.map(()=>'<i></i>').join('')}</div>
 <p class="da-coach">주황 점부터 점선을 따라 그려요. 손을 떼었다 이어 그려도 돼요.</p>
 <div class="da-inks"></div><div class="da-row"><button data-back>한 획 전</button><button data-clear>다시 그리기</button></div>
 <button class="dt-primary da-save" disabled>그림 완성</button>
 <small class="da-tip">키보드는 그림에 초점을 맞추고 오른쪽 화살표를 길게 눌러요.</small>`;
 const nodes=board.querySelectorAll('.da-steps path'), guide=board.querySelector('.da-guides'),nib=board.querySelector('.da-start'),
  tip=controls.querySelector('.da-coach'),heading=controls.querySelector('.da-lesson'),bar=controls.querySelector('.da-tally'),
  active=board.querySelector('.da-live'),zone=board.querySelector('.da-zone'),end=controls.querySelector('.da-save'),
  back=controls.querySelector('[data-back]'),clear=controls.querySelector('[data-clear]');
 const samples=Array.from(nodes,n=>{
  const length=n.getTotalLength(),count=Math.max(12,Math.floor(length/8));
  return Array.from({length:count+1},(_,i)=>n.getPointAtLength(i*length/count));
 });
 const exact=nodes[0].getAttribute('stroke');
 const inks=[['먹빛','#4c3932'],['남색','#253267'],['포도','#815687'],['숲색','#367c70'],['코랄','#c7534d']];
 let index=0, marks=[], previous=null, ink=0,held=false,travel=0;
 const done=()=>index===traceSteps.length;
 const colors=ui.palette(controls.querySelector('.da-inks'),inks,i=>{
  ink=i;
  active.setAttribute('stroke',inks[i][1]);
 });
 function setStep(next){
  index=next;marks=[];travel=0;previous=null;
  if(index>=traceSteps.length-2)colors(1);
  const ready=done();
  nodes.forEach((n,i)=>{
   if(i<next)return;
   n.setAttribute('fill','none');n.setAttribute('stroke',i===index?'#bd7e36':exact);
   n.setAttribute('stroke-dasharray','5 16');n.setAttribute('stroke-width',i===index?12:9);
   n.setAttribute('d',traceSteps[i][1]);
  });
  end.disabled=!ready;guide.setAttribute('opacity',ready?0:1);
  board.querySelector('.da-stars').setAttribute('opacity',ready?1:0);
  board.classList.toggle('da-alive',ready);
  controls.querySelector('.da-inks').hidden=ready;
  heading.textContent=ready?'도름이가 인사해요!':(index+1)+' / '+nodes.length+' · '+traceSteps[index][0];
  tip.textContent=ready?'볼이 발그레해졌어요. 보물책에 그림을 담아 볼까요?':'주황 점부터 점선을 따라 그려요. 손을 떼었다 이어 그려도 돼요.';
  Array.from(bar.children).forEach((b,i)=>{b.style.setProperty('--fill',i<index?'100%':'0%');});
  active.setAttribute('d','');
  if(!ready){
   marks=Array(samples[index].length).fill(null);
   active.setAttribute('stroke-width',traceSteps[index][3]);
   zone.setAttribute('stroke-width',index===4||index===5?34:48);
   zone.setAttribute('d',traceSteps[index][1]);
  }
  refresh();
 }
 function refresh(){
  back.disabled=index===0&&!travel;
  clear.disabled=back.disabled;
  if(done())return;
  const i=marks.indexOf(null);
  const point=samples[index][Math.max(0,i)];
  nib.setAttribute('cx',point.x);nib.setAttribute('cy',point.y);
  bar.children[index].style.setProperty('--fill',Math.round(marks.filter(Boolean).length/marks.length*100)+'%');
  active.setAttribute('d',liveD(marks));
 }
 function check(){
  if(done())return;
  const [,d,fill,width]=traceSteps[index],n=nodes[index];
  const need=index===4||index===5?18:32;
  if(travel>=need&&marks.filter(Boolean).length>=marks.length*.9){
   n.setAttribute('fill',fill);n.setAttribute('stroke-width',width);
   n.setAttribute('stroke',inks[ink][1]);n.removeAttribute('stroke-dasharray');
   n.setAttribute('d',outline(samples[index],marks,d.endsWith('Z')));
   setStep(index+1);
  }else refresh();
 }
 track(board,(point,phase)=>{
  if(done())return;
  if(phase==='start'){previous=point;return;}
  if(phase==='end'){previous=null;return;}
  if(!previous)return;
  travel+=distance(previous,point);
  markSegment(samples[index],marks,previous,point,index===4||index===5?15:29);
  previous=point;
  check();
 });
 listen(board,'keydown',ev=>{
  if(ev.key!=='ArrowRight')return;
  ev.preventDefault();ev.stopPropagation();
  if(done()||held&&ev.repeat)return;
  held=false;
  const points=samples[index],last=index;
  for(let j=0;j<4;j++){
   const i=marks.indexOf(null);
   if(i===-1)break;
   marks[i]=points[i];travel+=distance(points[Math.max(0,i-1)],points[i]);
  }
  check();held=last!==index;
 });
 listen(back,'click',()=>setStep(travel?index:Math.max(0,index-1)));
 listen(clear,'click',()=>{colors(0);setStep(0);});
 listen(end,'click',()=>{if(done())save('trace-dormi','내가 그린 도름이',board.querySelector('svg'),end);});
 board.setAttribute('aria-label','도름이 따라 그리기. 오른쪽 화살표를 길게 눌러 한 획씩 그릴 수 있어요.');
 colors(0);setStep(0);
}
