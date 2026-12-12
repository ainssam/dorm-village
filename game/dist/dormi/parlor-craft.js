import {createParlor,withPoses} from './parlor.js';
import {painting,sheet,imageURI} from './parlor-cards.js';

const fabrics=[
 ['복숭아','#ffb79f','#b24f59'],['하늘','#9bd7f2','#3c6992'],
 ['잎새','#a5dcc1','#307561'],['포도','#d1b8e8','#7d548c']
];
const badges=[
 ['하트','<path fill="#e9768c" d="M0 50C-115-20-39-85 0-39C39-85 115-20 0 50Z"/>'],
 ['별','<path fill="#ffcc54" d="M0-66L22-20L68-15L33 20L41 66L0 42L-41 66L-33 20L-68-15L-22-20Z"/>'],
 ['꽃',Array.from({length:5},(_,i)=>`<ellipse cy="-32" rx="26" ry="33" transform="rotate(${i*72})" fill="#fff7e1"/>`).join('')+'<circle r="28" fill="#ffbc55"/>'],
 ['나무','<circle r="56" fill="#d28958"/><circle r="43" fill="#edb681"/>']
];
// Positions in the 800-square picture also anchor the touch targets.
// Each point's control point curves the seam towards the next stitch.
export const seam=[
 [400,242,500,242],[549,300,596,346],[589,448,597,550],[548,598,502,658],
 [400,658,298,658],[252,598,203,550],[211,448,204,346],[251,300,300,242]
];
export function seamLine(n){
 const edges=n===seam.length?n:Math.max(n-1,0);
 return 'M400 242'+seam.slice(0,edges).map(([,,cx,cy],i)=>{
  const [x,y]=seam[(i+1)%seam.length];
  return `Q${cx} ${cy} ${x} ${y}`;
 }).join('');
}
function gingham(color){
 return `<defs><pattern id="gingham" patternUnits="userSpaceOnUse" width="44" height="44">
  <rect width="44" height="44" fill="${color}"/><path d="M11 0V44M0 11H44" stroke="#fff" stroke-opacity=".26" stroke-width="22"/>
 </pattern></defs>`;
}
const shell=body=>sheet(800,800,'<g stroke-linejoin="round" stroke-linecap="round">'+body+'</g>');
function buttonFace(i){
 return `<g stroke="#713f37" stroke-width="7">${badges[i][1]}
 <circle cx="-13" r="5"/><circle cx="13" r="5"/><path d="M-12 0H12" stroke="#fff7db" stroke-width="6"/></g>`;
}
const twinkle=(x,y)=>`<path transform="translate(${x} ${y})" fill="#ffe78e" stroke="#985534" stroke-width="6" d="M0-35Q1-2 25 0Q2 0 0 35Q-1 1-25 0Q0-1 0-35Z"/>`;

export function toySVG(fabric,badge,count,poses){
 const [,color,thread]=fabrics[fabric],done=count===seam.length;
 const hood='M400 228Q622 219 603 448Q618 673 400 673Q182 673 197 448Q178 219 400 228Z M400 279C196 279 205 461 400 461C595 461 604 279 400 279Z';
 const pattern=[
  '<circle cx="2.5" cy="2.5" r="1.25" fill="#fff" opacity=".55"/>',
  '<path d="M0 2H10" stroke="#faffff" stroke-width="3" opacity=".48"/>',
  '<path d="M0 2H10M2 0V10" stroke="white" stroke-width="3" opacity=".28"/>',
  '<path d="M0 3L5 6L10 3" stroke="white" fill="none" stroke-width="1.8" opacity=".43"/>'
 ][fabric];
 return shell(`<defs><pattern id="felt" patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="scale(5.8)">
 <rect width="10" height="10" fill="${color}"/>${pattern}</pattern>
 <radialGradient id="fold" cx="43%" cy="36%" r="62%">
  <stop offset="0" stop-color="#fff7da" stop-opacity=".48"/><stop offset=".72" stop-color="#fff7da" stop-opacity="0"/>
  <stop offset="1" stop-color="${thread}" stop-opacity=".47"/>
 </radialGradient></defs>
 <rect width="800" height="800" fill="#ffe5ba"/>
 <circle cx="400" cy="422" r="363" fill="#fff4dd" stroke="#e4ba8a" stroke-width="7" stroke-dasharray="13 17"/>
 <g stroke="#784931" stroke-width="7" transform="translate(96 113) rotate(21)">
 <rect x="-32" y="-50" width="64" height="100" fill="#cb8953" rx="9"/>
 <rect x="-37" y="-33" width="74" height="66" fill="${thread}" rx="10"/>
 <path d="M-31-14L29-21M-31 4L29-4M-31 21L29 12" stroke="${color}"/></g>
 <g transform="translate(698 82) scale(.72) rotate(26)">${buttonFace((badge+1)%badges.length)}</g>
 <g transform="translate(729 166) scale(.42)">${buttonFace((badge+2)%badges.length)}</g>
 <ellipse cx="400" cy="727" rx="197" ry="34" fill="#b879491f"/>
 ${painting(poses[0],30,25,740)}
 <path fill="url(#felt)" fill-rule="evenodd" stroke="${thread}" stroke-width="5" d="${hood}"/>
 <path fill="url(#fold)" fill-rule="evenodd" d="${hood}"/>
 <path d="${seamLine(8)}" stroke="${thread}" opacity=".21" fill="none" stroke-width="5"/>
 <path d="${seamLine(count)}" stroke="${thread}" fill="none" stroke-width="10" stroke-dasharray="14 17"/>
 ${seam.slice(0,count).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="${thread}"/>`).join('')}
 <g transform="translate(400 585) scale(.8)">${buttonFace(badge)}</g>
 ${done?twinkle(205,169)+twinkle(645,290)+twinkle(119,559):''}`);
}

export const days=[
 ['mud','흙장난','흙이 잔뜩 묻었어요. 네 곳을 닦아 주세요.','흙자국','#bce6d2',
  '<path fill="#b57852" stroke="#875635" stroke-width="6" d="M-35-19C-23-62 20-35 23-18C67-22 54 39 22 29C-1 58-61 33-42 9C-64 2-58-25-35-19Z"/><circle cx="34" cy="-42" r="9" fill="#986044"/>'],
 ['rain','소나기','빗방울 네 개를 수건으로 톡톡 닦아 주세요.','빗방울','#a1c7e9',
  '<path fill="#74cfef" stroke="#3c6992" stroke-width="6" d="M0-59Q-73 33 0 46Q73 33 0-59Z"/><path d="M-16 6Q-21 24-3 27" stroke="white" stroke-width="10" fill="none"/>'],
 ['sleep','졸린 날','베개에서 빠져나온 깃털 네 개를 모아 주세요.','깃털','#706f9a',
  '<g transform="rotate(28)" stroke="#876191" stroke-width="6"><path d="M0-57C-51-40-46 3-30 8L-46 1Q-41 41 0 38Q38 27 39-12L23-4Q37-35 0-57Z" fill="#f2d7ff"/><path d="M0-22V57M0 13L-16 0" fill="none"/></g>']
];
const spots=[[285,229],[532,290],[227,501],[460,550]];
export function careSVG(day,blanket,removed,pats,poses){
 const [key,,,,sky,spot]=days[day];
 const evening=key==='sleep',rain=key==='rain';
 const outside=evening?'<path d="M146 96C53 114 85 241 188 194Q98 193 146 96" fill="#ffe89a"/>':
  '<circle cx="119" cy="123" r="42" fill="#ffdd72"/>';
 const weather=Array.from({length:8},(_,i)=>{
  const x=89+i%4*56,y=211+Math.floor(i/4)*71-(i%2)*20;
  return rain?`<path stroke="#edf8ff" stroke-width="10" d="M${x} ${y}l-12 29"/>`:
   evening?`<circle cx="${x}" cy="${y}" r="6" fill="#ffe4a5"/>`:'';
 }).join('');
 const tucked=blanket>=0;
 const mood=pats===3?2:pats===2?3:pats===1?5:tucked?0:removed.size===4?3:evening?2:4;
 return shell(`<rect width="800" height="800" fill="${evening?'#cabdd7':'#f9e5bd'}"/>
 <rect x="47" y="47" width="269" height="313" rx="30" fill="${sky}" stroke="#fff8ec" stroke-width="19"/>
 ${outside}${weather}
 <path d="M51 311Q116 251 191 286Q236 244 316 274V352H51Z" fill="${evening?'#5b6489':'#88bf94'}"/>
 <path d="M186 49V350M51 235H308M41 357H325" stroke="#fff8ec" stroke-width="20"/>
 <g transform="translate(640 151)" stroke="#92613e" stroke-width="10">
  <circle r="87" fill="#fff8e7"/><path d="M0 0L-43-13M0 0L12-49"/><circle r="10" fill="#df855b"/></g>
 <rect y="493" width="800" height="317" rx="81" fill="#c4dfdf" stroke="#87adac" stroke-width="10"/>
 <rect x="112" y="225" width="576" height="448" rx="119" fill="#fff9ea" stroke="#dbb999" stroke-width="8"/>
 <rect x="141" y="253" width="519" height="384" rx="101" fill="none" stroke="#ecd7ac" stroke-width="6" stroke-dasharray="16 17"/>
 ${painting(poses[mood],49,28,702)}
 ${spots.map(([x,y],i)=>removed.has(i)?'':`<g transform="translate(${x} ${y})">${spot}</g>`).join('')}
 ${tucked?gingham(fabrics[blanket][1])+`<path d="M-16 526Q390 462 816 526V820H-16Z" fill="url(#gingham)" stroke="#764635" stroke-width="8"/>
 <path fill="none" d="M-14 535Q410 470 814 535" stroke="#fff2d3" stroke-width="39"/>
 <path fill="none" d="M-10 537Q410 473 810 537" stroke="${fabrics[blanket][2]}" stroke-width="5" stroke-dasharray="13 19"/>
 <g transform="translate(411 658) rotate(-8)">${buttonFace(0)}</g>`:''}
 ${[0,1,2].slice(0,pats).map(i=>twinkle([260,535,518][i],[157,217,94][i])).join('')}
 ${pats===3?'<path d="M494 287h41l-44 43h45m29-83h30l-30 33h32" stroke="#6c5377" stroke-width="11" fill="none"/>':''}`);
}

function control(label,run){
 const b=document.createElement('button');
 b.type='button';b.textContent=label;b.onclick=run;return b;
}
function choices(title,labels,selected,onPick){
 const group=document.createElement('div');
 group.className='felt-choices';group.setAttribute('role','group');group.setAttribute('aria-label',title);
 const buttons=labels.map((label,i)=>{
  const b=control(label,()=>{pick(i);onPick(i);});
  return b;
 });
 function pick(index){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));}
 group.append(...buttons);pick(selected);
 return {group,pick};
}

// Tap and keyboard actions are equal to sliding a finger from point to point.
// Only a drag begun at a point captures touch, leaving surrounding paper scrollable.
function picture(game,ctx,points,label,visit){
 game.classList.add('felt-stage');
 const img=new Image();img.alt=label;img.draggable=false;game.append(img);
 let pointer=null,previous=null;
 const pins=points.map(([x,y],i)=>{
  const b=control('',ev=>{if(ev.detail===0)visit(i);});
  b.className='felt-pin';
  b.style.left=x/8+'%';b.style.top=y/8+'%';
  b.onpointerdown=ev=>{
   if(ev.button!==0||!ev.isPrimary||pointer!==null)return;
   pointer=ev.pointerId;previous=i;
   try{game.setPointerCapture(pointer);}catch{pointer=null;}
   visit(i);
  };
  game.append(b);
  return b;
 });
 const opts={signal:ctx.signal};
 game.addEventListener('pointermove',e=>{
  if(e.pointerId!==pointer)return;
  const rect=game.getBoundingClientRect(),x=800*(e.clientX-rect.left)/rect.width,y=800*(e.clientY-rect.top)/rect.height;
  const pin=points.findIndex(([px,py],i)=>!pins[i].hidden&&Math.hypot(x-px,y-py)<67);
  if(pin!==-1&&pin!==previous){previous=pin;visit(pin);}
 },opts);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(type,e=>{
  if(e.pointerId===pointer)pointer=null;
 },opts);
 return {pins,show:svg=>{img.src=imageURI(svg);}};
}
function sew({ctx,poses,game,options,actions,reset,say,finish}){
 let fabric=0,badge=0,count=0;
 const {pins,show}=picture(game,ctx,seam,'천 위에 누운 도름이 인형',i=>{
  if(i!==count){if(count<seam.length)say((count+1)+'번 구멍부터 이어요.');return;}
  const keyboard=pins[i]===document.activeElement;
  count++;render();
  if(keyboard)(pins[count]||actions.firstElementChild).focus({preventScroll:true});
 });
 const cloths=choices('천 색깔',fabrics.map(f=>f[0]),0,i=>{fabric=i;render();});
 for(const [i,b] of [...cloths.group.children].entries())b.style.setProperty('--swatch',fabrics[i][1]);
 const buttons=choices('단추 모양',badges.map(b=>b[0]),0,i=>{badge=i;render();});
 options.append(cloths.group);
 game.after(buttons.group);
 const undo=control('한 땀 풀기',()=>{if(count){count--;render();}});
 actions.append(undo,control('처음부터',()=>{count=0;render();}));
 function render(){
  const svg=toySVG(fabric,badge,count,poses);
  show(svg);
  pins.forEach((b,i)=>{
   b.hidden=i<count;
   b.textContent=i+1;
   b.tabIndex=i===count?0:-1;
   b.setAttribute('aria-label',(i+1)+'번 구멍에 실 꿰기');
   b.classList.toggle('felt-next',i===count);
  });
  undo.disabled=count===0;
  if(count===seam.length){
   say('마지막 매듭까지 완성! 천과 단추를 바꿔 봐요.');
   finish('sew-'+fabric+'-'+badge,fabrics[fabric][0]+'빛 '+badges[badge][0]+' 인형',svg);
  }else{
   reset();
   say(count?'다음은 '+(count+1)+'번! 한 땀씩 잇고 있어요.':'천과 단추를 골라요. 1~8번을 누르거나 손가락으로 이어요.');
  }
 }
 render();
}

function care({ctx,poses,game,options,actions,reset,choice,say,finish}){
 let day=0,blanket=-1,pats=0;
 const removed=new Set();
 const {pins,show}=picture(game,ctx,spots,'쉬러 온 도름이',i=>{
  if(removed.has(i))return;
  const keyboard=pins[i]===document.activeElement;
  removed.add(i);render();
  if(keyboard)(pins.find(b=>!b.hidden)||blankets.group.firstElementChild).focus({preventScroll:true});
 });
 const blankets=choices('덮어 줄 담요',fabrics.map(f=>f[0]),-1,i=>{
  blanket=i;render();
 });
 for(const [i,b] of [...blankets.group.children].entries())b.style.setProperty('--swatch',fabrics[i][1]);
 const stroke=()=>{if(blanket>=0&&pats<3){pats++;render();}};
 const pat=control('토닥토닥',e=>{if(!e.detail)stroke();});
 pat.onpointerdown=e=>{if(e.isPrimary&&e.button===0)stroke();};
 pat.className='felt-pat';
 game.append(pat);
 game.after(blankets.group);
 choice(days.map((d,i)=>[i,d[1]]),day,start);
 actions.append(control('다시 돌보기',()=>start(day)));
 function start(index){
  day=index;blanket=-1;pats=0;removed.clear();blankets.pick(-1);render();
 }
 function render(){
  const [key,title,help,object]=days[day],left=spots.length-removed.size;
  const svg=careSVG(day,blanket,removed,pats,poses);
  pins.forEach((b,i)=>{
   b.classList.add('felt-clean');
   b.hidden=removed.has(i);
   b.setAttribute('aria-label',object+' '+(i+1)+(day===2?' 모으기':' 닦기'));
  });
  show(svg);

  blankets.group.hidden=!!left;
  pat.hidden=blanket<0||pats===3;
  if(pats===3){
   say('새근새근… 도름이가 포근하게 잠들었어요.');
   finish('care-'+key+'-'+blanket,title+' · 도름이의 낮잠',svg);
  }else{
   reset();
   if(left)say(!removed.size?help:object+' '+left+'개가 남았어요.');
   else if(blanket<0)say('말끔해졌어요! 포근한 담요를 골라 주세요.');
   else say('꼬불머리 위를 토닥여 주세요. '+pats+' / 3');
  }
 }
 start(day);
}

export function mountCraft(root,ctx){
 const ui=createParlor(root,ctx);
 return ctx.mode==='care'?withPoses(ui,[0,2,3,4,5],care):withPoses(ui,[0],sew);
}
