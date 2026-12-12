import * as THREE from 'three';

// The in-world frame is 1.42 × 1.12. Leave some wall and furniture visible around it.
export function createPhotoArrivalCamera(root,slot,{rise=.16,vertical=1.65,horizontal=1.2}={}){
 const camera=new THREE.OrthographicCamera(-2,2,1.65,-1.65,.1,20);
 const center=root.localToWorld(new THREE.Vector3(slot.x,slot.y,slot.z+.11));
 const eye=root.localToWorld(new THREE.Vector3(slot.x,slot.y+rise,slot.z+4.5));
 camera.position.copy(eye);
 camera.lookAt(center);
 camera.updateMatrixWorld(true);
 let aspect;
 return {fit(width,height){
  const next=Math.max(1,width)/Math.max(1,height);
  if(aspect!==next){
   aspect=next;
   const halfHeight=Math.max(vertical,horizontal/aspect);
   camera.left=-halfHeight*aspect;
   camera.right=-camera.left;
   camera.top=halfHeight;
   camera.bottom=-halfHeight;
   camera.updateProjectionMatrix();
  }
  return camera;
 }};
}
