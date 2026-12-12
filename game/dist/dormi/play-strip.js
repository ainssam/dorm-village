import {koreaDay} from './play-model.js';

const films=[
  ['peach','살구빛','#ffdbbc','#974a3a'],
  ['mint','초록 정원','#c4e5cc','#365e54'],
  ['night','별 헤는 밤','#424b76','#fff2c9'],
  ['lilac','라일락','#e4dbf2','#655075']
];
const stickers=['없음','하트','별','꽃','왕관','리본'];

function sticker(c,id,x,y){
  if(!id)return;
  c.save();
  c.translate(x,y);c.rotate(.23);
  c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#fffdf4';
  const stamp=(d,color)=>{
    const path=new Path2D(d);
    c.fillStyle=color;c.fill(path);c.stroke(path);
  };
  const dot=(x,y,r,color)=>{
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  };
  if(id===1)stamp('M0 35 C-94 -23 -25 -55 0 -24 C28 -56 94 -23 0 35Z','#ef786f');
  if(id===2)stamp('M0 -42 L13 -14 L42 -11 L21 9 L26 39 L0 25 L-26 39 L-21 9 L-42 -11 L-13 -14Z','#f9bd42');
  if(id===3){
    for(let i=0;i<6;i++){
      dot(0,24,18,'#fffdf4');c.rotate(Math.PI/3);
    }
    dot(0,0,17,'#f5b448');
    dot(-4,-4,6,'#ffde7b');
  }
  if(id===4)stamp('M-34 28 L-42 -29 L-19 -10 L0 -37 L19 -10 L42 -29 L34 28Z','#ffcc61');
  if(id===5){
    stamp('M0 -4 L-22 43 L-26 28 L-39 33 L-14 -6 L16 -6 L36 30 L21 28 L19 45Z','#d76976');
    stamp('M0 7 Q-51 46 -49 0 Q-50 -51 0 -11 Q50 -51 49 0 Q49 46 0 7Z','#fb8d94');
    dot(0,-3,12,'#c96072');
  }
  c.restore();
}

function paintSheet(canvas,frame,images,marks,day){
  const c=canvas.getContext('2d');
  const [,,paper,ink]=films[frame];
  c.fillStyle=paper;c.fillRect(0,0,900,988);
  c.fillStyle=ink;
  c.textBaseline='middle';c.textAlign='left';c.font='44px Jua, Pretendard, sans-serif';
  c.fillText('도름이의 하루',44,913);
  c.textAlign='right';c.font='bold 26px Pretendard,sans-serif';
  c.fillText(day,856,915);
  c.fillStyle=ink;
  for(let x=40;x<870;x+=24){
    c.beginPath();c.arc(x,960,3,0,Math.PI*2);c.fill();
  }
  images.forEach((image,i)=>{
    const x=32+(i%2)*424,y=32+Math.floor(i/2)*424;
    c.save();
    c.beginPath();c.roundRect(x,y,412,412,18);
    c.fillStyle='#fff8ec';c.fill();c.clip();
    const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
    const fit=412/Math.max(w,h);
    // Keep every face in group photos, even in 4:3 or landscape originals.
    c.drawImage(image,x+(412-w*fit)/2,y+(412-h*fit)/2,w*fit,h*fit);
    c.restore();
    sticker(c,marks[i],x+367,y+371);
  });
}

export function mountStrip(ui,ctx,album,photoCount){
  const {board,actions,canvas,button,group,inputs,report,save,load,grid,pop}=ui;
  let film=0,current=0,version=0,ready=false;
  const picks=[0,1,2,3],marks=[0,0,0,0];
  const date=new Date(koreaDay()*86400000).toISOString().slice(0,10).replaceAll('-',' · ');
  canvas.width=900;canvas.height=988;
  group.style.inset='3.24% 3.56% 12.15%';
  group.style.gap='1.44%';
  const slots=grid(2,2,i=>{current=i;refresh();});
  const slotPicker=document.createElement('div');
  slotPicker.className='dp-strip-slots';
  const slotButtons=slots.map((_,i)=>button((i+1)+'컷',()=>{current=i;refresh();}));
  slotPicker.append(...slotButtons);
  const images=document.createElement('div');
  images.className='dp-album';
  images.setAttribute('role','group');
  images.setAttribute('aria-label','사진과 그림 고르기');
  const choices=album.map(({image,title},i)=>{
    const b=button('',()=>{
      picks[current]=i;
      current=(current+1)%4;
      refresh();print();
    });
    b.setAttribute('aria-label',title);
    b.title=title;
    const thumb=document.createElement(typeof image==='function'?'canvas':'img');
    if(typeof image==='function'){
      thumb.width=thumb.height=116;
      thumb.setAttribute('aria-hidden','true');
      load(image).then(pic=>{
        if(!ctx.signal.aborted)thumb.getContext('2d').drawImage(pic,0,0,116,116);
      }).catch(()=>{thumb.replaceWith(document.createTextNode(title));});
    }else{
      thumb.alt='';thumb.loading='lazy';thumb.src=image;
    }
    b.append(thumb);
    return b;
  });
  images.append(...choices);
  inputs.append(slotPicker,images);
  ui.choose('테두리',films.map(f=>f[1]),0,i=>{film=i;print();});
  const label=ui.choose('꾸밈 스티커',stickers,0,i=>{marks[current]=i;print();});
  const picker=label.querySelector('select');
  actions.append(button('다음 컷과 바꾸기',()=>{
    const next=(current+1)%4;
    for(const a of [picks,marks])[a[next],a[current]]=[a[current],a[next]];
    current=next;
    refresh();print();
  }));
  save.hidden=false;save.disabled=true;
  ui.note('꾸밀 칸을 누르고 그림이나 사진을 골라요. '+(photoCount?'내 사진첩의 사진이 맨 앞에 있어요.':'사진관에서 사진을 액자로 만들면 여기에 함께 담겨요.'));
  function refresh() {
    for(const [i,b] of choices.entries())b.setAttribute('aria-pressed',picks[current]===i);
    slots.forEach((slot,i)=>{
      slot.setAttribute('aria-pressed',current===i);
      slot.setAttribute('aria-label',(i+1)+'컷 · '+album[picks[i]].title+' · 스티커 '+stickers[marks[i]]);
      slotButtons[i].setAttribute('aria-pressed',current===i);
    });
    picker.selectedIndex=marks[current];
    report((current+1)+'컷 · '+album[picks[current]].title);
  }
  async function print() {
    const request=++version;
    ready=false; save.disabled=true;
    try {
      const list=await Promise.all(picks.map(i=>load(album[i].image)));
      if(ctx.signal.aborted||request!==version)return;
      paintSheet(canvas,film,list,marks,date);
      ready=true;save.disabled=false;
      pop(board);
      refresh();
    } catch {
      if(request===version&&!ctx.signal.aborted)report('사진을 불러오지 못했어요. 다른 그림을 골라 주세요.');
    }
  }
  save.onclick=()=>{
    if(ready) ctx.finish({id:'strip-'+films[film][0],title:films[film][1]+' 네 컷',image:canvas.toDataURL('image/png')});
  };
  refresh();print();
}
