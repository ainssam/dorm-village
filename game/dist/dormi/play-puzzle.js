import {mixPieces, puzzleSizes, swapPieces} from './play-model.js';

// Neighbours use the same shoulder and opposite tab depth on each shared edge.
function outline(c, tile, n) {
  const x=tile%n, y=Math.floor(tile/n);
  c.beginPath(); c.moveTo(0,0);
  c.save();
  const sign=(x+y)%2 ? .14 : -.14;
  for (const depth of [y?sign:0, x+1<n?-sign:0, y+1<n?sign:0, x?-sign:0]) {
    if(depth) {
      c.lineTo(.4,0);
      c.bezierCurveTo(.51,0,.28,depth,.5,depth);
      c.bezierCurveTo(.72,depth,.49,0,.6,0);
    }
    c.lineTo(1,0);
    c.translate(1,0); c.rotate(Math.PI/2);
  }
  c.restore(); c.closePath();
}

export function mountPuzzle(ui,ctx,album) {
  const {board,canvas,actions,choose,button,status,report,save,grid,load,pop}=ui;
  choose('조각 수',puzzleSizes.map(n=>n*n+'조각'),0,i=>start(puzzleSizes[i]));
  const source=choose('퍼즐 그림',album.map(a=>a.title),0,selectImage);
  const reference=button('완성 그림',()=>{
    if(!img||done) return;
    peek=!peek;
    picked=target=-1;
    report(peek?'그림을 기억한 뒤 조각으로 돌아가요.':'두 조각을 골라 위치를 바꿔요.');
    draw();
  });
  const hint=button('한 조각 힌트',()=>{
    if(!img||done)return;
    peek=false;
    if(picked<0) picked=tiles.findIndex((v,i)=>v!==i);
    target=tiles[picked];
    report('노란 조각을 초록색 '+position(target)+'에 놓아요.');
    draw();
  });
  const again=button('다시 섞기',()=>start(n));
  const labels=button('조각 번호',()=>{
    numbers=!numbers;
    labels.setAttribute('aria-pressed',numbers);
    report(numbers?'왼쪽 위부터 오른쪽으로 차례로 번호를 붙였어요.':'조각 번호를 가렸어요.');
    draw();
  });
  labels.setAttribute('aria-pressed',false);
  actions.append(reference,hint,labels,again);
  ui.note('조각을 끌거나 두 칸을 차례로 눌러 바꿔요. 자리를 찾은 조각은 붙어 있어요.');
  const count=document.createElement('b');
  count.className='dp-count';
  status.before(count);
  let numbers=false, n=2, img=null, tiles=[], cells=[], picked=-1, target=-1, drag=null, peek=false, done=false, serial=0;
  const position=i=>(Math.floor(i/n)+1)+'줄 '+(i%n+1)+'칸';
  const c=canvas.getContext('2d');
  canvas.width=canvas.height=840;
  const preview=document.createElement('canvas');
  preview.width=preview.height=840;
  const pen=preview.getContext('2d');
  const albumPreview=document.createElement('canvas');
  albumPreview.className='dp-swatch';
  albumPreview.width=albumPreview.height=128;
  albumPreview.setAttribute('aria-label','맞출 그림');
  source.prepend(albumPreview);
  function drawTile(tile, slot, x, y, move=false) {
    const side=840/n, fixed=tile===slot;
    const scale=fixed?1:move ? .86 : .755;
    c.save();
    c.translate(x,y); c.scale(side*scale,side*scale); c.translate(-.5,-.5);
    outline(c,tile,n);
    if(!fixed){
      c.shadowColor='#77422466'; c.shadowOffsetY=move?8:4; c.shadowBlur=move?14:5;
      c.fillStyle='white'; c.fill();
      c.shadowColor='transparent';
    }
    c.clip();
    c.drawImage(preview,-tile%n,-Math.floor(tile/n),n,n);
    c.strokeStyle=fixed?'#fffff5bf':'#fffdf2';
    c.lineWidth=(fixed?3:8)/side;
    c.stroke();
    c.restore();
  }
  function draw() {
    if (!img) return;
    const side=840/n;
    reference.setAttribute('aria-pressed',peek);
    reference.textContent=peek?'조각으로 돌아가기':'완성 그림';
    const fixed=tiles.filter((v,i)=>v===i).length;
    count.textContent=fixed+' / '+tiles.length+'조각';
    c.clearRect(0,0,840,840);
    c.fillStyle='#eddbba'; c.fillRect(0,0,840,840);
    cells.forEach((el,i)=>{
      const v=tiles[i];
      el.setAttribute('aria-label', position(i)+(v===i?' · 제자리':peek?' · 미리 보기':' · '+position(v)+'에 놓을 조각'));
      el.setAttribute('aria-pressed',i===picked);
      el.classList.toggle('dp-target',i===target);
      const label=numbers&&!done&&v!==i&&!drag?.started?String((peek?i:v)+1):'';
      if(el.textContent!==label)el.textContent=label;
      el.classList.toggle('dp-hover',i===drag?.over);
      el.disabled=done||peek||i===v;
      if(!done&&!peek&&v!==i&&(!drag?.started||drag.slot!==i)){
        drawTile(v,i,(i%n+.5)*side,(Math.floor(i/n)+.5)*side);
      }
    });
    if(done||peek) c.drawImage(preview,0,0);
    else {
      tiles.forEach((v,i)=>{
        if(v===i) drawTile(v,i,(i%n+.5)*side,(Math.floor(i/n)+.5)*side);
      });
      if(drag?.started) {
        const rect=canvas.getBoundingClientRect();
        drawTile(tiles[drag.slot],drag.slot,(drag.x-rect.left)*840/rect.width,(drag.y-rect.top)*840/rect.height,true);
      }
    }
    reference.disabled=hint.disabled=labels.disabled=done;
    save.hidden=!done;
  }
  function start(next) {
    n=next;
    picked=target=-1; drag=null; done=peek=false;
    save.hidden=true;
    if(!img)return;
    tiles=mixPieces(n);
    cells=grid(n,n,selectTile);
    report('모서리부터 맞춰 볼까요?');
    draw();
  }
  async function selectImage(i) {
    const request=++serial;
    done=false; img=null; drag=null;
    save.hidden=true;
    grid(0,0);
    reference.disabled=hint.disabled=labels.disabled=again.disabled=true;
    count.textContent='';
    c.clearRect(0,0,840,840);
    const entry=album[i];
    albumPreview.getContext('2d').clearRect(0,0,128,128);
    report('그림을 꺼내고 있어요.');
    try {
      const photo=await load(entry.image);
      if(request!==serial||ctx.signal.aborted)return;
      // Preserve an entire rectangular photo. Soft colour fills the margins.
      const w=photo.naturalWidth||photo.width,h=photo.naturalHeight||photo.height;
      const fit=840/Math.max(w,h);
      pen.fillStyle='#fff5dc';pen.fillRect(0,0,840,840);
      if(w!==h){
        pen.save();pen.globalAlpha=.4;
        pen.drawImage(photo,0,0,840,840);
        pen.restore();
      }
      pen.drawImage(photo,(840-w*fit)/2,(840-h*fit)/2,w*fit,h*fit);
      albumPreview.getContext('2d').drawImage(preview,0,0,128,128);
      img=entry;
      again.disabled=false;
      start(n);
    } catch {
      if(request===serial&&!ctx.signal.aborted)report('그림을 못 찾았어요. 다른 그림을 골라 주세요.');
    }
  }
  function selectTile(i) {
    if(!img||done||peek||cells[i]?.disabled||drag)return;
    if(picked===-1||i===picked) {
      picked=i===picked?-1:i;target=-1;
      report(picked<0?'다른 조각을 골라 봐요.':'어느 칸으로 옮길까요?');
      draw();
      return;
    }
    const a=picked;
    tiles=swapPieces(tiles,a,i);
    picked=target=-1;
    done=tiles.every((v,k)=>v===k);
    draw();
    if(done){
      report('짜잔! 조각을 모두 맞췄어요.');
      pop(board);
      save.focus({preventScroll:true});
    } else if(tiles[a]===a||tiles[i]===i){
      report('쏙, 제자리를 찾았어요!');
      pop(cells[tiles[i]===i?i:a]);
      if(!document.activeElement||document.activeElement===document.body||document.activeElement.disabled) cells.find(cell=>!cell.disabled)?.focus({preventScroll:true});
    } else report('두 조각의 자리를 바꿨어요.');
  }
  save.onclick=()=>{
    if(done)ctx.finish({id:'puzzle-'+img.id+'-'+tiles.length,title:img.title+' · '+tiles.length+'조각',image:preview.toDataURL('image/png')});
  };
  const hit=(x,y)=>{
    const r=canvas.getBoundingClientRect();
    if(x<r.left||x>=r.right||y<r.top||y>=r.bottom)return -1;
    return Math.floor((x-r.left)*n/r.width)+n*Math.floor((y-r.top)*n/r.height);
  };
  board.classList.add('dp-puzzle');
  board.addEventListener('pointerdown', e=>{
    if(!e.isPrimary||e.button!==0||drag||done||peek||!img)return;
    const slot=hit(e.clientX,e.clientY);
    if(slot<0||cells[slot].disabled)return;
    drag={slot,id:e.pointerId,x:e.clientX,y:e.clientY,started:false,over:-1};
    board.setPointerCapture(e.pointerId);
  });
  board.addEventListener('pointermove', e=>{
    if(drag?.id!==e.pointerId)return;
    if(!drag.started&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
    drag.started=true;drag.x=e.clientX;drag.y=e.clientY;
    picked=drag.slot;
    if(target!==tiles[picked])target=-1;
    const over=hit(drag.x,drag.y);
    drag.over=over!==picked&&over>=0&&!cells[over].disabled?over:-1;
    draw();
  });
  board.addEventListener('pointerup', e=>{
    if(drag?.id!==e.pointerId)return;
    const {slot,started}=drag;
    drag=null;
    if(!started) {selectTile(slot);return;}
    const next=hit(e.clientX,e.clientY);
    if(next>=0&&next!==slot&&!cells[next].disabled)selectTile(next);
    else {picked=target=-1;draw();}
  });
  board.addEventListener('lostpointercapture',e=>{
    if(drag?.id===e.pointerId) {drag=null;picked=target=-1;draw();}
  });
  selectImage(0);
}
