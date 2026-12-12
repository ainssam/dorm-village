import {portrait,withPortraits} from './play-images.js';
import {boardUI} from './play.js';
import {paint} from './play-garden.js';
import {imageKey} from './play-model.js';
import {sandWidth,sandHeight,sandForm,castPortrait,shadeSand,sculpt} from './play-sand.js';
import {mountShadow} from './play-shadow.js';

const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));

// One accessible input surface for both the spade and the theatre controls.
// Keyboard users can position the ring first and then press Enter.
function direct(ui, bounds, label) {
  const {board,group,canvas}=ui;
  const cursor=document.createElement('i');
  cursor.className='dp-pointer';cursor.hidden=true;
  board.classList.add('dp-direct');
  board.append(cursor);
  group.setAttribute('role','button');
  group.setAttribute('aria-label',label+' · 방향키로 옮기고 Enter로 놓기');
  group.tabIndex=0;
  let active=null, prev, keys={x:canvas.width/2,y:canvas.height*.55};
  function cap(x,y) {
    return {x:clamp(x,bounds.left,bounds.right),y:clamp(y,bounds.top,bounds.bottom)};
  }
  function mark(pos) {
    keys=pos;cursor.style.left=(pos.x*100/canvas.width)+'%';
    cursor.style.top=(pos.y*100/canvas.height)+'%';
    cursor.hidden=false;
  }
  function point(e) {
    const r=canvas.getBoundingClientRect();
    return cap((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height);
  }
  function start(e) {
    if(!e.isPrimary||e.button!==0||active!==null)return;
    group.setPointerCapture(e.pointerId);
    active=e.pointerId;
    prev=point(e);
    mark(prev);
    bounds.stroke(prev,prev,true);
  }
  function move(e) {
    if(active!==e.pointerId)return;
    const next=point(e);
    if(Math.hypot(prev.x-next.x,prev.y-next.y)<1)return;
    mark(next);
    bounds.stroke(prev,next,false);
    prev=next;
  }
  function lift(e) {
    if(active!==e.pointerId)return;
    cursor.hidden=true;
    active=null;
  }
  group.onpointerdown=start;
  group.onpointermove=move;
  group.onpointerup=e=>{move(e);lift(e);};
  group.onpointercancel=group.onlostpointercapture=lift;
  group.onblur=()=>{if(active===null)cursor.hidden=true;};
  group.onfocus=()=>{if(group.matches(':focus-visible'))mark(keys);};
  group.onkeydown=e=>{
    if(active!==null||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    const step=e.shiftKey?8:35;
    mark(cap(keys.x+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),
      keys.y+step*((e.key==='ArrowDown')-(e.key==='ArrowUp'))));
    if(e.key==='Enter'||e.key===' ')bounds.stroke(keys,keys,true);
  };
  group.onclick=e=>{if(!e.detail)bounds.stroke(keys,keys,true);};
}

const seaInk='#975839';
const tools=['쌓기','깎기','조개','불가사리','소라','조약돌'];
function ornament(p,kind) {
  const {oval,curve,at}=p;
  if(kind===2) {
    curve('M-9 25 L-31 -4 Q-37 -15 -25 -15 Q-24 -26 -12 -23 Q0 -36 12 -23 Q24 -26 25 -15 Q37 -15 31 -4 L9 25Z','#ffac96',seaInk);
    for(let i=-2;i<=2;i++)at(0,21,i*.28,1,()=>curve('M0 0 V-37',null,'#ffe6cf',3));
    curve('M-10 18 H10 L15 27 H-15Z','#f59286',seaInk);
  } else if(kind===3){
    curve('M-7 -15Q0 -51 7 -15 Q51 -14 16 5 Q30 45 0 19 Q-30 45 -16 5 Q-51 -14 -7 -15Z','#ffc04f',seaInk);
    for(let j=0;j<5;j++)at(0,0,j*Math.PI*.4,1,()=>oval(0,-14,2.6,2.6,'#fff3c7'));
    oval(0,0,5,5,'#ee833c');
  } else if(kind===4){
    curve('M-27 27 Q-22 -10 -3 -23 Q24 -41 29 -4 Q35 18 -2 24Z','#f5e8ce',seaInk);
    curve('M-18 13 C-16 -18 10 -26 17 -10 Q23 10 5 10 Q-10 9 0 -3 Q3 -9 7 -4',null,'#b882aa',6);
  } else if(kind===5) {
    oval(0,0,19,15,'#4c4245','#754736');
    oval(-5,-5,6,4,'#bfa095');
  } else if(kind===0) {
    curve('M-12 -17 Q0 -32 12 -17 L5 -10 L5 7 H-5 L-5 -10 Z','#f9bf57',seaInk);
    curve('M-18 0 H18 V14 Q0 38 -18 14Z','#69baaf',seaInk);
    curve('M0 8 V18',null,'#bdeed7');
  } else {
    curve('M-5 -26 H5 V6 H-5Z','#eca74d',seaInk);
    curve('M-22 -4 H22 V22 H15 V5 H4 V22 H-4 V5 H-15 V22 H-22Z','#e6886b',seaInk);
  }
}

function shore(c,p) {
  const {curve,oval,box,at}=p;
  c.save();c.scale(1,.78);
  curve('M0 0H900V198Q744 159 634 204T354 197T0 223Z','#fff6dc');
  curve('M0 0H900V183Q744 144 634 189T354 182T0 208Z','#92dace');
  curve('M0 0H900V137Q770 103 629 144T322 135T0 172Z','#5fbbc5');
  curve('M0 0H900V67Q758 28 629 74T314 70T0 104Z','#489fc1');
  c.restore();
  for(let i=0;i<17;i++){
    const x=i*241%874,y=16+(i*59)%105;
    box(x,y,22+i%5*9,5,3,'#dcfbeb');
    if(i%3===0)oval(x+3,y+18,5,5,'#fffbea');
  }
  at(757,68,.14,1,()=>{
    curve('M-56 -2 H56 L36 28 H-20Z','#ff9171','#664639');
    curve('M-41 -11 L0 -60 V-11Z','#fff9e7','#664639');
    curve('M9 -11 V-46 L39 -11Z','#ffda6e','#664639');
  });
  // The little shovel and pail mark the edge of the play area.
  at(117,242,-.17,1,()=>{
    oval(10,38,70,19,'#a562393b');
    curve('M-52 -40 H52 L38 38 Q0 62 -38 38Z','#df725f',seaInk);
    curve('M-48 -16 Q0 1 48 -16 L44 8 Q0 26 -44 8Z','#ffe5a9',seaInk);
    oval(0,-40,56,17,'#ffba81',seaInk);
    oval(0,-40,45,10,'#a95749');
    curve('M-43 -20 Q3 58 43 -20',null,'#80452c',5);
  });
  at(194,238,.62,1.73,()=>ornament(p,0));
  for(let i=0;i<27;i++)oval(32+i*233%842,251+i*97%554,5,3,'#964e2f2b');
  c.lineJoin='round';
}

function mountSand(ui,ctx,[model]) {
  const {board,canvas,inputs,button,choose,actions,report,note,save,pop}=ui;
  const scale=3,sea=187;
  canvas.width=sandWidth*scale;canvas.height=sandHeight*scale+sea;
  const c=canvas.getContext('2d'),p=paint(c);
  c.lineCap=c.lineJoin='round';
  const surface=document.createElement('canvas');
  surface.width=sandWidth;surface.height=sandHeight;
  const sand=surface.getContext('2d'),pixels=sand.createImageData(sandWidth,sandHeight);
  portrait(sand,model,150,sandHeight-8,sandWidth-60,sandHeight-18);
  const stampModel=castPortrait(sand.getImageData(0,0,sandWidth,sandHeight).data);
  // Extend only the unmarked grain toward the surf. Copying live rows here
  // would repeat the top of a stamped curl underneath the foam.
  const shoreline=document.createElement('canvas');
  shoreline.width=sandWidth;shoreline.height=21;
  shadeSand(sandForm('clear'),pixels.data);
  shoreline.getContext('2d').putImageData(pixels,0,0);
  let field=sandForm(), ornaments=[],tool=0,size=16,form='mound';
  const history=[];
  const bar=document.createElement('div');
  bar.className='dp-coast-bar';inputs.append(bar);
  const buttons=tools.map((label,i)=>{
    const b=button(label,()=>switchTool(i));
    const icon=document.createElement('canvas');icon.width=76;icon.height=76;
    const painter=paint(icon.getContext('2d'));
    painter.at(38,38,0,1,()=>ornament(painter,i));
    icon.setAttribute('aria-hidden','true');
    b.prepend(icon);bar.append(b);return b;
  });
  const radius=choose('삽의 너비',['작게','보통','크게'],1,i=>size=[8,16,26][i]);
  const stamp=button('도름이 찍기',()=>restart('dormi'));
  const reset=button('모래산 만들기',()=>restart('mound'));
  const smooth=button('평평하게',()=>restart('clear'));
  const undo=button('한 번 되돌리기',()=>{
    if(!history.length)return;
    ({field,ornaments,form}=history.pop());
    report('한 번 되돌렸어요.');
    draw();
  });
  actions.append(stamp,undo,reset,smooth);
  note('누르고 밀면 모래가 움직여요. 도름이 틀로 꾹 찍고 조개와 조약돌로 꾸며도 좋아요.');
  function switchTool(i){
    tool=i;
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    radius.querySelector('select').disabled=tool>1;
    report(i<2?(i?'긁어서 골을 파요.':'같은 곳에 꾹꾹 쌓으면 높아져요.'):'놓을 자리를 눌러요. 손을 떼기 전까지 옮길 수 있어요.');
  }
  function snapshot() {
    history.push({field:field.slice(),ornaments:ornaments.slice(),form});
    if(history.length>16)history.shift();
  }
  function restart(shape) {
    snapshot();
    field=shape==='dormi'?stampModel.slice():sandForm(shape);ornaments=[];form=shape;
    switchTool(shape==='dormi'?2:0);
    report(shape==='dormi'?'꼬불머리까지 쏙! 조개를 올려 볼까요?':shape==='clear'?'모래밭을 고르게 다졌어요.':'새 모래산을 만들었어요.');
    draw();pop(board);
  }
  function draw() {
    shadeSand(field,pixels.data);
    sand.putImageData(pixels,0,0);
    c.fillStyle='#f4d093';c.fillRect(0,0,canvas.width,canvas.height);
    c.drawImage(shoreline,0,sea-shoreline.height*scale,canvas.width,shoreline.height*scale);
    c.drawImage(surface,0,sea,canvas.width,canvas.height-sea);
    shore(c,p);
    for(const {x,y,kind,angle} of ornaments){
      p.at(x,y,angle,1.16,()=>{
        p.oval(5,14,kind===5?19:28,kind===5?10:16,'#85462136');
        ornament(p,kind);
      });
    }
    undo.disabled=!history.length;
    save.hidden=!history.length||(!ornaments.length&&!field.some(h=>h>0));
  }
  function stroke(from,to,start) {
    if(start)snapshot();
    if(tool>1){
      if(start&&ornaments.length===60)ornaments.shift();
      const i=start?ornaments.length:Math.max(0,ornaments.length-1);
      ornaments[i]={...to,kind:tool,angle:Math.sin(i*9)*.46};
      if(start)report(tools[tool]+' 장식을 올렸어요. 지금까지 '+ornaments.length+'개예요.');
    }else{
      const map=({x,y})=>({x:x/scale,y:(y-sea)/scale});
      sculpt(field,map(from),map(to),size,tool===0?1:-1);
      if(start)report(tool?'모래가 움푹 들어갔어요.':'모래를 한 삽 더 얹었어요.');
    }
    draw();
  }
  direct(ui,{left:36,right:864,top:228,bottom:canvas.height-38,stroke},'모래밭');
  save.textContent='모래조각 간직하기';
  save.onclick=()=>{
    if(save.hidden)return;
    const image=canvas.toDataURL('image/png');
    ctx.finish({id:'sand-'+imageKey(image),title:form==='dormi'?'모래로 만든 도름이':'조개 해변의 모래조각',image});
  };
  switchTool(0);draw();
}

export function mountCoast(root,ctx) {
  if(ctx.mode==='sand')return withPortraits(root,ctx,[0],poses=>mountSand(boardUI(root,ctx.mode),ctx,poses));
  return withPortraits(root,ctx,[1,2,3,6],poses=>mountShadow(boardUI(root,ctx.mode),ctx,direct,poses));
}
