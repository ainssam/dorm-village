// The character atlas has transparent margins. Trim them once per pose so
// hair, hands and feet sit inside the same stage in every activity.
import {loadDormi,loadScene} from './pictures.js';

export const painting=id=>()=>loadScene(id);

export function trimPortrait(source) {
  const w=source.width,h=source.height;
  const rgba=source.getContext('2d').getImageData(0,0,w,h).data;
  let x0=w,y0=h,x1=-1,y1=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(rgba[(y*w+x)*4+3]<64)continue;
    x0=Math.min(x0,x);x1=Math.max(x1,x);
    y0=Math.min(y0,y);y1=Math.max(y1,y);
  }
  if(x0>=x1||y0>=y1)throw new Error('Empty character picture');
  const image=document.createElement('canvas');
  const scale=Math.min(1,512/Math.max(x1-x0+1,y1-y0+1));
  image.width=Math.round((x1-x0+1)*scale);
  image.height=Math.round((y1-y0+1)*scale);
  const c=image.getContext('2d');
  c.imageSmoothingQuality='high';
  c.drawImage(source,x0,y0,x1-x0+1,y1-y0+1,0,0,image.width,image.height);
  return image;
}

// Preserve the aspect ratio and ground the feet at the requested baseline.
export function portrait(c,image,x,bottom,w,h) {
  const k=Math.min(w/image.width,h/image.height);
  c.drawImage(image,x-image.width*k/2,bottom-image.height*k,image.width*k,image.height*k);
}

// Register the cancellation function synchronously with the host, including
// while the atlas is downloading. A closed activity never updates the next one.
export function withPortraits(root,ctx,ids,start) {
  let disposed=false,cleanup;
  const inactive=()=>disposed||ctx.signal.aborted;
  async function begin(){
    if(inactive())return;
    root.textContent='도름이 그림을 꺼내고 있어요.';
    try {
      const poses=await Promise.all(ids.map(async i=>{
        if(typeof i==='string'){
          const guest=new Image();
          guest.src=new URL('../village/portraits/'+i+'.webp',import.meta.url).href;
          await guest.decode();
          return guest;
        }
        const pose=await loadDormi(i);
        if(!inactive())return trimPortrait(pose);
      }));
      if(!inactive())cleanup=start(poses);
    } catch {
      if(inactive())return;
      root.textContent='그림을 불러오지 못했어요. ';
      const retry=document.createElement('button');
      retry.type='button';retry.textContent='다시 불러오기';retry.onclick=begin;
      root.append(retry);
    }
  }
  begin();
  return ()=>{disposed=true;cleanup?.();};
}
