import {Group,LatheGeometry,Mesh,MeshStandardMaterial,Vector2,Vector3} from 'three';

export function createTeaCup(model) {
 const left=model.getObjectByName('wristL'),right=model.getObjectByName('wristR');
 if(!left||!right)return null;
 const cup=new Group(),other=new Vector3();
 cup.name='DoreumiTeaCup';
 cup.visible=false;
 function glaze(color,profile){
  const shape=new LatheGeometry(profile.map(([r,y])=>new Vector2(r,y)),24);
  cup.add(new Mesh(shape,new MeshStandardMaterial({color,roughness:.32})));
 }
 // Rounded celadon bowl, a warm foot ring, a cream lip and amber tea.
 glaze(0x60bda6,[[0,-.067],[.046,-.067],[.066,-.057],[.084,-.034],[.092,.008],[.093,.058]]);
 glaze(0xe4a45f,[[0,-.075],[.048,-.075],[.049,-.066],[.044,-.064]]);
 glaze(0xffefcf,[[.093,.056],[.095,.065],[.092,.071],[.083,.071],[.08,.066],[.079,.04]]);
 glaze(0xc97e33,[[.08,.052],[0,.052]]);
 model.add(cup);
 return {
  update(time){
   const scale=Math.max(0,Math.min(1,(time-.76)/.25,(3.24-time)/.25));
   cup.visible=scale>0;
   if(!cup.visible)return;
   cup.scale.setScalar(scale*scale*(3-2*scale));
   left.getWorldPosition(cup.position);
   model.worldToLocal(cup.position.lerp(right.getWorldPosition(other),.5));
   cup.rotation.x=-.34*Math.max(0,Math.min(1,(cup.position.y-.64)/.12));
   cup.position.y+=.018;
   cup.updateMatrixWorld(true);
  },
  dispose(){
   cup.removeFromParent();
   for(const part of cup.children){part.geometry.dispose();part.material.dispose();}
  }
 };
}
