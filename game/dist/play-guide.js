import {GARDEN_BEDS} from './world/garden-layout.js';
// Small, optional starting points. Times describe a visit, never a deadline.
export const GUIDE_MOODS=[{id:'all',label:'모두 보기'},{id:'rest',label:'잠깐 쉬기'},{id:'play',label:'가볍게 놀기'},{id:'learn',label:'만들고 배우기'}];
const groups={
 rest:['park','courtyard','home','library','playground','principalOffice','infirmary','music','bakeryCafe','observatoryIsland','amusementIsland','coasterGarden'],
 play:['playground','amusementIsland','amusementCircuit','bumperCourt','coasterGarden','schoolGym','sportsField','classroom','park','courtyard','photoStudio','villageHarbor','villageAirport','amusementAirport'],
 learn:['schoolHall','schoolHall2','schoolHall3','korean','english','socialStudies','math','science','computerLab','music','art','library','homeStudy','homeKitchen','homePlayroom','workshop','bakeryCafe','postOffice','photoStudio','observatoryIsland','infirmary']
};
export const GUIDE_STARTS=[
 {roomId:'park',activityId:'park.flowers',mood:'rest',title:'꽃밭 곁에서 쉬어 가요',note:'꽃밭에서 물을 주고, 연못 앞에서 잠깐 쉬어요.',time:'2–3분 산책'},
 {roomId:'photoStudio',activityId:'photoStudio.table',mood:'play',title:'첫 사진 한 장을 집에 걸기',note:'배경과 자세를 골라 찍고 집 벽에 걸어요.',time:'3–5분 놀이',arrival:'‘도름이 사진 찍기’로 배경과 자세를 골라요'},
 {roomId:'homeStudy',activityId:'homeStudy.code',mood:'learn',title:'로봇에게 첫 심부름을',note:'컴퓨터에서 첫 공방을 열고 명령을 이어 봐요.',time:'3–5분 만들기',arrival:'‘로봇 공방 열기’로 첫 심부름을 시작해요'}
];
const normalize=value=>String(value??'').toLocaleLowerCase('ko').replace(/\s+/g,'');
const aliases={트레드밀:'러닝머신',권투:'복싱',요리:'레시피',코딩:'로봇',댄스:'춤'};
export function guideQueryMatches(text,query){const q=normalize(query);return !q||[q,aliases[q]].filter(Boolean).some(term=>normalize(text).includes(term));}
export function guidePlaces(places,{query='',mood='all',hints={}}={}){
 const matches=places.filter(room=>(mood==='all'||groups[mood]?.includes(room.id))&&guideQueryMatches([room.label,hints[room.id]??'',room.map?.caption??'',...(room.interactables??[]).map(t=>t.label??'')].join(' '),query));
 if(!query)return matches;
 // Prefer a named destination over a mention in another place's activities.
 return matches.sort((a,b)=>Number(guideQueryMatches(b.label,query))-Number(guideQueryMatches(a.label,query)));
}

export function parkStart(garden){
 const start=GUIDE_STARTS.find(item=>item.roomId==='park');
 if(garden?.phase==='growing')return {...start,activityId:'park.bench',title:'연못 곁에서 쉬어 가요',note:'꽃이 자라는 동안 벤치에 앉아 하늘을 바라봐요.',arrival:'공원 벤치에 앉아 잠깐 쉬어 가요'};
 if(garden?.phase==='ready'){
  const bed=GARDEN_BEDS.find(b=>!garden.harvestedBedIds?.includes(b.id));
  if(bed)return {...start,activityId:bed.id,title:'활짝 핀 꽃을 만나러 가요',note:bed.label+'에서 꽃잎을 모아 집을 꾸며요.',arrival:bed.label+'에서 꽃잎을 거둬요'};
 }
 return start;
}
