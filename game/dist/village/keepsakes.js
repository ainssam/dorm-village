// The album and the house share the same little clay patterns. No renderer is
// needed to read the catalogue, validate an old save, or draw a shelf icon.
export const SEASON_ITEMS=Object.freeze({
 spring:Object.freeze(['bloom-bough','bud-bunny','petal-cottage']),
 summer:Object.freeze(['melon-slice','little-sail','sunflower-pot']),
 autumn:Object.freeze(['oak-twins','maple-fox','pumpkin-lantern']),
 winter:Object.freeze(['snow-pair','cozy-cabin','winter-fir'])
});
export const FRIEND_ITEMS=Object.freeze({
 forest:'mushroom-lamp',sea:'pearl-shell',books:'book-owl',cafe:'berry-cake',sky:'moon-mobile',play:'pinwheel'
});
const piece=(label,description)=>Object.freeze({label,description});
export const KEEPSAKES=Object.freeze({
 'bloom-bough':piece('벚꽃 가지','작은 청자에 꽂은 봄. 꽃잎 한 장이 먼저 내려앉았어요.'),
 'bud-bunny':piece('새싹 토끼','아침마다 두 귀 사이에서 연둣빛 잎이 빼꼼 올라와요.'),
 'petal-cottage':piece('꽃잎 오두막','분홍 지붕 아래에 벌 한 마리가 묵어 갈 방이 있어요.'),
 'melon-slice':piece('수박 한 조각','씨앗을 톡톡 세다 보면 여름 한낮의 소리가 들려요.'),
 'little-sail':piece('파도 위 돛단배','맑은 날의 바다와 산들바람을 한 뼘씩 담았어요.'),
 'sunflower-pot':piece('해바라기 화분','해가 지고 나면 가장 환한 웃음을 찾아 고개를 돌려요.'),
 'oak-twins':piece('쌍둥이 도토리','한 나무에서 나란히 떨어진 두 알. 모자 크기가 조금 달라요.'),
 'maple-fox':piece('단풍 여우','꼬리 끝을 코에 묻고 낙엽 밟는 소리를 들어요.'),
 'pumpkin-lantern':piece('호박 등불','속을 파낸 동그란 호박에 노을빛 한 숟갈을 담았어요.'),
 'snow-pair':piece('눈사람 친구','하나만 만들고 가려다가, 옆자리가 비어서 하나 더 만들었어요.'),
 'cozy-cabin':piece('눈 덮인 통나무집','창문에 노란 불이 들어오면 벽난로 옆에 모일 시간이에요.'),
 'winter-fir':piece('첫눈 전나무','맨 위에 쌓인 눈이 녹기 전에 별을 살짝 얹었어요.'),
 'mushroom-lamp':piece('버섯 무드등','숲에서 만난 친구가 고른 빨간 갓. 흰 점 사이로 빛이 스며요.'),
 'pearl-shell':piece('진주 조개함','친구와 함께 들은 파도 소리를 조개 안에 간직해요.'),
 'book-owl':piece('책 읽는 부엉이','재미있는 대목이 나오면 옆자리 친구에게 소리 내어 읽어 줘요.'),
 'berry-cake':piece('딸기 생크림 케이크','카페에서 나눠 먹던 맛을 오래 간직하려고 빚은 모형이에요.'),
 'moon-mobile':piece('달과 별 모빌','친구가 가리킨 달 옆의 작은 별까지 실에 꿰어 두었어요.'),
 'pinwheel':piece('무지개 바람개비','같이 달리던 날의 바람을 기억하는 알록달록한 날개예요.')
});

// Pattern coordinates are in centimetres, Y up, +Z faces the room. Shapes
// are layered far to near for the little printed illustration in the album.
const cream='#fff3d7',snow='#fffdf2',mint='#78bf9e',leaf='#47865e',yellow='#ffc449',
 gold='#d8973f',wood='#a7603c',ink='#4f3942',pink='#ff9fa7',berry='#d84e54',blue='#527eab';
function star(cx,cy,r){
 return Array.from({length:10},(_,i)=>{
  const a=Math.PI/2+i*Math.PI/5,l=i%2?r*.54:r;
  return [cx+Math.cos(a)*l,cy+Math.sin(a)*l];
 });
}

export function drawKeepsake(id,{oval,box,pot,cut}){
 if(typeof id!=='string'||!Object.hasOwn(KEEPSAKES,id))return;
 const dot=(x,y,z,r,c)=>oval(x,y,z,r,r,r,c);
 const eyes=(x,y,z,d,r=1.8)=>{for(const s of [-1,1])oval(x+s*d,y,z,r,r*1.3,r*.66,ink);};
 const flower=(x,y,z,r,c)=>{
  for(let i=0;i<5;i++){
   const a=i*72,rad=a*Math.PI/180;
   oval(x-Math.sin(rad)*r*.57,y+Math.cos(rad)*r*.57,z,r*.38,r*.52,r*.28,c,a);
  }
  dot(x,y,z+r*.27,r*.29,yellow);
 };
 const stand=(c)=>{pot(0,3,0,30,29,6,c);pot(0,6,0,28,29,2,cream);};
 switch(id){
  case 'bloom-bough':
   stand(mint);
   box(-4,50,0,4,47,4,wood,15);
   box(8,50,0,4,27,4,wood,-48);
   box(-18,51,0,4,25,4,wood,59);
   oval(-19,68,0,11,4,4,leaf,-37);
   oval(26,53,0,11,4,5,mint,28);
   flower(-26,57,4,12,'#f88b97');flower(-7,73,4,14,pink);
   flower(18,64,4,13,'#f57794');flower(2,54,5,10,'#ffd3cf');
   oval(0,22,0,20,16,18,'#479ba1');pot(0,35,0,11,10,10,'#479ba1');pot(0,40,0,14,14,4,'#8bd1ba');
   oval(-10,26,14,2,5,1,cream,-26);oval(17,9,13,7,2,3,pink,-10);break;
  case 'bud-bunny':
   stand('#94be6b');
   oval(0,24,0,19,18,14,cream);
   for(const s of [-1,1]){
    oval(16*s,68,0,8,19,7,cream,-s*13);oval(16*s,68,5,4,14,3,pink,-s*13);
    oval(s*12,11,10,9,5,8,snow);
   }
   box(0,67,1,3,15,3,leaf);
   oval(-7,75,2,10,5,6,mint,-33);oval(7,73,2,10,5,6,leaf,27);
   oval(0,32,4,20,6,15,'#70b887');
   oval(0,47,3,25,19,19,snow);eyes(0,47,21,9,2.2);
   for(const s of [-1,1])oval(15*s,42,17,4,2.7,2,pink);
   oval(0,43,22,3,2,1.5,wood);flower(-7,28,19,6,cream);break;
  case 'petal-cottage':
  case 'cozy-cabin':{
   const cold=id==='cozy-cabin',wall=cold?'#b46546':'#ffd486',roof=cold?'#407278':'#cc5662';
   stand(cold?'#7bafbf':leaf);
   box(0,26,0,50,39,38,wall);
   box(16,61,-6,10,21,11,wood);box(16,72,-6,14,5,14,cold?snow:pink);
   cut([[-26,43],[0,69],[26,43]],0,37,wall);
   for(const s of [-1,1]){
    box(s*16,55,0,46,8,47,roof,-s*41);
    box(s*17,59,0,48,5,48,cold?snow:pink,-s*41);
    for(let n=0;n<4;n++)oval(s*(4+9*n),71-8*n,21,6,5,5,cold?snow:pink);
   }
   box(-9,22,20,15,29,4,cold?'#624046':'#579b8a');dot(-5,21,23,1.8,yellow);
   box(11,30,20,14,14,4,cold?yellow:blue);box(11,30,23,2,15,2,cream);box(11,30,23,15,2,2,cream);
   if(cold){oval(17,10,20,13,5,8,snow);dot(1,54,19,5,yellow);}
   else{flower(1,54,22,10,snow);oval(17,12,20,12,6,7,leaf);flower(14,16,25,6,pink);}
   break;
  }
  case 'melon-slice':{
   stand('#5bada2');
   const wedge=(r,y,z,d,c)=>{
    const arc=Array.from({length:19},(_,i)=>[Math.cos(i*Math.PI/18)*r,y-Math.sin(i*Math.PI/18)*r]);
    cut(arc,z,d,c);
   };
   wedge(40,48,0,25,'#33735b');wedge(36,48,0,26,'#e1ef9e');wedge(32,48,0,27,'#ec5d69');
   for(const [x,y] of [[-22,41],[-11,31],[0,40],[11,31],[22,41]])oval(x,y,14.6,1.7,3.5,1,ink,-x);
   break;
  }
  case 'little-sail':
   stand(blue);
   box(0,53,0,3,57,3,wood);cut([[0,80],[0,70],[20,75]],0,3,berry);
   cut([[-4,71],[-4,33],[-33,33]],0,5,snow);cut([[4,62],[4,33],[29,33]],0,5,yellow);
   cut([[-40,29],[40,29],[25,10],[-22,10]],0,26,'#d45d4e');box(0,29,0,80,4,28,cream);
   for(const x of [-14,0,14])dot(x,21,13,3.5,cream);
   for(const x of [-22,-6,10,26])oval(x,9,15,12,5,6,x>0?'#8bceda':'#599bb2',9);
   break;
  case 'sunflower-pot':
   pot(0,13,0,18,13,26,'#db7552');pot(0,25,0,21,21,6,pink);pot(0,28,0,18,18,1,wood);
   box(0,46,0,5,37,5,leaf);
   for(const s of [-1,1])oval(s*14,39,0,17,7,6,s===1?mint:leaf,s*22);
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    oval(-Math.sin(a)*19,65+Math.cos(a)*19,1,6,10,5,i%2?yellow:'#ed972e',i*30);
   }
   oval(0,65,5,15,15,10,'#855036');
   for(const x of [-6,0,6])for(const y of [-4,4])dot(x,y+65,15,1.4,gold);
   break;
  case 'oak-twins':
   stand('#b47740');
   oval(-20,17,1,22,9,11,'#acbb56',-18);
   for(const [x,y,z] of [[-13,33,0],[16,25,8]]){
    const k=x<0?1:.8;
    box(x,y+31*k,z,5,15*k,5,wood,x);
    oval(x+7,y+31*k,z,11,4,5,leaf,28);
    oval(x,y,z,k*19,k*25,k*15,x<0?'#d98c44':'#eda54d');
    oval(x,y+15*k,z,22*k,12*k,17*k,'#935032');
    pot(x,y+10*k,z,22*k,22*k,4*k,'#754232');eyes(x,y-2,z+15*k,k*6);
    oval(x,y-9,z+14*k,3,2,1,cream);
   }
   break;
  case 'maple-fox':
   stand('#b95542');
   oval(23,28,-4,13,28,11,'#cf633b',-31);oval(33,43,-4,10,12,10,cream,-31);
   oval(-4,24,2,18,20,15,'#db6a32');oval(-4,19,12,10,12,7,cream);
   for(const s of [-1,1]){
    cut([[-4+s*6,61],[-4+s*26,78],[-4+s*25,50]],2,13,'#df6632');
    cut([[-4+s*11,59],[-4+s*23,71],[-4+s*22,54]],10,2,'#8a4632');
   }
   oval(-4,47,5,27,21,19,'#ee7836');
   for(const s of [-1,1])oval(-4+s*10,40,20,14,8,6,cream,s*22);
   eyes(-4,49,23,9,2.2);oval(-4,42,26,4,3,2,ink);
   break;
  case 'pumpkin-lantern':
   stand('#a36038');
   box(0,61,0,8,18,7,wood,-17);oval(-11,64,2,15,6,7,leaf,-16);
   for(const x of [-22,22,-12,12,0])oval(x,33,0,16,27-Math.abs(x)*.18,26-Math.abs(x)*.35,x%22?'#ed7c2d':'#fa9938');
   for(const x of [-11,11])cut([[x,44],[x-5,35],[x+5,35]],25,3,'#fff491');
   cut([[-11,28],[-2,24],[3,27],[11,28],[6,21],[-6,21]],25,4,'#fff491');break;
  case 'snow-pair':
   stand('#90bddb');
   for(const [x,s,c] of [[-12,1,'#d74650'],[18,.66,'#4d9b93']]){
    const y=7+s*44,z=s===1?0:9;
    oval(x,7+17*s,z,19*s,18*s,18*s,snow);dot(x,y,z,16*s,snow);
    pot(x,y+14*s,z,17*s,17*s,4*s,c);pot(x,y+21*s,z,11*s,13*s,13*s,c);
    oval(x,y-12*s,z,17*s,5*s,16*s,c);
    eyes(x,y+1,z+15*s,6*s,1.8*s);dot(x,y-3,z+16*s,3*s,'#e68431');
    dot(x,y-25*s,z+18*s,2*s,ink);
   }
   break;
  case 'winter-fir':
   stand('#87b5bc');
   pot(0,16,0,8,10,19,wood);
   for(const [n,r] of [30,24,17].entries()){
    const y=32+15*n;
    pot(0,y,0,3,r,29,n===1?'#458f73':'#297361');pot(0,y+4,0,3,r*.82,23,snow);
    for(const s of [-1,1])dot(s*r*.48,y-10,r*.71,3.5,(s<0)===(n%2===0)?berry:yellow);
   }
   cut(star(0,80,10),0,7,yellow);break;
  case 'mushroom-lamp':
   stand(leaf);
   oval(0,29,0,17,24,17,'#ffdc82');oval(0,49,0,34,8,30,cream);
   oval(0,55,0,36,21,31,'#de5142');
   for(const [x,y,z,r] of [[-21,60,23,5],[4,65,26,6],[23,55,23,4],[-7,73,10,4],[18,69,7,5]])dot(x,y,z,r,cream);
   eyes(0,31,16,6);oval(-20,11,1,12,5,8,mint,-20);oval(19,13,5,11,5,8,leaf,28);break;
  case 'pearl-shell':
   stand('#5889a4');
   for(let i=-3;i<=3;i++){
    const a=i*Math.PI/11;
    oval(Math.sin(a)*20,21+Math.cos(a)*20,-11,10,30,7,i%2?'#e59a94':'#f5b4ab',-i*16);
   }
   oval(0,17,0,36,12,26,'#df7e82');oval(0,23,0,32,8,24,'#ffe4c6');
   dot(0,43,8,17,'#dce9ff');oval(-6,49,22.5,4,4,1.4,snow);break;
  case 'book-owl':
   stand('#798f91');
   for(const s of [-1,1])cut([[s*6,63],[s*23,74],[s*22,45]],0,13,wood);
   oval(0,39,0,24,31,20,'#8e543b');
   for(const s of [-1,1]){
    oval(s*10,49,16,11,11,6,cream);dot(s*9,49,21,5.4,ink);dot(s*9-1,51,26,1.6,snow);
    box(s*14,23,18,30,29,7,cream,-s*14);box(s*14,21,22,30,27,3,s===1?'#598ca2':'#40758b',-s*14);
    oval(s*25,29,15,7,13,7,wood,s*27);
   }
   box(0,21,24,4,25,3,gold);cut([[0,36],[-4,42],[4,42]],22,5,yellow);break;
  case 'berry-cake':
   stand('#6ca9a6');
   pot(0,23,0,29,29,32,'#efaa65');pot(0,23,0,30,30,7,'#e55b70');pot(0,36,0,31,31,9,snow);
   for(let i=0;i<9;i++)dot(Math.sin(i*2*Math.PI/9)*24,42,Math.cos(i*2*Math.PI/9)*23,7,snow);
   for(const s of [-1,1]){
    oval(s*9,52,2,10,13,10,berry,-s*20);oval(s*12,64,3,9,4,6,leaf,s*14);
    for(const dx of [-3,3])dot(9*s+dx,54+dx,11,1.4,cream);
   }
   break;
  case 'moon-mobile':{
   stand(blue);
   box(-26,44,-3,4,77,4,wood);box(1,81,-3,60,4,4,wood);
   box(-7,72,-3,1,17,1,gold);box(25,60,-3,1,43,1,gold);
   const crescent=[];
   for(let i=0;i<=22;i++){const a=(60+i*240/22)*Math.PI/180;crescent.push([1+21*Math.cos(a),46+21*Math.sin(a)]);}
   for(let i=1;i<22;i++){const a=(-90-i*180/22)*Math.PI/180;crescent.push([11.5+18*Math.cos(a),46+18*Math.sin(a)]);}
   cut(crescent,0,8,yellow);cut(star(25,34,12),0,6,'#e69051');break;
  }
  case 'pinwheel':
   stand('#59b3a3');box(0,36,-6,5,62,5,wood);
   for(const [i,c] of [berry,yellow,mint,blue].entries()){
    const a=i*Math.PI/2+.25;
    cut([[0,0],[7,30],[30,25],[14,6]].map(([x,y])=>[x*Math.cos(a)-y*Math.sin(a),51+y*Math.cos(a)+x*Math.sin(a)]),0,5,c);
   }
   dot(0,51,4,8,cream);dot(0,51,10,4,gold);break;
 }
}

const icons=new Map();
export function keepsakeIcon(id){
 if(typeof id!=='string'||!Object.hasOwn(KEEPSAKES,id))return '';
 if(icons.has(id))return icons.get(id);
 const parts=[],n=value=>Number(value.toFixed(1));
 const paint=(x,y,z,c,a,shape)=>parts.push(`<g transform="translate(${n(x)} ${n(y-.15*z)}) rotate(${n(a)})" fill="${c}">${shape}</g>`);
 drawKeepsake(id,{
  oval(x,y,z,rx,ry,rz,c,a=0){paint(x,y,z,c,a,`<ellipse rx="${n(rx)}" ry="${n(ry)}"/>`);},
  box(x,y,z,w,h,d,c,a=0){paint(x,y,z,c,a,`<rect x="${n(-w/2)}" y="${n(-h/2)}" width="${w}" height="${h}" rx="2"/>`);},
  pot(x,y,z,r,b,h,c){paint(x,y,z,c,0,`<path d="M${-r} ${h/2}H${r}L${b} ${-h/2}Q0 ${-h/2-b*.2} ${-b} ${-h/2}Z"/>`);},
  cut(points,z,d,c){paint(0,0,z,c,0,`<polygon points="${points.map(([x,y])=>n(x)+','+n(y)).join(' ')}"/>`);}
 });
 const icon=`<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="-51 -97 102 102" aria-hidden="true" focusable="false"><g transform="scale(1 -1)" stroke="#683a29" stroke-opacity=".24" stroke-width="1.3" stroke-linejoin="round">${parts.join('')}</g></svg>`;
 icons.set(id,icon);
 return icon;
}
