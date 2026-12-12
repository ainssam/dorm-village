import {scenes} from './art-scenes.js';

const crayons=[
 ['딸기','#ff8990'],['살구','#ffbc8e'],['개나리','#ffdb61'],['연두','#bcdf83'],
 ['민트','#7acbb5'],['하늘','#8edaff'],['라일락','#c7b6f3'],['벚꽃','#ffc5d6'],
 ['동백','#da4f64'],['귤','#f68844'],['모래','#f6ddba'],['숲','#419163'],
 ['바다','#287f9d'],['남색','#384377'],['밤색','#915743'],['하양','#ffffff']
];
const stamps={
 '별':'M0 -48L15 -17L51 -14L26 11L31 45L0 28L-33 45L-27 10L-51 -14L-16 -18Z',
 '하트':'M0 39C-89 -4 -26 -76 0 -35C26 -76 89 -4 0 39Z',
 '반짝이':'M0 -57Q4 -8 44 0Q4 8 0 57Q-4 8 -44 0Q-4 -8 0 -57Z'
};
const side=800;
const clamp=(v,hi)=>Math.min(hi,Math.max(0,Math.round(v)));

// Label closed regions once on the unmodified drawing. Contract the white paper
// a little before flood filling to bridge thin gaps in hand drawn boundaries,
// then restore the fringe up to the ink. Neighbouring areas never share paint.
export function labelInk(bytes,w,h,margin=Math.round(w/400)){
 const n=w*h;
 const labels=new Int32Array(n),queue=new Int32Array(n);
 const areas=[null];
 const dark=-1,rim=-2;
 for(let i=0;i<n;i++){
  const j=i*4;
  if(bytes[j]+2*bytes[j+1]+bytes[j+2]<800)labels[i]=dark;
 }
 // Separable dilation avoids an image-size × kernel-area allocation.
 if(margin>0){
  for(let i=0;i<n;i++)if(labels[i]===dark){
   const x=i%w;
   for(let j=i-Math.min(margin,x);j<=i+Math.min(margin,w-1-x);j++)if(labels[j]===0)labels[j]=rim;
  }
  for(let i=0;i<n;i++)if(labels[i]!==0)queue[i]=1;
  for(let i=0;i<n;i++)if(queue[i]){
   for(let j=i-margin*w;j<=i+margin*w;j+=w)if(labels[j]===0)labels[j]=rim;
  }
 }
 let head=0,tail=0;
 const expand=(wanted,i)=>{
  const id=labels[i],x=i%w;
  if(x&&labels[i-1]===wanted){labels[i-1]=id;queue[tail++]=i-1;}
  if(x<w-1&&labels[i+1]===wanted){labels[i+1]=id;queue[tail++]=i+1;}
  if(i>=w&&labels[i-w]===wanted){labels[i-w]=id;queue[tail++]=i-w;}
  if(i<n-w&&labels[i+w]===wanted){labels[i+w]=id;queue[tail++]=i+w;}
 };
 for(let i=0;i<n;i++)if(labels[i]===0){
  const id=areas.length;
  areas.push({id,count:0,start:0,first:i});
  queue[tail++]=i;labels[i]=id;
  while(head<tail)expand(0,queue[head++]);
 }
 // Only edge pixels are missing. Restore every reachable one by nearest region.
 head=0;
 while(head<tail)expand(rim,queue[head++]);
 for(let i=0;i<n;i++)if(labels[i]>0)areas[labels[i]].count++;
 let offset=0;
 for(let i=1;i<areas.length;i++){
  const area=areas[i];area.start=offset;area.cursor=offset;offset+=area.count;
 }
 for(let i=0;i<n;i++)if(labels[i]>0)queue[areas[labels[i]].cursor++]=i;
 const ordered=areas.slice(1).filter(a=>a.count>=25).sort((a,b)=>b.count-a.count);
 return {labels,w,h,areas,ordered,queue};
}

export function pickRegion(mask,px,py){
 const {labels,w,h,areas}=mask;
 const x=clamp(px,w-1),y=clamp(py,h-1);
 const centre=areas[labels[y*w+x]];
 if(centre?.count>=8)return centre;
 // A thumb landing exactly on the outline can use the nearest piece of paper.
 let best=20*20,near;
 for(let yy=Math.max(0,y-20);yy<=Math.min(h-1,y+20);yy++){
  for(let xx=Math.max(0,x-20);xx<=Math.min(w-1,x+20);xx++){
   const d=(xx-x)**2+(yy-y)**2;
   const area=areas[labels[yy*w+xx]];
   if(d<best&&area?.count>=8){best=d;near=area;}
  }
 }
 return near;
}

const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
// Multiply an underlying tint by the scanned line art to retain its paper texture.
function colorAt(base,out,k,c){
 out[k]=base[k]*c[0]/255;
 out[k+1]=base[k+1]*c[1]/255;
 out[k+2]=base[k+2]*c[2]/255;
}
export function flood(mask,base,out,id,color){
 const area=mask.areas[id];
 if(!area)return;
 const end=area.start+area.count;
 for(let j=area.start;j<end;j++)colorAt(base,out,mask.queue[j]*4,color);
}

// Paint a capsule for each pair of pen samples. Clip to the region the
// stroke started in and update only its dirty rectangle, even at high DPR.
export function shade(mask,base,out,id,color,a,b,radius=14){
 const {w,h,labels}=mask;
 const left=Math.max(0,Math.min(a.x,b.x)-radius),right=Math.min(w-1,Math.max(a.x,b.x)+radius);
 const top=Math.max(0,Math.min(a.y,b.y)-radius),bottom=Math.min(h-1,Math.max(a.y,b.y)+radius);
 const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy||1;
 for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
  const index=y*w+x;
  if(labels[index]!==id)continue;
  const t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/len));
  if((x-a.x-dx*t)**2+(y-a.y-dy*t)**2<=radius*radius)colorAt(base,out,index*4,color);
 }
 return [left,top,right-left+1,bottom-top+1];
}
function stamp(canvas,{shape,c,x,y}){
 canvas.save();
 canvas.translate(x,y);
 const sticker=new Path2D(stamps[shape]);
 canvas.fillStyle=c;canvas.strokeStyle='#fffcf4';canvas.lineWidth=9;canvas.lineJoin='round';
 canvas.stroke(sticker);canvas.fill(sticker);canvas.restore();
}
const makeCanvas=()=>{
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=side;
 return canvas;
};
const position=point=>({x:clamp(point.x,side-1),y:clamp(point.y,side-1)});

export function mountColor({signal,board,controls,track,listen,save,palette,notify},initialScene){
 controls.innerHTML=`
  <div class="da-selector"><button aria-label="이전 도안" data-prev>‹</button>
   <select aria-label="색칠 도안">${scenes.map(({id,title},i)=>`<option value="${id}">${i+1}. ${title}</option>`).join('')}</select>
   <button aria-label="다음 도안" data-next>›</button></div>
  <div class="da-tools da-row" role="group" aria-label="도구">
    <button data-tool="fill">채우기</button><button data-tool="brush">색연필</button><button data-tool="stamp">스티커</button>
  </div>
  <div class="da-stamps da-row">${Object.keys(stamps).map(key=>`<button aria-label="${key}" title="${key}"><span aria-hidden="true">${({별:"★",하트:"♥",반짝이:"✦"})[key]}</span></button>`).join('')}</div>
  <div class="da-inks"></div>
  <div class="da-row"><button data-undo>되돌리기</button><button data-redo>다시 하기</button><button data-reset>새 종이</button></div>
  <div class="da-row"><button data-example aria-pressed="false">예시 보기</button><button class="dt-primary da-save" disabled>그림 완성</button></div>
  <button data-retry hidden>도안 다시 열기</button><p class="da-coach"></p><small class="da-tip">그림에서 방향키로 칸을 고르고 Space로 색칠할 수 있어요.</small>`;
 const q=s=>controls.querySelector(s);
 const select=q('select'),undo=q('[data-undo]'),redo=q('[data-redo]'),reset=q('[data-reset]'),finish=q('.da-save'),example=q('[data-example]'),hint=q('.da-coach');
 const artwork=new Map();
 let scene,page,stroke=null,tool,color,shape,reference=false,region=-1;
 let mask,base,pixels,epoch=0,ready=false;
 const retry=q('[data-retry]'),sheet=makeCanvas(),overlay=makeCanvas();
 sheet.className='da-sheet';overlay.className='da-overlays';
 board.append(sheet,overlay);
 const image=sheet.getContext('2d',{willReadFrequently:true}),icons=overlay.getContext('2d');

 const tools=Array.from(controls.querySelectorAll('[data-tool]'));
 const picker=palette(q('.da-inks'),crayons,i=>{color=crayons[i][1];q('.da-stamps').style.setProperty('--sticker',color);});
 const shapes=Array.from(q('.da-stamps').children);
 function chooseShape(i){
  shape=Object.keys(stamps)[i];
  shapes.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
 }
 function chooseTool(key){
  tool=key;
  q('.da-stamps').hidden=tool!=='stamp';
  tools.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tool===tool)));
  hint.textContent=({fill:'색을 고르고 그림 속 빈칸을 톡 눌러요.',brush:'선 밖으로 나가도 괜찮아요. 처음 손댄 칸 안쪽만 칠해져요.',stamp:'모양과 색을 골라 원하는 자리에 붙여요.'})[tool];
 }
 function update(){
  undo.disabled=!page.edits.length;
  redo.disabled=!page.redos.length;
  reset.disabled=finish.disabled=page.edits.length===0||page.edits.at(-1).kind==='reset';
 }
 // Store compact edit commands per page. Discard the previous bitmap mask as
 // soon as a page turns; raw RGBA copies for twelve sheets would pin too much memory.
 function apply(edit){
  if(edit.kind==='stamp'){stamp(icons,edit);return;}
  if(edit.kind==='fill'){flood(mask,base,pixels.data,edit.id,edit.c);return;}
  for(let i=0;i<edit.points.length;i++){
   shade(mask,base,pixels.data,edit.id,edit.c,edit.points[Math.max(i-1,0)],edit.points[i]);
  }
 }
 function replay(){
  stroke=null;
  pixels.data.set(base);
  icons.clearRect(0,0,side,side);
  let start=page.edits.length;
  while(start&&page.edits[start-1].kind!=='reset')start--;
  for(let i=start;i<page.edits.length;i++)apply(page.edits[i]);
  image.putImageData(pixels,0,0);update();
 }
 function commit(edit){
  page.redos.length=0;page.edits.push(edit);
  if(edit.kind==='reset')return replay();
  apply(edit);
  if(edit.kind!=='stamp')image.putImageData(pixels,0,0);
  update();
 }
 async function pickScene(id){
  const token=++epoch;
  scene=scenes.find(s=>s.id===id)??scenes[0];
  select.value=scene.id;
  page=artwork.get(scene.id)??{edits:[],redos:[]};
  artwork.set(scene.id,page);
  stroke=mask=base=pixels=null;region=-1;
  reference=ready=false;
  board.setAttribute('aria-label',scene.title+' 색칠하기');
  board.classList.remove('da-example');
  board.removeAttribute('data-ready');
  board.setAttribute('aria-busy','true');
  retry.hidden=true;
  example.setAttribute('aria-pressed','false');example.textContent='예시 보기';
  finish.disabled=undo.disabled=redo.disabled=reset.disabled=example.disabled=true;
  image.clearRect(0,0,side,side);icons.clearRect(0,0,side,side);
  notify('색칠 도안을 열고 있어요.');
  try{
   const {loadScene}=await import('./pictures.js');
   if(token!==epoch||signal.aborted)return;
   const source=await loadScene(scene.id,true);
   if(token!==epoch||signal.aborted)return;
   image.fillStyle='white';image.fillRect(0,0,side,side);
   image.drawImage(source,0,0,side,side);
   pixels=image.getImageData(0,0,side,side);
   base=pixels.data.slice();
   mask=labelInk(base,side,side);
   if(!mask.ordered.length)throw Error('No paintable areas');
   replay();ready=true;example.disabled=false;
   board.dataset.ready=scene.id;
   notify('');
  }catch{
   if(token!==epoch||signal.aborted)return;
   retry.hidden=false;
   notify('도안을 열지 못했어요. 다른 그림을 고르거나 다시 열어 보세요.');
  }finally{
   if(token===epoch&&!signal.aborted)board.removeAttribute('aria-busy');
  }
 }
 async function showReference(){
  if(!ready)return;
  stroke=null;
  if(reference){
   reference=false;example.textContent='예시 보기';example.setAttribute('aria-pressed','false');
   board.classList.remove('da-example');notify('');replay();return;
  }
  const token=epoch;
  example.disabled=true;
  try{
   const {loadScene}=await import('./pictures.js');
   const source=await loadScene(scene.id);
   if(token!==epoch||signal.aborted)return;
   reference=true;
   stroke=null;
   icons.clearRect(0,0,side,side);image.drawImage(source,0,0,side,side);
   example.setAttribute('aria-pressed','true');example.textContent='그림으로 돌아가기';
   board.classList.add('da-example');
   finish.disabled=undo.disabled=redo.disabled=reset.disabled=true;
   notify('이렇게도 색칠할 수 있어요. 내 그림은 그대로 남아 있어요.');
  }catch{
   if(token===epoch&&!signal.aborted)notify('예시를 열 수 없어요. 내 그림은 그대로 남아 있어요.');
  }finally{
   if(token===epoch&&!signal.aborted)example.disabled=false;
  }
 }
 function clearCursor(){
  if(ready&&!reference&&region>=0)image.putImageData(pixels,0,0);
 }
 function move(raw,phase){
  if(!ready||reference)return;
  const point=position(raw);
  if(phase==='end'){stroke=null;return;}
  if(phase==='start'){
   clearCursor();region=-1;notify('');
   if(tool==='stamp'){commit({kind:'stamp',shape,c:color,...point});return;}
   const area=pickRegion(mask,point.x,point.y);
   if(!area){notify('윤곽선 안쪽 빈칸을 골라 보세요.');return;}
   if(tool==='fill'){
    commit({kind:'fill',id:area.id,c:rgb(color)});return;
   }
   stroke={kind:'brush',id:area.id,c:rgb(color),points:[point]};
   commit(stroke);return;
  }
  if(!stroke)return;
  const last=stroke.points.at(-1);
  if(Math.hypot(point.x-last.x,point.y-last.y)<2)return;
  stroke.points.push(point);
  const rect=shade(mask,base,pixels.data,stroke.id,stroke.c,last,point);
  image.putImageData(pixels,0,0,...rect);
 }
 function highlight(area){
  const copy=image.createImageData(side,side);copy.data.set(pixels.data);
  let sx=0,sy=0;
  for(let j=area.start;j<area.start+area.count;j++){
   const i=mask.queue[j];
   const value=(i%side+Math.floor(i/side))%23<11?[56,167,139]:[255,204,74];
   for(let k=0;k<3;k++)copy.data[4*i+k]=(copy.data[4*i+k]+value[k])/2;
   sx+=i%side;sy+=Math.floor(i/side);
  }
  image.putImageData(copy,0,0);
  return {x:sx/area.count,y:sy/area.count};
 }
 listen(board,'keydown',ev=>{
  if(!ready||reference||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Enter'].includes(ev.key))return;
  ev.preventDefault();ev.stopPropagation();stroke=null;
  const regions=mask.ordered;
  if(ev.key.startsWith('Arrow')){
   const dir=['ArrowRight','ArrowDown'].includes(ev.key)?1:-1;
   region=(region<0?(dir>0?0:regions.length-1):(region+dir+regions.length)%regions.length);
   highlight(regions[region]);notify((region+1)+' / '+regions.length+'번째 칸');
  }else{
   region=Math.max(0,region);
   const area=regions[region];
   if(tool==='stamp')commit({kind:'stamp',shape,c:color,...highlight(area)});
   else commit({kind:'fill',c:rgb(color),id:area.id});
   clearCursor();
   notify((region+1)+'번째 칸에 '+(tool==='stamp'?'스티커를 붙였어요.':'색을 칠했어요.'));
  }
 });
 listen(board,'blur',clearCursor);
 listen(q('[data-prev]'),'click',()=>pickScene(scenes[(select.selectedIndex+scenes.length-1)%scenes.length].id));
 listen(q('[data-next]'),'click',()=>pickScene(scenes[(select.selectedIndex+1)%scenes.length].id));
 listen(select,'change',()=>pickScene(select.value));
 listen(retry,'click',()=>pickScene(scene.id));
 listen(undo,'click',()=>{if(page.edits.length){page.redos.push(page.edits.pop());replay();}});
 listen(redo,'click',()=>{if(page.redos.length){page.edits.push(page.redos.pop());replay();}});
 listen(reset,'click',()=>commit({kind:'reset'}));
 listen(example,'click',showReference);
 listen(finish,'click',()=>{
  if(!ready||reference||!page.edits.length||page.edits.at(-1).kind==='reset')return;
  const final=makeCanvas(),ctx=final.getContext('2d');
  ctx.putImageData(pixels,0,0);ctx.drawImage(overlay,0,0);
  save('color-'+scene.id,scene.title,final,finish);
 });
 tools.forEach(button=>listen(button,'click',()=>chooseTool(button.dataset.tool)));
 shapes.forEach((button,i)=>listen(button,'click',()=>chooseShape(i)));
 track(board,move);
 chooseShape(1);picker(0);chooseTool('fill');pickScene(initialScene);
}
