import * as THREE from 'three';

// A single draped cord behind the three logs. Instancing keeps the lights to
// two draw calls, irrespective of how many lanterns the visitor can see.
export function campLanterns(){
 const group=new THREE.Group();
 group.name='plaza.lanterns';
 const wood=new THREE.MeshStandardMaterial({color:0x885539});
 const post=new THREE.CylinderGeometry(.055,.075,3.8,7);
 const strand=t=>new THREE.Vector3(-16.7+9*t,3.65-3.6*t*(1-t),31.1);
 for(const t of [0,1]){
  const pole=new THREE.Mesh(post,wood);pole.position.copy(strand(t));pole.position.y=1.9;group.add(pole);
 }
 const path=new THREE.CatmullRomCurve3(Array.from({length:13},(_,i)=>strand(i/12)));
 const wire=new THREE.Mesh(new THREE.TubeGeometry(path,24,.022,5,false),wood);group.add(wire);
 const colors=[0xffda7e,0xffb3a3,0xffefb1,0x9ee4dd];
 const glass=new THREE.SphereGeometry(.095,10,8),lamp=new THREE.InstancedMesh(glass,new THREE.MeshBasicMaterial(),13);
 const haze=new THREE.InstancedMesh(glass,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.16,blending:THREE.AdditiveBlending}),13);
 for(let i=0;i<13;i++){
  const at=strand((i+.5)/13);at.y-=.11;
  const matrix=new THREE.Matrix4().makeScale(1,1.28,1).setPosition(at),color=new THREE.Color(colors[i%4]);
  lamp.setMatrixAt(i,matrix);lamp.setColorAt(i,color);
  haze.setMatrixAt(i,matrix.scale(new THREE.Vector3(2.1,1.7,2.1)));haze.setColorAt(i,color);
 }
 group.add(lamp,haze);
 return {group,dispose(){group.removeFromParent();for(const asset of [lamp,haze,lamp.material,haze.material,glass,wire.geometry,wood,post])asset.dispose();}};
}
