import {loadDormi} from './pictures.js';
import {createPaper} from './art.js';

const dyes=[['딸기','#f98b97'],['살구','#f6ac71'],['레몬','#ffd56a'],['숲','#8bba7f'],['민트','#70c3ae'],['하늘','#8dc6ea'],['남색','#5472a8'],['라벤더','#baa6f2']];
const labels=['옷','머리 장식','표정','옷감 색','배경'];
export const outfitLabels=[
 ['멜빵','항해사','꽃무늬','잠옷','줄무늬'],
 ['리본','꽃핀','새싹','왕관','베레모'],
 ['미소','활짝','윙크','인사','새근'],
 dyes.map(d=>d[0]),['꽃밭','무대','별밤']
];
export const outfitPoses=[0,3,5,1,2];
const cream='#fff9de',gold='#ffd371',rose='#f88490';
function gradient(c,x,y,X,Y,...colors){
 const g=c.createLinearGradient(x,y,X,Y);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
 return g;
}
function blob(c,x,y,w,h,fill){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
}
function shadow(c,n){
 c.shadowColor='#45274a44';c.shadowOffsetY=n*.55;c.shadowBlur=n;
}
function stamp(c,d,fill){
 const shape=new Path2D(d);
 c.fillStyle=fill;c.fill(shape);
 c.shadowColor='transparent';c.strokeStyle='#fffefa88';c.lineWidth=1.8;c.stroke(shape);
 return shape;
}
function flower(c,x,y,r,fill){
 c.save();c.translate(x,y);c.scale(r,r);
 for(let i=0;i<6;i++){
  c.rotate(Math.PI/3);
  blob(c,0,-.58,.39,.52,gradient(c,0,-1,0,.1,cream,fill,fill));
 }
 blob(c,0,0,.43,.43,gold);
 c.restore();
}
function ribbon(c,x,y,r,color){
 c.save();c.translate(x,y);c.scale(r,r);c.rotate(.32);shadow(c,7);
 stamp(c,'M-5 0C-47 -45 -55 -24 -47 10Q-45 38 0 3Q51 39 50 0Q54 -39 7 -6Z',gradient(c,0,-28,0,32,cream,color,color,'#c26475'));
 shadow(c,4);blob(c,1,0,11,12,gradient(c,-10,-5,10,5,color,cream,color));c.restore();
}
function hat(c,id,color){
 c.save();shadow(c,8);
 if(id===0)ribbon(c,286,135,1.1,color);
 if(id===1){
  flower(c,164,127,30,rose);
  flower(c,133,155,19,color);
 }
 if(id===2){
  c.translate(165,121);c.rotate(-.12);c.scale(.87,.87);
  stamp(c,'M0 0Q-69 1 -83 -56Q-20 -58 0 0Q3 -67 48 -68Q67 -19 0 0Z',gradient(c,7,-58,0,4,'#c1e78b','#72b664'));
 }
 if(id===3){
  c.translate(145,112);c.rotate(-.52);
  stamp(c,'M-33 30L-54 -28L-20 -6L-5 -52L20 -12L59 -37L37 21Q1 14 -33 30Z',gradient(c,-20,-27,20,39,'#f6bf4c',cream,'#efab32'));
  for(const [x,y] of [[-54,-28],[-5,-52],[59,-37]])blob(c,x,y,7,7,gold);
  blob(c,0,-3,9,12,rose);
 }
 if(id===4){
  c.translate(292,130);c.rotate(.63);c.scale(.81,.81);
  blob(c,-6,-37,10,20,color);
  stamp(c,'M-78 8C-114 -39 19 -68 72 -19Q100 3 68 25Q-7 4 -78 8Z',gradient(c,-68,-46,6,32,cream,color,color,'#735481'));
  stamp(c,'M-78 5Q5 -16 68 19L59 29Q-13 -3 -72 19Z',cream);
  flower(c,42,-9,13,rose);
 }
 c.restore();
}

// Registered against the 440px portrait tiles. Place the fabric beneath the
// original embroidered spiral instead of painting a second emblem on top.
export function restoreSpiral(source,layer){
 for(let i=0;i<source.length;i+=4){
  if(source[i+2]-source[i]<12||source[i]>150)continue;
  layer[i]=source[i];layer[i+1]=source[i+1];layer[i+2]=source[i+2];layer[i+3]=source[i+3];
 }
}
function dress(c,pose,top,color){
 const original=c.getImageData(152,243,136,119);
 c.save();
 // The character's torso shifts slightly as it waves or leans in.
 c.translate([218,224,224,211,220][pose],[250,241,249,244,251][pose]);
 const garment=top===0?'M-83 -5L-60 3L-56 17H56L60 3L83 -5L86 72Q80 98 0 111Q-76 103 -88 76Z':
 'M-88 -18Q0 21 88 -18Q99 45 90 73Q72 113 0 112Q-75 112 -90 73Q-99 39 -88 -18Z';
 const silhouette=new Path2D(garment);
 c.clip(silhouette);
 c.globalCompositeOperation='multiply';c.fillStyle=color;c.fill(silhouette);
 c.globalCompositeOperation='source-atop';
 c.fillStyle=gradient(c,-96,0,96,0,'#51303f44','#ffffff18','#ffffff3d','#ffffff00','#51303f44');c.fill(silhouette);
 if(top===0){
  c.save();c.strokeStyle=cream;c.setLineDash([3,3]);c.lineWidth=5;c.stroke(silhouette);c.restore();
  for(const x of [-72,72]){blob(c,x,17,9,9,'#91613c');blob(c,x,15,8,8,gold);}
 }else if(top===1){
  stamp(c,'M-92 -20L-70 40L-11 -3Q0 13 13 -3L68 40L95 -18Z',cream);
  ribbon(c,67,33,.42,rose);
 }else if(top===2){
  for(const x of [-72,72])for(let i=0;i<3;i++)flower(c,x,8+i*34,12,cream);
 }else if(top===3){
  stamp(c,'M-90 -18Q-69 31 -14 2H14Q75 26 90 -18Z',cream);
  for(const x of [-67,67])for(let i=0;i<3;i++){
   blob(c,x,29+i*25,7,7,cream);blob(c,x+3,28+i*25,5,6,color);
  }
 }else{
  for(let y=18;y<118;y+=23){
   c.strokeStyle=cream;c.lineWidth=9;
   c.stroke(new Path2D('M-99 '+y+'q90 29 197 0'));
  }
 }
 c.restore();
 const decorated=c.getImageData(152,243,136,119);
 restoreSpiral(original.data,decorated.data);
 c.putImageData(decorated,152,243);
}
function backdrop(c,room){
 const tones=[['#addff0','#fef4da','#c6e48e'],['#ffbeb0','#ffebcb','#f5c099'],['#313977','#846daa','#d6c2fa']][room];
 c.fillStyle=gradient(c,0,0,0,800,...tones);c.fillRect(0,0,800,800);
 c.save();
 if(room===0){
  shadow(c,14);blob(c,661,113,76,76,gradient(c,645,52,645,200,cream,gold));
  blob(c,401,784,712,233,gradient(c,0,523,0,715,'#dcebab','#9acf8d'));
  for(const [x,y,r] of [[55,579,55],[161,657,36],[725,684,55],[679,575,30],[784,554,32],[14,766,47]])flower(c,x,y,r,y%2?rose:cream);
 }else if(room===1){
  for(let i=0;i<6;i++)blob(c,70+i*134,-51,91,155,gradient(c,0,0,0,105,'#ee8f92','#ffaa9a'));
  for(let i=0;i<9;i++)blob(c,31+i*91,78,18,18,cream);
  stamp(c,'M-10 0Q290 203 13 554H-10ZM810 0Q510 203 789 554H810Z',gradient(c,0,100,0,490,'#db6a80','#ffa7a7'));
 }else{
  stamp(c,'M665 48C588 147 686 224 751 139C741 248 559 226 584 116Q598 65 665 48Z',gold);
  for(let i=0;i<55;i++)blob(c,(i*311)%792,(i*163)%724,1+i%5,1+i%5,cream);
 }
 c.restore();
 c.save();
 c.translate(400,713);c.scale(1,.21);
 const shade=c.createRadialGradient(0,0,28,0,0,240);
 shade.addColorStop(0,'#4c304c4a');shade.addColorStop(1,'#4c304c00');
 blob(c,0,0,240,240,shade);c.restore();
}
const sprites=new Map();
function paint(canvas,selection){
 const [top,accessory,pose,dye,room]=selection;
 const color=dyes[dye][1],picture=sprites.get(outfitPoses[pose]);
 const layer=document.createElement('canvas');
 layer.width=layer.height=440;
 const subject=layer.getContext('2d',{willReadFrequently:true});
 subject.drawImage(picture,0,0);
 dress(subject,pose,top,color);
 hat(subject,accessory,color);
 const c=canvas.getContext('2d');
 backdrop(c,room);
 c.drawImage(layer,42,48,716,716);
}

export function mountOutfit(root,ctx){
 const ui=createPaper(root,ctx,'da-outfit');
 if(!ui)return;
 const {signal,notify,board,controls,listen,palette,save,cleanup}=ui;
 let selected=[0,1,2,5,0];
 board.tabIndex=-1;
 board.setAttribute('role','img');
 controls.innerHTML=outfitLabels.map((options,i)=>`<div class="da-look">
 <div class="da-look-label">${labels[i]}</div>
 <div aria-label="${labels[i]}" role="group" class="${i===3?'da-inks':'da-row'}">${i===3?'':options.map((name)=>'<button type="button">'+name+'</button>').join('')}</div></div>`).join('')
 +'<div class="da-row"><button data-mix>어울리는 옷</button><button class="dt-primary da-save">사진 찍기</button></div>';
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=800;board.append(canvas);
 const choices=Array.from(controls.querySelectorAll('[role=group]'));
 const dye=palette(choices[3],dyes,c=>{if(c!==selected[3]){selected[3]=c;render();}});
 function render(){
  if(!signal.aborted&&board.dataset.ready)paint(board.firstElementChild,selected);
  board.setAttribute('aria-label','도름이 · '+selected.map((id,i)=>outfitLabels[i][id]).join(', '));
  dye(selected[3]);
  choices.forEach((group,i)=>Array.from(group.children).forEach((button,j)=>button.setAttribute('aria-pressed',String(j===selected[i]))));
 }
 choices.forEach((group,i)=>{
  if(i===3)return;
  Array.from(group.children).forEach((button,j)=>listen(button,'click',()=>{selected[i]=j;render();}));
 });
 const ideas=[[1,4,0,6,0],[2,2,1,0,0],[3,3,4,7,2],[4,0,3,4,1],[0,1,2,5,0]];
 let sample=0;
 listen(controls.querySelector('[data-mix]'),'click',()=>{
  if(String(ideas[sample])===String(selected))sample=(sample+1)%ideas.length;
  selected=[...ideas[sample]];
  sample=(sample+1)%ideas.length;
  render();
 });
 const end=controls.querySelector('.da-save');
 listen(end,'click',()=>save('outfit-'+selected.join('-'),outfitLabels[0][selected[0]]+' 도름이 · '+outfitLabels[4][selected[4]],board.firstElementChild,end));
 render();
 const open=async()=>{
  end.disabled=true;notify('옷장을 여는 중이에요.');
  try{
   await Promise.all(outfitPoses.filter(i=>!sprites.has(i)).map(async i=>sprites.set(i,await loadDormi(i))));
   if(signal.aborted)return;
   board.dataset.ready='outfit';end.disabled=false;
   render();notify('');
  }catch{
   if(signal.aborted)return;
   notify('도름이를 불러오지 못했어요.');
   const retry=document.createElement('button');retry.textContent='다시 열기';
   controls.append(retry);listen(retry,'click',()=>{retry.remove();open();});
  }
 };
 open();
 return cleanup;
}
