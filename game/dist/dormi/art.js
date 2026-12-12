import {mountTrace} from './art-trace.js';

import {mountColor} from './art-paint.js';

export function createPaper(root,ctx,variant){
 const session=new AbortController();
 const cleanup=()=>session.abort();
 if(ctx.signal?.aborted)return null;
 ctx.signal?.addEventListener('abort',cleanup,{once:true});
 const listen=(node,name,fn)=>node.addEventListener(name,fn,{signal:session.signal});
 root.innerHTML=`<div class="da-art ${variant}"><div class="da-layout">
 <div class="da-board" role="application" tabindex="0"></div>
 <div class="da-controls"></div></div><div class="da-report" role="status"></div></div>`;
 const board=root.querySelector('.da-board'),controls=root.querySelector('.da-controls'),message=root.querySelector('.da-report');
 const notify=text=>{message.textContent=text;};
 function palette(host,inks,onPick){
  host.setAttribute('role','group');host.setAttribute('aria-label','그림 색');
  host.innerHTML=inks.map(([name,c])=>`<button type="button" title="${name}" aria-label="${name}" style="--da-color:${c}"><i></i></button>`).join('');
  function pick(index){
   Array.from(host.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)));
   onPick(index);
  }
  Array.from(host.children).forEach((button,i)=>listen(button,'click',()=>pick(i)));
  return pick;
 }

 function track(surface,move){
  let id;
  function step(ev,phase){
   const sheet=surface.querySelector('canvas.da-sheet');
   if(sheet){
    const rect=sheet.getBoundingClientRect();
    if(rect.width&&rect.height)move({x:(ev.clientX-rect.left)*sheet.width/rect.width,y:(ev.clientY-rect.top)*sheet.height/rect.height},phase,ev.target);
    return;
   }
   const pt=new DOMPoint(ev.clientX,ev.clientY);
   const svg=surface.querySelector('svg'),m=svg?.getScreenCTM();
   if(!m)return;
   const mapped=pt.matrixTransform(m.inverse());
   if(Number.isFinite(mapped.x)&&Number.isFinite(mapped.y))move(mapped,phase,ev.target);
  }
  listen(surface,'pointerdown',ev=>{
   if(id!==undefined||ev.button!==0||!ev.isPrimary)return;
   ev.preventDefault();
   id=ev.pointerId;
   surface.setPointerCapture(id);
   step(ev,'start');
  });
  listen(surface,'pointermove',ev=>{if(ev.pointerId===id)step(ev,'move');});
  const release=ev=>{
   if(ev.pointerId!==id)return;
   id=undefined;
   step(ev,'end');
  };
  for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(surface,name,release);
 }

 // Paint pages are native canvases. The other paper games supply inline vector primitives.
 let busy=false;
 async function save(id,title,artwork,button){
  if(busy)return;
  busy=true;
  button.disabled=true;
  try{
   if(artwork instanceof HTMLCanvasElement){
    if(!session.signal.aborted)await ctx.finish({id,title,image:artwork.toDataURL('image/png')});
    return;
   }
   const copy=artwork.cloneNode(true);
   for(const node of copy.querySelectorAll('.da-guides, [data-cursor]'))node.remove();
   const image=new Image();
   image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(copy));
   await image.decode();
   if(session.signal.aborted)return;
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=800;
   canvas.getContext('2d').drawImage(image,0,0);
   await ctx.finish({id,title,image:canvas.toDataURL('image/png')});
  }catch{
   if(!session.signal.aborted)notify('그림을 담지 못했어요. 여기 그대로 있으니 다시 완성해 보세요.');
  }finally{button.disabled=false;busy=false;}
 }
 return {board,controls,track,listen,save,palette,notify,cleanup,signal:session.signal};
}
export function mountArt(root,ctx){
 const trace=ctx.mode==='trace';
 const ui=createPaper(root,ctx,trace?'da-trace':'da-color');
 if(!ui)return;
 if(trace)mountTrace(ui);
 else mountColor(ui,ctx.initialScene);
 return ui.cleanup;
}
