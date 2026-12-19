import {loadScene} from '../dormi/pictures.js';

// Use the same local illustrations and typefaces as the treasure book. The
// preview and the optional download share one canvas, without any user data.
export async function printAward(card,number){
 const title='"Dormi Story Hand",sans-serif',letter='"Dormi Gentle Pen",sans-serif',plain='Pretendard,sans-serif';
 const canvas=document.createElement('canvas');
 canvas.width=1080;canvas.height=1350;
 const c=canvas.getContext('2d');
 const text=card.title+card.line1+card.line2+'별빛 학교 교장 곰 선생님 도름이 도름마을';
 const [scene]=await Promise.all([loadScene(card.picture),
  ...[title,letter,plain].map(font=>document.fonts.load('48px '+font,text).catch(()=>[]))]);
 function rect(x,y,w,h,r,fill,stroke,width=3){
  c.beginPath();c.roundRect(x,y,w,h,r);
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
 }
 function label(str,y,font,color,x=540,max=894){
  c.font=font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,max);
 }
 function star(x,y,r,color){
  c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+2,y-2,x+r,y);c.quadraticCurveTo(x+2,y+2,x,y+r);
  c.quadraticCurveTo(x-2,y+2,x-r,y);c.quadraticCurveTo(x-2,y-2,x,y-r);c.fillStyle=color;c.fill();
 }
 const {ink,paper}=card,brown='#563b2a',ivory='#fff9ea';
 rect(0,0,1080,1350,0,paper);
 c.globalAlpha=.27;
 for(let x=8;x<1080;x+=27)rect(x,0,13,1350,0,'#fff');
 for(let y=0;y<1350;y+=27)rect(0,y,1080,13,0,'#fff');
 c.globalAlpha=1;
 rect(40,40,1000,1270,78,ivory,ink,4);
 c.setLineDash([6,12]);rect(59,59,962,1232,61,null,'#c8aa79',3);c.setLineDash([]);
 label('도름마을    ✦    별빛 학교',120,'bold 35px '+plain,ink);
 rect(426,157,228,5,2,'#d9b87b');
 label(card.title,245,'96px '+title,brown);
 for(const x of [144,936]){
  star(x,424,42,'#eab545');star(x,694,26,ink);star(x,765,11,'#eab545');
  star(x<540?201:879,526,15,ink);
  for(let j=0;j<3;j++){
   const d=x<540?1:-1;
   c.save();c.translate(x+d*j*13,620-j*32);c.rotate((j%2?.9:-.9)*d);
   rect(-10,-22,20,44,10,'#97b78b');c.restore();
  }
 }
 c.save();
 c.beginPath();c.arc(540,570,262,0,Math.PI*2);c.clip();
 c.drawImage(scene,278,308,524,524);
 c.restore();
 c.beginPath();c.arc(540,570,272,0,Math.PI*2);c.lineWidth=6;c.strokeStyle='#dbb370';c.stroke();
 c.save();c.translate(764,757);c.rotate(.13);
 rect(-69,-64,138,128,26,'#fff3d7','#bc5340',5);rect(-60,-55,120,110,20,null,'#bc5340',2);
 label('별빛',-19,'45px '+title,'#b43c2a',0);
 label('학교',22,'45px '+title,'#b43c2a',0);c.restore();
 rect(384,850,312,82,41,paper);
 label('도 름 이',894,'56px '+title,ink);
 label(card.line1,998,'48px '+letter,brown);
 label(card.line2,1059,'48px '+letter,brown);
 c.setLineDash([7,10]);rect(210,1124,660,1,0,null,'#c9a97b',2);c.setLineDash([]);
 label('곰 교장선생님',1190,'57px '+title,ink);
 star(316,1181,18,'#d7a341');star(764,1181,18,'#d7a341');
 label('도름마을  '+String(number).padStart(2,'0')+'   ·   원작자 서아인',1246,'600 25px '+plain,'#82674c');
 return canvas;
}
