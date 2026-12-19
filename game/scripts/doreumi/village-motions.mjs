// Run after importing the desktop pet's original clips, from game/:
// node scripts/doreumi/village-motions.mjs
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {AnimationClip,Vector3,Quaternion,Euler} from 'three';

const directory='dist/characters/doreumi/motions/';
const read=async name=>JSON.parse(await readFile(directory+name+'.json','utf8'));
const catalog=await read('index');
const native={};
for(const name of ['Think','Cheer','Stretch','Jump']){
 const clip=AnimationClip.parse(await read(name));
 native[name]=Object.fromEntries(clip.tracks.map(track=>[track.name,track.createInterpolant()]));
}
const V=(...a)=>new Vector3(...a),Q=()=>new Quaternion();
const rot=(...a)=>Q().setFromEuler(new Euler(...a));
const lerp=(a,b,t)=>a+(b-a)*t;
function ease(a,b,t){
 const p=Math.max(0,Math.min(1,(t-a)/(b-a)));
 return p*p*(3-2*p);
}
function pulse(t,a,peak,b){
 return ease(a,peak,t)*(1-ease(peak,b,t));
}
const sample=(name,track,t)=>Array.from(native[name][track].evaluate(t));
const original=(clip,bone,t)=>Q().fromArray(sample(clip,bone+'.quaternion',t)).normalize();
const offset=bone=>V(...sample('Think',bone+'.position',0));
const armJoints=['shoulder','arm','elbow','wrist'];

// Solve the upper arm and forearm in the native shoulder frame. The short
// rounded hands need to meet in front of the belly, not inside the body.
function cupHands(frame,side,reach,close,lift){
 const sign=side==='L'?1:-1;
 const anchor=offset('shoulder'+side).add(V(-sign*.064*close,lift*.104,.154*close+.044));
 const shoulder=rot(0,-sign*lerp(.83,1.57,close),.02*sign);
 const upper=offset('elbow'+side),fore=offset('wrist'+side);
 const elbowStart=offset('arm'+side).applyQuaternion(shoulder).add(anchor);
 const end=V(sign*lerp(.48,.062,close),.173+.166*lift,lerp(.512,.544,close));
 const axis=end.clone().sub(elbowStart);
 const length=Math.min(axis.length(),upper.length()+fore.length()-.001);
 axis.normalize();
 const projection=(length*length+upper.lengthSq()-fore.lengthSq())/(2*length);
 const bend=V(sign*.3,-1,.38).projectOnPlane(axis).normalize();
 const middle=axis.clone().multiplyScalar(projection).addScaledVector(bend,Math.sqrt(Math.max(0,upper.lengthSq()-projection*projection)));
 const upperRotation=Q().setFromUnitVectors(upper.normalize(),middle.clone().applyQuaternion(shoulder.clone().invert()).normalize());
 const parent=shoulder.clone().multiply(upperRotation);
 const lower=axis.clone().multiplyScalar(length).sub(middle).applyQuaternion(parent.invert());
 const elbowRotation=Q().setFromUnitVectors(fore.normalize(),lower.normalize());
 frame['shoulder'+side+'.position']=offset('shoulder'+side).lerp(anchor,reach).toArray();
 for(const [bone,q] of [['shoulder',shoulder],['arm',upperRotation],['elbow',elbowRotation]]){
  frame[bone+side+'.quaternion']=Q().slerp(q,reach).toArray();
 }
}

function tea(t){
 const frame={},reach=ease(.1,.85,t)*(1-ease(3.1,3.9,t));
 const hold=ease(.45,1.05,t)*(1-ease(2.92,3.52,t));
 const sip=pulse(t,.9,1.68,2.1)+.82*pulse(t,2,2.44,3.12);
 for(const side of ['L','R'])cupHands(frame,side,reach,.76*hold,sip);
 frame['head.quaternion']=original('Think','head',1.5*t).multiply(rot(.115*hold-.22*sip,.035*sip,0)).toArray();
 frame['torso.quaternion']=rot(.042*reach-.066*sip,0,0).toArray();
 return frame;
}

function applause(t){
 const frame={},reach=ease(.06,.66,t)*(1-ease(2.06,2.74,t));
 const beat=pulse(t,.68,1.01,1.28)+pulse(t,1.28,1.61,2);
 for(const side of ['L','R'])cupHands(frame,side,reach,beat,.12*reach);
 frame['head.quaternion']=rot(-.06*reach+.14*beat,0,.068*Math.sin(5*t)*reach).toArray();
 frame['torso.quaternion']=rot(.05*beat,0,0).toArray();
 frame['body.position']=offset('body').add(V(0,-.018*beat,0)).toArray();
 return frame;
}

function shoulders(t){
 const frame={},left=pulse(t,.1,1,2.1),right=pulse(t,2,3,4.2),lean=left-right;
 const both=left+right;
 for(const side of ['L','R']){
  const amount=side==='L'?left:right;
  const spin=(t-(side==='L'?.1:2))*Math.PI;
  for(const joint of armJoints){
   const name=joint+side;
   const q=Q().slerp(original('Stretch',name,1.6),.37*amount+.12*both);
   if(joint==='shoulder')q.multiply(rot(.35*Math.sin(spin)*amount,(side==='L'?-1:1)*.49*amount,0));
   frame[name+'.quaternion']=q.toArray();
  }
  frame['shoulder'+side+'.position']=offset('shoulder'+side).add(V(0,.065*amount,.062*Math.sin(spin)*amount)).toArray();
 }
 frame['torso.quaternion']=rot(0,.11*lean,.12*lean).toArray();
 frame['head.quaternion']=rot(.03*both,.04*lean,-.24*lean).toArray();
 return frame;
}

function hooray(t){
 const frame={};
 // Retain both takeoffs, compression and landings from the native legs.
 // On the second bounce, leave the arms raised through the last landing.
 const hop=t<=1.68?t/.6:(t-1.68)/.7;
 for(const key of Object.keys(native.Jump)){
  if(key==='DoreumiRig.position'||/^(thigh|knee|shin|foot|body|root).*\.quaternion$/.test(key))frame[key]=sample('Jump',key,hop);
 }
 const lift=ease(.14,.62,t)*(1-ease(2.96,3.6,t));
 const sway=pulse(t,.41,.74,1.3)-pulse(t,2.07,2.53,3.12);
 for(const side of ['L','R'])for(const joint of armJoints){
  const bone=joint+side;
  const q=original('Jump',bone,hop).slerp(original('Cheer',bone,1.4),.93*lift);
  if(joint==='shoulder')q.multiply(rot(0,0,.085*sway));
  frame[bone+'.quaternion']=q.toArray();
 }
 frame['torso.quaternion']=rot(0,-.14*sway,.04*sway).toArray();
 frame['head.quaternion']=rot(-.13*lift,.05*sway,.05*sway).toArray();
 return frame;
}

const definitions=[
 ['TeaSip','차 한 모금','느긋한 순간','두 손으로 찻잔을 감싸듯 천천히 마셔요',4,tea,'Think'],
 ['ShoulderRoll','어깨 풀기','신나게 움직이기','한쪽씩 어깨를 돌리며 몸을 풀어요',4.25,shoulders,'Stretch'],
 ['CarouselHooray','두 손 번쩍','신나게 움직이기','두 팔을 높이 들고 두 번 폴짝 뛰어요',3.64,hooray,'Jump + Cheer'],
 ['DoubleClap','짝짝 박수','인사와 마음','양손을 앞으로 모아 박수를 두 번 쳐요',2.8,applause,'Think']
];
catalog.motions=catalog.motions.filter(e=>!definitions.some(([id])=>id===e.id));
const round=n=>Math.round(n*1e6)/1e6;
for(const [id,label,category,description,duration,solve,reference] of definitions){
 const intervals=Math.ceil(duration*24);
 const times=Array.from({length:intervals+1},(_,i)=>round(i*duration/intervals));
 const frames=times.map(solve);
 const tracks=Object.keys(frames[0]).map(name=>{
  const type=name.endsWith('.quaternion')?'quaternion':'vector';
  const values=[];
  let prev;
  for(const frame of frames){
   let v=frame[name];
   if(type==='quaternion'&&prev&&Q().fromArray(prev).dot(Q().fromArray(v))<0)v=v.map(x=>-x);
   values.push(...v.map(round));prev=v;
  }
  return {name,times,values,type};
 });
 const data=JSON.stringify({name:id,duration,uuid:'doreumi:'+id,tracks,blendMode:2500,userData:'{}'})+'\n';
 const file=id+'.json';
 await writeFile(directory+file,data);
 catalog.motions.push({id,label,category,description,duration,url:'./characters/doreumi/motions/'+file,
  sourceAsset:'village-motions.mjs · doreumi-master.glb#'+reference,sha256:createHash('sha256').update(data).digest('hex')});
}
await writeFile(directory+'index.json',JSON.stringify(catalog,null,2)+'\n');
