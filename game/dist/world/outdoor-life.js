import {createGardenBreeze} from './garden-breeze.js';
import {createFlowerVisitors} from './flower-visitors.js';
import {weatherScene} from '../weather/model.js';
import {timeOfDay} from './time-of-day.js';

const outdoors=new Set(['courtyard','park','playground','observatoryIsland','amusementIsland']);
export function attachOutdoorLife(view,id){
 if(!outdoors.has(id))return view;
 const breeze=createGardenBreeze(view.root);
 const visitors=createFlowerVisitors(view.root,id,breeze.flowers);
 const rotor=view.root.getObjectByName('coast.sails');
 const base=rotor?.rotation.z;
 let elapsed=0,angle=0,wind=1,wet=false,night=false,previousSecond=-1,closed=false,staticPose=false;
 const flags={};
 function update(dt,{reduced=false,paused=false,overview=false,weather,now=Date.now()}={}){
  if(closed||paused||!Number.isFinite(dt)||dt<=0)return;
  const second=Math.floor(now/1000);
  const changed=second!==previousSecond;
  if(changed){
   previousSecond=second;
   const s=weather?.getState();
   const scene=s?.enabled&&s.visualsEnabled?weatherScene(s.snapshot,{nowUtcMs:now,observerId:s.selectedCityId}):null;
   wind=scene&&scene.mode!=='decorative'?.64+.86*scene.windStrength:1;
   wet=!!scene&&scene.precipitation!=='none';
   night=timeOfDay(new Date(now)).id==='night';
  }
  if(reduced&&staticPose&&!changed&&overview===flags.overview)return;
  staticPose=reduced;
  // Cap the decorative work independently of player and physics ticks.
  elapsed+=Math.min(dt,.08);
  if(elapsed<1/32&&!changed&&!reduced&&overview===flags.overview)return;
  Object.assign(flags,{reduced,wind,night,wet,overview});
  breeze.update(elapsed,flags);
  visitors?.update(elapsed,flags);
  if(rotor){
   angle=reduced?0:(angle+elapsed*.29*wind)%(2*Math.PI);
   rotor.rotation.z=base-angle;
  }
  elapsed=0;
 }
 view.ambience={update,snapshot:()=>({wings:visitors?.snapshot()??[],mill:rotor?.rotation.z,flower:breeze.flowers[0]?.toArray(),wet,night})};
 const dispose=view.dispose;
 view.dispose=function(){
  if(closed)return;
  closed=true;visitors?.dispose();breeze.dispose();dispose.call(this);
 };
 return view;
}
