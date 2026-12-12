import {koreaDay} from './play-model.js';
import {photos} from './editions.js';
import {editionPicker} from './editions-picker.js';

const stickers=['없음','하트','별','꽃','왕관','리본','새싹','초승달','물결','도토리','눈송이','음표'];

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
  if(id===6)stamp('M0 30Q-8 3 -16 2Q-39 6 -39 -24Q-11 -26 0 -8Q8 -38 42 -34Q42 3 11 4L10 30Z','#7ec85e');
  if(id===7)stamp('M1 -41A40 40 0 1 0 39 12A36 36 0 0 1 1 -41Z','#ffdb73');
  if(id===8)stamp('M-42 -14Q-21 -34 0 -14T42 -14V16Q21 36 0 16T-42 16Z','#49bce3');
  if(id===9){
    stamp('M-29 -12Q-32 29 0 39Q32 28 29 -12Z','#edac49');
    stamp('M-35 -11Q-32 -33 -7 -33L-5 -43H6L7 -33Q34 -31 36 -11Z','#a7603a');
  }
  if(id===10){
    for(let i=0;i<6;i++){
      stamp('M0 0L0 -38M-10 -25L0 -15L10 -25','#ffffff');
      c.rotate(Math.PI/3);
    }
    dot(0,0,8,'#7bccf5');
  }
  if(id===11)stamp('M-11 7V-36Q12 -20 31 -22Q36 -4 3 -10V21C1 45 -45 42 -36 17Q-29 5 -11 7Z','#9779dc');
  c.restore();
}

function paintSheet(canvas,theme,frame,images,marks,day){
  const c=canvas.getContext('2d');
  const {color:paper,ink}=photos[frame];
  c.fillStyle=paper;c.fillRect(0,0,900,988);
  c.save();c.lineWidth=4;c.strokeStyle=ink;c.globalAlpha=.6;
  c.setLineDash([[3,15],[15,10],[23,7,5,7]][theme%3]);
  c.beginPath();c.roundRect(15,15,870,958,22);c.stroke();c.restore();
  c.fillStyle=ink;
  c.textBaseline='middle';c.textAlign='left';c.font='44px Jua, Pretendard, sans-serif';
  c.fillText(photos[theme].title,123,915,457);
  c.save();c.translate(78,915);c.scale(.72,.72);
  sticker(c,photos[theme].marks[0],0,0);c.restore();
  c.textAlign='right';c.font='bold 26px Pretendard,sans-serif';
  c.fillText(day,856,915);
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

export function photoDraft(index,album){
  const template=photos[index];
  // Draw from the fixed scene IDs, independent of season or personal photos.
  const picks=template.scenes.map(id=>album.findIndex(a=>typeof a.image==='function'&&a.id===id));
  if(picks.some(i=>i<0))throw Error('Missing photo scene');
  return {picks,marks:template.marks.slice(),film:index,current:0};
}

export function mountStrip(ui,ctx,album,photoCount){
  const {board,actions,canvas,button,group,inputs,report,save,load,grid,pop}=ui;
  let theme=editionPicker(inputs,'특별한 사진',photos,ctx.initialCollectible,switchTheme);
  const drafts=new Map();
  let {film,current,picks,marks}=photoDraft(theme,album);
  let version=0,ready=false;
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
  const frame=ui.choose('테두리',photos.map(f=>f.title),film,i=>{film=i;print();}).querySelector('select');
  const label=ui.choose('꾸밈 스티커',stickers,0,i=>{marks[current]=i;print();});
  const picker=label.querySelector('select');
  actions.append(button('다음 컷과 바꾸기',()=>{
    const next=(current+1)%4;
    for(const a of [picks,marks])[a[next],a[current]]=[a[current],a[next]];
    current=next;
    refresh();print();
  }));
  save.hidden=false;save.disabled=true;
  ui.note('위에서 고른 주제가 수집돼요. 테두리와 스티커는 마음대로 바꿔요. '+(photoCount?'내 사진은 사진 목록 맨 앞에 있어요.':'사진관에서 만든 액자도 한 컷에 담을 수 있어요.'));
  function switchTheme(index){
    drafts.set(theme,{film,current,picks,marks});
    theme=index;
    ({film,current,picks,marks}=drafts.get(theme)??photoDraft(theme,album));
    frame.selectedIndex=film;
    refresh();print();
  }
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
      paintSheet(canvas,theme,film,list,marks,date);
      ready=true;save.disabled=false;
      pop(board);
      refresh();
    } catch {
      if(request===version&&!ctx.signal.aborted)report('사진을 불러오지 못했어요. 다른 그림을 골라 주세요.');
    }
  }
  save.onclick=()=>{
    const {id,title}=photos[theme];
    if(ready)ctx.finish({id,collectible:id,title:title+' 네 컷',image:canvas.toDataURL('image/png')});
  };
  refresh();print();
}
