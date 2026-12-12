import {loadDormi} from './pictures.js';
import {bubbles,silhouette} from './light.js';
import {bakeShop} from './bake.js';
import {pixelPaper} from './pixels.js';

const wrap=body=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
export async function mountStudio(root,ctx){
 root.innerHTML='<div class="ds-room"><div class="ds-paper" tabindex="0" role="application"></div><div class="ds-side"><div class="ds-tools"></div><p role="status" class="ds-tell"></p><div class="ds-actions"></div></div></div>';
 const q=s=>root.querySelector(s),paper=q('.ds-paper'),tools=q('.ds-tools'),actions=q('.ds-actions');
 const tell=text=>q('.ds-tell').textContent=text;
 const paint=body=>{paper.innerHTML=wrap(body);};
 const listen=(el,type,handler)=>el.addEventListener(type,handler,{signal:ctx.signal});
 const point=e=>{const r=paper.getBoundingClientRect();return [(e.clientX-r.x)*600/r.width,(e.clientY-r.y)*600/r.height];};
 const button=(label,fn,main=false,parent=actions)=>{
  const b=document.createElement('button');b.textContent=label;b.type='button';
  if(main)b.className='dt-primary';b.onclick=fn;parent.append(b);return b;
 };
 function choices(label,values,picked,onpick){
  const block=document.createElement('div');block.className='ds-options';
  const heading=document.createElement('h3');heading.textContent=label;tools.append(heading,block);
  const list=values.map((name,i)=>button(name,()=>{set(i);onpick(i);},false,block));
  function set(n){list.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===n)));}
  set(picked);return list;
 }
 function save(id,title,body){
  return button('보물책에 간직하기',async e=>{
   const b=e.currentTarget;b.disabled=true;
   try{
    const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(wrap(body()));
    await img.decode();if(ctx.signal.aborted)return;
    const canvas=document.createElement('canvas');canvas.width=canvas.height=900;
    canvas.getContext('2d').drawImage(img,0,0,900,900);
    await ctx.finish({id,title,image:canvas.toDataURL('image/png')});
   }catch{b.disabled=false;tell('그림을 내보내지 못했어요. 한 번 더 눌러 주세요.');}
  },true);
 }
 const shop={paper,tools,actions,tell,paint,point,button,choices,listen,save};
 if(!['cookie','pixel'].includes(ctx.mode)){
  const ids=ctx.mode==='bubble'?[0,1,2,3]:[1,3];
  const pics=await Promise.all(ids.map(async id=>[id,(await loadDormi(id)).toDataURL('image/webp',.92)]));
  if(ctx.signal.aborted)return;
  const art=Object.fromEntries(pics);
  shop.mascot=(x,y,r,mood='smile',wave=false)=>{
   const side=618*r,index=mood==='laugh'?3:wave?1:mood==='sleep'?2:0;
   return `<image x="${x-side/2}" y="${y-side*.57}" width="${side}" height="${side}" href="${art[index]||art[1]}"/>`;
  };
 }
 if(ctx.mode==='shade')return silhouette(shop,ctx);
 if(ctx.mode==='bubble')return bubbles(shop,ctx);
 if(ctx.mode==='cookie')return bakeShop(shop,ctx);
 if(ctx.mode==='pixel')return pixelPaper(shop,ctx);
 return trail(shop,ctx);
}
export const patterns=[
 [[276,111],[235,86],[248,39],[312,29],[352,61],[324,91],[294,72],[285,114],[183,147],[158,250],[107,315],[126,374],[176,366],[185,452],[193,529],[249,545],[286,489],[332,488],[361,546],[415,524],[420,445],[430,373],[493,335],[519,263],[460,274],[439,171],[370,121],[285,114]],
 [[298,476],[198,405],[85,282],[94,176],[192,117],[259,151],[298,209],[337,149],[415,118],[520,178],[521,272],[441,365],[298,476]],
 [[290,81],[354,215],[512,236],[401,345],[430,501],[290,427],[152,500],[177,345],[68,236],[223,218],[290,81]]
];
const spiral=Array.from({length:15},(_,i)=>{
 const a=3.65+i*.74,r=190-10.7*i;return [Math.round(298+r*Math.cos(a)),Math.round(198+.76*r*Math.sin(a))];
});
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const star=(x,y,r,c)=>`<path transform="translate(${x} ${y}) scale(${r})" d="M0 -1Q.18 -.14 .9 0Q.18 .12 0 1Q-.18 .12 -.9 0Q-.18 -.14 0 -1" fill="${c}"/>`;
const moth=(x,y,c)=>`<g transform="translate(${x} ${y}) rotate(-14)" stroke="#63433e" stroke-width="4"><g class="ds-wing"><path fill="${c}" d="M0 2C-64 -80 -63 9 -27 6C-55 36 -9 44 0 6C11 44 52 37 27 7C66 10 64 -78 0 2Z"/><path fill="none" stroke="#fff8ca" stroke-width="7" d="M-33 -14l8 7M34 -15l-9 7"/></g><path stroke-width="7" d="M0 -7v23"/><path fill="none" d="M0 -6l-11 -14M0 -6l11 -14"/></g>`;
function trail({mascot,paper,tools,actions,tell,paint,point,button,choices,listen,save},ctx){
 const park=ctx.mode==='butterfly',labels=park?['귤빛','바다빛','복숭아빛']:['손 흔드는 도름이','도름이의 하트','별빛 소원'];
 let style=0,index=0,points,drag=null;
 const sky='<rect width="600" height="600" fill="#283353"/><circle cx="98" cy="99" r="52" fill="#ffdb92"/><circle cx="118" cy="84" r="53" fill="#283353"/>'+
  Array.from({length:65},(_,i)=>star((i*137+47)%600,(i*i*43+21)%600,2+i%5,'#9caed0')).join('');
 const flowers=Array.from({length:13},(_,i)=>`<g transform="translate(${21+i*48} ${558-38*Math.cos(i*7)})"><path d="M0 34V0" stroke="#589469" stroke-width="6"/>${Array.from({length:5},(_,j)=>`<ellipse transform="rotate(${72*j})" cy="-14" rx="10" ry="13" fill="${['#fffbed','#ffcf75','#ffafa2'][i%3]}"/>`).join('')}<circle r="9" fill="#dd943f"/></g>`).join('');
 function body(final){
  let bg=park?'<rect width="600" height="600" fill="#c8eae7"/><path fill="#93c897" d="M0 362Q143 316 248 408Q455 303 600 375V600H0Z"/><path fill="#c2db89" d="M0 431Q320 352 600 436V600H0Z"/>'+flowers:sky;
  const figure=(y,s)=>mascot(300,y,s,final?'laugh':'smile',true);
  if(park)bg+=figure(425,.56);
  else if(final)bg+=style===0?figure(319,.84):figure(318,.36);
  const line=points.slice(0,index).map(p=>p.join(',')).join(' ');
  if(!park||!final)bg+=`<polyline points="${line}" stroke="${park?'#fffdf3':'#ffda7d'}" stroke-width="6" stroke-dasharray="${park?'5 11':'none'}" fill="none"/>`;
  if(!final){
   bg+=points.slice(index+1).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="${park?'#69978f':'#a6bbe0'}"/>`).join('');
   const [x,y]=points[index];
   bg+=`<circle cx="${x}" cy="${y}" r="26" fill="#fff3c9" stroke="#f49a52" stroke-width="5"/><text x="${x}" y="${y+9}" text-anchor="middle" font-family="sans-serif" font-size="25" font-weight="bold" fill="#673b25">${index+1}</text>`;
  }
  if(park){
   const [x,y]=final?[306,226]:index?points[index-1]:[75,63];
   bg+=moth(x,y,['#ffad52','#70bee8','#f98e94'][style]);
  }else bg+=points.slice(0,index).map(([x,y])=>star(x,y,14,'#fff2b5')).join('');
  return bg;
 }
 function draw(){paint(body(index===points.length));}
 function restart(i){
  style=i;points=park?spiral:patterns[i];index=0;drag=null;
  actions.replaceChildren();button('처음부터',()=>restart(style));
  button('다음 점에 잇기',()=>step(points[index]),true);
  tell('숫자가 있는 점을 차례로 누르거나 선을 따라 움직여요. 키보드는 Space로 이어요.');draw();
 }
 function step(p){
  if(index>=points.length||distance(points[index],p)>37)return;
  index++;draw();
  if(index<points.length){tell(index+' / '+points.length+' · '+(park?'나비가 길을 따라오고 있어요.':'다음 별을 이어요.'));return;}
  tell(park?'꼬불머리에 나비가 쉬고 있어요!':'별이 모여 그림이 됐어요!');
  actions.replaceChildren();button('다시 잇기',()=>restart(style));
  save(ctx.mode+'-'+style,park?labels[style]+' 나비와 도름이':labels[style]+' 별자리',()=>body(true));
 }
 paper.ariaLabel=park?'나비를 위한 소용돌이 길':'밤하늘 점 잇기';
 choices(park?'나비 날개':'오늘 그릴 별자리',labels,0,restart);
 listen(paper,'pointerdown',e=>{if(!e.isPrimary)return;drag=e.pointerId;paper.setPointerCapture(drag);step(point(e));});
 listen(paper,'pointermove',e=>{if(drag===e.pointerId)step(point(e));});
 listen(paper,'lostpointercapture',()=>{drag=null;});
 listen(paper,'keydown',e=>{if(['Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)step(points[index]);}});
 restart(0);
}
