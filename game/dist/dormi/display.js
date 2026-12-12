import * as THREE from 'three';
import {createToyKit,disposeToyTree} from '../world/toy-kit.js';
import {createPlush} from './plush.js';

export const frameSpot={x:.05,y:2.02,z:-3.05};
export const plushSpot={x:-2.85,y:.718,z:.58};
export function mountKeepsakes(root,work,bed){
 const old=root.getObjectByName('dormi.home-gallery');
 const mark=JSON.stringify([work?.key,bed]);
 if(old?.userData.mark===mark)return;
 if(old)disposeToyTree(old);
 if(!work&&!bed)return;
 const group=new THREE.Group();group.name='dormi.home-gallery';group.userData.mark=mark;root.add(group);
 if(bed){
  const plush=createPlush(bed);
  if(plush){plush.scale.setScalar(.78);plush.position.copy(plushSpot);plush.rotation.y=.33;group.add(plush);}
 }
 if(!work)return;
 const frame=new THREE.Group();frame.position.copy(frameSpot);frame.name='dormi.hanging-frame';group.add(frame);
 const {box}=createToyKit(frame);
 const img=new Image();
 img.onload=()=>{
  if(group.parent!==root||!root.parent)return;
  const aspect=img.width/img.height,w=Math.min(1.16,1.04*aspect),h=w/aspect;
  box(w+.18,h+.18,.08,'#a77048',0,0,0,.04);
  box(w+.095,h+.095,.025,'#fff6dc',0,0,.052,.01);
  for(const side of [-1,1])box(.022,.76-h/2,.02,'#946948',side*w*.34,(.76+h/2)/2,0,.006);
  const texture=new THREE.Texture(img);texture.colorSpace=THREE.SRGBColorSpace;texture.needsUpdate=true;
  const picture=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture,transparent:true}));
  picture.position.z=.073;frame.add(picture);
 };
 img.src=work.image;
}

// Props sit on existing solid furnishings, outside walking lanes.
export function placeBook(root,mode){
 const prop=new THREE.Group();prop.name='dormi.desk.'+mode;root.add(prop);
 const {box,sphere}=createToyKit(prop);
 if(mode==='puzzle'){
  prop.position.set(-1.48,.159,2.08);prop.rotation.y=-.15;
  box(.93,.15,.83,'#c77e52',0,.08,0,.04);
  for(let i=0;i<4;i++)box(.442,.05,.39,['#9edace','#f7d388','#f3ae85','#a2c3df'][i],i%2?.23:-.23,.174,i>1?.2:-.2,.02);
 }else{
  prop.position.set(mode==='color'?-2.53:3.08,1.127,.34);
  box(.73,.065,.91,mode==='color'?'#dd8561':'#62a896',0,.036,0,.038);
  box(.68,.048,.84,'#fff5db',.012,.084,0,.02);
  box(.74,.025,.91,mode==='color'?'#ffcf80':'#a8decf',0,.114,0,.012);
  for(let i=-2;i<=2;i++)box(.07,.055,.037,'#9d674b',-.34,.11,i*.136,.012);
 }
 const y=mode==='puzzle'?.20:.132;
 sphere(.21,'#fffdf9',0,y,.035,1,.10,1.16);
 for(const side of [-1,1]){
  sphere(.027,'#302834',side*.078,y+.022,.008,1,.3,1.3);
  sphere(.04,'#f4ae9c',side*.135,y+.022,.068,1,.2,.65);
 }
 for(let i=0;i<12;i++){
  const t=i*.53,r=.087-i*.005;
  sphere(.024,'#1e2b50',r*Math.cos(t),y+.022,-.225+r*Math.sin(t),1,.48,1);
 }
}
