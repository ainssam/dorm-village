import {CAROUSEL as C} from './layout.js';
import {carouselBoardFrame,carouselExitFrame} from './carousel-boarding.js';

// Horse-local axes: +X points along the track. The full-size seated avatar
// touches the saddle at .1665 above its root, the stirrups at -.0329.
export const PONY=Object.freeze({
 index:2,track:2.22,saddleX:-.21,rootY:1.129,station:Math.PI/2,
 lift:.164,stirrupY:1.096,gripY:1.718,gripX:.21
});
const blend=value=>{const t=Math.max(0,Math.min(1,value));return t*t*(3-2*t);};
const tween=(a,b,t)=>a+(b-a)*t;
const horse=(align,lift=0)=>({align,lift});

export function saddleFrame(angle){
 // Four gentle rises per circuit. Starting, pausing and braking all share
 // the single carousel clock. A full turn ends exactly at boarding height.
 const lift=PONY.lift*Math.sin(2*angle)**2;
 const sin=Math.sin(angle),cos=Math.cos(angle);
 return {x:C.x+sin*PONY.track+cos*PONY.saddleX,z:C.z+cos*PONY.track-sin*PONY.saddleX,
  y:PONY.rootY+lift,yaw:angle+Math.PI/2,pitch:0,roll:0,pose:1,
  carouselAngle:angle,carouselRamp:0,carouselHorse:horse(1,lift)};
}

export function boardSaddle(from,time,outward=false){
 // The horse moves to the same gate as the coach. The ramp stays aligned
 // with the path while the rider walks to the landing.
 const t=outward?C.dismountDuration-time:time;
 if(t<2.8){
  const p=outward?carouselExitFrame(2.1+(2.8-t)*3.6/2.8):carouselBoardFrame(from,t);
  return {...p,carouselHorse:horse(blend(t/2.65))};
 }
 const seat=saddleFrame(0),turn=blend((t-2.8)/.76);
 const step=blend((t-3.56)/1.55),across=blend((step-.18)/.82);
 const pose=blend((step-.12)/.78);
 // A short vault from the raised landing. Lift the feet clear before they
 // move across the saddle, then settle into the two stirrups.
 return {...seat,x:C.x+PONY.saddleX*turn,z:tween(C.z+C.seatRadius+.75,seat.z,across),
  y:tween(C.seatTop,PONY.rootY,blend(step/.62))+.24*Math.sin(Math.PI*step),
  yaw:tween(outward?0:Math.PI,seat.yaw,turn),pose,
  carouselRamp:1-blend((t-5.4)/.3)};
}
