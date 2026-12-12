import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {registerPlantBatch} from './garden-breeze.js';
import {clayMaterial} from './toy-kit.js';
import {tagSeasonalInstance} from './seasonal-appearance.js';
import {MILL,COPSES} from './grove-layout.js';
import {FOREST_TREES} from './forest-coast-layout.js';
import {signedArea} from './path-union.js';

const tau=2*Math.PI;
// Soft stepped canopies, with an asymmetric crown and a darker skirt. The
// miniature uses the same silhouettes as the real island, including the mill.
export function addCoastalGroves(root,layout,atlas=false){
 const group=new T.Group();group.name='coast.groves';root.add(group);
 const shapes={
  tuft:()=>new T.SphereGeometry(1,atlas?6:9,atlas?4:6),
  stem:()=>new T.CylinderGeometry(.6,1,1,7),
  crown:()=>new T.LatheGeometry([[.01,-.45],[.87,-.35],[1,-.24],[.92,-.1],[.58,.18],[.17,.5],[.005,.53]].map(([r,y])=>new T.Vector2(r,y)),atlas?7:10),
  wash:()=>new T.CircleGeometry(1,24).rotateX(-Math.PI/2)
 };
 const groups=new Map(),pose=new T.Object3D(),color=new T.Color();
 function stamp(type,paint,x,y,z,w,h,d,role,angle=0,lean=0){
  pose.position.set(x,y,z);pose.rotation.set(0,angle,lean,'YXZ');pose.scale.set(w,h,d);pose.updateMatrix();
  // Cull the flower fields and the northern canopy independently on a walk.
  const zone=type==='tuft'&&z< -12?'tuft.north':type;
  if(!groups.has(zone))groups.set(zone,[]);
  groups.get(zone).push([pose.matrix.clone(),paint,role]);
 }
 const leaves=['#599570','#82ab65','#6ca779','#679880','#9ab76f'];
 const shrub=(x,z,r,i)=>stamp('tuft',leaves[i%5],x,.14*r,z,r,r*.51,r*.78,'canopy.shrub',i);
 function grove(t,i,old=false){
  const {x,z,s}=t,a=i*2.39996;
  // Thin pools of ground colour pull nearby plants into a single shape.
  stamp('wash','#7fa66f',x,.033+.00019*(i%19),z,1.72*s,1,1.29*s,'canopy.shrub',a);
  if(!old){
   stamp('stem','#a77b57',x,.91*s,z,.212*s,1.82*s,.212*s,null,a,.03*Math.sin(i));
   if(t.fir){
    for(let j=0;j<3;j++){
     const r=s*(1.25-.255*j);
     stamp('crown',['#397a68','#508b70','#72a47a'][j],x,s*(1.55+.735*j),z,r,1.85*s,r,'canopy.evergreen',a+j);
    }
   }else{
    stamp('tuft',leaves[i%5],x,2.13*s,z,1.21*s,1.36*s,1.12*s,'canopy.deciduous',a,.11*Math.sin(a));
    for(let j=0;j<3;j++){
     const b=a+j*tau/3,r=(.83-.07*j)*s;
     stamp('tuft',leaves[(i+j+1)%5],x+.81*s*Math.sin(b),s*(1.92+.17*j),z+.78*s*Math.cos(b),r,.97*s,r,'canopy.deciduous',b,.19);
    }
   }
  }else{
   // Existing trees keep their footprints, fruit and low branches.
   stamp('tuft',leaves[(i+1)%5],x+.22*s*Math.sin(a),2.43*s,z-.18*s,.73*s,.78*s,.70*s,'canopy.deciduous',a,.17);
   stamp('tuft',leaves[(i+3)%5],x-.63*s,1.96*s,z-.23*s,.55*s,.58*s,.59*s,'canopy.deciduous',a);
   if(!atlas)for(const side of [-1,1])stamp('stem','#a9835f',x+side*.22*s,1.19*s,z,.097*s,.84*s,.097*s,null,0,-side*.68);
  }
  if(i%3||!old)for(let j=0;j<3;j++){
   const b=a+j*.86;shrub(x+Math.sin(b)*s*.96,z+Math.cos(b)*s*.94,s*(.47+.14*(j%2)),i+j);
  }
 }
 COPSES.forEach((t,i)=>grove(t,i));
 FOREST_TREES.forEach(({x,z,scale},i)=>grove({x,z,s:scale},i+41,true));
 // The tree by the airport has two close camera sightlines through its upper branches.
 layout.fixtures.filter(f=>f.geometryKey==='tree'&&f.id!=='tree.6').forEach(({transform:{x,z},scale},i)=>grove({x,z,s:scale},i+55,true));
 // Large, quiet masses of soft green with a handful of golden flower drifts.
 // Offset the inlays less than the paving height, so the footpaths stay legible.
 const lawns=[[-19,-20,4.6,8],[-12,-32,6,3],[-4,-35,7,3.6],[5,-39,6,4],[13,-41,6.5,4],
  [6,-22.7,5,3.1],[11.5,-15,4.6,2.6],[-19.6,-7,3.3,5],[-15,11.3,4.4,2.1],
  [16.5,6.6,2.9,2.4],[-16.7,-26,4,3.8]];
 lawns.forEach(([x,z,w,d],i)=>{
  stamp('wash',i%2?'#a4be87':'#97b787',x,.026+.00031*i,z,w,1,d,'canopy.shrub',.21*Math.sin(i));
 });
 const flowers=[];
 for(const [x,z,w,d] of [[5.75,-34,2.4,1.18],[12.73,-35.9,1.7,2.04],[15.65,-38.6,1.64,1.23],
   [9.57,-24.1,2.3,1.62],[-17.2,-19,1.83,1.45],[-19.8,-9.54,1.25,1.2]]){
  stamp('wash','#aebc73',x,.0326,z,w,1,d,'canopy.shrub',-.16);
  for(let i=0;i<22;i++){
   const a=i*2.4,r=Math.sqrt((i+1)/23),h=.8+.39*Math.sin(2*a)**2;
   const px=x+Math.cos(a)*w*r,pz=z+Math.sin(a)*d*r;
   if(Math.hypot(px-8,pz+34.3)>.73)flowers.push({x:px,z:pz,h,a});
  }
 }
 addButtercups(group,flowers,atlas);
 // Keep the camping beach and runway open. Only small, low clumps sit on the
 // margins where the sand meets the grass.
 for(const [x,z,s]of [[-18.8,17.3,.84],[-19.6,18.25,.76],[-9.4,15.89,.66],[-8.17,15.28,.62],
   [-8.6,30.2,.51],[-9.33,30.8,.42],[22.4,-44.6,.72],[25.5,-44.4,.52],[36.8,-42.4,.97],[37.8,-41.3,.71]]){
  for(let j=0;j<4;j++)shrub(x+.55*s*Math.cos(j*1.7),z+.45*s*Math.sin(j*1.7),s*(.72-j*.09),j);
 }
 for(const [kind,items]of groups){
  const geo=shapes[kind.split('.')[0]](),mesh=new T.InstancedMesh(geo,clayMaterial('#ffffff'),items.length);
  mesh.name='coast.'+kind;mesh.receiveShadow=true;mesh.castShadow=kind!=='wash';geo.addEventListener('dispose',()=>mesh.dispose());
  items.forEach(([matrix,tint,role],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(tint));if(role)tagSeasonalInstance(mesh,i,role,i%3)});
  mesh.computeBoundingBox();mesh.computeBoundingSphere();group.add(mesh);
 }
 addMill(group);
 addShallows(group,layout.island);
 return group;
}

// One instanced flower shape, bent together with its stem by the garden wind.
// Place its pivot at the disk centre so a butterfly can follow the live bloom.
function addButtercups(group,flowers,atlas){
 const parts=[],c=new T.Color();
 function part(g,paint,x,y,z,azimuth=0,lean=0){
  g.rotateZ(lean);g.translate(x,y,z);g.rotateY(azimuth);
  const attr=new Float32Array(g.attributes.position.count*3);
  c.set(paint);
  for(let k=0;k<attr.length;k+=3)c.toArray(attr,k);
  g.setAttribute('color',new T.BufferAttribute(attr,3));parts.push(g);
 }
 const bead=(x,y,z)=>new T.SphereGeometry(1,5,3).scale(x,y,z);
 part(new T.CylinderGeometry(.011,.018,.32,5),'#779347',0,-.16,0);
 for(const s of [-1,1])part(bead(.09,.028,.045),'#83aa58',s*.066,-.195+s*.034,0,0,s*.56);
 for(let j=0;j<5;j++)part(bead(.087,.044,.07),'#ffedbf',.095,-.008,0,tau*j/5,.29);
 part(bead(.068,.054,.068),'#eb9126',0,.023,0);
 const geometry=mergeGeometries(parts);parts.forEach(g=>g.dispose());
 const flowersMesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.86}),flowers.length);
 const pose=new T.Object3D(),runs=[];
 flowers.forEach(({x,z,h,a},i)=>{
  const y=.035+.31*h;
  pose.position.set(x,y,z);pose.rotation.set(.09*Math.cos(a),a,.115*Math.sin(a),'YXZ');
  pose.scale.setScalar(h);pose.updateMatrix();
  flowersMesh.setMatrixAt(i,pose.matrix);
  flowersMesh.setColorAt(i,c.set(i%3===0?'#fffefb':'#ffca75'));
  tagSeasonalInstance(flowersMesh,i,'flower.decorative');
  runs.push({first:i,count:1,x,y:.035,z,flex:.165});
 });
 if(!atlas)registerPlantBatch(flowersMesh,runs,true);
 flowersMesh.computeBoundingBox();flowersMesh.computeBoundingSphere();
 geometry.addEventListener('dispose',()=>flowersMesh.dispose());
 flowersMesh.name='coast.buttercups';flowersMesh.receiveShadow=flowersMesh.castShadow=true;
 group.add(flowersMesh);
}

// Each blade has its own canvas and timber spars. The complete wheel
// turns about a single bearing, independently of the tower and pitched roof.
function addMill(group){
 const base=new T.Group();base.name='coast.windmill';base.position.set(MILL.x,.024,MILL.z);base.rotation.y=.26;group.add(base);
 const hub=new T.Group();hub.name='coast.sails';hub.position.set(0,3.51,1.56);hub.rotation.z=.55;base.add(hub);
 const parts=[],shade=new T.Color(),o=new T.Object3D();
 function piece(geometry,paint,x,y,z,roll=0,yaw=0){
  const g=geometry.index?geometry.toNonIndexed():geometry;
  if(g!==geometry)geometry.dispose();
  o.position.set(x,y,z);o.rotation.set(0,yaw,roll);o.updateMatrix();g.applyMatrix4(o.matrix);
  const rgb=new Float32Array(g.attributes.position.count*3);shade.set(paint);
  for(let i=0;i<rgb.length;i+=3)shade.toArray(rgb,i);
  g.setAttribute('color',new T.BufferAttribute(rgb,3));parts.push(g);
 }
 function join(parent,name){
  const merged=mergeGeometries(parts);parts.forEach(g=>g.dispose());parts.length=0;
  const mesh=new T.Mesh(merged,new T.MeshStandardMaterial({roughness:.86,vertexColors:true}));mesh.name=name;
  mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
 }
 const ring=(rt,rb,h,y,color)=>piece(new T.CylinderGeometry(rt,rb,h,20),color,0,y,0);
 ring(.97,1.39,3.53,1.77,'#ffe9ba');ring(1.38,1.44,.33,.17,'#bc8061');
 ring(1.16,1.13,.13,3.43,'#9b684d');ring(.08,1.38,1.37,4.16,'#c16a51');ring(1.35,1.38,.12,3.51,'#e6996a');
 piece(new T.SphereGeometry(.15,9,6),'#e9b154',0,4.9,0);
 for(let i=0;i<6;i++){
  const a=i*tau/6;
  for(const [w,h,r,tint]of[[.57,.81,1.1,'#fdf5ca'],[.39,.60,1.15,'#417983']]){
   piece(new T.BoxGeometry(w,h,.14),tint,Math.sin(a)*r,2.18,Math.cos(a)*r,0,a);
  }
 }
 for(const s of [-1,1]){
  const a=1.45*s;
  piece(new T.BoxGeometry(.84,1.45,.19),'#639989',Math.sin(a)*1.3,.75,Math.cos(a)*1.3,0,a);
 }
 piece(new T.CylinderGeometry(.116,.138,.73,10).rotateX(Math.PI/2),'#96593f',0,3.51,1.22);
 join(base,'coast.mill-house');
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2;
  const board=(x,y,w,h,z,paint)=>piece(new T.BoxGeometry(w,h,.068),paint,Math.cos(a)*x-Math.sin(a)*y,Math.sin(a)*x+Math.cos(a)*y,z,a);
  board(0,1.34,.089,2.7,0,'#995d44');
  board(.266,1.72,.46,1.75,.02,'#fff2cb');
  board(.28,2.59,.56,.107,.042,'#d88853');
  for(let j=0;j<3;j++)board(.265,1.02+.51*j,.52,.034,.064,'#d2a064');
 }
 piece(new T.SphereGeometry(.245,12,8),'#c07143',0,0,.05);
 join(hub,'coast.mill-wheel');
}

// Shore-relative ribbons: a narrow foam edge dissolves into the existing sea.
// Opaque geometry keeps the water shader behind the shelf, including at night.
function addShallows(group,{shorePolygon:p,waterY}){
 const vertices=[],indices=[],colors=[],normal=signedArea(p)>0?1:-1;
 const tint=['#91c8bc','#d9ebd3','#a1d5cb','#91c8c8'].map(c=>new T.Color(c));
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],next=p[(i+1)%p.length],prev=p[(i+p.length-1)%p.length];
  const dx=next[0]-prev[0],dz=next[1]-prev[1],s=normal/Math.max(.0001,Math.hypot(dx,dz));
  const f=.88+.12*Math.sin(.78*x-.23*z);
  for(const[j,width]of[.12,1.14,1.31,2.58*f].entries()){
   vertices.push(x+width*dz*s,waterY+.014-j*.001,z-width*dx*s);
   tint[j].toArray(colors,colors.length);
   if(!j)continue;
   const a=i*4+j,b=((i+1)%p.length)*4+j;
   indices.push(a-1,b-1,b,b,a,a-1);
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setIndex(indices);
 geometry.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1});
 const rim=new T.Mesh(geometry,mat);rim.name='coast.shallows';group.add(rim);
}
