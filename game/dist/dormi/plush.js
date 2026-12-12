import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// The album and the bedside toy use the same felt pieces. +Z is the face,
// X/Y are shared by the cut-paper illustration and the model.
const ivory='#fff9ed', face='#f5dfc7', ink='#352932', curl='#172951', blush='#ff9e91',
 honey='#ffc555', rose='#ef607d', berry='#b83655', teal='#408a83', mint='#8edabb',
 leaf='#508751', lime='#a1c75d', cocoa='#805136', biscuit='#c68853', sky='#a0d6f9',
 denim='#507aba', lilac='#ac90df', violet='#765ca8';

const patterns = [
 ['blossom','벚꽃','spring'], ['melon','수박','summer'], ['acorn','도토리','autumn'], ['snow','눈사람','winter'],
 ['hello','안녕'], ['heart','하트'], ['nap','낮잠'], ['smile','활짝 웃는'],
 ['space','우주인'], ['baker','제빵사'], ['scout','탐험가'], ['pajamas','잠옷'],
 ['angel','천사'], ['santa','산타','winter'], ['ribbon','리본'], ['sprout','새싹','spring'],
 ['daisy','꽃장식','spring'], ['sit','앉은'], ['chef','요리사'], ['sailor','뱃사람','summer'],
 ['painter','화가'], ['reader','독서','autumn'], ['bee','꿀벌','summer'], ['moon','초승달']
];

function stitch(kind,{oval,cord,patch}){
 const sides=[-1,1];
 const star=(x,y,z,r,color=honey)=>patch(Array.from({length:10},(_,i)=>{
  const a=Math.PI/2+i*Math.PI/5,l=i%2?r*.53:r;
  return [x+l*Math.cos(a),y+l*Math.sin(a)];
 }),z,color);
 const bow=(x,y,z,c,knot)=>{
  for(const s of sides)oval(x+6*s,y,z,6,7,3,c,18*s);
  oval(x,y,z+2,4,4,3,knot);
 };
 const flower=(x,y,z,r,c)=>{
  for(let i=0;i<5;i++){
   const a=i*Math.PI*2/5;
   oval(x+Math.sin(a)*r*.58,y+Math.cos(a)*r*.58,z,r*.40,r*.57,r*.36,c,-i*72);
  }
  oval(x,y,z+r*.25,r*.37,r*.37,r*.32,honey);
 };
 const scarf=(c,t)=>{
  oval(17,23,19,5,13,4,c,14);
  oval(18.6,16,21,5,1.6,3,t,14);
  const wrap=Array.from({length:21},(_,i)=>{
   const a=i*Math.PI/10;
   return [29.6*Math.cos(a),32,24*Math.sin(a)];
  });
  cord(wrap,4.4,c);
  cord(wrap.map(([x,y,z])=>[x,y-2.6,z]),4,t);
 };
 if(kind==='angel'){
  for(const s of sides)for(let i=0;i<3;i++)
   oval(s*(31-i*1.6),40-i*7,-4,7,18-i*2,5,'#fff0be',-s*(47+i*10));
 }
 if(kind==='bee')for(const s of sides){
  oval(s*30,47,-8,10,18,5,'#ceeaf7',-s*45);
  oval(s*30,32,-8,9,16,5,sky,-s*75);
 }
 if(kind==='sit'){
  oval(0,5,0,37,5,25,teal);
  oval(0,8,0,36,5,24,mint);
 }
 // Coil, short legs, mitten arms and a pale inset for the embroidered face.
 cord([[-7,73,0],[-12,80,0],[-11,89,0],[-4,95,0],[6,95,0],[13,90,0],[14,83,0],[9,78,0],[2,78,0],[-2,83,0],[1,87,0],[5,87,0],[6,84,0]],3.1,curl);
 for(const s of sides){
  if(kind!=='sit'){
   oval(s*13,9,8,10.5,9,14,ivory,-s*8);
   oval(s*13,8,20,6,4,2,face,-s*8);
  }
  const wave=s<0&&['hello','smile'].includes(kind);
  oval(s*(wave?32:29),wave?45:32,3,8,15,10,ivory,(wave?-42:31)*s);
 }
 oval(0,42,0,31,35,25,ivory);
 oval(0,51,20.8,21.5,14.5,6,face);
 for(const s of sides){
  oval(14*s,46,25,2.9,1.5,1,blush);
  const x=9*s;
  if(['nap','pajamas','smile','moon'].includes(kind)){
   const happy=kind==='smile';
   cord([[x-3,51,25.6],[x,happy?53.6:49.5,26.6],[x+3,51,25.6]],1.05,ink);
  }else{
   oval(x,51,26,1.75,2.95,1.15,ink);
   oval(x-.4,52,27,.55,.55,.33,ivory);
  }
 }
 if(kind==='nap')oval(0,46.5,26.5,1.9,2.2,.8,ink);
 else cord([[-3,47.8,26.6],[0,46.7,26.7],[3,47.8,26.6]],.68,ink);

 switch(kind){
  case 'hello': bow(0,30,23,teal,honey);break;
  case 'blossom':
   oval(25,68,13,4,10,4,leaf,-49);
   flower(20,72,17,10,'#ff91ad');
   flower(27,62,18,6,'#ffc0ce');
   break;
  case 'melon':
   patch([[-20,30],[20,30],[17,22],[11,16],[0,13],[-11,16],[-17,22]],25,leaf);
   patch([[-17,30],[17,30],[13,22],[6,18],[0,17],[-6,18],[-13,22]],27,'#ff6565');
   for(const x of [-9,0,9])oval(x,x?26:23,29,1.2,2.1,1,ink,x*2.7);
   break;
  case 'acorn':
   oval(0,24,23,10,11,6,biscuit);
   oval(0,31,24,12,4,6,cocoa);
   cord([[0,32,25],[0,35,25],[3,37,25]],1.5,cocoa);
   oval(-6,25,28,1.6,3,.9,'#f3bc7c',-18);
   oval(20,70,12,6,12,5,lime,-43);
   break;
  case 'snow':
   cord([[-31,56,0],[-27,69,0],[-15,77,0],[0,79,0],[15,77,0],[27,69,0],[31,56,0]],2.4,denim);
   for(const s of sides)oval(30*s,52,1,7,10,12,sky);
   scarf(denim,sky);
   break;
  case 'heart':
   patch([[-15,27],[-14,32],[-10,35],[-5,35],[0,31],[5,35],[10,35],[14,32],[15,27],[13,23],[0,12],[-13,23]],26,rose);
   oval(-9,30,27.7,3,1.7,1,'#ffbec5',25);
   break;
  case 'nap':
   oval(22,69,12,10,9,8,lilac);
   oval(30,65,12,7,7,6,lilac);
   oval(34,59,13,5,5,5,honey);
   star(21,70,20,5,ivory);
   break;
  case 'smile':
   star(0,25,24,12);
   break;
  case 'space':
   for(const s of sides){
    oval(s*29,50,0,7,11,11,denim);
    oval(s*33,50,3,4,8,8,sky);
   }
   cord([[-31,53,0],[-35,71,0]],1.35,denim);
   oval(-35,71,0,4,4,4,rose);
   scarf(sky,denim);
   star(-7,25,25,7);
   break;
  case 'baker':
   for(const s of sides)oval(18+s*10,78,13,8,8,8,'#ffedca');
   oval(18,81,15,9,10,8,'#ffedca');
   oval(18,70,16,13,5,7,biscuit,8);
   bow(0,30,24,berry,rose);
   break;
  case 'scout':
   oval(-18,72,12,13,10,8,'#e0b46e',15);
   oval(-18,68,14,19,3,11,cocoa,15);
   patch([[-17,33],[17,33],[0,17]],24,teal);
   oval(0,26,27,4,4,2,honey);
   break;
  case 'pajamas':
   for(const s of sides)oval(s*12,69,17,12,7,5,lilac,s*10);
   oval(0,69,19,6,3,3,violet);
   star(12,70,22,5);
   bow(0,29,24,lilac,violet);
   break;
  case 'angel':
   cord(Array.from({length:21},(_,i)=>[22*Math.cos(i*Math.PI/10),88+4*Math.sin(i*Math.PI/10),-14*Math.sin(i*Math.PI/10)]),1.9,honey);
   star(0,29,24,7);
   break;
  case 'santa':
   oval(-17,77,12,12,10,9,berry,28);
   oval(-26,77,12,11,7,6,berry,20);
   oval(-34,72,13,6,6,6,'#fff6dc');
   oval(-16,71,15,15,4.7,10,'#ffeacc',-14);
   scarf(berry,ivory);
   break;
  case 'ribbon':
   bow(-19,71,14,rose,berry);
   oval(-25,73,17,1.5,1.5,.8,ivory);
   oval(-12,69,17,1.5,1.5,.8,ivory);
   break;
  case 'sprout':
   cord([[17,68,10],[19,76,9],[19,82,9]],1.5,leaf);
   oval(14,82,9,4,8,3,lime,43);
   oval(25,82,9,5,9,3,leaf,-55);
   flower(12,28,23,6,ivory);
   break;
  case 'daisy':
   // The little blue butterfly from the park rests among the daisies.
   for(const s of sides){
    oval(19*s,68,12,6,12,5,leaf,-50*s);
    flower(18*s,71,16,10,ivory);
    flower(27*s,63,16,6,'#ffe18b');
    oval(6*s,30,25,5,7,3,sky,-35*s);
    oval(5*s,22,25,4,4,3,denim,22*s);
   }
   oval(0,27,27,2,6,2,curl);
   break;
  case 'sit':
   for(const s of sides){
    oval(17*s,14,16,12,13,13,ivory,-18*s);
    oval(17*s,14,27,7,8,3,face,-18*s);
    oval(18*s,13,30,4,3,1,blush);
    for(const i of [-1,0,1])oval(18*s+i*3.2,18-Math.abs(i),30,1.2,1.6,.8,blush);
   }
   bow(0,30,24,honey,rose);
   break;
  case 'chef':
   // Pleated toque, cherry-red enamel pot with tiny brass handles.
   oval(-19,73,14,13,9,8,'#fff1d8',15);
   for(let i=-1;i<2;i++)oval(-20+i*9,83-Math.abs(i)*3,14,7,8,7,ivory);
   oval(-18,68,16,14,3,8,berry,12);
   for(const s of sides)oval(s*18,23,23,5,2.5,3,honey);
   patch([[-16,28],[16,28],[15,17],[11,13],[-11,13],[-15,17]],25,berry);
   oval(0,27,26,17,5,5,rose);
   oval(0,32,26,5,3,3,honey);
   oval(-10,20,26.5,1.4,3,.9,'#ffb6b1');
   break;
  case 'sailor':
   oval(17,78,13,16,8,9,ivory,-12);
   oval(17,72,16,14,4,7,denim,-12);
   star(17,74,24,4);
   for(const s of sides)patch([[s*3,24],[s*21,34],[s*13,35],[0,29]],24,denim);
   oval(0,26,26,4,4,3,rose);
   cord([[0,22,24],[0,14,24]],1.6,honey);
   cord([[-8,20,24],[-5,16,24],[0,14,24],[5,16,24],[8,20,24]],1.7,honey);
   break;
  case 'painter':
   oval(-20,82,11,2.5,5,2,berry,25);
   oval(-18,74,12,18,8,10,rose,14);
   oval(-18,69,12,15,3,9,berry,14);
   oval(-6,23,24,16,10,5,'#e6b477',-16);
   for(const [x,y,c] of [[-16,24,rose],[-10,28,honey],[-3,28,teal],[3,23,denim]])
    oval(x,y,28,2.6,2.4,1.5,c);
   oval(-11,19,28,3,2,1.5,cocoa);
   cord([[8,14,22],[21,31,21]],2.2,biscuit);
   oval(20,30,22,3,4,3,sky,-35);
   oval(24,35,22,3.4,5,3,teal,-35);
   break;
  case 'reader':
   for(const s of sides){
    cord(Array.from({length:13},(_,i)=>[9*s+7*Math.cos(i*Math.PI/6),51+7*Math.sin(i*Math.PI/6),27]),1.05,cocoa);
    patch([[0,29],[s*18,33],[s*18,15],[0,11]],26,teal);
    patch([[0,31],[s*16,35],[s*16,19],[0,14]],28,'#fff1d4');
    for(const y of [21,25,29])cord([[s*3,y-2,29],[s*12,y,29]],.55,'#bc9c7e');
   }
   cord([[-2,51,27],[0,52,27],[2,51,27]],1,cocoa);
   patch([[4,32],[8,33],[8,23],[6,25],[4,22]],30,rose);
   break;
  case 'bee':
   for(const s of sides){
    cord([[17*s,70,9],[20*s,78,9],[26*s,83,8]],1.6,cocoa);
    oval(26*s,83,8,5,5,5,honey);
   }
   oval(0,24,20,19,12,7,honey);
   for(const y of [21,28])oval(0,y,24,17,2.5,4,cocoa);
   flower(16,29,26,6,ivory);
   break;
  case 'moon':
   star(-20,69,14,8);star(-30,62,13,4);
   star(17,34,23,5,lilac);
   star(-7,31,26,4,lilac);
   patch([[-9,36],[-16,33],[-20,26],[-19,19],[-15,13],[-8,10],[0,10],
    [6,13],[10,20],[10,25],[7,20],[1,18],[-5,19],[-10,23],[-12,30]],27,honey);
   break;
 }
}

const degrees=THREE.MathUtils.degToRad;
function makeIcon(kind){
 // Draw from back to front in the same order as the embroidery.
 const layer=[];
 const outline='stroke="#634532" stroke-opacity=".16" stroke-width=".8"';
 stitch(kind,{
  oval(x,y,z,rx,ry,rz,c,a=0){
   layer.push(`<ellipse transform="translate(${x} ${y}) rotate(${a})" rx="${rx.toFixed(2)}" ry="${ry.toFixed(2)}" fill="${c}" ${outline}/>`);
  },
  cord(points,r,c){
   const p=points.map(([x,y])=>new THREE.Vector2(x,y));
   let d='M'+p[0].toArray();
   for(let i=1;i<p.length-1;i++)d+='Q'+p[i].toArray()+' '+p[i].clone().lerp(p[i+1],.5).toArray();
   d+='L'+p.at(-1).toArray();
   layer.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${r*2}" stroke-linecap="round"/>`);
  },
  patch(points,z,c){
   layer.push(`<polygon points="${points.map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' ')}" fill="${c}" ${outline}/>`);
  }
 });
 return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-54 -101 108 108"><g transform="scale(1 -1)"><ellipse rx="29" ry="4" fill="#97502e" opacity=".16"/>${layer.join('')}</g></svg>`);
}

export const plushies=Object.freeze(patterns.map(([kind,label,season])=>Object.freeze({
 id:'plush-'+kind,title:label+' 도름이',season,get image(){return makeIcon(kind);}
})));

// Seasonal first, never seasonal-only. Collecting every design needs no
// date changes, chance rolls or tokens. A full collection is signalled by null.
export function nextPlush(owned=[],season,desiredId){
 const ids=new Set(owned);
 if(desiredId&&!ids.has(desiredId)){
  const choice=plushies.find(p=>p.id===desiredId);
  if(choice)return choice;
 }
 const month=new Date(Date.now()+9*3600000).getUTCMonth();
 const current=season??['winter','spring','summer','autumn'][Math.floor((month+1)%12/3)];
 return plushies.find(p=>p.season===current&&!ids.has(p.id))??
  plushies.find(p=>!p.season&&!ids.has(p.id))??plushies.find(p=>!ids.has(p.id))??null;
}

// One drawable with independently disposable resources per display.
export function createPlush(id){
 if(!plushies.some(p=>p.id===id))return null;
 const parts=[];
 function part(geo,c){
  geo.deleteAttribute('uv');
  const color=new THREE.Color(c),n=geo.attributes.position.count;
  const colors=new THREE.BufferAttribute(new Float32Array(n*3),3);
  for(let i=0;i<n;i++)colors.setXYZ(i,color.r,color.g,color.b);
  geo.setAttribute('color',colors);
  parts.push(geo);
 }
 try{
  stitch(id.slice(6),{
   oval(x,y,z,rx,ry,rz,c,a=0){
    const size=Math.max(rx,ry,rz);
    const g=new THREE.SphereGeometry(1,size>20?24:size>5?12:8,size>20?16:size>5?8:6);
    part(g.scale(rx,ry,rz).rotateZ(degrees(a)).translate(x,y,z),c);
   },
   cord(points,r,c){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    part(new THREE.TubeGeometry(path,Math.max(points.length*3,8),r,8),c);
    for(const end of [points[0],points.at(-1)])part(new THREE.SphereGeometry(r,8,6).translate(...end),c);
   },
   patch(points,z,c){
    const depth=z===27?1.6:5;
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelSegments:2,bevelSize:.52,bevelThickness:.7});
    // ExtrudeGeometry is non-indexed, while spheres and tubes are indexed.
    g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
    part(g.translate(0,0,z+.8-depth),c);
   }
  });
  const geometry=mergeGeometries(parts);
  geometry.computeBoundingBox();
  const {min,max}=geometry.boundingBox;
  const scale=1/(max.y-min.y);
  geometry.translate(0,-min.y,0).scale(scale,scale,scale);
  const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));
  mesh.castShadow=mesh.receiveShadow=true;
  const root=new THREE.Group();
  root.name=id;
  root.add(mesh);
  return root;
 }finally{
  for(const g of parts)g.dispose();
 }
}
