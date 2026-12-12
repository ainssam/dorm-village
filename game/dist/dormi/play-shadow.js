import {portrait} from './play-images.js';
import {paint} from './play-garden.js';
import {imageKey} from './play-model.js';

const positions=['손전등','도름이','친구'];
const guests=['토끼','고양이','아기 새'];
const poses=['손 흔들기','꾸벅 인사','폴짝 뛰기','하트 그리기'];
const lines=['누구야?','여기 있었구나!', '반가워, 내 친구!', '따라와 봐!', '하나, 둘, 셋!', '둥실, 달까지!', '토닥토닥', '조금만 더 놀자.', '잘 자, 좋은 꿈 꿔.', '우리만의 비밀이야.', '쉿! 별이 지나간다.', ''];
const frameDuration=2300;
const ink='#34283d', pole='#754338', silk='#ffdda1';
const limit=(n,a,b)=>Math.max(a,Math.min(n,b));

export function newShow(){
  return [
    {light:{x:238,y:413},hero:{x:244,y:478},guest:{x:701,y:487},pose:0,line:0},
    {light:{x:600,y:365},hero:{x:394,y:469},guest:{x:599,y:477},pose:2,line:1},
    {light:{x:443,y:367},hero:{x:347,y:456},guest:{x:549,y:483},pose:3,line:2}
  ];
}

// The spot and both puppets follow the same smoothstep timeline. Speech stays
// with its original pose, and the last scene holds before the curtain call.
export function frameAt(scenes,ms,still=false) {
  const end=frameDuration*scenes.length;
  const t=limit(ms,0,end);
  const index=Math.min(scenes.length-1,Math.floor(t/frameDuration));
  const a=scenes[index],b=scenes[Math.min(index+1,scenes.length-1)];
  const phase=(t-index*frameDuration)/frameDuration;
  const k=still?0:limit((phase-.5)*2,0,1);
  const w=k*k*(3-2*k);
  const lerp=key=>({
    x:a[key].x+(b[key].x-a[key].x)*w,
    y:a[key].y+(b[key].y-a[key].y)*w
  });
  return {frame:{...a,light:lerp('light'),hero:lerp('hero'),guest:lerp('guest')},
    index,phase:still ? .25 : phase,ended:t===end};
}

function sky(c,p) {
  const {box,curve,oval,at}=p;
  const dusk=c.createLinearGradient(0,0,0,750);
  dusk.addColorStop(0,'#2c335f');dusk.addColorStop(.54,'#9d729a');dusk.addColorStop(1,'#e69980');
  box(0,0,900,812,0,dusk);
  for(let i=0;i<42;i++){
    const x=(i*179)%897, y=(41+i*127)%290;
    if(i%4)oval(x,y,3,3,'#fff9d6');
    else at(x,y,.1,.6+i%3*.5,()=>curve('M0 -12 Q1 -1 8 0 Q1 1 0 12 Q-1 1 -8 0 Q-1 -1 0 -12',silk));
  }
  oval(705,63,41,41,'#ffe4a0');
  oval(718,53,36,36,'#393866');
  for(const x of [29,851,112,790])at(x,285+x%161,0,1.25,()=>{
    box(-9,0,18,265,5,'#402b42');
    for(let k=0;k<3;k++) at(0,88*k,0,1+k*.25,()=>{
      curve('M0 -127 Q39 -34 84 30 Q0 55 -84 30 Q-39 -34 0 -127',k%2?'#2f555e':'#315068','#302f4e');
    });
  });
  box(0,626,900,180,0,'#354258');
  for(const x of [0,900])at(x,720,0,1,()=>{
    for(let i=0;i<6;i++)oval(i*27-97,-(i%2)*25,51,74,i%2?'#385465':'#406164');
  });
  for(const x of [73,827]){
    box(x-12,111,24,581,12,pole,ink);
    box(x-6,124,5,539,2,'#a76b4c');
    oval(x,111,18,18,'#bf805a',ink);
  }
  box(39,135,822,28,14,'#a16446',ink);
  box(52,145,794,4,2,'#d89069');
  box(44,624,812,34,13,'#854932',ink);
  box(105,647,690,15,6,'#3520355f');
}

function garland(p){
  p.curve('M61 100 Q450 242 839 100',null,ink,5);
  for(let i=0;i<15;i++){
    const t=(i+.5)/15, x=61+t*778,y=100+284*t*(1-t);
    p.at(x,y,.36-.72*t,1,()=>{
      p.curve('M-22 0 H22 L0 36Z',['#ffe094','#ed8677','#9bcebe'][i%3],ink,3);
    });
  }
}

// Cut the paper shadow from the alpha of the painted pose. Dark details in
// the face and tummy spiral let the light through, like punched paper.
function silhouette(image) {
  const puppet=document.createElement('canvas');
  puppet.width=image.width;puppet.height=image.height;
  const c=puppet.getContext('2d');
  c.drawImage(image,0,0);
  const sheet=c.getImageData(0,0,image.width,image.height),d=sheet.data;
  for(let y=0;y<image.height;y++)for(let x=0;x<image.width;x++){
    const i=(image.width*y+x)*4;
    const dark=d[i]+d[i+1]+d[i+2]<360;
    const punched=y>image.height*.28&&dark;
    const rose=d[i]>160&&d[i]-d[i+1]>42&&d[i]-d[i+2]>29&&y>image.height*.50;
    d[i]=rose?255:punched?255:52;
    d[i+1]=rose?146:punched?221:40;
    d[i+2]=rose?125:punched?161:61;
  }
  c.putImageData(sheet,0,0);
  return puppet;
}

function puppet(c,p,loc,pose,progress,actor) {
  const bounce=Math.sin(progress*Math.PI)**2;
  const bow=pose===1 ? .46*bounce:0;
  const jump=pose===2?98*bounce:0;
  const swing=pose===0 ? .155*Math.sin(progress*4*Math.PI):0;
  const {x,y}=loc,cy=Math.max(373,y-jump);
  p.box(x-5,cy+35,10,650-cy,5,'#673d3d');
  p.at(x,cy,bow+swing,1,()=>portrait(c,actor,0,102,221,245));
}

function friend(p,loc,kind,phase) {
  const {box,oval,at,curve}=p;
  const y=loc.y-20*Math.sin(Math.PI*phase)**2;
  box(loc.x-5,y+42,10,650-y,4,'#623c41');
  at(loc.x,y,.13*Math.sin(Math.PI*phase*2),1,()=>{
    if(kind===1) {
      curve('M-54 -17 L-59 -79 L-17 -48H16L58 -79 L54 -17Z',ink);
      curve('M31 50 Q98 86 84 11',null,ink,18);
    }
    if(kind===2){
      oval(1,-59,12,32,ink,null,.68);
      oval(-12,-57,11,26,ink,null,-.73);
    }
    for(const side of [-1,1]){
      if(!kind)oval(29*side,-84,18,53,ink,null,side*.16);
      oval(26*side,74,20,13,ink);
      oval(46*side,27,15,27,ink,null,side*.37);
    }
    oval(0,36,46,46,ink);
    oval(0,-16,64,51,ink);
    for(const x of [-21,21])oval(x,-19,4,7,silk);
    if(kind===2)curve('M-13 -5 L0 -10 L13 -5 L0 3Z',silk);
    else curve('M-10 -7 Q-6 1 0 -7 Q6 1 10 -7',null,silk,4);
  });
}

function drawStage(canvas,frame,kind,actors,phase=.25) {
  const c=canvas.getContext('2d'),p=paint(c);
  c.lineCap=c.lineJoin='round';
  const {hero,guest,light,line,pose}=frame;
  sky(c,p);
  const beam=c.createRadialGradient(light.x,light.y,22,light.x,light.y,432);
  beam.addColorStop(0,'#fffce0');beam.addColorStop(.44,'#ffe6a6');beam.addColorStop(.64,'#f5b779');beam.addColorStop(.69,'#c48160');beam.addColorStop(1,'#735577');
  p.box(87,154,726,479,24,beam,ink);
  c.save();
  c.beginPath();c.roundRect(87,154,726,479,24);c.clip();
  p.box(101,171,698,443,15,null,'#fff7c65f');
  for(let i=0;i<5;i++)p.oval(i*191+78,660,166,70,'#4730474f');
  friend(p,guest,kind,phase);
  puppet(c,p,hero,pose,phase,actors[pose]);
  c.restore();
  garland(p);
  // Paper lanterns remain in the foreground to frame the stage.
  for(const x of [74,826]){
    p.box(x-3,131,6,122,3,ink);
    p.oval(x,263,53,61,'#ffb06922');
    p.box(x-23,221,46,88,13,'#a95342',ink);
    p.box(x-31,228,62,72,20,'#ffca75',ink);
    p.box(x-17,239,34,49,10,silk);
    p.box(x-4,305,8,27,3,'#dc7563',ink);
  }
  p.box(141,673,618,88,44,'#fff0d1',ink);
  p.oval(180,717,7,7,'#e2925a');p.oval(720,717,7,7,'#e2925a');
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
  c.font='42px Jua,Pretendard,sans-serif';c.fillText(lines[line]||'···',450,717,480);
}

export function mountShadow(ui,ctx,direct,posesArt){
  const actors=posesArt.map(silhouette);
  const {canvas,inputs,button,choose,save,actions,note,report}=ui;
  const scenes=newShow();
  canvas.width=900;canvas.height=796;
  let active=0,selected=0,kind=0,animation=0,playing=false;
  const strip=document.createElement('div');
  strip.className='dp-acts';
  const cuts=['첫 장면','둘째 장면','마지막'].map((text,i)=>button(text,()=>{
    stop();active=i;draw();
  }));
  strip.append(...cuts);
  const bar=document.createElement('div');
  bar.className='dp-acts';
  const picks=positions.map((text,i)=>button(text,()=>{
    stop();selected=i;draw();
  }));
  bar.append(...picks);
  inputs.append(strip,bar);
  const pose=choose('도름이 동작',poses,0,i=>{stop();scenes[active].pose=i;draw();}).querySelector('select');
  choose('함께 출연',guests,0,i=>{stop();kind=i;draw();});
  const caption=choose('대사',lines.map(s=>s||'말없이'),0,i=>{stop();scenes[active].line=i;draw();}).querySelector('select');
  caption.closest('label').classList.add('dp-caption');
  function update() {
    cuts.forEach((b,i)=>b.setAttribute('aria-pressed',active===i));
    picks.forEach((b,i)=>b.setAttribute('aria-pressed',selected===i));
    pose.selectedIndex=scenes[active].pose;
    caption.selectedIndex=scenes[active].line;
    play.textContent=playing?'상영 멈추기':'상영하기';
    play.setAttribute('aria-pressed',playing);
    save.disabled=playing;
    report(playing?(active+1)+'장 · '+(lines[scenes[active].line]||'···'):positions[selected]+(selected?' 위치를 옮겨요.':'으로 무대를 비춰요.'));
  }
  function draw() {
    update();drawStage(canvas,scenes[active],kind,actors);
  }
  function stop(){
    if(animation)cancelAnimationFrame(animation);
    animation=0;playing=false;
  }
  function run(){
    if(playing){stop();draw();return;}
    const start=performance.now();
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    active=0;playing=true;update();
    let last=-100;
    const tick=now=>{
      if(ctx.signal.aborted||!playing)return;
      if(now-last<1000/30){animation=requestAnimationFrame(tick);return;}
      const {index,frame,phase,ended}=frameAt(scenes,now-start,still);
      const changed=index!==active;
      if(changed){active=index;update();}
      if(!still||changed||last<0)drawStage(canvas,frame,kind,actors,phase);
      last=now;
      if(!ended)animation=requestAnimationFrame(tick);
      else {
        stop();draw();
        report('막이 내렸어요. 마음에 드는 장면을 골라 간직해요.');
      }
    };
    animation=requestAnimationFrame(tick);
  }
  const play=button('상영하기',run);
  actions.append(play);
  note('장면마다 손전등과 인형을 골라 무대 위에서 움직여요. 상영하면 세 장면이 이어져요.');
  direct(ui,{left:92,right:808,top:164,bottom:628,stroke:(_,pt)=>{
    stop();
    const key=['light','hero','guest'][selected];
    const target=key==='light'?pt:{x:limit(pt.x,196,709),y:limit(pt.y,353,510)};
    scenes[active][key]=target;
    draw();
  }},'그림자 무대');
  save.hidden=false;save.textContent='이 장면 간직하기';
  save.onclick=()=>{
    if(playing)return;
    const image=canvas.toDataURL('image/png');
    ctx.finish({id:'shadow-'+imageKey(image),title:guests[kind]+'와 그림자극 · '+(active+1)+'장',image});
  };
  ctx.signal.addEventListener('abort',stop,{once:true});
  draw();
  document.fonts?.load('42px Jua').then(()=>{if(!playing&&!ctx.signal.aborted)draw();}).catch(()=>{});
  return stop;
}
