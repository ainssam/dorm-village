import {canMove} from '../physics.js';
import {lineClear} from '../interactions.js';

export const PETS={
  chick:{name:'삐약이',where:'구름 놀이터',task:'흩어진 병아리 세 마리를 모아요',room:'playground'},
  sky:{name:'구름새',where:'구름성 놀이섬',task:'회전목마, 바이킹, 코스터 중 한 곳에서 도전 성공',room:'amusementIsland'},
  moon:{name:'달토끼',where:'햇살 실내체육관',task:'운동 기구 한 곳에서 별 도전 성공',room:'schoolGym'}
};
const key='dormi.walking-pals.v1';
export function palStore(storage,canSave){
 let invalid=false;
 function load(){
  const initial={friends:[],walking:null,best:{}};
  try{
   const raw=storage.getItem(key);
   if(raw===null)return initial;
   const value=JSON.parse(raw);
   if(!Array.isArray(value.friends)||!value.friends.every(id=>Object.hasOwn(PETS,id))||
    (value.walking!==null&&!value.friends.includes(value.walking))||!value.best||typeof value.best!=='object'||
    !Object.entries(value.best).every(([stage,v])=>['0','1','2'].includes(stage)&&Number.isSafeInteger(v)&&v>0))throw Error();
   return value;
  }catch{invalid=true;return initial;}
 }
 let state=load();
 function commit(next){
  if(invalid||!canSave())return false;
  try{storage.setItem(key,JSON.stringify(next));state=next;return true;}catch{return false;}
 }
 return {
  read:()=>state,
  writable:()=>!invalid&&canSave(),
  earn(id){
   if(!Object.hasOwn(PETS,id)||state.friends.includes(id))return false;
   return commit({...state,friends:[...state.friends,id],walking:id});
  },
  select(id){return (id===null||state.friends.includes(id))&&commit({...state,walking:id});},
  score(level,tenths){
   if(![0,1,2].includes(level)||!Number.isSafeInteger(tenths)||tenths<1||state.best[level]<=tenths)return false;
   return commit({...state,best:{...state.best,[level]:tenths}});
  },
  clear(){
   try{storage.removeItem(key);invalid=false;state=load();return !invalid;}catch{return false;}
  }
 };
}

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// These paths are on the walkable side of the swings, slide and seesaw.
// Each resting spot has two possible approaches. Chicks never enter a prop.
const lanes=[
 [[-4.9,3.9],[-2.5,3.95],[-1.8,3.8]],
 [[-5.55,-3.8],[-5.6,-1.8],[-5.7,.7]],
 [[1,-4.7],[3.3,-4.65],[5.4,-4.8]],
 [[5.8,3.4],[5.8,.1],[5.85,-2]],
 [[-.16,2.4],[.02,.65],[2.9,.5]],
 [[-5.25,-5.85],[-2.65,-5.85],[-.1,-5.85]]
];
export const COLORS=['노랑','분홍','하늘','연두','보라'];
const point=([x,z])=>({x,z});
export function makeFlock(world,origin,level,random=Math.random){
 const pool=lanes.map(row=>row.map(point).filter(p=>canMove(world,p.x,p.z)&&dist(p,origin)>1.55))
  .filter(line=>line.length>0);
 const count=level===2?5:3;
 const birds=[];
 while(pool.length&&birds.length<count){
  // Keep the first recruit within sight of the starting path.
  const index=level===0&&!birds.length?0:Math.floor(random()*pool.length);
  const lane=pool.splice(index,1)[0];
  const start=lane[Math.floor(random()*lane.length)];
  const end=lane.find(p=>dist(p,start)>1&&lineClear(world,start,p,.5))??start;
  birds.push({start,end,...start,shade:birds.length});
 }
 return birds;
}
export function newParade(world,origin,level=0,random=Math.random){
 const birds=makeFlock(world,origin,level,random);
 if(birds.length!==(level===2?5:3))return null;
 const order=birds.map(b=>b.shade);
 if(level)for(let i=order.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];
 }
 return {birds,order,level,seconds:0,found:[],target:null};
}
export function advanceParade(run,position,world,dt,reduced){
 if(!Number.isFinite(dt)||dt<=0||run.found.length===run.birds.length)return null;
 run.seconds+=dt;
 let best=Infinity;
 for(const b of run.birds){
  if(run.found.includes(b.shade))continue;
  if(!reduced){
   const q=(1-Math.cos(run.seconds*(.77+.12*run.level)+b.shade*2))*.5;
   const x=b.start.x+(b.end.x-b.start.x)*q,z=b.start.z+(b.end.z-b.start.z)*q;
   if(canMove(world,x,z)){b.x=x;b.z=z;}
  }
  if(run.level&&run.order[run.found.length]!==b.shade)continue;
  const d=dist(position,b);
  if(d<best){best=d;run.target=b;}
 }
 if(best>1.19||!lineClear(world,position,run.target,.12))return null;
 const found=run.target.shade;
 run.found.push(found);run.target=null;
 return found;
}

// Sample the path the player actually took so followers turn around corners.
export function trailPoint(path,gap){
 let last=path[0];
 for(let i=1;i<path.length;i++){
  const next=path[i],span=dist(last,next);
  if(span>=gap&&span>0)return {x:last.x+(next.x-last.x)*gap/span,z:last.z+(next.z-last.z)*gap/span,yaw:Math.atan2(last.x-next.x,last.z-next.z)};
  gap-=span;last=next;
 }
 return last;
}
