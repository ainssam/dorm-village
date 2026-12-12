import {SEASON_ITEMS} from './keepsakes.js';

const DAY_MS=86400000;
const seasons=['spring','summer','autumn','winter'];
const items=seasons.flatMap(s=>SEASON_ITEMS[s]);
// A day is already shifted to Korea. Formatting its UTC midnight avoids a
// second timezone conversion, including on the last day of a season.
const monthFormat=new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'numeric'});
const validDay=day=>Number.isSafeInteger(day)&&day>=0&&day<=100000000;

export function kstDay(now=Date.now()){
 return Math.floor((Number(now)+9*3600000)/DAY_MS);
}

export function seasonFor(day){
 if(!validDay(day))return null;
 const month=Number(monthFormat.format(day*DAY_MS));
 return month>=3&&month<=5?'spring':month>=6&&month<=8?'summer':month>=9&&month<=11?'autumn':'winter';
}

// One line to wonder about on the way out. The stop the player chooses
// contributes a different diary line on the way back.
const invitations={
 spring:[
  ['꽃잎 한 장의 여행','바람에 실려 온 꽃잎 한 장. 오늘은 어디에 내려앉을까요?'],
  ['싹이 트는 소리','새싹이 흙을 밀어내듯, 아주 작은 용기를 내 보는 날이에요.'],
  ['첫 나비의 길','노랑나비가 길을 잃었대요. 봄 냄새가 나는 곳을 알려 줄까요?'],
  ['연둣빛 편지','연둣빛 봉투에 오늘 가장 먼저 만난 봄을 넣어 봐요.'],
  ['빗방울이 떠난 자리','봄비가 지나간 자리에 햇살 한 줌을 나눠 줘요.'],
  ['민들레의 소원','홀씨가 날아가기 전에 속으로 작은 소원을 빌어 봐요.'],
  ['봄의 첫 줄','텅 빈 공책 맨 앞장에 무슨 이야기를 적고 싶나요?']
 ],
 summer:[
  ['수박 한 입','수박씨를 세다 말고 시원한 바람 한 줄기를 찾으러 가요.'],
  ['그늘의 모양','나뭇잎 사이로 쏟아진 빛이 바닥에 어떤 무늬를 만들까요?'],
  ['소나기가 지나면','잠깐 멈췄던 마을의 소리를 하나씩 찾아봐요.'],
  ['구름 돛단배','하얀 구름이 돛을 올렸어요. 도름이는 어디로 떠나고 싶나요?'],
  ['매미와 숨바꼭질','매미 소리가 뚝 그칠 때 들리는 작은 소리를 기억해 봐요.'],
  ['여름을 담은 병','투명한 유리병에 오늘 가장 시원했던 순간을 담아 봐요.'],
  ['길어진 하루','해가 천천히 져요. 덤으로 얻은 시간을 어디서 보낼까요?']
 ],
 autumn:[
  ['도토리 두 알','크기가 다른 도토리 두 알을 주머니에 넣고 길을 나서요.'],
  ['바스락 악보','가을이 작곡한 노래에 도름이의 박자를 더해 봐요.'],
  ['노을 한 숟갈','잘 익은 감처럼 붉은빛을 살짝 떠서 오늘 하루에 얹어 봐요.'],
  ['낙엽 책갈피','나중에 다시 펼쳐 보고 싶은 순간에 잎사귀를 끼워 둬요.'],
  ['여우 꼬리 구름','하늘을 살며시 쓸고 간 여우의 발자국을 상상해 봐요.'],
  ['풀벌레의 안부','멀리 있는 친구에게 풀벌레 노래와 함께 안부를 보내요.'],
  ['가을빛 물감','지금 이 순간에 색을 하나만 칠한다면 어떤 빛일까요?']
 ],
 winter:[
  ['손끝에 호호','두 손에 따뜻한 입김을 모아 첫발을 내디뎌요.'],
  ['목도리 한 코','목도리 한 코를 뜨듯 오늘도 소중한 순간 하나를 이어 봐요.'],
  ['눈사람의 옆자리','눈사람에게 들려줄 포근한 이야기를 하나 찾아볼까요?'],
  ['귤 향기','손끝에 남은 귤 향기처럼 오래 기억하고 싶은 건 뭘까요?'],
  ['창문에 그린 마음','김이 서린 유리창에 손가락으로 그리고 싶은 모양을 떠올려요.'],
  ['작은 등불','밤이 긴 계절이에요. 돌아오는 길을 밝혀 줄 추억 하나를 만나요.'],
  ['장갑 속 비밀','친구에게만 살짝 보여 주고 싶은 겨울 풍경을 골라 봐요.']
 ]
};

// Only repeatable discoveries with a single, stable destination belong here.
// Watering depends on harvest state and library seats change with the selected book.
function stop(activityId,moment,label,arrival,spring,summer,autumn,winter){
 return {activityId,roomId:activityId.split('.')[0],moment,label,arrival,memories:{spring,summer,autumn,winter}};
}
const resting=[
 stop('park.bench','pond-sky','연못 벤치에 앉기','공원 벤치에 앉아 물에 비친 하늘을 잠시 바라봐요.',
  '연못에 비친 새잎이 물결에 맞춰 고개를 끄덕였다.',
  '연못에 구름이 발을 담갔다. 내 발끝까지 시원해졌다.',
  '물 위에 뜬 나뭇잎 한 척에 작은 마음을 실어 보냈다.',
  '벤치에 앉아 연못 속 구름을 세었다. 동그란 두 개를 포개니 눈사람 같았다.'),
 stop('courtyard.bench','square-breeze','광장 벤치에서 쉬기','광장 벤치에 앉아 길들이 만나는 곳에 잠시 머물러요.',
  '광장에서 기다리니 꽃향기가 나보다 먼저 인사를 건넸다.',
  '광장 벤치에 앉아 다섯 갈래 길에서 온 바람을 나눠 가졌다.',
  '광장 벤치 옆에 바스락 소리가 났다. 가을이 쉬러 왔나 보다.',
  '광장에서 집으로 이어진 길을 눈으로 따라갔다. 발끝이 벌써 따뜻했다.'),
 stop('home.bed','home-dream','집 침대에 눕기','집 침대에 누워 이불 속에서 잠깐 눈을 감아 봐요.',
  '이불을 끌어당기니 햇살에 말린 봄 냄새가 났다.',
  '시원한 베개에 귀를 대고 파도 소리를 상상했다.',
  '이불 위에 누워 낙엽이 천천히 내려오는 꿈을 꾸었다.',
  '따끈한 이불 한쪽을 살짝 들었다. 발 시린 친구가 들어올 만큼.'),
 stop('infirmary.bed','school-rest','보건실에서 눈 붙이기','보건실 침대에 누워 천천히 숨을 골라 봐요.',
  '보건실 이불 끝에 봄볕이 걸려 있어 가만히 덮었다.',
  '한낮의 열기가 사르르 가셨다. 쉬고 나니 바깥 소리가 또렷했다.',
  '잠깐 눈을 감았더니 바람이 책장을 넘겨 주는 것 같았다.',
  '보건실에서 몸을 둥글게 말았다. 겨울잠 자는 아기 곰이 된 기분이었다.')
];
const playing=[
 stop('playground.swing','cloud-swing','그네에 올라타기','그네에 올라 앞뒤로 몇 번 살랑여 봐요.',
  '그네가 올라갈 때마다 꽃잎이 손에 닿을 것 같았다.',
  '그네로 바람을 부쳤다. 내 차례가 끝나면 나무 차례다.',
  '그네를 밀 때마다 하늘이 한 뼘 더 높아졌다.',
  '그네를 타고 바람을 안았다. 눈사람도 한번 태워 주고 싶었다.'),
 stop('classroom.board','chalk-star','교실 칠판에 별 그리기','교실 칠판에서 분필로 별을 그려 봐요.',
  '칠판에 별을 그렸는데 다섯 잎 달린 꽃처럼 보였다.',
  '칠판에 그린 별 하나가 반딧불이처럼 반짝이는 것 같았다.',
  '가을밤이 길어도 심심하지 않게 칠판에 별을 남겼다.',
  '별을 그리고 나니 손끝에 하얀 분필 눈이 내렸다.'),
 stop('playground.seesaw','together-seesaw','모아와 시소 타기','시소에 앉아 모아와 잠시 박자를 맞춰 봐요.',
  '모아가 올라가면 내가 내려왔다. 새싹이랑 뿌리처럼.',
  '모아와 번갈아 하늘로 올라갔다. 여름 파도를 타는 것 같았다.',
  '모아와 시소에 앉았다. 도토리 한 알을 더 얹으면 누가 높아질까?',
  '모아와 발을 굴렀더니 시린 발끝부터 따뜻해졌다.'),
 stop('sportsField.run','school-run','운동장 트랙 달리기','운동장 트랙에서 가볍게 달려 봐요. 다 돌아도, 잠깐 뛰어도 좋아요.',
  '트랙을 뛰니 겨울 내내 웅크렸던 내 그림자도 기지개를 켰다.',
  '트랙에서 바람과 나란히 달렸다. 누가 먼저인지 잊어버렸다.',
  '달리는 발소리 사이로 마른 잎 밟는 소리를 상상했다.',
  '트랙을 달리자 하얀 입김이 나만의 구름이 되었다.'),
 stop('playground.slide','cloud-slide','미끄럼틀 타기','미끄럼틀 계단을 올라 꼭대기에서 쭉 내려와요.',
  '계단을 한 칸씩 올라 꽃잎처럼 사뿐히 미끄러졌다.',
  '미끄럼틀을 타고 내려오며 시원한 물보라를 상상했다.',
  '미끄럼틀에서 낙엽 흉내를 냈다. 생각보다 빨리 내려왔다.',
  '미끄럼틀 위에서 잠깐 눈썰매를 탔다. 마음속에는 온통 하얀 언덕이었다.')
];

export function walkFor(day){
 const season=seasonFor(day);
 if(!season)return null;
 const stories=invitations[season], [title,text]=stories[day%stories.length];
 // Four resting stops and five play stops give twenty pairs. Neither lane
 // repeats tomorrow, even across New Year or when the season changes.
 const stops=[resting,playing].map(lane=>{
  const {memories,...place}=lane[(day+1)%lane.length];
  return {...place,memory:memories[season]};
 });
 return {season,title,text,stops};
}

export function initialWalk(){
 return {day:null,itemId:null,moment:null,earned:[],memories:[]};
}

export function nextKeepsake(walk,day){
 const season=seasonFor(day);
 if(!season||walk.day!==null&&walk.day>day)return null;
 if(walk.day===day)return walk.itemId;
 const local=SEASON_ITEMS[season],missing=id=>!walk.earned.includes(id);
 const first=local.find(missing);
 if(first)return first;
 // After finishing this season, bring back one item from each other season
 // in turn. Missing a month never puts an item out of reach.
 const index=seasons.indexOf(season);
 for(let row=0;row<local.length;row++){
  for(let offset=1;offset<seasons.length;offset++){
   const item=SEASON_ITEMS[seasons[(index+offset)%seasons.length]][row];
   if(missing(item))return item;
  }
 }
 return local[day%local.length];
}

export function completeWalk(walk,day,moment){
 if(!validDay(day)||walk.day!==null&&day<=walk.day)return walk;
 if(!walkFor(day).stops.some(s=>s.moment===moment))return walk;
 const itemId=nextKeepsake(walk,day),again=walk.earned.includes(itemId);
 return {
  day,itemId,moment,
  earned:again?walk.earned:[...walk.earned,itemId],
  memories:again?walk.memories:[...walk.memories,{day,moment}]
 };
}

export function validateWalk(raw){
 if(raw===undefined)return initialWalk();
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
 const {day,itemId,moment,earned,memories}=raw;
 if(!Array.isArray(earned)||!Array.isArray(memories)||earned.length!==memories.length||earned.length>items.length)return null;
 // Replay up to twelve first finds. This keeps the day, activity and reward
 // bound together without storing a new log entry every day forever.
 let walk=initialWalk();
 for(let i=0;i<earned.length;i++){
  const entry=memories[i];
  if(!entry||typeof entry!=='object'||Array.isArray(entry))return null;
  const next=completeWalk(walk,entry.day,entry.moment);
  if(next===walk||next.itemId!==earned[i]||next.earned.length!==i+1)return null;
  walk=next;
 }
 if(earned.length===items.length&&day!==walk.day)walk=completeWalk(walk,day,moment);
 return day===walk.day&&moment===walk.moment&&itemId===walk.itemId?walk:null;
}
