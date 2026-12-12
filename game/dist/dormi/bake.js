import {cookies} from './editions.js';
import {editionPicker} from './editions-picker.js';
const chocolate='#613d35',berry='#f77c91',milk='#fff6db',mint='#84d4bf';
const ink=[chocolate,berry,milk,mint,'#ffa342','#9e88cf'];
const curl='M274 139 C188 56 337 -8 346 66 C355 119 287 112 291 77 Q296 53 316 69';
const edge='M140 280C119 150 190 115 300 115C410 115 483 150 460 280C575 332 490 449 454 389L429 437C488 534 347 581 324 487H276C258 579 102 538 171 437L149 389C107 448 27 326 140 280Z';
const sugar=i=>Array.from({length:22},(_,n)=>`<ellipse cx="${166+(n*129)%260}" cy="${334+(n*n*31)%127}" rx="5" ry="3" fill="${i===2?'#7a4338':'#ba6838'}" opacity=".36"/>`).join('');
const rim='<rect width="600" height="600" fill="#e3ac80"/>'+[72,224,376,528].map(y=>`<rect x="-5" width="610" y="${y-73}" height="147" rx="14" fill="#eec198"/>`).join('');
const icingTray='<rect width="600" height="600" fill="#a8d7c9"/><path d="M60 0V600M220 0V600M380 0V600M540 0V600M0 60H600M0 220H600M0 380H600M0 540H600" stroke="#fff" opacity=".27" stroke-width="60"/><circle cx="300" cy="310" r="285" fill="#679689"/><circle cx="300" cy="300" r="285" fill="#fff9ed" stroke="#f3e7ce" stroke-width="7"/><circle cx="300" cy="300" r="262" fill="none" stroke="#e9ad72" stroke-dasharray="5 20" stroke-width="6"/>';
const heart='M0 18C-54 -11 -15 -38 0 -15C20 -38 51 -8 0 18Z';
const ring=(n,body)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${i*360/n})">${body}</g>`).join('');
const petal='<ellipse cy="-25" rx="14" ry="24" fill="#fffdf2"/>';
const leaf='<path d="M0 4Q-39 -28 1 -51Q29 -29 0 4Z" fill="#6caa5b"/><path d="M0 4V-36" stroke="#c5e986" stroke-width="4"/>';
const chip='<path d="M0 -16Q28 11 0 13Q-28 11 0 -16Z" fill="#64352c"/><path d="M-7 2L-4 -3" stroke="#ae6e4e" stroke-width="5"/>';
const decorations=[
 ring(8,petal)+'<circle r="20" fill="#ffc643"/>',
 '<path d="'+heart+'" transform="translate(0 8) scale(1.8)" fill="#ee3f67"/><path d="M-30 -13L-19 -20" stroke="#ffbecb" stroke-width="10"/>',
 '<g transform="rotate(-16)"><rect y="-30" x="-40" height="60" width="80" rx="8" fill="#5d3028"/>'+[-1,0,1].map(n=>'<rect x="'+(26*n-10)+'" y="-25" width="20" height="49" rx="5" fill="#99563a"/>').join('')+'</g>',
 '<g transform="rotate(-47)">'+leaf+'</g><g transform="rotate(44)">'+leaf+'</g><g transform="translate(0 17) scale(1.3)">'+chip+'</g>',
 '<circle r="47" fill="#fffced"/><circle r="38" fill="#ffc844"/>'+ring(8,'<path d="M0 -38V0" stroke="#fffced" stroke-width="5"/>'),
 '<path d="M-3 44 L-3 23 L-38 24 L-30 12 L-54 -13 L-31 -12 L-23 -25 L-12 -9 L-17 -39 L-8 -35 L0 -58 L10 -35 L19 -40 L14 -8 L27 -25 L32 -13 L55 -14 L32 12 L40 23 L4 23 L4 44Z" fill="#ff8543"/>',
 '<path d="M-23 6Q-17 -26 11 -40Q22 -12 21 8" fill="none" stroke="#55763d" stroke-width="7"/><circle cx="-22" cy="13" r="21" fill="#e83755"/><circle cx="21" cy="19" r="20" fill="#b12846"/><path d="M-30 6l5 -3M13 12l5 -3" stroke="#ffc8d7" stroke-width="6"/>',
 '<path d="M1 -44A45 45 0 1 0 45 13A41 41 0 0 1 1 -44" fill="#ffe295"/><circle cx="27" cy="-22" r="14" fill="#464493"/><circle cx="24" cy="-26" r="4" fill="#cabdf2"/>',
 '<path d="M-56 -17A56 56 0 0 0 56 -17Z" fill="#408855"/><path d="M-47 -17A47 47 0 0 0 47 -17Z" fill="#f0eea8"/><path d="M-42 -17A42 42 0 0 0 42 -17Z" fill="#ff4a65"/><path d="M-21 -5v4M0 5v4M21 -5v4" stroke="#5a3a33" stroke-width="7"/>',
 ring(4,'<path transform="translate(0 -23) scale(.78)" d="'+heart+'" fill="#bee87b"/>'),
 ring(6,'<path d="M0 0V-49M-12 -33L0 -20L12 -33" fill="none" stroke="#fff" stroke-width="8"/>'),
 '<path d="M0 -51L16 -20L51 -13L26 12L32 44L0 27L-33 44L-26 12L-51 -13L-16 -20Z" fill="#ffd44c" stroke="#fffde6" stroke-width="6"/>'
];
// The badge, icing and sprinkles are baked onto the base, so erasing a
// hand-drawn line cannot undo the selected recipe.
export function recipeGlaze(flavor){
 const {icing}=cookies[flavor];
 const trim=`<path d="${edge}" transform="translate(300 311) scale(.91) translate(-300 -311)" fill="none" stroke="${icing}" stroke-width="19"/>
  <path d="M140 148Q164 182 198 160T265 149T330 145T399 148T470 153V85H140Z" fill="${icing}"/>
  <circle cx="300" cy="400" r="59" fill="${icing}" stroke="#fff4d4" stroke-width="7"/>
  <g transform="translate(300 400) scale(.92)">${decorations[flavor]}</g>`;
 const colors=flavor===11?['#ffe052','#84d4bf','#8968e6','#e84166']:[icing,milk];
 const sprinkles=Array.from({length:12},(_,i)=>{
  const x=181+(i%3)*27+(i>=6?181:0),y=358+(Math.floor(i/3)%2)*60+13*Math.sin(2*i+flavor);
  const bit=flavor===8||flavor===2||flavor===3?chip:`<rect x="-7" y="-16" width="14" height="32" rx="7" fill="${colors[i%colors.length]}"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${i*62+flavor*17}) scale(.6)">${bit}</g>`;
 }).join('');
 return trim+sprinkles;
}
const faces=['M277 267Q300 288 323 267','M274 262Q300 273 326 262C326 307 274 307 274 262Z','M287 270Q301 253 313 270Q301 287 287 270'];
function face(style){
 const left='<ellipse cx="237" cy="235" rx="13" ry="19" fill="#56322c"/><circle cx="233" cy="230" r="4" fill="white"/>';
 const eyes=style===1?'<path d="M214 239q22 -35 44 0M342 239q22 -35 44 0" stroke-width="12" stroke="#56322c" fill="none"/>':left+(style===2?'<path d="M380 225l-31 11 31 9" stroke="#56322c" stroke-width="12" fill="none"/>':'<g transform="translate(126)">'+left+'</g>');
 return '<ellipse cx="300" cy="245" rx="135" ry="84" fill="#fff0cf"/>'+eyes+
 '<path d="'+faces[style]+'" stroke="#56322c" stroke-width="7" fill="'+(style===1?berry:'none')+'"/><path d="M191 262h20M389 262h20" stroke="#fb9e9d" stroke-width="17"/>';
}
export function bakeShop({paper,tools,actions,tell,paint,point,button,choices,listen,save},ctx){
 let flavor=Math.max(0,cookies.findIndex(c=>c.id===ctx.initialCollectible));
 let smile=0,brush=0,phase=0,rolled=0,drag=null,prev=null,marks=[],timer,x=300,y=390;
 const outline=()=>`<path d="${curl}" fill="none" stroke="#69352e" stroke-width="27"/><path d="${curl}" fill="none" stroke="#bc7650" stroke-width="9"/>
  <path d="${edge}" fill="#b76b3a" stroke="#8b5132" stroke-width="11" transform="translate(0 10)"/>
  <path d="${edge}" fill="${cookies[flavor].dough}" stroke="#ad6135" stroke-width="8"/>`;
 const board=(showCursor=false)=>icingTray+outline()+sugar(flavor)+
  '<defs><clipPath id="ds-cookie"><path d="'+edge+'"/></clipPath></defs><g clip-path="url(#ds-cookie)">'+recipeGlaze(flavor)+face(smile)+marks.join('')+'</g>'+
  (showCursor?'<circle cx="'+x+'" cy="'+y+'" r="22" fill="none" stroke="#184a42" stroke-width="4" stroke-dasharray="5 7"/>':'');
 function roll(){
  const y=rolled%2?445:141;
  paint(rim+`<ellipse cx="300" cy="304" rx="${145+rolled*33}" ry="${126+rolled*38}" fill="${cookies[flavor].dough}" stroke="#c58457" stroke-width="7"/>
  <g transform="translate(300 300) scale(1.18)"><circle r="61" fill="${cookies[flavor].icing}"/>${decorations[flavor]}</g>
  <g class="ds-pin" transform="translate(0 ${y})"><rect x="27" y="-12" width="546" height="33" rx="17" fill="#9e6441"/><rect x="85" y="-56" width="430" height="112" rx="31" fill="#c68045" stroke="#945632" stroke-width="7"/><path d="M123 -29H472" stroke="#f8c480" stroke-width="21"/></g>`);
  tell('반죽을 위아래로 밀거나 밀기 버튼을 눌러요. '+rolled+' / 3');
 }
 function flatten(){
  if(phase!==0)return;
  if(++rolled<3){roll();return;}
  phase=1;tools.innerHTML='<h3>도름이 모양으로 쏙</h3>';
  paint(rim+'<ellipse cx="300" cy="300" rx="252" ry="280" fill="'+cookies[flavor].dough+'"/><path d="'+edge+'" fill="none" stroke="#885f42" stroke-width="17"/><path d="'+edge+'" fill="none" stroke="#eaf4ee" stroke-width="10"/>');
  tell('도름이 틀로 꾹 눌러 찍어 주세요.');actions.replaceChildren();
  button('틀로 찍기',cut,true);button('반죽 다시 고르기',start);
 }
 function cut(){
  if(phase!==1)return;
  phase=2;paint(rim+outline());
  tell('꼬불머리까지 잘 나왔어요. 노릇노릇 구워 볼까요?');
  actions.replaceChildren();button('오븐에 굽기',bake,true);
 }
 function bake(){
  phase=3;actions.replaceChildren();tools.innerHTML='<h3>달콤한 냄새가 솔솔</h3>';
  tell('오븐에서 익는 중이에요.');paint('<rect width="600" height="600" fill="#63423b"/><rect width="550" height="550" x="25" y="25" rx="65" fill="#db8f54"/><g class="ds-bake">'+outline()+'</g>');
  timer=setTimeout(decorate,matchMedia('(prefers-reduced-motion:reduce)').matches?150:1400);
 }
 function decorate(){
  phase=4;tools.replaceChildren();paint(board());
  choices('어떤 표정이 좋을까요?',['방긋','활짝','윙크'],smile,n=>{smile=n;paint(board());});
  const colors=choices('아이싱과 토핑',['초코','딸기','우유','민트','하트','꽃'],brush,n=>brush=n);
  colors.forEach((b,i)=>b.style.setProperty('--c',ink[i]));
  button('한 획 전',()=>{marks.pop();paint(board());});
  button('다시 굽기',start);
  const recipe=cookies[flavor];
  save(recipe.id,recipe.title+' 도름이 쿠키',board,recipe.id);
  tell('쿠키에 쭉 그리거나 하트와 꽃을 찍어 보세요. 간직한 뒤 친구에게 선물할 수 있어요.');
 }
 function mark(a,b){
  if(marks.length>=240||a<0||a>600||b<0||b>600)return;
  const pos=Math.round(a)+' '+Math.round(b);
  if(brush<4)marks.push(`<path stroke="${ink[brush]}" fill="none" stroke-width="17" d="M${pos}l.1 .1"/>`);
  else marks.push(`<g transform="translate(${pos})">${brush===4?'<path d="'+heart+'" fill="#ef657e"/>':Array.from({length:5},(_,i)=>'<circle transform="rotate('+i*72+')" cy="14" r="10" fill="#fff4f9"/>').join('')+'<circle r="10" fill="#f5ad47"/>'}</g>`);
  paint(board());
 }
 function start(){
  tools.replaceChildren();actions.replaceChildren();clearTimeout(timer);rolled=0;phase=0;marks=[];smile=brush=0;
  editionPicker(tools,'쿠키 레시피',cookies,cookies[flavor].id,chooseRecipe);
  const recipe=document.createElement('div');recipe.className='ds-recipe';tools.append(recipe);
  function chooseRecipe(i){
   flavor=i;rolled=0;drag=null;
   const {icing,dough,hint}=cookies[i];
   const dot=document.createElement('i');dot.style.background=`linear-gradient(125deg,${dough} 50%,${icing} 50%)`;
   recipe.replaceChildren(dot,hint);
   roll();
  }
  button('반죽 밀기',flatten,true);chooseRecipe(flavor);
 }
 paper.ariaLabel='도름이 과자 작업대. 방향키로 이동, Space로 밀기와 꾸미기';
 listen(paper,'pointerdown',e=>{
  if(!e.isPrimary)return;
  if(phase===1){cut();return;}
  const [a,b]=point(e);prev=b;drag=e.pointerId;paper.setPointerCapture(drag);
  if(phase===4){mark(a,b);prev=[a,b];}
 });
 listen(paper,'pointermove',e=>{
  if(e.pointerId!==drag)return;
  const [a,b]=point(e);
  if(phase===0&&Math.abs(prev-b)>115){prev=b;flatten();}
  else if(phase===4&&brush<4&&Array.isArray(prev)&&marks.length){
   const last=marks.at(-1);
   if(last.length<18000&&last.endsWith('"/>')&&Math.hypot(a-prev[0],b-prev[1])>2){
    marks[marks.length-1]=last.slice(0,-3)+'L'+Math.round(a)+' '+Math.round(b)+'"/>';prev=[a,b];paint(board());
   }
  }
 });
 listen(paper,'lostpointercapture',()=>drag=null);
 listen(paper,'keydown',e=>{
  if(e.code==='Space'||e.code==='Enter'){
   e.preventDefault();if(e.repeat)return;
   if(phase===0)flatten();else if(phase===1)cut();else if(phase===2)bake();else if(phase===4)mark(x,y);
  }else if(phase===4&&e.code.startsWith('Arrow')){
   e.preventDefault();x=Math.max(99,Math.min(501,x+(e.code==='ArrowRight'?15:e.code==='ArrowLeft'?-15:0)));
   y=Math.max(124,Math.min(518,y+(e.code==='ArrowDown'?15:e.code==='ArrowUp'?-15:0)));paint(board(true));
  }
 });
 start();return ()=>clearTimeout(timer);
}
