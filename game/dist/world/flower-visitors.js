import * as T from 'three';

// Pairs of nearby beds, not free-roaming particles. Resolve to live flower heads
// once at room entry so a resting visitor follows even a swaying petal.
const routes={
 courtyard:[[-5.7,.3,-5.2,4.1],[5.6,3.8,2.82,7.05],[.14,-6.9,-3.75,-6.93],[19.3,10.62,23.8,13.26],[4.52,-33.7,7.02,-33.9],[12,-34.8,13.4,-36.7]],
 park:[[-3.7,3.68,-2,4.8],[3.5,4,1.78,4.8],[-.4,-1.2,-1.4,-2]],
 playground:[[-5.4,4,-2.8,5.4],[5.2,5.2,3.4,5.2]],
 amusementIsland:[[-3.3,5.6,-4.6,4.9],[3.3,5.6,4.6,4.9]],
 observatoryIsland:[[-1.8,6.8,-4.2,6.8],[1.8,6.8,5.3,6.5]]
};
const palette=['#ed8b44','#4caccc','#e7899d','#f0b44b'];
const ease=t=>t*t*(3-2*t),tau=2*Math.PI;
function wingShape(){
 // A scalloped forewing and a separate round hindwing on one hinge.
 const v=[],rgb=[],ink=new T.Color();
 const point=(x,z,c,h=0)=>{v.push(x,.21*x+h,z);ink.set(c).toArray(rgb,rgb.length)};
 function fan(cx,cz,loop){
  for(let i=0;i<loop.length;i++){
   const [x,z]=loop[i],[a,b]=loop[(i+1)%loop.length];
   const inner=(p,q)=>[cx+(p-cx)*.84,cz+(q-cz)*.84];
   const [x1,z1]=inner(x,z),[x2,z2]=inner(a,b);
   point(cx,cz,'#ffedb8',.012);point(x1,z1,'#ffffff');point(x2,z2,'#ffffff');
   point(x1,z1,'#fff4e8');point(x,z,'#563d43');point(a,b,'#563d43');
   point(x1,z1,'#fff4e8');point(a,b,'#563d43');point(x2,z2,'#fff4e8');
  }
 }
 fan(.088,.035,[[0,.045],[.1,.128],[.19,.157],[.23,.115],[.22,.043],[.16,-.018],[.06,-.047],[0,-.035]]);
 fan(.075,-.064,[[.003,.008],[.13,-.018],[.168,-.078],[.14,-.138],[.073,-.146],[.02,-.109]]);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 return g;
}
const closest=(flowers,x,z)=>{
 let result=null,best=1.4;
 for(const p of flowers){
  if(p.y>1)continue;
  const d=Math.hypot(p.x-x,p.z-z);
  if(d<best){best=d;result=p}
 }
 return result;
};
export function createFlowerVisitors(root,id,flowers){
 const legs=[];
 for(const [x,z,xx,zz]of routes[id]??[]){
  const a=closest(flowers,x,z),b=closest(flowers,xx,zz);
  if(a&&b&&a.distanceTo(b)>.7)legs.push({a,b,heading:Math.atan2(b.x-a.x,b.z-a.z),at:new T.Vector3(),lift:0});
 }
 if(!legs.length)return null;
 const group=new T.Group();group.name='garden.butterflies';group.userData.excludeOverview=true;
 const parts=[];
 function batch(geometry,options,name){
  const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial(options),legs.length);
  mesh.name='butterfly.'+name;mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.add(mesh);parts.push(mesh);return mesh;
 }
 const right=wingShape(),left=right.clone().scale(-1,1,1);
 const wings=[left,right].map((g,k)=>batch(g,{vertexColors:true,side:T.DoubleSide,toneMapped:false},k?'right':'left'));
 const bodies=batch(new T.SphereGeometry(.022,7,5).scale(1,1,4.3),{color:'#503d43'},'body');
 const mat=new T.Matrix4(),pose=new T.Object3D(),tint=new T.Color();root.add(group);
 let clock=0,lastMode=null,alive=true;
 function update(dt,{reduced=false,night=false,wet=false,overview=false}={}){
  if(!alive)return;
  group.visible=!wet&&!overview;
  if(!group.visible)return;
  const mode=night?'night':'day';
  if(mode!==lastMode){
   for(const wing of wings){
    legs.forEach((l,i)=>wing.setColorAt(i,tint.set(night?'#ffe3a3':palette[i%4])));
    wing.instanceColor.needsUpdate=true;
   }
   lastMode=mode;
  }
  if(!reduced)clock+=Math.min(Math.max(dt,0),.1);
  const t=reduced?0:clock;
  legs.forEach((l,i)=>{
   const time=t/(5.6+.79*i)+(i%2?1.13:.44)+.07*i;
   const f=reduced?0:time%1,back=Math.floor(time)%2===1;
   const u=Math.min(1,f/.74),arc=Math.sin(Math.PI*u),s=ease(u);
   const a=back?l.b:l.a,b=back?l.a:l.b;
   const turn=back?-1:1;
   const yaw=Math.atan2(b.x-a.x,b.z-a.z);
   // A slow shallow S, then a quiet landing. Turn around while perched.
   const bend=arc*(.34+.23*Math.sin(u*tau+i));
   l.at.lerpVectors(a,b,s);l.at.x+=Math.cos(yaw)*bend;l.at.z-=Math.sin(yaw)*bend;
   l.at.y+=.065+arc*(.74+.14*Math.cos(u*tau*2)+.053*Math.sin(t*8.5+i));
   l.heading=yaw+.24*Math.cos(u*tau)*arc+Math.PI*ease(Math.max(0,(f-.74)/.26));
   l.lift=reduced?.8:.7+(.16+.53*arc)*Math.sin(t*(22+i*1.8)+i);
   pose.position.copy(l.at);pose.rotation.set(-.12*arc,l.heading,.19*turn*arc*Math.sin(u*tau),'YXZ');
   pose.scale.setScalar(1-.08*(i%3));pose.updateMatrix();
   bodies.setMatrixAt(i,pose.matrix);
   wings.forEach((mesh,k)=>{mat.makeRotationZ(k?l.lift:-l.lift);mat.premultiply(pose.matrix);mesh.setMatrixAt(i,mat)});
  });
  for(const m of parts)m.instanceMatrix.needsUpdate=true;
 }
 update(0);
 return {update,snapshot:()=>group.visible?legs.map(l=>[l.at.x,l.at.y,l.at.z,l.lift]):[],dispose(){
  if(!alive)return;alive=false;group.removeFromParent();
  for(const m of parts){m.dispose();m.geometry.dispose();m.material.dispose()}
  legs.length=0;group.clear();
 }};
}
