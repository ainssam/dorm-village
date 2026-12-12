// A small height field keeps free-form strokes inexpensive on touch devices.
// Height and surface lighting stay separate so a new stroke can recast shadows.
export const sandWidth=300, sandHeight=236;
const limit=(x,low,high)=>Math.max(low,Math.min(high,x));
const ellipsoid=(x,y,w,h,a)=>a*Math.max(0,1-x*x/(w*w)-y*y/(h*h))**.62;

function dab(field,x,y,radius,strength) {
  const left=limit(Math.floor(x-radius),0,sandWidth-1),right=limit(Math.ceil(x+radius),0,sandWidth-1);
  const top=limit(Math.floor(y-radius),0,sandHeight-1),bottom=limit(Math.ceil(y+radius),0,sandHeight-1);
  for(let v=top;v<=bottom;v++) for(let u=left;u<=right;u++){
    const profile=1-((x-u)**2+(y-v)**2)/(radius*radius);
    if(profile<=0)continue;
    const i=v*sandWidth+u;
    const rise=strength*profile*profile;
    field[i]=limit(field[i]+rise,0,42);
  }
}

// Resample a fast swipe into overlapping dabs, even when frames are dropped.
export function sculpt(field,from,to,radius,direction) {
  if(![from.x,from.y,to.x,to.y,radius].every(Number.isFinite)||radius<=0)return;
  const dist=Math.hypot(to.x-from.x,to.y-from.y);
  const steps=Math.min(120,Math.max(1,Math.ceil(dist/(radius*.36))));
  const amount=dist===0?8:Math.min(4,7*dist/(steps*radius));
  for(let j=1;j<=steps;j++){
    const x=from.x+(to.x-from.x)*j/steps,y=from.y+(to.y-from.y)*j/steps;
    dab(field,x,y,radius,amount*(direction===1?1:-1));
  }
}

export function sandForm(form='mound') {
  const field=new Float32Array(sandWidth*sandHeight);
  if(form==='mound'){
    for(let v=0;v<sandHeight;v++)for(let u=0;u<sandWidth;u++){
      const x=u-150,y=v-122,i=v*sandWidth+u;
      const edge=x+4*Math.sin(y*.11)+2*Math.cos(y*.3);
      const base=y-8+3*Math.cos(edge*.15);
      field[i]=ellipsoid(edge,base,96,64,26)*(1+.07*Math.sin(x*.1)+.03*Math.cos(y*.18));
    }
  }
  return field;
}

// Cast the actual painted face and tummy whorl into the sand. A two-pass
// distance transform rounds the edge of every island in the alpha mask.
// Surface pigment becomes an engraved mark, never baked-in image colour.
export function castPortrait(rgba) {
  const w=sandWidth,n=sandWidth*sandHeight;
  if(rgba.length!==n*4)throw new RangeError('Unexpected sand stamp dimensions');
  const dist=new Float32Array(n);
  for(let i=0;i<n;i++){
    if(i<w||i>=n-w||i%w===0||i%w===w-1||rgba[4*i+3]<112)continue;
    dist[i]=Math.min(dist[i-1]+1,dist[i-w]+1,dist[i-w-1]+1.414,dist[i-w+1]+1.414);
  }
  const field=new Float32Array(n);
  for(let i=n-w-2;i>w;i--){
    if(!dist[i])continue;
    const d=dist[i]=Math.min(dist[i],dist[i+1]+1,dist[i+w]+1,dist[i+w+1]+1.414,dist[i+w-1]+1.414);
    const value=.24*rgba[4*i]+.62*rgba[4*i+1]+.14*rgba[4*i+2];
    const round=32*(1-Math.exp(-d/23));
    const print=limit((211-value)/158,0,1);
    // Short ridges such as the curl stay above the shore when engraved.
    field[i]=round-print*Math.min(7.5,.33*round);
  }
  for(let pass=0;pass<2;pass++){
    const last=field.slice();
    for(let i=w+1;i<n-w-1;i++)field[i]=(last[i]*4+last[i-1]+last[i+1]+last[i-w]+last[i+w])/8;
  }
  return field;
}

// Finite differences estimate the local normal. Projecting the nearby crest
// into a pixel on its right adds a small, soft self-shadow below steep edges.
export function shadeSand(field,pixels) {
  let noise=29;
  for(let y=0;y<sandHeight;y++){
    let horizon=0;
    for(let x=0;x<sandWidth;x++){
      const i=y*sandWidth+x,h=field[i];
      const sx=((x?field[i-1]:h)-(x===sandWidth-1?h:field[i+1]))*.5;
      const sy=((y?field[i-sandWidth]:h)-(y===sandHeight-1?h:field[i+sandWidth]))*.5;
      const light=(.8-.54*sx-.72*sy)/Math.sqrt(1+sx*sx+sy*sy);
      horizon=Math.max(h,horizon-1.25);
      noise=(Math.imul(noise,1664525)+1013904223)>>>0;
      const grit=(noise/4294967296-.5)*17;
      const tone=grit+(light-.8)*68+Math.min(h,20)*.4-Math.min(horizon-h,8)*3.6;
      pixels[i*4]=244+tone*.82;
      pixels[i*4+1]=208+tone;
      pixels[i*4+2]=147+tone*.94;
      pixels[i*4+3]=255;
    }
  }
}
