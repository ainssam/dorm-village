import {cardColors,differencePair,imageURI,dance,painting,memoryBoard,moods,notes,seasons,sheet,songs} from './parlor-cards.js';

import {loadScene,loadDormi} from './pictures.js';

function button(label,listener){
 const el=document.createElement('button');
 el.type='button';el.textContent=label;el.onclick=listener;
 return el;
}

export function createParlor(root,ctx){
 const host=document.createElement('div');
 host.className='parlor parlor-'+ctx.mode;
 host.innerHTML=`<div class="parlor-options"></div><div class="parlor-msg" role="status"></div>
  <div class="parlor-game"></div><div class="parlor-actions"></div>`;
 root.replaceChildren(host);
 const [options,message,game,actions]=host.children;
 const say=text=>{message.textContent=text;};
 const save=button('보물책에 간직하기',async()=>{
  if(!prize||save.disabled)return;
  const earned=prize;
  save.disabled=true;
  try{
   const img=new Image();
   img.src=imageURI(earned.svg);
   await img.decode();
   if(ctx.signal.aborted||earned!==prize)return;
   const paper=document.createElement('canvas');
   paper.width=img.naturalWidth;paper.height=img.naturalHeight;
   paper.getContext('2d').drawImage(img,0,0);
   await ctx.finish({id:earned.id,title:earned.title,image:paper.toDataURL('image/png')});
  }catch{if(earned===prize)say('그림을 담지 못했어요. 다시 눌러 주세요.');}
  finally{save.disabled=false;}
 });
 let prize=null;
 save.hidden=true;save.className='dt-primary';
 actions.append(save);
 const reset=()=>{save.hidden=true;prize=null;};
 function finish(id,title,svg){
  prize={id,title,svg};
  save.hidden=false;
 }
 function choice(items,value,pick){
  const group=items.map(([key,label])=>{
   const b=button(label,()=>{
    if(b.getAttribute('aria-pressed')==='true')return;
    for(const other of group)other.setAttribute('aria-pressed',String(other===b));
    pick(key);
   });
   b.setAttribute('aria-pressed',String(key===value));return b;
  });
  options.append(...group);
 }
 return {ctx,options,game,actions,say,choice,finish,reset};
}

// Load only the sprite cells needed for the selected game. Returning a
// synchronous disposer keeps late image decodes out of subsequent book pages.
export function withPoses(ui,indices,mount){
 let closed=false,cleanup;
 const stop=()=>{if(closed)return;closed=true;cleanup?.();};
 ui.ctx.signal.addEventListener('abort',stop,{once:true});
 async function load(){
  ui.actions.querySelector('.parlor-reload')?.remove();
  ui.say('도름이 그림을 펼치고 있어요…');
  let pairs;
  try{
   pairs=await Promise.all(indices.map(async i=>[i,(await loadDormi(i)).toDataURL('image/webp',.95)]));
  }catch{
   if(closed)return;
   ui.say('그림을 불러오지 못했어요.');
   const retry=button('다시 열기',load);
   retry.className='parlor-reload';ui.actions.append(retry);
   return;
  }
  if(!closed)cleanup=mount({...ui,poses:Object.fromEntries(pairs)});
 }
 void load();
 return stop;
}
export function mountParlor(root,ctx){
 const ui=createParlor(root,ctx);
 if(ctx.mode==='compare')return compare(ui);
 return ctx.mode==='memory'?withPoses(ui,moods.map((_,i)=>i),memory):withPoses(ui,[0,...dance],rhythm);
}

function memory({ctx,poses,game,actions,say,choice,reset,finish}){
 let pairs=6,board,buttons,timeout;
 function paint(){
  buttons.forEach((b,i)=>{
   const up=board.visible(i),found=board.found.has(i),mood=board.cards[i];
   b.dataset.card=found?'found':up?'open':'back';
   b.setAttribute('aria-label',(i+1)+'번 '+(up?moods[mood]+(found?' 짝 완성':''):'카드'));
   b.setAttribute('aria-disabled',String(found));
   b.firstElementChild.hidden=!up;
   b.lastElementChild.hidden=up;
  });
 }
 function choose(i){
  const result=board.choose(i);
  if(result==='skip')return;
  clearTimeout(timeout);paint();
  const mood=moods[board.cards[i]];
  if(result==='peek')say(mood+' 도름이예요. 짝을 찾아요!');
  if(result==='miss'){
   say('다른 표정이에요. 위치를 기억해요.');
   timeout=setTimeout(()=>{board.hideMiss();paint();say('다시 두 장을 뒤집어 보세요.');},1100);
  }
  if(result==='pair')say('둘 다 '+mood+'!  '+board.found.size/2+' / '+pairs+'쌍을 찾았어요.');
  if(result==='done'){
   say(board.turns+'번 만에 '+pairs+'쌍 완성! 도름이 표정 모음이 생겼어요.');
   const faces=[...new Set(board.cards)],cols=pairs===8?4:3,w=cols*200,h=Math.ceil(pairs/cols)*200;
   finish('memory-'+pairs,'도름이의 '+pairs+'가지 표정',sheet(w,h,`<rect width="100%" height="100%" fill="#fff3d8"/>`+
    faces.map((m,k)=>`<g transform="translate(${k%cols*200+8} ${Math.floor(k/cols)*200+8})"><rect width="184" height="184" rx="44" fill="${cardColors[m]}"/>${painting(poses[m],1,1,182)}</g>`).join('')));
  }
 }
 function start(n){
  clearTimeout(timeout);reset();pairs=n;
  board=memoryBoard(n);
  game.style.setProperty('--pairs-cols',n===3?3:4);
  buttons=board.cards.map((m,i)=>{
   const b=button('',()=>choose(i));
   b.style.setProperty('--card',cardColors[m]);
   b.innerHTML=`<span aria-hidden="true"><img src="${poses[m]}" alt="" draggable="false"></span><span aria-hidden="true">${i+1}</span>`;
   return b;
  });
  game.replaceChildren(...buttons);
  paint();say('두 장씩 뒤집어 같은 표정 '+pairs+'쌍을 찾아요.');
 }
 choice([3,6,8].map(n=>[n,n+'쌍']),pairs,start);
 actions.append(button('다시 섞기',()=>start(pairs)));
 start(pairs);
 const stop=()=>clearTimeout(timeout);
 ctx.signal.addEventListener('abort',stop,{once:true});
 return stop;
}

function compare({ctx,game,actions,say,choice,reset,finish}){
 let season=Object.hasOwn(seasons,ctx.initialScene)?ctx.initialScene:'spring';
 const hint=button('힌트 보기',()=>{
  if(!pair)return;
  const remaining=pair.targets.find((_,i)=>!found.has(i));
  if(remaining)say('힌트 · '+remaining[4]);
 });
 const found=new Set();
 let pair,frames;
 function mark(i){
  if(i<0){say('두 그림을 조금 더 살펴볼까요?');return;}
  if(found.has(i)){say('여기는 이미 찾은 곳이에요.');return;}
  found.add(i);
  const [x,y]=pair.targets[i];
  for(const frame of frames){
   const ring=document.createElement('span');
   ring.className='parlor-ring';ring.style.left=x/8+'%';ring.style.top=y/8+'%';
   ring.setAttribute('aria-hidden','true');frame.append(ring);
  }
  if(found.size===pair.targets.length){
   hint.disabled=true;
   say('네 곳 모두 찾았어요! '+pair.title+' 그림을 간직할 수 있어요.');
   finish('compare-'+season,'도름이와 '+pair.title+' 찾기',pair.pictures[1]);
  }else say(pair.targets[i][4]+' 발견!  '+found.size+' / 4');
 }
 let revision=0;
 async function start(key){
  const current=++revision;
  reset();found.clear();hint.disabled=true;season=key;
  game.replaceChildren();say('두 그림을 나란히 펼치고 있어요…');
  try{
   const paper=await loadScene(season);
   if(ctx.signal.aborted||current!==revision)return;
   pair=differencePair(season,paper.toDataURL('image/jpeg',.96));
  }catch{
   if(ctx.signal.aborted||current!==revision)return;
   say('그림을 불러오지 못했어요.');
   game.append(button('다시 열기',()=>start(key)));return;
  }
  hint.disabled=false;
  frames=pair.pictures.map((svg,j)=>{
   const frame=document.createElement('div');
   frame.className='parlor-frame';
   const img=new Image();img.src=imageURI(svg);img.alt=pair.title+' 그림 '+(j+1);img.draggable=false;
   frame.append(img);
   const cells=Array.from({length:16},(_,k)=>{
    const col=k%4,row=Math.floor(k/4);
    const b=button('',e=>{
     // Arrow keys choose a picture region. A finger can also hit its
     // boundary, particularly when the decoration overlaps two cells.
     if(found.size===4)return;
     let index=-1;
     if(e.detail){
      const r=frame.getBoundingClientRect();
      index=pair.targets.findIndex(([x,y])=>Math.hypot((e.clientX-r.left)*800/r.width-x,(e.clientY-r.top)*800/r.height-y)<=88);
     }
     if(!e.detail)index=pair.targets.findIndex(([x,y])=>Math.floor(x/200)===col&&Math.floor(y/200)===row);
     mark(index);
    });
    b.setAttribute('aria-label',(j+1)+'번 그림 '+(row+1)+'행 '+(col+1)+'열');
    b.tabIndex=k===0?0:-1;
    b.onkeydown=e=>{
     const step={ArrowUp:-4,ArrowDown:4,ArrowLeft:-1,ArrowRight:1}[e.key];
     if(!step)return;
     e.preventDefault();
     if((step===1&&col===3)||(step===-1&&!col)||!cells[k+step])return;
     b.tabIndex=-1;cells[k+step].tabIndex=0;cells[k+step].focus();
    };
    return b;
   });
   frame.append(...cells);return frame;
  });
  game.replaceChildren(...frames);say('서로 다른 네 곳을 어느 쪽 그림에서든 눌러 보세요.');
 }
 choice(Object.entries(seasons).map(([k,[t]])=>[k,t]),season,start);
 actions.append(hint);
 start(season);
}

function rhythm({ctx,poses,game,actions,say,choice,reset,finish}){
 let current=0,cursor=0,phase='ready',sound=!!ctx.audio?.snapshot?.().enabled;
 let audio=null,serial=0;
 const timers=new Set(),sources=new Set();
 function later(fn,ms){
  const token=setTimeout(()=>{timers.delete(token);if(!ctx.signal.aborted)fn();},ms);
  timers.add(token);
 }
 function stop(){
  serial++;
  for(const t of timers)clearTimeout(t);
  timers.clear();
  for(const s of sources)try{s.stop();}catch{}
  sources.clear();
  if(audio)ctx.audio.block('dormi-rhythm',false);
  audio=null;
 }
 const dancer=document.createElement('div');dancer.className='parlor-dancer';
 const score=document.createElement('div');score.className='parlor-score';
 const pads=document.createElement('div');pads.className='parlor-pads';
 const keys=notes.map((name,i)=>{
  const b=button(name,()=>press(i));
  b.style.setProperty('--pad',cardColors[i]);return b;
 });
 pads.append(...keys);game.append(dancer,score,pads);
 const play=button('연주 듣기',listen);
 const toggle=button('',()=>{
  sound=!sound;paintToggle();
  if(!sound){for(const s of sources)try{s.stop();}catch{}}
  if(phase==='listening'||phase==='answer')void listen();
 });
 function paintToggle(){toggle.textContent=sound?'음표 소리 끄기':'음표 소리 켜기';toggle.hidden=!ctx.audio;}
 paintToggle();
 actions.append(play,toggle);
 function tone(n){
  if(!audio||!sound)return;
  try{
   const {context:c,output}=audio,osc=c.createOscillator(),env=c.createGain(),now=c.currentTime;
   osc.frequency.value=[261.63,293.66,329.63,392][n];
   env.gain.setValueAtTime(0,now);
   env.gain.linearRampToValueAtTime(.18,now+.024);
   env.gain.exponentialRampToValueAtTime(.0001,now+.46);
   osc.connect(env);env.connect(output);
   sources.add(osc);
   osc.onended=()=>{osc.disconnect();env.disconnect();sources.delete(osc);};
   osc.start(now);osc.stop(now+.5);
  }catch{sound=false;paintToggle();}
 }
 function pose(n=-1){
  const sprite=new Image();
  sprite.alt='';sprite.draggable=false;sprite.src=poses[n===-1?0:dance[n]];
  dancer.replaceChildren(sprite);
  keys.forEach((b,i)=>b.classList.toggle('parlor-lit',n===i));
 }
 function setPhase(next){
  phase=next;
  play.disabled=phase==='listening';
  play.textContent=phase==='ready'?'연주 듣기':'다시 듣기';
  for(const b of keys)b.disabled=phase!=='answer';
 }
 function update(){
  score.replaceChildren(...songs[current].notes.map((n,i)=>{
   const s=document.createElement('span');s.textContent=i<cursor?notes[n]:'♪';
   if(i<cursor)s.style.background=cardColors[n];
   return s;
  }));
 }
 function start(index){
  stop();reset();current=index;cursor=0;setPhase('ready');pose();update();
  say('불이 들어오는 순서를 기억하고 같은 음을 눌러요.');
 }
 async function listen(){
  start(current);
  const id=serial,tune=songs[current].notes;
  setPhase('listening');
  say('도름이의 연주를 보고 들어요.');
  if(sound){
   let channel;
   try{channel=await ctx.audio.unlock();}catch{}
   if(ctx.signal.aborted||id!==serial)return;
   if(channel){audio=channel;ctx.audio.block('dormi-rhythm',true);}
   else{sound=false;paintToggle();say('소리 없이 빛나는 건반을 따라 해 봐요.');}
  }
  tune.forEach((n,i)=>{
   later(()=>{pose(n);tone(n);score.children[i].textContent=notes[n];},i*715+150);
   later(()=>{pose();score.children[i].textContent='♪';},i*715+715);
  });
  later(()=>{setPhase('answer');say('이제 내 차례! 천천히 따라 쳐요.');},tune.length*715+220);
 }
 function press(n){
  if(phase!=='answer')return;
  const song=songs[current];tone(n);pose(n);
  if(song.notes[cursor]!==n){
   say('다음은 '+notes[song.notes[cursor]]+'예요. 여기부터 이어 가요.');return;
  }
  cursor++;update();
  if(cursor!==song.notes.length){say(cursor+'개 성공! 다음 음은 뭘까요?');return;}
  setPhase('done');
  say('한 곡 완성! 도름이의 춤을 간직해요.');
  const width=song.notes.length*148;
  finish('rhythm-'+song.id,song.name+' 춤',sheet(width,200,
   song.notes.map((j,i)=>`<g transform="translate(${i*148} 0)"><rect width="148" height="200" fill="${cardColors[j]}"/><text x="74" y="34" font-size="26" text-anchor="middle" fill="#453b53">♪</text>${painting(poses[dance[j]],0,46,148)}</g>`).join('')));
  // Let the final note ring while releasing the backing music.
  if(audio)ctx.audio.block('dormi-rhythm',false);
 }
 const hidden=()=>{if(document.hidden&&phase==='listening')start(current);};
 document.addEventListener('visibilitychange',hidden,{signal:ctx.signal});
 ctx.signal.addEventListener('abort',stop,{once:true});
 choice(songs.map((song,i)=>[i,song.name]),current,start);start(current);
 return stop;
}
