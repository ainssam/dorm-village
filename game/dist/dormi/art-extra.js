import {createPaper} from './art.js';
import {loadDormi} from './pictures.js';

const ns='http://www.w3.org/2000/svg';
const gold='#ffce65',rose='#ff96a6',mint='#72cab8',navy='#384374',ink='#543e38',cream='#fffcee';
const opening=`<svg xmlns="${ns}" width="800" height="800" viewBox="0 0 800 800" stroke="${ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">`;
const path=(d,fill='none',stroke=ink,width=6)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const paper=c=>`<rect width="800" height="800" fill="${c}" stroke="none"/>`;
const disc=(x,y,r,c,border=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${border}"/>`;
const place=(x,y,s,part)=>`<g transform="translate(${x} ${y}) scale(${s})">${part}</g>`;
const twin=part=>part+'<g transform="translate(800 0) scale(-1 1)">'+part+'</g>';
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const star=path('M0 -80L26 -27L81 -22L40 20L51 74L0 49L-52 74L-40 20L-81 -22L-26 -27Z',gold);
const bloom=path('M-27 -37C-27 -95 27 -95 27 -37C85 -58 102 9 44 15C79 62 22 101 0 49C-27 101 -79 62 -44 15C-103 9 -85 -58 -27 -37Z',rose)+disc(0,0,23,gold);
const cloud=path('M-62 32C-108 30 -100 -33 -51 -19C-54 -75 28 -84 31 -23C94 -47 113 29 63 32Z',cream);
const tip=(key,label)=>`<button type="button" data-${key}>${label}</button>`;
const palette=[['밤','#543e38'],['남색',navy],['하늘','#65b9db'],['숲','#499d7c'],['금빛',gold],['살구','#ed925f'],['분홍',rose],['보라','#9b76bd']];
const frame=(color,d)=>path(d,color,'none');
const guide=(...lines)=>'<g class="da-guides" stroke-dasharray="6 16">'+twin(lines.map(d=>path(d,'none','#a47c59',8)).join(''))+'</g>';
const head='M400 198C235 193 130 268 130 476C130 647 217 720 400 720';
const face='M400 292C157 292 137 594 400 594';
const wingTop='M385 392C253 26 54 106 78 283C89 362 141 395 213 416';
const wingBottom='M213 416C-44 488 168 809 381 465';
const heart='M400 693C270 587 26 409 71 213Q120 29 286 127Q354 164 400 255';
const artwork=new Map();
const pose=(index,x,y,size)=>'<image x="'+(x-size/2)+'" y="'+(y-size/2)+'" width="'+size+'" height="'+size+'" preserveAspectRatio="xMidYMid meet" href="'+artwork.get(index)+'"/>';
const templates=[
 {id:'face',title:'도름이 얼굴',
  base:paper('#f9edd6')+twin(frame('#fffdf6',head)+frame('#ffeedf',face)+disc(257,501,24,'#ffbcad','none')+place(99,155,.51,star)+place(97,678,.62,bloom))
  +path('M360 192C241 65 489 -25 478 117C474 188 364 170 388 114Q400 91 433 118','none',navy,40),
  lines:guide(head,face,'M307 417V466','M365 504Q385 518 400 518')},
 {id:'wings',title:'나비 날개',
  base:paper('#e2f4ef')+twin(frame('#fff0b7',wingTop+'Q327 432 385 392Z')+frame('#ffddd2',wingBottom+'Q295 412 213 416Z')+place(126,711,.58,bloom)),
  lines:guide(wingTop,wingBottom,'M299 360Q153 336 162 256Q221 159 299 360Z','M290 490Q167 486 197 561Q250 608 290 490Z'),
  portrait:()=>pose(3,407,409,414)},
 {id:'heart',title:'마음 카드',
  base:paper('#ffeedf')+twin(frame('#ffcfce',heart)+place(105,670,.62,star)),
  lines:guide(heart,'M104 566Q164 703 309 731M157 640Q184 526 193 665Q46 679 157 640Z'),
  portrait:()=>pose(6,400,414,355)},
 {id:'free',title:'빈 종이',base:paper('#fffdf5'),lines:''}
];

export const mirrorPoint=({x,y})=>({x:800-x,y});
function penPoint(p){return {x:clamp(Math.round(p.x),0,800),y:clamp(Math.round(p.y),0,800)};}
function pointText(pt){return pt.x+' '+pt.y;}

function mirror({board,controls,listen,track,palette:colors,save}){
 controls.innerHTML=`<div class="da-row">${tip('prev','‹')}<select aria-label="반쪽 그림 도안">${templates.map(t=>'<option>'+t.title+'</option>').join('')}</select>${tip('next','›')}</div>
 <p class="da-coach">한쪽만 그려 보세요. 반대편에도 똑같이 그려져요.</p>
 <div class="da-inks"></div><div class="da-row" role="group" aria-label="선 굵기">${tip('fine','가는 선')}${tip('normal','중간 선')}${tip('bold','굵은 선')}</div>
 <div class="da-row">${tip('undo','되돌리기')}${tip('redo','다시 하기')}${tip('clear','새 종이')}</div>
 <div class="da-row">${tip('guides','점선 숨기기')}<button class="dt-primary da-save">그림 완성</button></div>
 <small class="da-tip">그림에서 방향키로 펜을 옮기고 Space로 펜을 내리거나 들어요.</small>`;
 const q=s=>controls.querySelector(s),select=q('select'),undo=q('[data-undo]'),redo=q('[data-redo]'),clear=q('[data-clear]'),guides=q('[data-guides]'),end=q('.da-save');
 const books=templates.map(()=>({lines:[],again:[]}));
 let which=0,layer,draw=null,tone,size,show=true,keyDown=false;
 const pen={x:300,y:430};
 const widths=[8,17,31],pens=['fine','normal','bold'].map(id=>q('[data-'+id+']'));
 colors(q('.da-inks'),palette,i=>{tone=palette[i][1];})(0);
 function choose(i){size=widths[i];pens.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));}
 pens.forEach((b,i)=>listen(b,'click',()=>choose(i)));choose(1);
 function buttons(){
  const {lines,again}=books[which];
  undo.disabled=!lines.length;
  redo.disabled=!again.length;
  clear.disabled=end.disabled=!lines.length||!lines.at(-1);
 }
 function add(line){
  const pair=document.createElementNS(ns,'g');
  pair.innerHTML=path(line.left,'none',line.tone,line.size)+path(line.right,'none',line.tone,line.size);
  layer.append(pair);
  return pair;
 }
 function showGuides(){
  for(const g of board.querySelectorAll('.da-guides'))g.setAttribute('visibility',show?'visible':'hidden');
  guides.textContent=show?'점선 숨기기':'점선 보기';
 }
 function render(index){
  draw=null;keyDown=false;
  which=select.selectedIndex=(index+templates.length)%templates.length;
  const t=templates[which];
  board.setAttribute('aria-label',t.title+' 대칭 그림판');
  board.innerHTML=opening+t.base+t.lines+'<path class="da-guides" d="M400 6V794" stroke="#789a9c" stroke-width="4" stroke-dasharray="14 16"/><g data-ink></g>'+(t.portrait?.()||'')+'</svg>';
  layer=board.querySelector('[data-ink]');
  const {lines}=books[which];
  lines.slice(lines.lastIndexOf(null)+1).forEach(add);
  buttons();showGuides();
 }
 function begin(point){
  const p=penPoint(point);
  const line={tone,size,left:'M'+pointText(p)+'h.01',right:'M'+pointText(mirrorPoint(p))+'h.01'};
  books[which].again.length=0;
  books[which].lines.push(line);
  draw={line,nodes:add(line).children,last:p};
  buttons();
 }
 function extend(point){
  if(!draw)return;
  const p=penPoint(point);
  if(Math.hypot(p.x-draw.last.x,p.y-draw.last.y)<2)return;
  draw.last=p;
  draw.line.left+='L'+pointText(p);
  draw.line.right+='L'+pointText(mirrorPoint(p));
  draw.nodes[0].setAttribute('d',draw.line.left);
  draw.nodes[1].setAttribute('d',draw.line.right);
 }
 track(board,(p,phase)=>{
  if(phase==='start'){keyDown=false;board.querySelector('[data-cursor]')?.remove();begin(p);}
  else if(phase==='move')extend(p);
  else draw=null;
 });
 listen(board,'keydown',ev=>{
  if(!['ArrowUp','ArrowLeft','ArrowRight','ArrowDown',' '].includes(ev.key))return;
  ev.preventDefault();ev.stopPropagation();
  if(ev.key===' '){
   if(ev.repeat)return;
   keyDown=!keyDown;
   if(keyDown)begin(pen);else draw=null;
  }else{
   const step=ev.shiftKey?3:12;
   pen.x=clamp(pen.x+step*((ev.key==='ArrowRight')-(ev.key==='ArrowLeft')),0,800);
   pen.y=clamp(pen.y+step*((ev.key==='ArrowDown')-(ev.key==='ArrowUp')),0,800);
   if(keyDown)extend(pen);
  }
  board.querySelector('[data-cursor]')?.remove();
  board.firstElementChild.insertAdjacentHTML('beforeend','<g data-cursor>'+twin(disc(pen.x,pen.y,14,keyDown?tone:cream))+'</g>');
 });
 listen(board,'blur',()=>{draw=null;keyDown=false;board.querySelector('[data-cursor]')?.remove();});
 q('[data-prev]').setAttribute('aria-label','이전 반쪽 도안');
 q('[data-next]').setAttribute('aria-label','다음 반쪽 도안');
 listen(q('[data-prev]'),'click',()=>render(which-1));
 listen(q('[data-next]'),'click',()=>render(which+1));
 listen(select,'change',()=>render(select.selectedIndex));
 listen(guides,'click',()=>{show=!show;showGuides();});
 listen(undo,'click',()=>{const b=books[which];b.again.push(b.lines.pop());render(which);});
 listen(redo,'click',()=>{const b=books[which];b.lines.push(b.again.pop());render(which);});
 listen(clear,'click',()=>{const b=books[which];b.lines.push(null);b.again.length=0;render(which);});
 listen(end,'click',()=>save('mirror-'+templates[which].id,'반쪽 그림 · '+templates[which].title,board.firstElementChild,end));
 render(0);
}
const bloomField=place(128,667,.63,bloom)+place(706,558,.58,bloom)+place(44,518,.47,bloom);
const horizon=[
 ['garden','꽃동산',paper('#bbecf3')+disc(635,137,69,gold)+place(111,196,1.22,cloud)+place(793,227,1.14,cloud)
  +path('M-10 445Q154 305 368 446Q622 335 810 389V810H-10Z','#91cd89')
  +path('M-10 515Q383 412 810 505V810H-10Z','#d8e99d')+bloomField],
 ['beach','바닷가',paper('#ffdfa9')+disc(203,315,111,'#ff997c')+place(693,134,1.48,cloud)
  +path('M-10 332H810V810H-10Z','#88d7cd')
  +path('M-14 528Q67 446 227 523T520 539T820 507V810H-14Z','#fff5d2')
  +path('M-14 591Q67 507 227 594T520 610T820 575V810H-14Z','#ffd89d')
  +path('M50 385h117m63 27h69m232 -41h59m65 66h106','none',cream,14)],
 ['night','별빛 들판',paper('#454475')+path('M682 65C566 181 689 247 745 178C731 303 555 277 557 156Q557 61 682 65Z',gold)
  +path('M-8 521Q117 385 305 489Q570 365 808 500V808H-8Z','#a29ace')
  +path('M-8 643Q370 454 808 636V808H-8Z','#c7bcee')+place(152,194,.5,star)+place(353,88,.33,star)
  +[[58,70],[231,354],[427,169],[524,293],[688,393],[91,314],[255,135]].map(([x,y])=>disc(x,y,9,cream,'none')).join('')]
];
const ring=disc(0,0,78,cream)+path('M0 -78A78 78 0 0 1 78 0H0ZM-78 0A78 78 0 0 0 0 78V0Z',rose)+disc(0,0,33,mint);
const cupcake=path('M-72 9H72L54 81H-54Z',rose)+path('M-72 14Q-99 -24 -46 -40Q1 -127 46 -40Q99 -24 72 14Z',cream)+disc(0,-67,21,rose)+path('M-28 33L-24 63M27 33L22 63');
const bear=disc(-46,-52,28,'#b97953')+disc(46,-52,28,'#b97953')+disc(0,9,75,'#efb470')+disc(0,32,32,'#ffdaa2')
 +disc(-34,1,6,ink)+disc(34,1,6,ink)+disc(0,24,8,ink)+path('M0 28Q2 58 -19 42M0 32Q6 55 20 42');
const melon=path('M-85 -54H85C85 109 -85 109 -85 -54Z',mint)+path('M-73 -54H73C73 77 -73 77 -73 -54Z',rose)+disc(-35,-28,4,ink)+disc(0,4,4,ink)+disc(35,-28,4,ink);
const bow=path('M0 -7C-96 -105 -88 -31 -80 21Q-75 67 0 12Q91 88 82 -10Q83 -87 0 -7Z',rose)+disc(0,0,19,gold);
const balloon=path('M0 26Q26 56 -7 93')+path('M0 23L-14 41H14Z',gold)+disc(0,-35,58,'#9ae3db')+path('M-35 -53Q-26 -71 -9 -72','none',cream,9);
const props=[['별',star],['꽃',bloom],['곰돌이',bear],['리본',bow],['수박',melon],['튜브',ring],['풍선',balloon],['컵케이크',cupcake]];
const poses=[['손 인사',1],['활짝',3],['윙크',5],['졸음',2],['두근두근',6],['깜짝',4],['책 읽기',7],['꽃선물',8]];
const stickerSheet=()=>[...poses.map(([label,index])=>[label,pose(index,0,0,198)]),...props];
const sizeLimits=kind=>kind<poses.length?[108,250]:[48,158];
const twoPiOver360=Math.PI/180;

// Keep handles in reach even after rotating a sticker on a small screen.
export function positionSticker(item,changes={}){
 const value={...item,...changes};
 const [min,max]=sizeLimits(value.kind);
 const size=clamp(value.size,min,max);
 const angle=(value.angle%360+360)%360;
 const margin=Math.ceil((Math.abs(Math.cos(angle*twoPiOver360))+Math.abs(Math.sin(angle*twoPiOver360)))*size*.97);
 return {...value,angle,size,x:clamp(Math.round(value.x),margin,800-margin),y:clamp(Math.round(value.y),margin,800-margin)};
}

const spots=[[610,221],[183,226],[180,602],[587,610],[407,134],[409,642],[159,477],[654,434]];
export function placeSticker(items,kind){
 const size=kind<poses.length?135:83;
 const distance=([x,y])=>Math.min(...items.map(item=>Math.hypot(x-item.x,y-item.y)-item.size*.8));
 const vacant=spots.find(p=>distance(p)>=size*.9);
 const [x,y]=vacant??spots.reduce((a,b)=>distance(a)>=distance(b)?a:b);
 return positionSticker({kind,x,y,size,angle:0});
}
function stickers({board,controls,track,save,listen,notify}){
 const limit=24,sheet=stickerSheet();
 const thumbnail=(name,art,i)=>`<button type="button" aria-label="${name} 스티커 붙이기" title="${name}" data-decal="${i}"><svg viewBox="-100 -100 200 200" stroke="${ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${art}</svg></button>`;
 controls.innerHTML=`<div role="group" class="da-row" aria-label="배경">${horizon.map(([id,label])=>tip('place="'+id+'"',label)).join('')}</div>
 <div class="da-poses">${sheet.slice(0,poses.length).map(([label,art],i)=>thumbnail(label,art,i)).join('')}</div>
 <div class="da-props">${props.map(([label,art],i)=>thumbnail(label,art,i+poses.length)).join('')}</div>
 <div class="da-row">${tip('shrink','작게')}${tip('grow','크게')}${tip('turn','회전')}${tip('remove','떼기')}</div>
 <div class="da-row">${tip('swap','다음 조각')}${tip('front','맨 앞으로')}${tip('undo','되돌리기')}</div>
 <button class="dt-primary da-save">그림 완성</button>
 <p class="da-coach">그림을 골라 붙여요. 끌어서 옮기거나 원하는 자리를 톡 눌러요.</p>
 <small class="da-tip">그림에서 방향키로 옮기고 Enter로 조각을 바꿔요.</small>`;
 const q=s=>controls.querySelector(s);
 const places=Array.from(controls.querySelectorAll('[data-place]'));
 const undo=q('[data-undo]'),end=q('.da-save');
 const smaller=q('[data-shrink]'),bigger=q('[data-grow]'),turn=q('[data-turn]'),remove=q('[data-remove]'),swap=q('[data-swap]'),front=q('[data-front]');
 let region=0,items=[positionSticker({kind:0,x:380,y:421,size:212,angle:0})],selected=0,drag=null;
 const history=[];
 const capture=()=>{
  // Changes replace records; earlier snapshots share all unmodified stickers.
  history.push({region,items:items.slice(),selected});
  if(history.length>64)history.shift();
 };
 function itemSVG(item,i){
  const {kind,x,y,size,angle}=item;
  const outline=i===selected?'<rect data-cursor="" x="-97" y="-97" width="194" height="194" rx="31" stroke="#266358" stroke-width="5" fill="none" stroke-dasharray="10 10"/>':'';
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size/100})">${sheet[kind][1]}${outline}<rect data-paint="" data-which="${i}" x="-98" y="-98" width="196" height="196" rx="28" stroke="none" fill="transparent"/></g>`;
 }
 function render(){
  const st=items[selected];
  board.innerHTML=opening+horizon[region][2]+items.map(itemSVG).join('')+'</svg>';
  board.setAttribute('aria-label',horizon[region][1]+' · '+(st?sheet[st.kind][0]+' 스티커 선택 중':'붙일 스티커를 골라요'));
  places.forEach((b,i)=>b.setAttribute('aria-pressed',String(region===i)));
  smaller.disabled=!st||st.size<=sizeLimits(st.kind)[0];
  bigger.disabled=!st||st.size>=sizeLimits(st.kind)[1];
  turn.disabled=remove.disabled=end.disabled=!st;
  swap.disabled=items.length<2;
  front.disabled=selected===items.length-1;
  undo.disabled=!history.length;
 }
 function change(patch){
  if(!items[selected])return;
  capture();
  items[selected]=positionSticker(items[selected],patch);render();
 }
 function cycle(){
  if(!items.length)return;
  selected=(selected+1)%items.length;
  render();
 }
 places.forEach((b,i)=>listen(b,'click',()=>{if(i!==region){capture();region=i;render();}}));

 Array.from(controls.querySelectorAll('[data-decal]')).forEach((b,kind)=>listen(b,'click',()=>{
  if(items.length>=limit){notify('한 장에 24개까지 붙일 수 있어요. 하나를 떼고 다시 골라요.');return;}
  capture();
  selected=items.length;items.push(placeSticker(items,kind));
  render();
 }));
 listen(smaller,'click',()=>change({size:items[selected].size-24}));
 listen(bigger,'click',()=>change({size:items[selected].size+24}));
 listen(turn,'click',()=>change({angle:items[selected].angle+15}));
 listen(swap,'click',cycle);
 listen(front,'click',()=>{capture();items.push(...items.splice(selected,1));selected=items.length-1;render();});
 listen(remove,'click',()=>{capture();items.splice(selected,1);selected=items.length-1;render();notify('');});
 listen(undo,'click',()=>{if(history.length){({region,items,selected}=history.pop());render();notify('');}});
 track(board,(p,phase,target)=>{
  if(phase==='end'){drag=null;return;}
  if(phase==='start'){
   if(!items.length)return;
   const i=Number(target.getAttribute('data-which'));
   if(target.hasAttribute('data-which')&&items[i]){
    selected=i;
    drag={index:i,dx:p.x-items[i].x,dy:p.y-items[i].y,moved:false};
    render();
   }else{change({x:p.x,y:p.y});drag={index:selected,dx:0,dy:0,moved:true};}
  }else if(drag&&drag.index===selected&&items[selected]){
   const current=items[selected];
   const next=positionSticker(current,{x:p.x-drag.dx,y:p.y-drag.dy});
   if(Math.hypot(next.x-current.x,next.y-current.y)<3)return;
   if(!drag.moved){capture();drag.moved=true;}
   items[selected]=next;
   // A drag moves only one group. Preserve all its nodes through the gesture.
   board.querySelector('[data-which="'+selected+'"]').parentNode.setAttribute('transform',
    `translate(${next.x} ${next.y}) rotate(${next.angle}) scale(${next.size/100})`);
  }
 });
 listen(board,'keydown',ev=>{
  if(!items.length||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(ev.key))return;
  ev.preventDefault();ev.stopPropagation();
  if(ev.key==='Enter')return cycle();
  const step=ev.shiftKey?4:20;
  change({x:items[selected].x+step*((ev.key==='ArrowRight')-(ev.key==='ArrowLeft')),
          y:items[selected].y+step*((ev.key==='ArrowDown')-(ev.key==='ArrowUp'))});
 });
 listen(end,'click',()=>save('stickers-'+horizon[region][0],'스티커북 · '+horizon[region][1],board.firstElementChild,end));
 render();
}

export function mountArtExtra(root,ctx){
 const ui=createPaper(root,ctx,ctx.mode==='mirror'?'da-mirror':'da-stickers');
 if(!ui)return;
 const indices=ctx.mode==='mirror'?[3,6]:poses.map(p=>p[1]);
 const open=async()=>{
  ui.controls.replaceChildren();
  ui.notify('도름이를 불러오고 있어요.');
  try{
   await Promise.all(indices.filter(i=>!artwork.has(i)).map(async i=>{
    const sprite=await loadDormi(i);
    artwork.set(i,sprite.toDataURL('image/png'));
   }));
   if(ui.signal.aborted)return;
   ui.notify('');
   if(ctx.mode==='mirror')mirror(ui);else stickers(ui);
   ui.board.dataset.ready=ctx.mode;
  }catch{
   if(ui.signal.aborted)return;
   ui.notify('도름이를 불러오지 못했어요.');
   ui.controls.innerHTML='<button>다시 열기</button>';
   ui.listen(ui.controls.firstChild,'click',open);
  }
 };
 open();
 return ui.cleanup;
}
