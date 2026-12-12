import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ISLAND_LANDMARKS,CLOUD_COLORS,LOOKOUT_SEAT} from './layout.js';
function owner(){const materials=new Map();return{mat(color){if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.95}));return materials.get(color);}};}
function add(parent,geometry,material,name,position,scale=[1,1,1]){geometry.computeBoundingBox();geometry.computeBoundingSphere();const mesh=new T.Mesh(geometry,material);mesh.name=name;mesh.position.fromArray(position);mesh.scale.fromArray(scale);parent.add(mesh);return mesh;}
/** Cheap non-interactive silhouettes; no rooms, controllers, lights or timers. */
export function buildIslandScenery(){const root=new T.Group();root.name='island-connections.scenery';root.userData.excludeOverview=true;const{mat}=owner();const observatory=new T.Group();observatory.name='island-connections.observatory';observatory.position.fromArray(ISLAND_LANDMARKS.observatory.anchor);root.add(observatory);
 const cylinder=(parent,name,top,bottom,height,color,p,scale)=>add(parent,new T.CylinderGeometry(top,bottom,height,12),mat(color),name,p,scale);
 cylinder(observatory,'remote.observatory.sand',3.8,4.2,.32,'#ead8ac',[0,-.20,0],[1,1,.94]);cylinder(observatory,'remote.observatory.land',3.7,3.8,.15,'#b8c89a',[0,.035,0],[1,1,.94]);cylinder(observatory,'remote.observatory.drum',1.7,1.77,1.55,'#f8e9ce',[0,.87,0]);cylinder(observatory,'remote.observatory.dome-rim',1.79,1.79,.14,'#8db7b4',[0,1.72,0]);add(observatory,new T.SphereGeometry(1.77,12,6,0,Math.PI*2,0,Math.PI/2),mat('#8db7b4'),'remote.observatory.dome',[0,1.79,0],[1,.90,1]);add(observatory,new T.BoxGeometry(.025,.75,.48),mat('#647b7d'),'remote.observatory.door',[-1.722,.48,0]);
 const castle=new T.Group();castle.name='island-connections.cloud-castle';castle.position.fromArray(ISLAND_LANDMARKS.cloudCastle.anchor);root.add(castle);const puff=new T.SphereGeometry(1,12,8);for(const[i,[x,z,sx,sz,y,sy]]of [[-2.4,-1.5,2.2,2.4,-.45,.70],[0,-2.2,2.6,2.3,-.30,.60],[2.1,-1,2.3,2.6,-.55,.40],[-2.3,1.2,2.2,2.5,-.38,.65],[.3,1.9,2.9,2.5,-.55,.55],[2.7,1.2,2.1,2.2,-.30,.55]].entries())add(castle,puff,mat(i%2?CLOUD_COLORS.light:CLOUD_COLORS.shade),'remote.castle.cloud.'+i,[x,y,z],[sx,sy,sz]);
 for(const z of[-2,2]){cylinder(castle,'remote.castle.tower.'+z,.71,.8,1.74,'#f8e9ce',[0,.77,z]);cylinder(castle,'remote.castle.roof.'+z,0,.97,1.05,'#dca5ae',[0,2.15,z]);}
 const arch=add(castle,new T.TorusGeometry(1.20,.18,5,12,Math.PI),mat('#f8e9ce'),'remote.castle.arch',[0,.48,0]);arch.rotation.y=Math.PI/2;for(const z of[-1.2,1.2])add(castle,new T.BoxGeometry(.36,.55,.36),mat('#f8e9ce'),'remote.castle.arch-foot.'+z,[0,.20,z]);
 addMiniatureDetails(castle,true);addMiniatureDetails(observatory,false);
 root.updateMatrixWorld(true);return root;}
function polygon(points){const s=new T.Shape();points.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);return g;}
/** Paint lies on existing supported paths and creates no collision footprint. */
export function buildIslandLookoutCues(){const root=new T.Group();root.name='island-connections.floor-cues';const{mat}=owner();const paint=mat('#587f80'),cream=mat('#f4e9cf'),cloud=mat(CLOUD_COLORS.light);for(const material of[paint,cream,cloud]){material.polygonOffset=true;material.polygonOffsetFactor=-1;material.polygonOffsetUnits=-1;}const flat=(parent,g,m,name,x,z,y=.052)=>add(parent,g,m,name,[x,y,z]);
 function arrow(x,z,name){const g=polygon([[-.32,-.065],[.1,-.065],[.1,-.17],[.35,0],[.1,.17],[.1,.065],[-.32,.065]]);g.translate(0,.0002,0);return flat(root,g,paint,name,x,z);}
 const marker=new T.Group();marker.name='island-connections.lookout-marker';marker.position.set(LOOKOUT_SEAT.at.x,0,LOOKOUT_SEAT.at.z);root.add(marker);const disc=new T.CircleGeometry(.5,24);disc.rotateX(-Math.PI/2);disc.translate(0,.0002,0);flat(marker,disc,cream,'lookout.compass',0,0).scale.set(.98,1,.52);
 const hull=polygon([[-.33,.07],[-.09,.07],[-.15,.16],[-.28,.16]]);flat(marker,hull,paint,'lookout.boat',0,0,.053);flat(marker,polygon([[-.24,.045],[-.24,-.17],[-.09,.045]]),paint,'lookout.sail',0,0,.053);
 const circle=new T.CircleGeometry(.10,12);circle.rotateX(-Math.PI/2);for(const[x,z,s]of[[.13,-.015,1],[.23,-.075,1.05],[.32,-.005,.85]])flat(marker,circle,cloud,'lookout.cloud',x,z,.0535).scale.set(s,1,s);arrow(14.85,6.3,'island-connections.lookout-arrow');arrow(1.5,3.1,'island-connections.square-arrow');flat(root,polygon([[-.23,-.075],[.23,-.075],[.14,.075],[-.14,.075]]),paint,'island-connections.square-boat',1.23,2.8,.052);flat(root,polygon([[-.22,-.035],[-.035,-.035],[-.13,-.20],[-.035,-.20],[.095,-.035],[.24,-.035],[.24,.035],[.095,.035],[-.035,.20],[-.13,.20],[-.035,.035],[-.22,.035]]),paint,'island-connections.square-plane',1.74,2.8,.052);return root;}

// One static colour batch on each island. Their entrances face the seat to the
// west, while the southern sides are visible from the village panorama.
function addMiniatureDetails(parent,castle){
 const pieces=[],rose='#dc8d9f',gold='#e8b569',milk='#ffebca',teal='#518687';
 function piece(geometry,paint,x,y,z){
  const c=new T.Color(paint),a=new Float32Array(geometry.attributes.position.count*3);
  for(let i=0;i<a.length;i+=3)c.toArray(a,i);
  geometry.setAttribute('color',new T.BufferAttribute(a,3));
  pieces.push(geometry.translate(x,y,z));
 }
 const round=(c,x,y,z,r,h,w=r)=>piece(new T.SphereGeometry(1,6,4).scale(r,h,w),c,x,y,z);
 const pillar=(c,x,y,z,r,h,t=r)=>piece(new T.CylinderGeometry(t,r,h,8),c,x,y,z);
 const block=(c,x,y,z,w,h,d)=>piece(new T.BoxGeometry(w,h,d),c,x,y,z);
 function fir(x,z,h){
  const foot=castle?.21:.1;
  pillar('#589778',x,foot+.29*h,z,.32*h,.76*h,.05*h);
  pillar('#a7bf7a',x,foot+.665*h,z,.273*h,.687*h,0);
 }
 if(castle){
  // The high central keep and paired turrets frame the existing gate.
  pillar('#dbe4bf',.72,.084,0,2.85,.36,2.61);
  block(milk,.92,1.23,0,1.31,2.06,2.58);
  block(gold,.92,2.27,0,1.47,.135,2.75);
  pillar(milk,.97,2.68,0,.82,.84,.74);
  pillar(rose,.97,3.64,0,.935,1.16,.085);
  pillar(gold,.97,3.10,0,.947,.104);
  round('#efb341',.97,4.245,0,.155,.183);
  for(const sign of [-1,1]){
   pillar(gold,0,1.605,sign*2,.879,.144);
   round(gold,0,2.696,sign*2,.112,.144);
   for(const [x,z]of[[-.741,sign*2],[0,sign*2+.733]])
    round(teal,x,1.01,z,.145,.335,.145);
   pillar(milk,1.31,2.32,sign*1.114,.454,1.30);
   pillar(rose,1.31,3.19,sign*1.114,.562,.86,0);
   fir(2.48,sign*1.69,1.51);
   fir(1.32,sign*2.48,1.12);
   round('#93b687',-.767,.276,sign*2.22,.64,.38,.504);
   for(const j of[-1,1])round(j<0?'#f8c78b':rose,-.798+j*.171,.616,sign*2.227,.186,.137);
  }
  round(teal,.204,2.69,0,.107,.293,.177);
  block('#e5bc76',.23,1.90,0,.282,.165,2.44);
 }else{
  const dome=()=>new T.TorusGeometry(1.78,.049,4,14,Math.PI).scale(1,.91,1);
  piece(dome(),gold,0,1.79,0);
  piece(dome().rotateY(Math.PI/2),gold,0,1.79,0);
  pillar(teal,0,1.58,0,1.828,.157);
  for(const sign of [-1,1]){
   fir(1.86,sign*1.756,1.855);
   fir(.624,sign*2.65,1.271);
   fir(2.65,sign*.51,1.07);
   round('#86ae7c',-1.38,.29,sign*1.87,.65,.389,.62);
   round('#ecc07d',-1.46,.623,sign*1.88,.246,.198);
   block(milk,-1.746,.626,sign*.376,.166,1.04,.168);
   round(teal,sign*.621,.939,1.615,.186,.35,.092);
  }
  block('#e5c286',-2.75,.13,0,1.989,.09,.646);
  pillar(teal,-2.692,.188,0,.425,.035);
  for(const [x,z]of[[-3.171,2.302],[-2.18,-3.22],[2.969,2.621],[2.75,-2.83]]){
   round('#89aea1',x,-.121,z,.327,.234,.31);
   round('#cce5dc',x*1.083,-.302,z*1.083,.409,.052,.338);
  }
 }
 const g=mergeGeometries(pieces,false);
 for(const p of pieces)p.dispose();
 add(parent,g,new T.MeshStandardMaterial({vertexColors:true,roughness:.91}),parent.name+'.details',[0,0,0]);
}
