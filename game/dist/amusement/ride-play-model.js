// The miniature games only read the ride's clock. Pausing, boarding, exiting,
// frame rate and reduced motion remain under the existing ride owner's control.
import {CAROUSEL,VIKING} from './layout.js';

export const RIDE_GAMES={
 carousel:{name:'리본 엮기',icon:'✿',count:5,goal:3},
 viking:{name:'별 잡기',icon:'★',count:4,goal:2},
 coaster:{name:'사진 놀이',icon:'▣',count:3,goal:2},
};
const combos=[[0,1,0,0,1],[1,1,0,1,0],[1,0,0,1,1],[0,1,1,0,0]];
const windows=[[2.4,5.6,8.35],[2,4.6,8.2],[2.8,5.1,7.65]];
const halfSwing=VIKING.period/2;
const clamp=x=>Math.max(0,Math.min(1,x));
// The very first swing is damped until the boat finishes accelerating.
// Solve the maximum of the same quintic ramp * sine used by VikingRide.
function firstCrest(){
 let lo=halfSwing/2,hi=halfSwing;
 for(let n=0;n<18;n++){
  const t=(lo+hi)/2,u=t/VIKING.rampDuration,w=Math.PI/halfSwing;
  const v=30*u*u*(1-u)**2/VIKING.rampDuration*Math.sin(w*t)+u**3*(10-15*u+6*u*u)*w*Math.cos(w*t);
  if(v>0)lo=t;else hi=t;
 }
 return (lo+hi)/2;
}
const initialPeak=firstCrest();

export function createRidePlayModel({kind,ride,onWin=()=>false,reduced=false}){
 const rules=RIDE_GAMES[kind],s={
  phase:'idle',round:0,hard:false,hits:0,combo:0,chain:0,best:0,marks:[],times:[],
  pulse:0,feedback:'',feedbackUntil:0,won:false,unlocked:false,
 };
 const gentle=()=>!!(ride.reduced||(typeof reduced==='function'?reduced():reduced));
 const now=()=>kind==='coaster'?ride.lapTime:ride.activeTime;
 const canJoin=()=>!ride.done&&!ride.exitRequested&&!ride.paused&&['active','entering'].includes(ride.phase);
 const available=()=>canJoin()&&ride.phase==='active';
 function begin(){
  const start=now(),pattern=(s.round-1)%windows.length;
  s.phase='play';s.ribbons=combos[(s.round-1)%combos.length];s.feedbackUntil=0;s.feedback='';s.index=0;s.gentle=gentle();
  if(kind==='carousel'){
   const beat=2*Math.PI/CAROUSEL.maxSpeed/(s.hard?11:8);
   s.times=Array.from({length:rules.count},(_,i)=>start+beat*(1+i));
  }else if(kind==='viking'){
   const motion=ride.motionTime??start;
   const next=motion+1.25<=initialPeak?initialPeak:Math.max(1,Math.ceil((motion+1.25)/halfSwing-.5))*halfSwing+halfSwing/2;
   // In the second route, alternate high and low catches.
   const first=start+next-motion,second=next===initialPeak?start+1.5*halfSwing-motion:first+halfSwing;
   s.times=s.hard?[first,first+halfSwing/2,second,second+halfSwing/2]:[first,second,second+halfSwing,second+halfSwing*2];
   if(next===initialPeak&&s.hard)s.times[1]=start+halfSwing-motion;
  }else{
   s.times=windows[pattern].map(t=>start+t*(s.hard?.72:1));
  }
  s.window=kind==='coaster'?(s.hard?.36:.68):(s.hard?.38:.72);
  if(kind==='carousel')s.window=s.hard?.5:.78;
  cue();
 }
 function cue(){
  s.target=s.ribbons[s.index];
  s.low=kind==='viking'&&s.hard&&s.index%2===1;
  s.time=s.times[s.index];s.until=s.time-now();
  s.position=clamp(.5-s.until/3.2);
  s.aligned=s.gentle||Math.abs(s.until)<=s.window;
 }
 function start(hard=false){
  if(!canJoin()||!['idle','result'].includes(s.phase))return false;
  Object.assign(s,{round:s.round+1,hard,hits:0,combo:0,chain:0,marks:[],won:false,unlocked:false,pulse:0});
  if(ride.phase==='entering'||(kind==='coaster'&&(ride.state!=='lap'||ride.lapDuration-ride.lapTime<10))){
   s.phase='waiting';s.lap=(ride.completedLaps??0)+(ride.state==='lap'?1:0);
  }else begin();
  return true;
 }
 function settle(mark){
  const t=now(),hit=mark==='hit'||mark==='perfect';
  s.marks.push(mark);
  if(hit){s.hits++;s.combo++;s.chain=Math.max(s.chain,s.combo);}
  else s.combo=0;
  s.pulse=t;s.feedbackUntil=t+.52;
  s.feedback=mark==='wrong'?'다른 무늬였어요':mark==='miss'?'다음 기회에!':mark==='early'?'조금 빨랐어요':mark==='late'?'조금 늦었어요':
   s.combo>1?s.combo+'번 연속!':mark==='perfect'?'딱 맞았어요!':kind==='carousel'?'리본을 이었어요!':kind==='viking'?'별을 잡았어요!':'찰칵!';
  s.index++;
  if(s.index===rules.count){
   s.phase='result';s.best=Math.max(s.best,s.chain);s.won=s.hits>=rules.goal;
   if(s.won)s.unlocked=onWin()===true;
  }else cue();
 }
 function sync(){
  if(!available())return;
  if(s.phase==='waiting'&&(kind!=='coaster'||(ride.state==='lap'&&ride.completedLaps>=s.lap)))begin();
  if(s.phase!=='play')return;
  if(kind==='coaster'&&ride.state!=='lap'){
   while(s.phase==='play')settle('miss');
   return;
  }
  s.gentle=gentle();
  cue();
  // A missed window advances without requiring the player to dismiss anything.
  while(s.phase==='play'&&!s.gentle&&s.until < -s.window)settle('miss');
 }
 function hit(choice=0){
  if(!available())return false;
  sync();
  if(s.phase!=='play'||now()<s.feedbackUntil)return false;
  const right=kind!=='carousel'||choice===s.target;
  const mark=!right?'wrong':(!s.aligned&&(kind!=='carousel'||s.hard))?(s.until>0?'early':'late'):
   !s.gentle&&Math.abs(s.until)<.24?'perfect':'hit';
  settle(mark);
  return true;
 }
 function close(){s.phase='idle';s.marks=[];s.pulse=0;}
 return{start,sync,hit,close,now,state:s,rules};
}
