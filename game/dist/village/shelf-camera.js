import * as THREE from 'three';

// Look down onto the shelf from just inside the room, ahead of the avatar.
export function shelfCamera(root,slot){
 const camera=new THREE.OrthographicCamera(-2,2,2,-2,.05,18);
 const center=root.localToWorld(new THREE.Vector3(slot.x,slot.y+.34,slot.z));
 camera.position.copy(root.localToWorld(new THREE.Vector3(slot.x,slot.y+.97,slot.z+1.55)));
 camera.lookAt(center);
 camera.updateMatrixWorld(true);
 return {fit(width,height){
  const ratio=Math.max(1,width)/Math.max(1,height);
  const half=Math.max(1.01,.85/ratio);
  camera.left=-half*ratio;camera.right=-camera.left;camera.top=half;camera.bottom=-half;
  camera.updateProjectionMatrix();
  return camera;
 }};
}
