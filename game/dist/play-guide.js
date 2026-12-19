import {games,sections} from './dormi/catalog.js';
import {FRIENDS} from './village/friendships.js';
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
const aliases={트레드밀:'러닝머신',권투:'복싱',요리:'레시피',코딩:'로봇',댄스:'춤',운동:'체육관',헬스장:'체육관',놀이공원:'놀이섬',롤러코스터:'코스터',달리기:'러닝머신',선물:'엽서',옷갈아입기:'옷장',옷입히기:'옷장',틀린그림찾기:'달라진그림',숨은그림찾기:'숨은도름이',그림퍼즐:'퍼즐',편지:'그림엽서',인생네컷:'네컷',사진네컷:'네컷',비누방울:'비눗방울',리듬게임:'리듬',카트레이싱:'카트',낚시터:'낚시',레이저:'빛표적'};
export function guideQueryMatches(text,query){const q=normalize(query);return !q||[q,Object.hasOwn(aliases,q)&&aliases[q]].filter(Boolean).some(term=>normalize(text).includes(term));}
export function guidePlaces(places,{query='',mood='all',hints={}}={}){
 const matches=places.filter(room=>(mood==='all'||groups[mood]?.includes(room.id))&&([room.label,hints[room.id]??'',room.map?.caption??'',...(room.interactables??[]).map(t=>t.label??'')].some(text=>guideQueryMatches(text,query))));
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

// A named activity should land at its interaction point. A room name alone
// keeps the normal entrance. Live collision checks still run in travelMap.
export function guideStop(room,query,garden){
 if(!normalize(query)||normalize(room.label)===normalize(query))return null;
 const match=room.interactables?.find(t=>t.id&&t.label&&guideQueryMatches(t.label,query));
 if(!match)return null;
 if(room.id==='park'&&match.id==='park.flowers')return parkStart(garden);
 return {roomId:room.id,activityId:match.id,arrival:match.label+' · 행동 버튼이나 E를 눌러요'};
}

const moods={
 play:[...sections['두뇌 놀이'],...sections['함께 놀기'],'strip','sand'],
 learn:[...sections['그리기'],...sections['만들기'],'shade','rhythm','stars'],
 rest:['care','butterfly','sand','bubble','postcard','stars','color','find']
};
const groupByMode=new Map(Object.entries(sections).flatMap(([name,modes])=>modes.map(id=>[id,name])));
export function guideMatches(query,mood='all'){
 const term=normalize(query);
 if(!term)return {modes:[],friends:[]};
 const roster=['친구','친구들','주민','마을주민','인사'].includes(term);
 const modes=roster?[]:Object.keys(games).filter(mode=>{
  if(mood!=='all'&&!moods[mood]?.includes(mode))return false;
  const [name,place,,,blurb]=games[mode];
  return ['보물책',name,name.replace('도름이',''),place,blurb,groupByMode.get(mode)].some(text=>guideQueryMatches(text,term));
 });
 const friends=Object.keys(FRIENDS).filter(id=>{
  const f=FRIENDS[id];
  return (mood==='all'||groups[mood]?.includes(f.roomId))&&
   (roster||guideQueryMatches(f.name,term));
 });
 return {modes,friends};
}

// Themed shortcuts reuse actual interaction IDs and labels from the loaded rooms.
const tours={
 운동:{schoolGym:['archery','climbing','boxing','curling','laser','treadmill','stairs','pass'],
  sportsField:['baseball','race','run','pullup','pass','throw','ball','climb']},
 놀이공원:{amusementIsland:['carousel','viking','claw','fish-scoop'],amusementCircuit:['kart'],bumperCourt:['car'],coasterGarden:['car']},
 낚시:{park:['fishing'],courtyard:['fishing']}
};
export function guideTour(places,query,mood='all'){
 const term=normalize(query);
 const key=({놀이기구:'놀이공원',놀이동산:'놀이공원',스포츠:'운동',낚시터:'낚시'})[term]??term;
 if(!Object.hasOwn(tours,key))return [];
 return Object.entries(tours[key]).flatMap(([roomId,ids])=>{
  if(mood!=='all'&&!groups[mood]?.includes(roomId))return [];
  const room=places.find(r=>r.id===roomId);
  if(!room)return [];
  return ids.map(suffix=>room.interactables.find(t=>t.id===roomId+'.'+suffix)).filter(Boolean).map(({id,label})=>({
   roomId,activityId:id,label,place:room.label,arrival:label+' · 행동 버튼이나 E를 눌러요'
  }));
 });
}
