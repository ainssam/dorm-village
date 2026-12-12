import {portrait,withPortraits} from './play-images.js';
import {boardUI} from './play.js';
import {paint, flower} from './play-garden.js';
import {imageKey} from './play-model.js';

const places=['아침 꽃밭','숲 오솔길','노을 언덕','별빛 언덕','모래사장','보슬비','무지개'];
const moods=['방긋','깜짝','활짝','새근새근','두근두근','윙크'];
const friends=['도름이 혼자','모아','아르마딜로','카피바라','토리','친칠라','카페 강아지'];
const guests=['moa-playmate','armadillo','capybara','gardener-hedgehog','chinchilla','cafe-dog'];
const titles=['별 보러 가는 날','빗방울 음악회','파도야, 안녕','작은 모험','우리의 비밀','도름이의 하루'];
const words=[
  '어? 누가 불렀나?', '찾았다, 내 친구!', '별 보러 갈까?', '별이 쏟아져!',
  '비가 오려나 봐.', '톡, 토독, 톡!', '같이 노래하자!', '무지개가 떴어!',
  '바다가 보고 싶어.', '파도야, 안녕!', '모래가 간질간질.', '내일 또 만나자.',
  '내 곁에 있어 줘.', '아직은 좀 무서워.', '우리 같이 해 볼까?', '너랑 있으니 좋아.',
  '잠깐만, 쉬었다 가.', '눈 좀 붙일게…', '앗, 꿈이었어?', '오늘도 고마워!',
  '쉿, 우리만의 비밀!', '꼬불머리가 간지러워!', '우와, 대단해!', '이게 뭐지?', '…'
];

// Each row is a little script. Edits always clone the panel data.
export const comicStories=[
  [[0,1,0,0],[1,2,1,1],[2,0,1,2],[3,2,1,3]],
  [[1,4,0,4],[5,1,2,5],[5,2,2,6],[6,5,2,7]],
  [[0,4,3,8],[4,1,3,9],[4,2,3,10],[2,5,3,11]]
];
export function newComic(i=0) {
  return comicStories[i].map(([place,mood,friend,line])=>({place,mood,friend,line,speaker:0}));
}

const ink='#583b35', white='#fffef6', dark='#362e34';
const sunny='#ffd565';
function sparkle(p,x,y,size,col) {
  p.at(x,y,0,size,()=>p.curve('M0 -20 Q1 -2 15 0 Q1 2 0 20 Q-1 2 -15 0 Q-1 -2 0 -20',col));
}
function setting(p,loc) {
  const {box,oval,curve,at}=p;
  const sky=['#addee9','#fae6a7','#f9ac86','#344874','#8cd6ee','#9fbcd8','#bbe5e9'][loc];
  const floor=['#b4d386','#b1cc80','#cbb573','#729c90','#fbe0b2','#a6c0a0','#9ed09e'][loc];
  box(0,0,444,410,0,sky);
  if(loc===3){
    for(let i=0;i<26;i++)sparkle(p,(i*139+34)%436,84+(i*47)%175,.25+(i%4)*.2,i%3?'#fff7c9':'#f2c96e');
    oval(339,144,44,44,'#ffe598');oval(354,126,42,42,sky);
  }else if(loc===5){
    for(let i=0;i<98;i++)at((i*173)%448,(i*47)%312,-.26,1,()=>box(0,0,4,20,2,'#e1f0ff'));
  }else if(loc===6){
    for(const [i,color] of ['#ef9f89','#ffcf86','#fff9ab','#84c7a1','#87b0d7','#ad9bd1'].entries())
      at(216,279,0,1-i*.066,()=>curve('M-205 0 A205 205 0 0 1 205 0',null,color,18));
  }else {
    oval(366,loc===2?205:125,loc===2?68:35,loc===2?68:35,loc===2?'#ffe1a1':sunny);
    for(const [x,y] of [[40,128],[273,178]]) {
      oval(x,y,52,12,'#fff9de');oval(x-7,y-12,23,16,'#fff9de');oval(x+22,y-7,18,14,'#fff9de');
    }
  }
  if(loc===4){
    box(0,206,444,180,0,'#5bb6c5');
    for(let i=0;i<16;i++) box(i*137%430,220+i*7%92,18+i%4*5,4,2,'#d4f0e6');
    at(292,194,0,.85,()=>{
      curve('M-47 0H47L24 28H-18Z','#df8363',ink);
      curve('M-37 -8L0 -67L0 -8Z',white,ink);
      curve('M7 -8L7 -53L37 -8Z',sunny,ink);
    });
    oval(222,407,445,96,'#fff4d8');
  }else{
    oval(370,329,261,123,loc===3?'#516f78':'#92b379');
    oval(57,352,300,117,loc===3?'#496473':'#82ad72');
    if(loc===1){
      for(let i=0;i<6;i++){
        const x=[14,85,310,365,410,450][i], y=i%2?169:130;
        box(x-9,y,18,177,6,'#95633e',ink);
        oval(x,y,54,73,i%2?'#79b283':'#629978','#4b795f');
        oval(x-14,y-21,25,36,'#92cc87');
      }
    }
  }
  oval(210,449,452,136,floor);
  for(let i=0;i<14;i++)oval((i*67+24)%444,(i*37)%70+330,9,3,'#593d2c20');
  if([0,1,6].includes(loc)){
    for(let i=0;i<7;i++)flower(p,[22,59,88,356,402,437,196][i],332+(i*19)%65,.55+(i%3)*.18,i%2?'#ffdb75':'#fff6de');
  }
}

function friend(c,p,type,place){
  // Gallery portraits are half-length. Nest the bottom of the portrait in
  // the dune or meadow, with the same foreground extending across its feet.
  const guest=p.poses[moods.length+type-1];
  portrait(c,guest,329,354,181,181);
  const sea=place===4,night=place===3;
  const light=sea?'#ffe19a':night?'#75aaa3':'#a3c373';
  const shade=sea?'#ecc284':night?'#52847b':'#81ad71';
  p.curve('M191 415 Q215 353 256 345 Q337 317 455 342 V420 H191Z',shade);
  p.curve('M194 415 Q261 323 449 347 V420 H194Z',light);
  for(let i=0;i<4;i++){
    const x=261+48*i,y=358+((i*17)%31);
    if(sea)p.oval(x,y,10,4,'#dcaf76');
    else if(night)sparkle(p,x,y,.57,'#fff2a5');
    else flower(p,x,y,.58,i%2?'#fff8dc':'#ffcc8d');
  }
}

function drawPanel(c,p,frame) {
  const {place,mood,friend:kind,line,speaker}=frame;
  const solo=!kind, x=solo?222:137;
  c.save();c.beginPath();c.roundRect(0,0,444,410,23);
  c.clip();
  setting(p,place);
  p.oval(x,355,91,15,'#523f3128');
  portrait(c,p.poses[mood],x,365,226,239);
  if(mood===2||mood===5)sparkle(p,x-99,199,.94,'#fff6ad');
  if(kind)friend(c,p,kind,place);
  const tail=speaker&&kind?328:x+32;
  const bubble='M57 16H387Q422 16 422 50V65Q422 99 387 99H'+(tail+30)+'L'+(tail-6)+' 122L'+(tail-9)+' 99H57Q22 99 22 65V50Q22 16 57 16Z';
  p.curve(bubble,white,ink,4);
  c.textAlign='center'; c.textBaseline='middle'; c.fillStyle=dark;
  c.font='36px Jua,Pretendard,sans-serif';
  c.fillText(words[line],222,57,360);
  c.restore();
  c.beginPath();c.roundRect(0,0,444,410,23);c.strokeStyle=ink;c.lineWidth=5;c.stroke();
}

function renderComic(canvas,poses,panels,title,reading=-1) {
  const c=canvas.getContext('2d');
  const p={...paint(c),poses};
  c.lineJoin=c.lineCap='round';
  c.fillStyle='#fff2d8';c.fillRect(0,0,960,960);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;
  c.font='52px Jua,Pretendard,sans-serif';
  c.fillText(titles[title],480,49);
  for(const x of [190,770])sparkle(p,x,47,1.3,'#df8b45');
  if(reading>=0){
    p.at(36,108,0,2,()=>drawPanel(c,p,panels[reading]));
  }else{
    panels.forEach((frame,i)=>p.at(24+i%2*468,94+Math.floor(i/2)*432,0,1,()=>drawPanel(c,p,frame)));
  }
}

export function mountComic(root,ctx) {
  return withPortraits(root,ctx,[0,4,3,2,6,5,...guests],poses=>mountPanels(root,ctx,poses));
}

function mountPanels(root,ctx,poses) {
  const {host,canvas,group,inputs,actions,button,grid,save,pop,board,report,note,choose}=boardUI(root,'comic');
  canvas.width=canvas.height=960;
  group.style.inset='9.8% 2.5% 2.5%';
  group.style.gap='2.5%';
  let title=0, active=0, reading=false, panels=newComic();
  const cells=grid(2,2,i=>select(i));
  const positions=document.createElement('div');
  positions.className='dp-strip-slots';
  const jumps=cells.map((_,i)=>button((i+1)+'컷',()=>select(i)));
  positions.append(...jumps);inputs.append(positions);
  const pick=(caption,names,set)=>choose(caption,names,0,i=>{set(i);draw();}).querySelector('select');
  const headline=pick('만화 제목',titles,i=>{title=i;});
  const speech=pick('말풍선',words,i=>{panels[active].line=i;});
  const face=pick('도름이 표정',moods,i=>{panels[active].mood=i;});
  const place=pick('배경',places,i=>{panels[active].place=i;});
  const pal=pick('등장인물',friends,i=>{panels[active].friend=i;if(!i)panels[active].speaker=0;});
  const speaker=pick('말하는 친구',['도름이','옆 친구'],i=>{panels[active].speaker=i;});
  headline.closest('label').classList.add('dp-headline');
  speech.closest('label').classList.add('dp-line');
  const read=button('한 컷씩 읽기',()=>{
    reading=!reading;
    select(reading?0:active);
    board.scrollIntoView({block:'nearest'});
  });
  const next=button('다음 컷',()=>select((active+1)%4));
  actions.append(read,next);
  board.parentElement.append(actions);
  save.hidden=false;save.textContent='네 컷 만화 간직하기';
  const examples=document.createElement('details');
  const legend=document.createElement('summary');
  legend.textContent='다른 이야기로 시작';
  const warning=document.createElement('p');
  warning.textContent='이야기를 고르면 지금 편집한 네 칸이 모두 바뀌어요.';
  examples.append(legend,warning);
  examples.className='dp-scripts';
  comicStories.forEach((_,i)=>{
    examples.append(button(titles[i],()=>{
      panels=newComic(i);title=i;reading=false;
      examples.open=false;
      select(0);
      jumps[0].focus({preventScroll:true});
      board.scrollIntoView({block:'start'});
    }));
  });
  save.after(examples);
  note('바꾸고 싶은 칸을 눌러요. 표정과 말풍선을 고르면 나만의 이야기가 돼요.');
  function select(index) {
    active=index;
    draw();pop(board);
  }
  function draw() {
    const f=panels[active];
    for(const [control,i] of [[headline,title],[speech,f.line],[face,f.mood],[place,f.place],[pal,f.friend],[speaker,f.speaker]])control.selectedIndex=i;
    speaker.disabled=!f.friend;
    renderComic(canvas,poses,panels,title,reading?active:-1);
    cells.forEach((cell,i)=>{
      const frame=panels[i];
      const detail=(i+1)+'컷 · '+places[frame.place]+' · '+moods[frame.mood]+' · '+(frame.speaker?friends[frame.friend]:'도름이')+' “'+words[frame.line]+'”';
      cell.setAttribute('aria-label',detail);
      cell.setAttribute('aria-pressed',active===i);
      jumps[i].setAttribute('aria-pressed',active===i);
      jumps[i].title=detail;
    });
    group.hidden=reading;
    host.classList.toggle('dp-reading',reading);
    next.textContent=active===3?'첫 컷으로':'다음 컷';
    read.textContent=reading?'전체 보기':'한 컷씩 읽기';
    read.setAttribute('aria-pressed',reading);
    report((active+1)+'컷 · '+(f.speaker?friends[f.friend]:'도름이')+' “'+words[f.line]+'”');
  }
  save.onclick=()=>{
    const exportSheet=document.createElement('canvas');
    exportSheet.width=exportSheet.height=960;
    renderComic(exportSheet,poses,panels,title);
    ctx.finish({id:'comic-'+imageKey(JSON.stringify([title,panels])),title:titles[title]+' · 네 컷 만화',image:exportSheet.toDataURL('image/png')});
  };
  draw();
  document.fonts?.load('36px Jua').then(()=>{if(!ctx.signal.aborted)draw();}).catch(()=>{});
}
