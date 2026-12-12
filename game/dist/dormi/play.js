import {scenes} from './art-scenes.js';
import {painting,withPortraits} from './play-images.js';
import {paper,renderHunt} from './play-garden.js';
import {places, hunt, huntWidth, huntHeight, imageKey, koreaDay} from './play-model.js';
import {mountPuzzle} from './play-puzzle.js';
import {mountStrip} from './play-strip.js';

const newNode=(type,className,text)=>{
  const el=document.createElement(type);
  if(className)el.className=className;
  if(text)el.textContent=text;
  return el;
};

export function boardUI(root,mode) {
  const host=newNode('div','dp-play dp-'+mode+'-play');
  const left=newNode('div','dp-paper');
  const board=newNode('div','dp-board');
  const canvas=newNode('canvas');
  canvas.setAttribute('aria-hidden','true');
  const actions=newNode('div','dp-actions');
  const panel=newNode('div','dp-tools');
  const under=newNode('div','dp-under');
  const status=newNode('span');
  under.setAttribute('role','status');
  under.append(status);
  const inputs=newNode('div','dp-inputs');
  const group=newNode('div','dp-grid');
  const button=(label,action)=>{
    const b=newNode('button','',label);
    b.type='button';b.onclick=action;
    return b;
  };
  const save=button(mode==='strip'?'네 컷 간직하기':'보물책에 간직하기');
  save.className='dt-primary dp-save'; save.hidden=true;
  const choose=(label,names,initial,onPick)=>{
    const line=newNode('label','dp-choose');
    const right=newNode('span');
    const sel=newNode('select');
    sel.setAttribute('aria-label',label);
    names.forEach((name,i)=>{
      const option=newNode('option','',name);
      option.value=i; sel.append(option);
    });
    sel.selectedIndex=initial;
    sel.onchange=()=>onPick(sel.selectedIndex);
    right.append(label,sel);line.append(right);inputs.append(line);
    return line;
  };
  function grid(cols,rows,onPick) {
    group.replaceChildren();
    if(!cols||!rows)return [];
    group.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';
    group.style.gridTemplateRows='repeat('+rows+',minmax(0,1fr))';
    const cells=Array.from({length:cols*rows},(_,i)=>{
      const cell=button('',e=>{
        // Puzzle pointer capture handles clicks and drops together.
        if(mode!=='puzzle'||e.detail===0)onPick(i);
      });
      cell.className='dp-cell';cell.dataset.spot=i;
      cell.onkeydown=e=>{
        if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
        e.preventDefault();e.stopPropagation();
        const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key];
        for(let j=i+step;j>=0&&j<cells.length;j+=step){
          if(!cells[j].disabled){cells[j].focus();break;}
        }
      };
      group.append(cell);
      return cell;
    });
    return cells;
  }
  function pop(el) {
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      el.animate?.([{transform:'scale(.97)'},{transform:'scale(1.014)'},{transform:'scale(1)'}],{duration:320,easing:'ease-out'});
    }
  }
  const images=new Map();
  function load(src) {
    if(typeof src==='function') {
      if(!images.has(src))images.set(src,src().catch(e=>{images.delete(src);throw e;}));
      return images.get(src);
    }
    if(!images.has(src)){
      const pic=new Image();
      images.set(src,new Promise((resolve,reject)=>{
        pic.onload=()=>resolve(pic);
        pic.onerror=()=>{images.delete(src);reject(new Error('Cannot open image'));};
        pic.src=src;
      }));
    }
    return images.get(src);
  }
  board.append(canvas,group);
  left.append(board,under);
  panel.append(inputs,actions,save);
  host.append(left,panel);
  root.replaceChildren(host);
  return {host,board,canvas,group,actions,status,inputs,choose,button,save,grid,pop,load,
    note:text=>panel.append(newNode('p','dp-tip',text)),
    report:text=>{status.textContent=text;}
  };
}

function mountFind(ui,ctx,poses) {
  const {board,canvas,grid,group,choose,actions,button,report,save,pop}=ui;
  const today=koreaDay();
  const first=today%places.length;
  let place=first, round=0, page, hint=-1, found=new Set();
  canvas.width=paper.width;canvas.height=paper.height;
  group.style.inset=[paper.top/paper.height, paper.left/paper.width,
    (paper.height-paper.top-huntHeight*paper.h)/paper.height, paper.left/paper.width]
    .map(n=>n*100+'%').join(' ');
  choose('그림책 펼치기',places.map((p,i)=>p.title+(first===i?' · 오늘':'')),first,i=>open(i,0));
  const tally=newNode('div','dp-tally');
  ui.inputs.append(tally);
  const clue=button('숨은 곳 힌트',()=>{
    const spot=page.hidden.find(i=>!found.has(i));
    if(spot===undefined)return;
    hint=spot;
    report(position(spot)+'을 살펴봐요.');
    paint();
  });
  const replay=button('다른 곳에 숨기',()=>open(place,round+1));
  actions.append(clue,replay);
  ui.note('도름이를 세 번 찾아 눌러요. 매일 한국 시간 자정에 첫 그림과 숨는 곳이 바뀌어요.');
  const position=i=>(Math.floor(i/huntWidth)+1)+'줄 '+(i%huntWidth+1)+'칸';
  const cells=grid(huntWidth,huntHeight,find);
  function paint(){
    cells.forEach((cell,i)=>{
      cell.setAttribute('aria-label',position(i)+(found.has(i)?' · 찾았어요':hint===i?' · 힌트':cell.dataset.searched?' · 살펴본 곳':' 살펴보기'));
      cell.disabled=found.has(i)||found.size===3;
    });
    renderHunt(canvas,place,page,found,hint,round%2===1,poses);
    const symbols=Array.from({length:3},(_,i)=>{
      const token=newNode('i',i<found.size?'dp-success':'',i<found.size?'':'?');
      token.setAttribute('aria-hidden','true');
      return token;
    });
    tally.replaceChildren(...symbols,newNode('b','',found.size+' / 3'));
    clue.disabled=found.size===3;
    save.hidden=found.size!==3;
  }
  function open(next,attempt) {
    place=next;round=attempt;
    page=hunt(today,place,round);
    hint=-1;found.clear();
    for(const cell of cells){delete cell.dataset.searched;cell.classList.remove('dp-found');}
    paint();
    report(round%2===1?'더 작게 숨었어요. 꼬불머리 아래의 눈을 찾아요.':places[place].clue);
    replay.textContent=round%2===1?'크게 다시 숨기':'작게 다시 숨기';
  }
  function find(i) {
    if(!page.hidden.includes(i)){
      cells[i].dataset.searched='true';
      cells[i].setAttribute('aria-label',position(i)+' · 살펴본 곳');
      report(['여긴 텅 비었어요. 다른 곳도 볼까요?','쉿! 어디선가 웃는 소리가 들려요.','하얀 얼굴 위에 꼬불머리가 있어요.'][i%3]);
      return;
    }
    found.add(i);hint=-1;
    const tokens=['앗, 들켰다! 두 곳이 더 남았어요.','또 찾았어요! 이제 하나 남았어요.','세 곳 모두 찾았어요! 다음엔 어디에 숨을까요?'];
    report(tokens[found.size-1]);
    paint();
    const cell=cells[i];
    cell.classList.remove('dp-found');
    void cell.offsetWidth;
    cell.classList.add('dp-found');
    if(found.size===3) {pop(board);save.focus({preventScroll:true});}
    else if(!document.activeElement||document.activeElement===document.body||document.activeElement.disabled) (cells.find((el,k)=>!el.disabled&&k>i)??cells.find(el=>!el.disabled))?.focus({preventScroll:true});
  }
  save.onclick=()=>{
    if(found.size===3)ctx.finish({id:'find-'+places[place].id,title:places[place].title+'에서 찾은 도름이',image:canvas.toDataURL('image/png')});
  };
  open(first,0);
}

export function mountPlay(root,ctx){
  if(ctx.mode==='find')return withPortraits(root,ctx,[0,1,3,5],poses=>mountFind(boardUI(root,ctx.mode),ctx,poses));
  const ui=boardUI(root,ctx.mode);
  const fromBook=(ctx.mode==='puzzle'?scenes.slice(0,20):scenes).map(({id,title})=>({id,title,image:painting(id)}));
  const season=fromBook.findIndex(scene=>scene.id===ctx.initialScene);
  if(season>0)fromBook.unshift(...fromBook.splice(season,1));
  // Deliberately exclude remote links and arbitrary SVG from the personal album.
  const personal=(items,label)=>(items??[]).filter(a=>a&&typeof a.image==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(a.image))
    .map(a=>({get id(){return 'my-'+imageKey(a.image);},image:a.image,title:label+' · '+String(a.title||'도름이').slice(0,54)}));
  const photos=personal(ctx.photos,'사진');
  const works=personal(ctx.works,'작품');
  if(ctx.mode==='puzzle'){
    const list=[...fromBook,...photos,...works];
    const start=ctx.initialWork?.image ? list.findIndex(a=>a.image===ctx.initialWork.image) : -1;
    if(start>0)list.unshift(...list.splice(start,1));
    return mountPuzzle(ui,ctx,list);
  }
  if(ctx.mode==='strip')return mountStrip(ui,ctx,[...photos,...fromBook,...works],photos.length);
}
