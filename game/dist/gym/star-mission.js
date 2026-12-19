import {BOXING_TIMING} from './boxing-model.js';

// Extra games use the station's own clock and verified outcomes. Button presses,
// paused time and automatic exercise never contribute to a star.
const goals={
 archery:['과녁에 두 발 연속','6점 이상 두 발 연속'],
 laser:['동그라미와 별 맞히기','원과 별 번갈아 세 번'],
 curling:['파란 돌 한 개 원 안에','파란 돌 두 개 원 안에'],
 climbing:['노랑부터 여섯 칸 완등','초록부터 리듬 타고 완등'],
 boxing:['세 박자 연속 성공','다섯 박자 연속 성공'],
 stairs:['네 걸음 리듬 잇기','일곱 걸음 리듬 잇기'],
 treadmill:['두 구간에서 3초씩 맞추기','세 구간에서 5초씩 맞추기']
};
export const missionTitle=(tool,hard)=>goals[tool][hard?1:0];
export const missionMode=tool=>tool==='treadmill'?'trail':['climbing','stairs','boxing'].includes(tool)?'manual':null;

function chain(results,qualifies){
 let count=0;
 for(const r of results)count=qualifies(r)?count+1:0;
 return count;
}
function archery(s,hard){
 const last=s.results.at(-1);
 const count=chain(s.results,r=>r.kind==='target'&&r.score>=(hard?6:2));
 let cue=hard?'안쪽 세 색을 노려요':'길게 당긴 뒤 놓아요';
 if(last){
  const {x,y}=last.point;
  const hint=y<.74?'조준을 더 높게':y>1.70?'조준을 더 낮게':x<0?'조금 오른쪽으로':'조금 왼쪽으로';
  cue=count?`${last.score}점! 한 발 더 이어 봐요`:`${last.score}점 · ${hint}`;
 }
 if(s.held)cue=s.draw>.94?'힘이 찼어요 · 지금 놓기!':`당기는 힘 ${Math.floor(s.draw*10)*10}%`;
 return {count,goal:2,cue,pulse:s.held&&s.draw>.94};
}
function laser(s,hard){
 let count=0,last=null;
 for(const r of s.results){
  if(r.kind!=='target'){if(hard){count=0;last=null;}continue;}
  if(r.target!==last)count++;
  else if(hard)count=1;
  last=r.target;
 }
 const next=last==='plate'?'star':'plate',offset=s.aim?.[next];
 const target=next==='plate'?'원':'별';
 let cue='다음은 '+target+'!';
 const pulse=!!s.aim?.hit&&s.aim.hit!==last&&!s.cooldown;
 if(pulse)cue=(s.aim.hit==='plate'?'원':'별')+' 조준 완료 · 지금 쏘기!';
 else if(offset&&!s.cooldown){
  const {x,y}=offset;
  const direction=Math.abs(y)>Math.abs(x)?(y>0?'높게 ↑':'낮게 ↓'):(x>0?'오른쪽 →':'왼쪽 ←');
  cue=target+' 조준 · 조금 더 '+direction;
 }
 return {count,goal:hard?3:2,cue,pulse};
}
function curling(s,hard){
 const mine=s.results.filter(r=>r.team==='player');
 const last=s.stones.find(stone=>stone.id===s.released+1&&stone.team==='player');
 const pulse=s.state==='aiming'&&s.power>=.77&&s.power<=.83;
 let cue=pulse?`힘 ${Math.round(s.power*100)}% · 방향을 골라요`:`힘 ${Math.round(s.power*100)}% · 80%를 노려요`;
 if(s.state==='sliding')cue='원 안에 멈출까요?';
 else if(last&&mine.length)cue=last.z<15.4?'조금 더 세게 밀어요':last.z>18.6?'조금 더 살살 밀어요':'다음 돌은 옆으로 비켜 보내요';
 return {count:mine.filter(r=>r.points>0).length,goal:hard?2:1,cue,pulse};
}
function climbing(s,hard,m){
 const correct=s.firstHold===(hard?'left-easy':'left-high');
 if(s.completed>m.steps){
  m.chain=m.steps&&s.elapsed-m.time>2.25?1:m.chain+1;
  m.time=s.elapsed;m.steps=s.completed;m.best=Math.max(m.best,m.chain);
 }
 const rhythm=hard&&m.best<3;
 const cue=!s.completed?(hard?'초록부터 · 세 칸은 잇달아!':'첫 손은 노랑으로!'):
  !correct?'다음엔 '+(hard?'초록':'노랑')+'부터 올라요':rhythm?'쉬지 않고 세 칸 이어 봐요':
  s.completed===4?'이번엔 다른 색으로!':s.completed===5?'마지막 손잡이를 꼭 잡아요':'한 칸씩 차근차근!';
 return {count:correct?Math.min(s.completed,rhythm?5:6):0,goal:6,cue};
}
function boxing(s,hard,m){
 const slot=Math.floor((s.elapsed+1e-6)/BOXING_TIMING.beat);
 // A punch is verified at contact. A dodge is credited at the end of its beat.
 function hit(at){m.chain=m.lastSlot===at-1?m.chain+1:1;m.lastSlot=at;}
 if(s.dodges>m.dodges)hit(slot-1);
 if(s.contacts>m.contacts)hit(slot);
 if(m.lastSlot<slot-1)m.chain=0;
 m.dodges=s.dodges;m.contacts=s.contacts;
 const next=s.expected==='dodge'?'피하기':s.expected==='left'?'왼손':'오른손';
 const press=BOXING_TIMING.cue-BOXING_TIMING.extension;
 const cue=m.lastSlot===slot?'딱 맞았어요!':s.beat<press-.2?next+' 준비':s.beat<press+.21?next+' 지금!':'다음 박자를 기다려요';
 return {count:m.chain,goal:hard?5:3,cue,pulse:s.beat>=press-.2&&s.beat<press+.21&&m.lastSlot!==slot};
}
function stairs(s,hard,m){
 const grace=hard?.22:.45;
 if(s.invalidIntent!==m.errors){m.chain=0;m.errors=s.invalidIntent;}
 if(s.transfers>m.steps){
  m.chain=s.elapsed-m.time<=1/s.tempo+grace?m.chain+1:1;
  m.time=s.elapsed;m.steps=s.transfers;
 }
 if(!s.moving&&s.elapsed-m.time>grace)m.chain=0;
 const left=s.expected==='left';
 const cue=s.queued?'좋아요! 발이 닿을 때까지':s.moving?(left?'왼발을 미리 눌러요':'오른발을 미리 눌러요'):(left?'왼발부터 시작!':'오른발부터 시작!');
 return {count:m.chain,goal:hard?7:4,cue,pulse:!s.queued};
}
function treadmill(s,hard,m){
 const seconds=hard?5:3;
 // Attribute only actual matched time, including the tick on a section boundary.
 const delta=Math.max(0,s.matchedSeconds-m.matched);
 const prior=m.section===s.trailIndex?0:Math.min(delta,Math.max(0,10*s.trailIndex-m.time));
 m.segments[m.section]+=prior;
 m.section=s.trailIndex;m.segments[m.section]+=delta-prior;
 m.time=s.elapsed;m.matched=s.matchedSeconds;
 const done=t=>t>=seconds-1e-6;
 const t=m.segments[m.section],left=Math.ceil(seconds-t);
 const cue=done(t)?'이 구간 성공! 숨을 골라요':s.matched?`이대로 ${left}초만 더!`:`목표 ${s.targetSpeed.toFixed(2)}에 ${left}초 맞춰요`;
 return {count:m.segments.filter(done).length,goal:hard?3:2,cue,pulse:s.matched&&!done(t)};
}
const games={archery,laser,curling,climbing,boxing,stairs,treadmill};
export function createStarMission(tool,hard=false,onWin=()=>false){
 const mode=missionMode(tool);
 const memory={time:0,chain:0,best:0,steps:0,errors:0,contacts:0,dodges:0,lastSlot:-2,section:0,matched:0,segments:[0,0,0]};
 let state=null;
 return function update(s){
  if(state?.won||s.paused||s.exiting||mode&&mode!==s.mode)return state;
  if(s.state==='stopping'&&s.reason!=='complete'&&s.stopReason!=='complete'&&s.stopReason!=='duration')return state;
  state=games[tool](s,hard,memory);
  if(state.count>=state.goal){
   state.won=true;
   state.cue=onWin()?'달토끼가 찾아왔어요!':hard?'멋져요! 두 번째 별!':'별을 땄어요!';
  }
  return state;
 };
}
