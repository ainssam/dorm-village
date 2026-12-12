import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {KEEPSAKES,drawKeepsake} from './keepsakes.js';

// Bake the little pieces into one vertex-coloured mesh per ornament. The
// resulting material belongs only to this slot and is released on replacement.
export function createVillageKeepsake(id){
 if(typeof id!=='string'||!Object.hasOwn(KEEPSAKES,id))return null;
 const parts=[];
 function place(source,x,y,z,color,angle=0){
  const g=source.index?source.toNonIndexed():source;
  if(g!==source)source.dispose();
  g.rotateZ(THREE.MathUtils.degToRad(angle));
  g.translate(x,y,z);
  g.deleteAttribute('uv');
  const count=g.attributes.position.count,colors=new THREE.BufferAttribute(new Float32Array(count*3),3);
  const c=new THREE.Color(color);
  for(let i=0;i<count;i++)colors.setXYZ(i,c.r,c.g,c.b);
  g.setAttribute('color',colors);
  parts.push(g);
 }
 try{
  drawKeepsake(id,{
   oval(x,y,z,rx,ry,rz,c,a){
    const g=new THREE.SphereGeometry(1,rx>8?12:8,ry>8?8:6);
    place(g.scale(rx,ry,rz),x,y,z,c,a);
   },
   box(x,y,z,w,h,d,c,a){
    place(new RoundedBoxGeometry(w,h,d,1,Math.min(2,w/3,h/3,d/3)),x,y,z,c,a);
   },
   pot(x,y,z,r,b,h,c){
    place(new THREE.CylinderGeometry(r,b,h,20),x,y,z,c);
   },
   cut(points,z,d,c){
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSegments:1,bevelSize:.6,bevelThickness:.6});
    place(g,0,0,z-d/2,c);
   }
  });
  const geometry=mergeGeometries(parts);
  geometry.scale(.009,.009,.009);
  const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.73}));
  mesh.name='keepsake.'+id;
  mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
 }finally{for(const g of parts)g.dispose();}
}
