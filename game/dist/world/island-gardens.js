import * as THREE from 'three';
import {clayMaterial} from './toy-kit.js';
import {tagSeasonalInstance} from './seasonal-appearance.js';
import {registerPlantBatch} from './garden-breeze.js';
export {createGardenBreeze} from './garden-breeze.js';

// Keep planting low along walkable edges. Vertical accents stand on existing
// fixtures, not on the approaches used by rides, the exercise circle or seats.
// Batch repeated details by silhouette rather than creating a mesh per petal.
const tau=2*Math.PI;
const blossom=['#f48677','#ffc659','#fff2ca','#e991b0','#ffad68'];
const greens=['#41866c','#79a966','#9fbf64','#5d9e84'];
const candy=['#ed8773','#f4be52','#5eaf98','#87b9d2','#df94af'];
function starShape(){
 const shape=new THREE.Shape();
 for(let i=0;i<10;i++){
  const a=i*tau/10,r=i%2?.49:1;
  if(!i)shape.moveTo(0,r);else shape.lineTo(Math.sin(a)*r,Math.cos(a)*r);
 }
 shape.closePath();
 return new THREE.ShapeGeometry(shape);
}
function garden(root,id,atlas=false){
 const batches=new Map(),plants=new Map();
 // Record only living parts of mixed batches. A whole bloom shares one pivot.
 function plant(type,count,x,y,z,flex){
  if(atlas)return;
  if(!plants.has(type))plants.set(type,[]);
  plants.get(type).push({first:batches.get(type).length-count,count,x,y,z,flex});
 }
 const pose=new THREE.Object3D(),color=new THREE.Color();
 function add(type,paint,x,y,z,w,h,d,yaw=0,tilt=0,role=null){
  if(!batches.has(type))batches.set(type,[]);
  pose.position.set(x,y,z);pose.rotation.set(0,yaw,tilt,'YXZ');pose.scale.set(w,h,d);pose.updateMatrix();
  batches.get(type).push({matrix:pose.matrix.clone(),paint,role});
 }
 const round=(...args)=>add('round',...args);
 const bud=(...args)=>add('bud',...args);
 const block=(...args)=>add('block',...args);
 const disc=(x,z,rx,rz,paint,y=.045,angle=0)=>add('disc',paint,x,y,z,rx,1,rz,angle);
 const star=(x,z,r,paint,y=.051,angle=0)=>add('star',paint,x,y,z,r,1,r,angle);
 const pebble=(x,z,r,paint,angle=0)=>bud(paint,x,.036,z,r,.06*r+.015,r*.64,angle);
 function flower(x,z,s,i,y=.2){
  const tint=blossom[i%5];
  for(let j=0;j<5;j++){
   const a=j*tau/5+i;
   bud(tint,x+.088*s*Math.sin(a),y+.017*s*Math.cos(a),z+.088*s*Math.cos(a),s*.064,s*.061,s*.097,a,0,'flower.decorative');
  }
  bud(i%5===1?'#a96435':'#ffca44',x,y+s*.05,z,.076*s,.057*s,.076*s);
  const base=y>1?1.47:Math.max(.04,y-.32*s); // hanging pot or low bed
  plant('bud',6,x,base,z,.2);
 }
 function bed(x,z,size,seed=0){
  const a=seed*2.39996;
  for(let i=0;i<7;i++){
   const t=a+i*2.4,d=Math.sqrt(i/7)*size*.72;
   const px=x+Math.sin(t)*d,pz=z+Math.cos(t)*d*.75;
   const r=size*(.42-.026*i);
   round(greens[(i+seed)%4],px,.045+r*.22,pz,r*1.14,r*.78,r*.85,t,0,'canopy.shrub');
   plant('round',1,px,.04,pz,.09);
   if(i===0||i===2||i===5)flower(px,pz,Math.min(1.14,size*1.35),seed+i,.06+r*.94);
  }
  for(let i=0;i<6;i++){
   const t=a+i*tau/6;
   pebble(x+Math.sin(t)*size,z+Math.cos(t)*size*.78,.11*size,i%2?'#b6b08c':'#d5bd8f',t);
  }
 }
 function pine(x,z,h,seed=0){
  const trunk=.091*h;
  block('#ad764c',x,h*.21,z,trunk,h*.42,trunk);
  for(let j=0;j<3;j++){
   const r=(.32-j*.052)*h;
   add('bough',greens[(seed+j)%4],x,h*(.39+j*.178),z,r,h*.50,r,j*.36,0,'canopy.evergreen');
  }
  plant('bough',3,x,h*.20,z,.034);
 }
 // Low tide pools stay below the shore and outside the approach to the pier.
 function tide(x,z,s){
  for(let i=0;i<4;i++){
   const dx=(i-1.6)*s*.5;
   round(i%2?'#92b2ac':'#81a29f',x+dx,-.365,z+Math.cos(i*3.4)*.19*s,(.57-i*.056)*s,(.28+.17*Math.sin(i*2))*s,.43*s,i*1.6);
  }
  for(let i=0;i<6;i++){
   disc(x+(i-3)*s*.72,z+s*(.59+.12*Math.sin(i*2.4)),.26*s,.045*s,'#eefcf0',-.312,i*.15-.4);
  }
 }
 function pennants(x,z,y,width,drop,seed=0){
  // Hang a shallow, continuous catenary between existing posts.
  const count=Math.max(5,Math.round(width/.42)),step=width/count;
  const level=u=>y-4*u*(1-u)*drop;
  for(let j=0;j<count;j++){
   const left=level(j/count),right=level((j+1)/count);
   const xx=x-width*.5+(j+.5)*step,yy=(left+right)*.5;
   const tilt=Math.atan2(right-left,step);
   block('#a5794e',xx,yy,z,Math.hypot(step,right-left)+.015,.026,.026,0,tilt);
   add('flag',candy[(seed+j)%5],xx,yy-.012,z,step*.84,step*.91,1,0,tilt);
  }
 }
 // Walkway mosaic. All horizontal inlays are flat and lower than landing mats.
 function roundel(x,z,size,palette,y=.048){
  const [outer,band,inner,sun]=palette;
  disc(x,z,size,size,outer,y);
  disc(x,z,size*.945,size*.945,band,y+.001);
  disc(x,z,size*.765,size*.765,inner,y+.002);
  for(let i=0;i<24;i++){
   const a=tau*i/24,r=size*.854;
   disc(x+r*Math.sin(a),z+r*Math.cos(a),size*.052,size*.029,i%3?'#fff3ce':sun,y+.003,a);
  }
  for(let i=0;i<10;i++){
   const a=tau*i/10;
   disc(x+Math.sin(a)*size*.565,z+Math.cos(a)*size*.565,.032*size,.055*size,band,y+.004,a);
  }
  star(x,z,size*.505,outer,y+.005);
  star(x,z,size*.427,sun,y+.006);
 }
 function finish(){
  const group=new THREE.Group();group.name=id+'.island-gardens';
  const shapes={
   round:()=>new THREE.SphereGeometry(1,8,5),
   bud:()=>new THREE.SphereGeometry(1,6,3),
   bough:()=>new THREE.CylinderGeometry(.18,1,1,9),
   block:()=>new THREE.BoxGeometry(),
   disc:()=>new THREE.CircleGeometry(1,32).rotateX(-Math.PI/2),
   star:()=>starShape().rotateX(-Math.PI/2),
   flag:()=>{const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,0,-1,0,.5,0,0],3));g.computeVertexNormals();return g;}
  };
  for(const [type,entries]of batches){
   const mat=clayMaterial('#ffffff');
   if(type==='flag')mat.side=THREE.DoubleSide;
   const geometry=shapes[type]();
   const mesh=new THREE.InstancedMesh(geometry,mat,entries.length);
   // Instanced attributes live on the mesh, not the shared renderer.
   // All room owners already dispose their geometries on exit.
   geometry.addEventListener('dispose',()=>mesh.dispose());
   mesh.name=group.name+'.'+type;mesh.receiveShadow=true;mesh.castShadow=type==='round'||type==='block'||type==='bough';
   entries.forEach(({matrix,paint,role},i)=>{
    mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(paint));
    if(role)tagSeasonalInstance(mesh,i,role,i%3);
   });
   if(plants.has(type))registerPlantBatch(mesh,plants.get(type),type==='bud');
   group.add(mesh);
  }
  root.add(group);
  return group;
 }
 return {round,block,star,disc,bed,pebble,flower,roundel,pennants,pine,tide,finish};
}

export function plantVillage(root,layout,atlas=false){
 const {round,block,bed,disc,star,flower,roundel,pine,tide,finish}=garden(root,'village',atlas);
 const center=layout.clearing.center;
 roundel(...center,2.51,['#be7749','#68ac99','#f7db9d','#ffc144']);
 // A scalloped apron, with markers spaced well outside the central emblem.
 for(let j=0;j<36;j++){
  const a=tau*j/36;
  const x=Math.sin(a),z=Math.cos(a);
  disc(2.86*x,1+2.86*z,.218,.116,j%3?'#dcb993':'#c8a071',.047,a);
  if(j%3===0)star(4.72*x,1+4.72*z,.148,'#c59562',.049,a);
 }
 for(const path of layout.paths){
  if(!['east-west','north-south','connected-harbor','connected-airfield'].includes(path.id))continue;
  for(let k=1;k<path.points.length;k++){
   const [x,z]=path.points[k-1],[xx,zz]=path.points[k],a=Math.atan2(xx-x,zz-z),n=Math.floor(Math.hypot(xx-x,zz-z)/.58);
   for(let i=0;i<n;i++)for(const side of [-1,1]){
    const u=(i+.5)/n,px=x+(xx-x)*u+side*Math.cos(a)*(path.width*.5-.12),pz=z+(zz-z)*u-side*Math.sin(a)*(path.width*.5-.12);
    if(Math.hypot(px,pz-1)>5.43)disc(px,pz,.065,.24,i%4?'#d3ae7f':'#aa8963',.046,a);
   }
  }
 }
 // Layer the old trees with evergreen underplanting and coloured hedges.
 const trees=layout.fixtures.filter(f=>f.geometryKey==='tree');
 trees.forEach(({transform:{x,z}},i)=>{
  bed(x,z,1.14,i);
  if(i%2===0)bed(x+.96,z-.28,.61,i+3);
  for(let j=0;j<3;j++){
   const a=i+j*2.1;
   round(i%3?'#fdac59':'#f1896c',x+.68*Math.sin(a),1.9+.27*Math.cos(j),z+.68*Math.cos(a),.142,.16,.142);
  }
 });
 const fragrant=[[-4.65,-2.85,1.04],[4.15,-3.25,1.02],[-5.7,.28,.83],[-5.23,4.08,.92],
  [5.58,3.82,.92],[6.9,1.03,.88],[-2.85,6.95,.82],[2.82,7.05,.84],
  [-7.6,-3.35,.82],[5.86,-3.38,.83],[.14,-6.9,.84],[-3.75,-6.93,.74],
  [10.72,-4.26,.89],[-14.66,4.6,.85],[-15.32,-1.85,.86],[15.5,3.55,.94],
  [14.3,-6.44,1.23],[16.6,-4.95,.83],[18.33,-2.2,.81],[17,6,.95],
  [21.33,8.2,.84],[23,8.86,.62],[26.5,8.35,.73],[19.3,-9.42,.8],[22.78,-10.23,.81]];
 fragrant.forEach(([x,z,s],i)=>bed(x,z,s,i));
 for(const [x,z]of[[-3.8,7],[3.8,7],[-9,-6],[6,-9]]){
  for(let i=0;i<5;i++)flower(x-.6+i*.3,z+.12,.84,i,.375);
 }
 // Low paired tile clusters keep the exercise and walking surfaces legible.
 for(let i=0;i<28;i++){
  const a=tau*(i+.32)/28,r=3.5+.62*Math.sin(i*3.67);
  for(let j=0;j<3;j++)disc(Math.sin(a)*r+.17*j,1+Math.cos(a)*r+.11*(j%2),.05,.031,j===1?'#c8a87e':'#fff3cd',.048,a+j);
 }
 // Low windbreaks along the long apron. The line of tall evergreens
 // stays on the fenced-off outer strip, clear of the runway and aircraft.
 for(let i=0;i<14;i++){
  const z=-40.5+i*2.2;
  pine(37.41+.38*Math.cos(i*5),z,1.53+1.04*Math.sin(i*1.37)**2,i%2);
  if(i%3===0)bed(37.36,z+.9,.82,i);
 }
 for(let i=0;i<8;i++){
  const x=18.82+.4*Math.sin(i*2),z=-25-i*2.75;
  bed(x,z,.95+i%3*.13,i+2);
  bed(x+.98,z-.6,.74,i);
 }
 for(const [x,z,r] of [[18,-20.5,1.12],[19.5,-18.8,.92],[22.98,-18.88,.72],[22.86,-16.67,.64],
  [19.8,-5.3,.84],[19.32,-4.17,.85],[19.75,-2.5,.73],[23.4,-7.35,.9],[24.76,-7.63,1.17],
  [27,-7.62,.83],[29.47,-8.3,1.03],[32.61,-9.1,.96],[34.28,-8.77,.84],[38,-9.79,.84],
  [26.96,12.52,.88],[25.38,13.1,.73],[23.8,13.26,.68],[19.3,10.62,.8],[20.16,10.88,.67],
  [12.8,10.23,1.01],[16.38,3.28,.94],[25.43,7.23,.94],[27.4,7.4,.84],[17.13,-12.35,.76]]){
  bed(x,z,r,Math.round(Math.abs(x+z)));
 }
 for(const [x,z,s]of [[-16,12.94,.83],[-9.53,15,.78],[7.63,16.33,.73],[17.76,11.34,.66],[27.82,14.42,.72],[31,1,.78]])tide(x,z,s);
 for(const f of layout.fixtures.filter(f=>f.geometryKey==='lamp')){
  const {x,z}=f.transform;
  for(const side of [-1,1]){
   block('#a8784a',x+side*.25,1.83,z,.52,.044,.06);
   round('#a66e47',x+side*.43,1.48,z,.175,.132,.175);
   block('#926849',x+side*.43,1.69,z,.018,.27,.018);
   flower(x+side*.43,z,1.06,side+2,1.585);
  }
 }
 if(atlas){
  // At map scale the runway and its parallel white markings explain the
  // broad grass peninsula. No additional portals or targets are introduced.
  block('#84a3a0',32,.065,-26,7.6,.024,24);
  for(let i=0;i<10;i++)block('#fff3d6',32,.083,-35+i*2,.39,.01,1.25);
  for(const x of [28.46,35.54])block('#f6de94',x,.081,-26,.11,.012,24);
 }
 return finish();
}

export function plantFair(root){
 const {round,bed,block,star,disc,pennants,roundel,pine,tide,finish}=garden(root,'fair');
 const beds=[[-5.35,1.4,1.05],[5.4,1.6,1.05],[-5.4,-3.8,1.14],[5.4,-3.8,1.14],
  [-3.25,5.64,.75],[3.25,5.64,.75],[-4.55,4.94,.69],[4.55,4.94,.69],
  [-6.89,-2.6,.74],[-7,.8,.79],[-6.22,5.46,.59],[6.56,4.36,.92],
  [7.94,5.22,.62],[11.61,5.64,.62],[11.73,3.65,.75],[-9.38,-9.58,.52]];
 beds.forEach(([x,z,s],i)=>bed(x,z,s,i));
 for(const [x,z]of[[-5.4,1.4],[5.4,1.6],[-5.4,-3.8],[5.4,-3.8]]){
  block('#ad7c4a',x,1.32,z,.083,2.62,.083);
  round('#ffbe4d',x,2.67,z,.14,.15,.14);
  for(let j=0;j<3;j++){
   const dx=(j-1)*.32,dy=1.98+(j===1?.45:.12);
   block('#fbeac5',x+dx*.5,1.56,z,.017,1.12,.017,0,-dx);
   round(candy[(j+(x>0?2:0))%5],x+dx,dy,z,.248,.33,.243);
  }
 }
 for(const [x,z,h,i]of[[-5.98,-6.34,2.16,0],[-4.89,-6.98,2.77,1],[-3.54,-7.21,1.92,0],[3.32,-7.31,2.21,1],[4.71,-6.85,2.76,0],[5.88,-6.11,1.85,1]]){
  pine(x,z,h,i);
  bed(x,z+.24,.58,i);
 }
 pennants(0,5.52,3.56,4.52,.48);
 for(const side of [-1,1]){
  pennants(3.19*side,5.76,1.17,1.34,.22,2);
  for(let i=0;i<8;i++){
   const a=i*.785;
   disc(3.08*side+Math.sin(a)*1.06,4.85+Math.cos(a)*1.06,.32,.38,i%2?'#f1b097':'#ffe1ab',.047,a);
  }
 }
 roundel(0,5.81,.92,['#d77871','#e09ab9','#fff0c8','#efa933'],.047);
 for(let j=-12;j<25;j++){
  const x=j*.465,z=6.44+.16*Math.cos(j*.49);
  if(Math.abs(x)<.95||Math.abs(x-9.6)<.8)continue;
  disc(x,z,.211,.122,candy[(j+15)%5],.049,j*.032);
  if(j%4===0)star(x,z-.46,.161,'#f5ba46',.05);
 }
 return finish();
}

export function plantObservatory(root){
 const {round,block,bed,star,disc,pebble,roundel,pine,tide,finish}=garden(root,'stargarden');
 for(let i=0;i<9;i++){
  const a=(i-4)*.267;
  pine(8.31*Math.sin(a),-9.54*Math.cos(a),1.71+.98*Math.sin(i*4)**2,i%2);
 }
 for(const [x,z]of[[-6.5,7.4],[-4.6,9.07],[4.4,9.36],[6.67,7.25],[9.09,2.33]])tide(x,z,.68);
 roundel(0,4.6,1.24,['#bf9046','#44878e','#547e9c','#ffce64'],.041);
 for(let side of [-1,1]){
  for(let i=0;i<11;i++)disc(1.15*side,1.49+i*.57,.075,.235,i%3?'#669599':'#c49852',.043);
  for(const z of [1.06,6.75]){
   const x=side*(z<2?2.37:1.76);
   bed(x,z,.81,side+4);
   block('#5e7883',x,.42,z,.14,.75,.14);
   round('#b7874a',x,.82,z,.23,.09,.23);
   round('#ffda78',x,1.06,z,.205,.25,.205);
   round('#4f7f88',x,1.31,z,.265,.11,.265);
   round('#ebbd68',x,1.47,z,.071,.115,.071);
  }
 }
 for(const [x,z,s,i]of[[-4.9,1.9,1.25,0],[-6.3,1.3,.85,1],[-3.9,2.82,.69,2],[4.3,.88,1.15,4],[6.2,1.6,1.13,1],[6.9,2.55,.7,4],[5.3,6.46,.82,1],[-4.2,6.85,.79,3],[4.8,-4.1,1.26,3],[-5,-4,1.18,2]])bed(x,z,s,i);
 // Stepping stones from the dock, and a seven-star inlay.
 for(let i=0;i<10;i++)disc(-1.65-i*.57,4.55+.12*Math.sin(i),.248,.405,i%3?'#d4b386':'#c99b6c',.04,i*.33);
 const sky=[[1.61,5.46],[2.27,5.24],[3.05,5.38],[3.62,5.73],[4.46,5.51],[4.22,4.89],[3.51,5.04],[3.62,5.73]];
 for(let i=1;i<sky.length;i++){
  const [x,z]=sky[i-1],[xx,zz]=sky[i];
  block('#9d825c',(x+xx)*.5,.044,(z+zz)*.5,.033,.008,Math.hypot(xx-x,zz-z),Math.atan2(xx-x,zz-z));
  star(x,z,.155,'#dc973b',.051);
 }
 for(let i=0;i<46;i++){
  const a=tau*i/46;
  if(Math.sin(a)<-.6&&Math.cos(a)>.2&&Math.cos(a)<.65)continue;
  pebble(8.48*Math.sin(a),9.63*Math.cos(a),.17+i%3*.044,i%2?'#91b2aa':'#bfaf93',a);
 }
 return finish();
}

export function plantPlaySpace(root,park){
 const {bed,disc,flower,star,roundel,pine,tide,finish}=garden(root,park?'pond':'play');
 const beds=park?[[-5.12,-1.9,1.12],[-5.3,-.5,.83],[-5.48,1.37,.65],[-4.5,2.8,.97],[-3.68,3.65,.52],
  [-2.05,4.76,.57],[1.78,4.81,.52],[3.52,4.1,.86],[4.39,3.59,.63],[4.85,-1.39,1.05],[5.06,-2.16,.64],
  [2.98,-1.12,.55],[.82,-1.53,.52],[-3.8,-4.1,.75],[3.6,-4,.87]]:
 [[-6.31,-5.7,1.15],[-5.79,-4.35,.8],[5.95,-5.14,1.22],[6.61,-3.66,.64],[6.41,-.46,.78],[-6.48,.56,.79],[-6.21,2.79,1.03],[-5.41,3.96,.84],[6.13,4.12,.96],[5.18,5.16,.55],[-2.82,5.43,.69],[3.41,5.2,.79]];
 beds.forEach(([x,z,s],i)=>bed(x,z,s,i));
 if(park){
  for(const [x,z,h]of[[-5.99,-2.81,2.22],[-5.56,-3.6,2.89],[4.6,-4.62,2.55],[3.43,-5.19,2.06]])pine(x,z,h,1);
  for(let i=0;i<8;i++){
   const a=i*.36+.48;
   const x=-1.6+Math.sin(a)*1.36,z=-.86+Math.cos(a)*1.13;
   if(x<-.97&&z>-.6)continue;
   disc(x,z,.122,.16,'#8cac64',.055,i);
   flower(x,z,.65,i,.09);
  }
  for(let i=0;i<9;i++)disc(-3.1+i*.71,3.9+.34*Math.sin(i*1.03),.26,.15,i%3?'#ddbc8c':'#c7ac7f',.047,-.4);
 }else{
  for(const [x,z,h]of[[-7.08,-3.22,1.8],[-7.06,-5.04,2.48],[-6.88,-6.78,2.13],[-5.85,-7.37,2.86],
    [-4.41,-7.63,1.96],[1.39,-7.4,1.73],[3,-7.57,2.65],[4.61,-7.68,2.12],[6.23,-7.4,2.77],[7.01,-6.41,1.94],[7.23,-4.34,2.25]])pine(x,z,h,1);
  for(const x of [-5,4.9])tide(x,6.84,.58);
  roundel(0,3.62,.84,['#c28060','#78acac','#ffe8bc','#f3ac42']);
  for(let i=0;i<14;i++)star(.32*Math.sin(i*1.63),2.44-i*.61,.165,candy[i%5],.048,i*.3);
 }
 return finish();
}
