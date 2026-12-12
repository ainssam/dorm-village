import {loadScene} from './pictures.js';

// The two lines are hand-set, so even the narrowest preview keeps whole words.
const letters=[
 ['spring','나비의 안부','바람 공원','#ba6179','꽃밭에 앉은 나비가','네 안부를 물었어.'],
 ['summer','수박 한 조각','조개 해변','#318879','시원한 수박 한 쪽,','네 몫을 남겨 뒀어.'],
 ['autumn','도토리 우체통','북쪽 숲','#a25d39','가장 동그란 도토리를','너한테 주고 싶었어.'],
 ['winter','눈사람의 장갑','마을 광장','#477ca8','눈사람도 손이 시릴까?','내 장갑을 빌려줬어.'],
 ['baker','첫 빵 나오는 날','베이커리','#b56342','갓 구운 빵을 갈랐더니','작은 구름이 나왔어.'],
 ['space','달까지 한 걸음','천문대 섬','#595ca1','달에 발자국을 남겼어.','네 자리도 비워 뒀지.'],
 ['ride','한 바퀴 더','구름성 놀이섬','#bd5363','회전목마가 돌 때마다','네가 보여서 웃었어.'],
 ['sleep','꿈으로 가는 길','우리 집','#7860a3','베개 밑에 별 하나.','오늘도 잘 자.'],
 ['party','생일 초 하나','마을 광장','#bf546c','소원은 비밀이지만','너랑 함께하는 일이야.'],
 ['friends','소풍 사진 한 장','찰칵 사진관','#438154','사진 속 우리 좀 봐.','웃는 게 꼭 닮았어!'],
 ['studio','햇살 물감','미술실','#af6641','오늘의 햇살을 섞어','네가 좋아할 색을 냈어.'],
 ['library','우리의 책갈피','별숲 도서관','#796394','재미있는 장면에서','너를 기다리고 있어.'],
 ['rain','둘이 쓰는 우산','마을 광장','#467ca4','빗방울이 톡, 토독.','우산 밑이 음악실이야.'],
 ['boat','오리 선장님','선착장','#297d91','오리를 따라 노를 저어','네게 놀러 갈게.'],
 ['garden','고개를 든 해바라기','바람 공원','#9b6e25','물을 주고 돌아보니','꽃도 나를 보고 있어.'],
 ['camp','모닥불 옆자리','캠핑장','#b4533e','모닥불 옆 따뜻한 자리,','네 옆에 앉아도 될까?']
];
export const postcards=Object.freeze(letters.map(([scene,title,place,color,line1,line2],i)=>Object.freeze({
 id:'card-'+scene,scene,title,place,color,message:line1+' '+line2,lines:Object.freeze([line1,line2]),number:i+1
})));

const paper='#fff9ed',amber='#ffc456',rose='#ef7177',leaf='#54886b',sky='#82bfdc',cocoa='#754830';
function rect(c,x,y,w,h,r,fill){
 c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function oval(c,x,y,rx,ry,fill,rot=0){
 c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,Math.PI*2);c.fill();
}
function lettering(c,str,x,y,size,maxWidth,color){
 c.font=size+'px "Dormi Story Hand", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
 c.lineJoin='round';c.lineWidth=size*.024;c.strokeStyle=color;
 c.strokeText(str,x,y,maxWidth);c.fillText(str,x,y,maxWidth);
}
function petals(c,x,y,s){
 for(const sign of [-1,1])oval(c,x+sign*s*.68,y,s*.82,s*.38,leaf,-sign*.6);
}
// Each stamp has its own small souvenir from the place where it was sent.
function motif(c,{scene,color}){
 const patch=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d));};
 const bar=(x,y,w,h,col)=>rect(c,x,y,w,h,Math.min(w,h)/3,col);
 const star=(x,y,r)=>{c.save();c.translate(x,y);c.scale(r,r);patch('M0 -1 Q.21 -.16 1 0 Q.18 .17 0 1 Q-.18 .18 -1 0 Q-.2 -.14 0 -1',amber);c.restore();};
 const flower=(petal,heart)=>{
  for(let i=0;i<10;i++){c.rotate(Math.PI/5);oval(c,0,-24,8,14,petal);}
  oval(c,0,0,16,16,heart);
 };
 switch(scene){
 case 'spring':
  for(const s of [-1,1]){
   oval(c,s*19,-8,14,25,rose,s*.68);
   oval(c,s*15,15,13,16,'#ffaeb2',-s*.55);
   oval(c,s*24,-13,5,6,paper);
   oval(c,s*6,-20,2,13,cocoa,s*.53);
  }
  oval(c,0,1,5,19,cocoa);break;
 case 'summer':
  patch('M-39 -14 H39 C35 43 -35 43 -39 -14',leaf);
  patch('M-33 -14 H33 C29 33 -29 33 -33 -14',rose);
  for(const x of [-15,0,15])oval(c,x,x?-2:7,2,4,cocoa,-x*.03);
  break;
 case 'autumn':
  oval(c,0,6,24,29,'#c2814b');oval(c,-12,7,4,10,'#ffe2a4',.22);
  bar(-3,-37,6,24,cocoa);oval(c,12,-29,14,6,leaf,-.41);
  rect(c,-29,-19,58,17,8,cocoa);break;
 case 'winter':
  for(let i=0;i<6;i++){
   c.rotate(Math.PI/3);bar(-2,-36,4,38,sky);
   for(const s of [-1,1])oval(c,6*s,-24,2.5,11,sky,.78*s);
  }
  oval(c,0,0,7,7,color);break;
 case 'baker':
  rect(c,-28,-15,56,45,10,'#ba7142');oval(c,0,-14,34,18,'#ba7142');
  rect(c,-22,-12,44,36,7,'#ffdfa2');oval(c,0,-12,28,14,'#ffdfa2');
  oval(c,0,1,12,10,amber);break;
 case 'space':
  oval(c,0,0,26,26,'#aaa4da');oval(c,-7,-9,6,6,paper);
  c.beginPath();c.ellipse(0,0,42,10,-.41,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=4;c.stroke();
  star(23,-26,11);star(-26,27,8);break;
 case 'ride':
  bar(-3,-22,6,52,cocoa);bar(-29,23,58,8,color);
  patch('M-39 -7 L0 -33 L39 -7 Z',rose);patch('M-13 -7 L0 -33 L13 -7 Z',paper);
  for(const i of [-1,1]){oval(c,i*20,8,10,12,amber);bar(i*20-2,14,4,11,cocoa);}
  break;
 case 'sleep':
  patch('M-3 -33 C-52 -7 -13 57 33 14 C-1 23 -14 -6 -3 -33',amber);
  star(17,-16,14);star(31,0,8);break;
 case 'party':
  bar(-2,-24,4,16,cocoa);oval(c,0,-29,5,8,amber,.3);
  rect(c,-30,-10,60,36,5,'#fba0a3');bar(-30,6,60,7,paper);
  for(let i=-2;i<=2;i++)oval(c,i*12,-10,7,7,rose);
  break;
 case 'friends':
  patch('M0 32 C-66 -14 -17 -47 0 -20 C17 -47 66 -14 0 32',rose);
  oval(c,-20,-14,4,7,paper,.65);break;
 case 'studio':
  oval(c,-2,1,36,28,'#dea775',-.53);
  oval(c,-12,13,7,7,paper);
  for(const [x,y,tint] of [[-25,0,rose],[-10,-14,amber],[9,-18,leaf],[21,-6,sky]])oval(c,x,y,6,6,tint);
  break;
 case 'library':
  for(const s of [-1,1]){
   rect(c,s*17-18,-24,36,49,5,color);
   rect(c,s*16-14,-26,28,43,3,paper);
   for(const y of [-14,-5,4])bar(s*16-9,y,18,2,color);
  }
  patch('M8 -26 H18 V-1 L13 -7 L8 -1 Z',rose);break;
 case 'rain':
  patch('M-37 0 C-32 -41 32 -41 37 0 Z',sky);
  patch('M-15 0 C-9 -41 9 -41 15 0 Z',amber);
  bar(-2,0,4,29,cocoa);oval(c,-6,26,8,4,cocoa);
  for(const s of [-1,1])oval(c,s*24,17,3,7,color,.2);
  break;
 case 'boat':
  bar(-3,-34,5,47,cocoa);patch('M-7 -30 L-31 5 L-7 5 Z',amber);
  patch('M4 -21 L26 5 H4 Z',sky);patch('M-37 10 H37 L22 26 H-20 Z',rose);break;
 case 'garden':flower(amber,cocoa);break;
 case 'camp':
  for(const s of [-1,1])oval(c,0,22,31,6,cocoa,s*.27);
  patch('M-4 -36 C-4 -13 -30 -14 -22 8 C-15 31 38 22 19 -16 L11 -7 Q9 -25 -4 -36',rose);
  patch('M0 -12 C-4 -6 -21 13 -2 18 C9 20 16 9 0 -12',amber);break;
 }
}
function stamp(c,card){
 c.save();c.translate(925,145);c.rotate(.084);
 rect(c,-74,-83,148,166,5,card.color);
 for(const sign of [-1,1]){
  for(let y=-72;y<=72;y+=16)oval(c,74*sign,y,4.5,4.5,paper);
  for(let x=-64;x<=64;x+=16)oval(c,x,83*sign,4.5,4.5,paper);
 }
 rect(c,-61,-70,122,115,7,paper);
 rect(c,-61,-70,122,115,7,card.color+'23');
 lettering(c,'도름마을',0,59,22,115,paper);
 c.translate(0,-11);c.scale(1.24,1.24);motif(c,card);c.restore();

 c.save();c.translate(772,167);c.rotate(-.19);
 c.globalAlpha=.81;c.strokeStyle='#8a6c58';c.lineWidth=2.8;
 for(const r of [56,64]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();}
 for(const y of [-11,0,11]){
  c.beginPath();c.moveTo(63,y);c.bezierCurveTo(89,y-16,104,y+14,130,y);c.stroke();
 }
 lettering(c,card.place,0,-12,20,94,'#765747');
 lettering(c,'마음 우체국',0,15,17,92,'#765747');c.restore();
}
async function picture(card,image){
 if(image==null)return loadScene(card.scene);
 if(typeof image!=='string'||!/^data:image\/(png|jpeg|webp);base64,/.test(image))throw Error('내 그림을 다시 골라 주세요.');
 const img=new Image();img.src=image;await img.decode();return img;
}
export async function makePostcard(id,image=null){
 const card=postcards.find(p=>p.id===id);
 if(!card)throw Error('그림엽서를 다시 골라 주세요.');
 const [photo]=await Promise.all([
  picture(card,image),
  globalThis.document?.fonts?.load('34px "Dormi Story Hand"',card.title+card.message+card.place+'도름마을 마음 우체국').catch(()=>{})
 ]);
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=700;
 const c=canvas.getContext('2d'),ink='#513d32';
 rect(c,0,0,1080,700,0,card.color);
 c.save();c.globalAlpha=.7;
 for(let x=-700;x<1080;x+=72){
  c.fillStyle='#fff5dc';c.beginPath();c.moveTo(x,0);c.lineTo(x+34,0);
  c.lineTo(x+734,700);c.lineTo(x+700,700);c.fill();
 }
 c.restore();
 rect(c,16,16,1048,668,13,paper);
 rect(c,37,37,626,626,32,card.color+'2b');
 const size=600,scale=size/Math.max(photo.width,photo.height),w=photo.width*scale,h=photo.height*scale;
 c.save();c.beginPath();c.roundRect(50,50,size,size,22);c.clip();
 c.drawImage(photo,350-w/2,350-h/2,w,h);c.restore();
 stamp(c,card);
 lettering(c,card.title,861,300,52,357,card.color);
 for(const y of [420,490]){
  c.save();c.strokeStyle='#d2bea2';c.setLineDash([4,6]);c.lineWidth=2;
  c.beginPath();c.moveTo(678,y);c.lineTo(1040,y);c.stroke();c.restore();
 }
 card.lines.forEach((str,i)=>lettering(c,str,861,389+i*70,43,362,ink));
 petals(c,861,552,15);
 lettering(c,'도름이가 보낸 마음',861,601,26,350,ink);
 lettering(c,String(card.number).padStart(2,'0')+'  /  16',861,640,21,180,card.color);
 return canvas.toDataURL('image/png');
}
