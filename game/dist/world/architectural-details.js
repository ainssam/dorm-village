import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Keep the silhouette readable at walking distance. Most of the relief is
// concentrated along the roofline, not across panes, lettering or doorways.
export function addArchitecturalDetails(kit,{id,width,depth,height=2.45,roof,door,wall}){
 const hw=width/2,front=depth/2,base=height+.10,run=hw+.20,end=front+.225;
 const milk='#fff0d5',tile=new T.Color(roof),rim=tile.clone().lerp(new T.Color(milk),.28);
 const shade=tile.clone().multiplyScalar(.71),trim=new T.Color(wall).lerp(new T.Color(door),.27);
 const parts=[],glass=[];
 function add(g,c,x,y,z,angle=0){
  if(angle)g.rotateZ(angle);
  g.translate(x,y,z);
  if(!c){glass.push(g);return;}
  const rgb=c.isColor?c:new T.Color(c),colors=new Float32Array(3*g.attributes.position.count);
  for(let i=0;i<colors.length;i+=3)rgb.toArray(colors,i);
  g.setAttribute('color',new T.BufferAttribute(colors,3));
  parts.push(g);
 }
 function bar(c,x,y,z,w,h,d,a){add(new T.BoxGeometry(w,h,d),c,x,y,z,a);}
 function roll(c,x,y,z,r,d){add(new T.CylinderGeometry(r,r,d,10).rotateX(Math.PI/2),c,x,y,z);}
 function seam(ax,ay,bx,by,color,thickness=.071){
  bar(color,(ax+bx)/2,base+(ay+by)/2,0,Math.hypot(bx-ax,by-ay)+.035,thickness,2*end+.087,Math.atan2(by-ay,bx-ax));
 }
 // A narrow shadow below the overhang gives even the sides a sense of depth.
 bar(trim,0,base-.088,0,width+.15,.125,depth+.15);
 bar(milk,0,base-.018,0,width+.27,.055,depth+.30);
 for(const side of [-1,1])for(const z of [-1,1])
  bar(trim,side*(hw-.054),height/2+.08,z*(front-.054),.17,height-.12,.17);

 if(id==='school'||id==='home'){
  const rise=id==='school'?.99:1.18;
  for(const side of [-1,1]){
   seam(0,rise+.066,side*run,.066,rim,.105);
   // Four broad, overlapping courses instead of a busy grid of tiny tiles.
   for(let i=1;i<=4;i++){
    const t=i/4,mid=t-.125;
    bar(i%2?tile:tile.clone().multiplyScalar(.934),side*run*mid,base+rise*(1-mid)+.117,0,
     Math.hypot(run,rise)/4+.015,.057,2*end+.075,-side*Math.atan2(rise,run));
    roll(i===4?shade:tile,side*run*t,base+rise*(1-t)+.127,0,i===4?.074:.038,2*end+.11);
   }
  }
  roll(rim,0,base+rise+.138,0,.098,2*end+.17);
  if(id==='school'){
   // Brass bezel and a small pair of upper-floor transoms above the sign.
   add(new T.TorusGeometry(.305,.036,6,24),'#c49556',0,base+.4,front+.289);
   for(const y of [3.02,4.4]){
    bar(milk,0,y,front+.055,1.14,.71,.117);
    bar(null,0,y,front+.128,1,.56,.047);
    bar(milk,0,y,front+.162,.068,.56,.053);
    bar(door,0,y-.37,front+.115,1.23,.07,.21);
   }
  }else{
   bar('#9d6759',.82,base+1.236,-.49,.375,.021,.37);
   bar(door,0,base+.43,front+.359,.035,.31,.026);
   bar(door,0,base+.43,front+.358,.31,.035,.026);
   for(const side of [-1,1]){
    bar(milk,side*.42,2.084,front+.505,.901,.05,.048,-side*.364);
    bar(door,side*.83,2.405,front+.247,.10,.136,.458);
    const x=side*(hw-.57);
    bar('#b57058',x,.697,front+.146,.793,.20,.284);
    bar('#e49b70',x,.775,front+.16,.855,.059,.313);
    for(const j of [-1,0,1]){
     const g=new T.SphereGeometry(.145,7,4).scale(1.1,j?.66:.89,.76);
     add(g,j?'#719c78':'#96b276',x+.23*j,.827,front+.22);
    }
   }
  }
 }else if(id==='bakeryCafe'){
  for(const s of [-1,1]){
   seam(s*run,0,s*run*.72,.76,tile,.11);
   seam(s*run*.72,.76,s*run*.36,1.16,tile,.11);
   roll(rim,s*run*.72,base+.76,0,.068,end*2+.115);
   roll(rim,s*run*.36,base+1.16,0,.071,end*2+.115);
  }
  // The little cloth valance and oven stack echo the bakery's rounded bread.
  for(let i=-3;i<=3;i++)add(new T.SphereGeometry(1,10,6).scale(.22,.134,.055),i%2?'#d39a73':'#fff1d3',i*.44,1.855,front+.61);
  bar('#c98a61',.9,base+1.275,-.55,.39,.365,.40);
  bar('#ffddad',.9,base+1.46,-.55,.52,.094,.51);
  bar('#945f45',.9,base+1.511,-.55,.285,.028,.28);
 }else if(id==='postOffice'){
  roll(rim,0,base+.846,0,.079,2*end*.48+.115);
  bar(shade,0,base+.049,0,2*run+.03,.069,2*end+.03);
  // The badge rests on a wood backing in front of the hipped roof.
  bar(door,0,base+.313,front-.139,.737,.516,.414);
  for(const s of [-1,1])bar(milk,s*.744,1.832,front+.224,.077,.303,.08);
  bar(door,-hw-.25,.225,front-.35,.29,.31,.30);
  bar(milk,-hw-.25,.898,front-.35,.595,.066,.55);
 }else if(id==='workshop'){
  for(const [a,y,b] of [[-run,.14,-.13],[0,.2,run]]){
   seam(a,y,b,1.02,rim,.101);
   roll(tile,b,base+1.02,0,.074,2*end+.14);
   for(let j=-1;j<=1;j++)bar(shade,b+(b<0?.085:.008),base+(b<0?.62:.54),j*depth*.25,.072,.625,.053);
  }
 }else if(id==='photoStudio'){
  seam(-run,.28,run,.66,rim,.104);
  for(const s of [-1,1]){
   roll(tile,s*run,base+(s===1?.66:.28),0,.064,2*end+.11);
   bar(door,s*width*.182+.20,base+.70,-.40+depth*.21+.047,.072,.245,.037);
  }
  bar(shade,0,2.08,front+.44,width-.27,.049,.044);
 }

 // The west walls face the square at the bakery and post office. Glazing
 // shares the existing panes' material, including their dusk lighting.
 for(const y of id==='school'?[1.31,2.85,4.39]:[1.31]){
  for(const z of [-.687,.687]){
   bar(milk,-hw-.02,y,z,.106,.994,.825);
   bar(null,-hw-.086,y,z,.04,.812,.66);
   bar(milk,-hw-.12,y,z,.039,.837,.048);
   bar(milk,-hw-.12,y,z,.04,.05,.685);
   bar(trim,-hw-.088,y-.51,z,.199,.077,.937);
  }
 }
 function finish(list,mat,part){
  const g=mergeGeometries(list,false);
  const mesh=new T.Mesh(g,mat);
  mesh.name='village.'+id+'.'+part;
  mesh.castShadow=mesh.receiveShadow=true;
  kit.root.add(mesh);
  for(const p of list)p.dispose();
 }
 finish(parts,new T.MeshStandardMaterial({vertexColors:true,roughness:.83}),'joinery');
 finish(glass,kit.mat('#a8cdd4'),'side-panes');
}
