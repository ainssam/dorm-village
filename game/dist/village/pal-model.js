import * as T from 'three';
import {mergeGeometries} from '../vendor/addons/utils/BufferGeometryUtils.js';

const shell=[0xffd255,0xff94ad,0x6dd3ec,0xadd858,0xc0a5f7];
const cream=0xfff6de,ink=0x412c3d,rose=0xff9076,apricot=0xf68632;
const stock=new Map(),cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,metalness:0});
const oval=new T.SphereGeometry(1,16,12);
function pieces(design){
 const parts=[];
 function bead(color,x,y,z,width,height,depth,angle=0,tilt=0){
  const geo=oval.clone().scale(width,height,depth).rotateX(tilt).rotateZ(angle).translate(x,y,z);
  const rgb=new T.Color(color),values=new Float32Array(geo.attributes.position.count*3);
  for(let i=0;i<values.length;i+=3)rgb.toArray(values,i);
  geo.setAttribute('color',new T.BufferAttribute(values,3));
  parts.push(geo);
 }
 design(bead);
 const result=mergeGeometries(parts);
 parts.forEach(piece=>piece.dispose());
 return result;
}
function shapes(id,shade){
 const key=id+shade;
 if(stock.has(key))return stock.get(key);
 const moon=id==='moon',sky=id==='sky',color=moon?0xffefe7:sky?0x89dbea:shell[shade];
 const body=pieces(b=>{
  b(color,0,.32,0,.354,.303,.32);
  b(cream,0,.246,.19,.269,.187,.152);
  b(color,0,.515,.035,.369,.312,.344);
  b(cream,0,.479,.194,.298,.235,.193);
  b(moon?cream:color,0,.253,-.291,.144,.119,.15,0,.52);
  for(const sign of [-1,1]){
   const x=sign*.144;
   b(ink,x,.543,.358,.037,.048,.031);
   b(0xfffbef,x-.008,.561,.387,.011,.013,.008);
   b(rose,sign*.211,.465,.326,.051,.022,.015,-sign*.18);
   b(moon?0xffd7ce:apricot,sign*.119,.067,.11,.095,.047,.13);
   if(moon){
    b(color,sign*.146,.884,-.04,.098,.25,.084,-sign*.22);
    b(0xffa6ae,sign*.152,.91,.02,.053,.168,.026,-sign*.22);
    b(ink,sign*.023,.45,.381,.022,.009,.012,sign*.4);
   }else if(sky){
    b(0xfff9f2,sign*.182,.745,.026,.119,.112,.15);
    b(cream,sign*.268,.694,.009,.086,.086,.099);
   }
  }
  if(moon){
   b(0x985247,0,.482,.392,.029,.018,.013);
   b(0xae79ce,0,.273,.335,.136,.038,.03);
   b(0xffc336,0,.24,.353,.054,.054,.029);
   b(0xffc336,-.227,.821,.08,.068,.07,.03);
   b(0xffa562,-.227,.821,.08,.033,.095,.028,.72);
  }else{
   b(apricot,0,.475,.389,.075,.031,.047);
   b(0xffb335,0,.489,.4,.07,.027,.042);
   if(sky){
    b(cream,0,.798,.034,.146,.122,.178);
    b(0x3182b2,0,.305,.314,.155,.046,.044);
    b(0xffc743,.078,.299,.351,.051,.054,.031);
   }else{
    b(0x78ad47,.054,.856,0,.045,.119,.052,-.72);
    b(0x9ed359,-.063,.844,.033,.045,.105,.048,.91);
   }
  }
 });
 const wing=pieces(b=>{
  b(sky?cream:color,0,-.07,0,.095,.132,.134);
  if(sky)b(cream,0,-.02,-.107,.079,.076,.094);
 });
 const shapes={body,wing};
 stock.set(key,shapes);return shapes;
}
const base=new T.CircleGeometry(.286,24).rotateX(-Math.PI/2);
const shadeMat=new T.MeshBasicMaterial({color:0x54412b,transparent:true,opacity:.18,depthWrite:false});
export function makePal(id,shade=0){
 const {body,wing}=shapes(id,shade),root=new T.Group();
 const puppet=new T.Mesh(body,cloth);
 const shadow=new T.Mesh(base,shadeMat);
 root.add(shadow,puppet);shadow.position.y=.014;
 const flaps=[-1,1].map(sign=>{
  const arm=new T.Mesh(wing,cloth);arm.position.set(.304*sign,.378,.02);
  puppet.add(arm);return arm;
 });
 function pose(t,moving,reduced,cheer=0){
  const wave=reduced?0:Math.sin(t*(moving?14:3.6));
  puppet.position.y=(id==='sky'?.22+.044*wave:Math.abs(wave)*(moving?.106:.012))+(reduced?0:.24*cheer);
  puppet.rotation.z=wave*(moving?.083:.029);
  shadow.scale.setScalar(1-.62*puppet.position.y);
  flaps.forEach((arm,i)=>arm.rotation.z=(i?1:-1)*(.26+(id==='sky'?.61:.12)+wave*(moving?.52:.13)+cheer*1.4));
 }
 pose(0,false,false);
 return {root,pose};
}
