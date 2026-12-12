import {portrait} from './play-images.js';
// Picture-book spreads. The same cell geometry drives drawing and hit testing.
import {huntWidth, huntHeight} from './play-model.js';

export const paper = {width:900, height:840, left:30, top:164, w:168, h:161};

const chestnut = '#775039', butter = '#ffdf82', milk = '#fff8e4', peach = '#ed9974';
const leaves = ['#658f71','#9ab968','#6ca788','#85a65d','#609273'];
const petals = ['#f39c95','#fff1c4','#ffc267','#ffe6ad','#f6a4a2','#f9e0c4'];

export function paint(c) {
  const draw = (color, line, w=3) => {
    if (color) {c.fillStyle=color; c.fill();}
    if (line) {c.lineWidth=w; c.strokeStyle=line; c.stroke();}
  };
  const oval = (x,y,w,h,color,line,rotation=0) => {
    c.beginPath(); c.ellipse(x,y,w,h,rotation,0,Math.PI*2); draw(color,line);
  };
  const box = (x,y,w,h,r,color,line) => {
    c.beginPath(); c.roundRect(x,y,w,h,r); draw(color,line);
  };
  const curve = (d,color,line,w=3) => {
    const path = new Path2D(d);
    if (color) {c.fillStyle=color; c.fill(path);}
    if (line) {c.strokeStyle=line; c.lineWidth=w; c.stroke(path);}
  };
  const at = (x,y,angle,scale,fn) => {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(scale,scale); fn(); c.restore();
  };
  return {oval,box,curve,at,turn:angle=>c.rotate(angle)};
}

function body(p, found) {
  const pose=found?p.poses[1+p.pose%3]:p.poses[0];
  portrait(p.context,pose,0,found?63:75,found?112:127,found?128:152);
  if (found) {
    for (const x of [-60,63]) p.at(x,-35,0,.75,()=>p.curve('M0 -18 Q2 -3 15 0 Q2 2 0 18 Q-2 2 -15 0 Q-2 -3 0 -18',butter,'#bd772e',2));
  }
}

export function flower(p,x,y,size,color) {
  p.at(x,y,0,size,()=>{
    for (let j=0;j<6;j++) {
      p.oval(0,-12,8,11,color);
      // Draw each subsequent petal by rotating around its hub.
      p.turn(Math.PI/3);
    }
    p.oval(0,0,8,8,'#e89937');
    p.oval(-2,-2,3,3,butter);
  });
}

// A subtle second round replaces some decorations with dark curls and a
// smaller, partly concealed Dormi. Each tile remains a generous touch target.
function peek(p,kind,hasDormi,found,tricky) {
  if (found) return;
  const side=(kind%2?-1:1);
  if(hasDormi){
    p.at(side*(tricky?25:14),tricky?-6:1,side*(tricky ? .4 : .16),tricky ? .66 : 1,()=>body(p,false));
  } else if(tricky && kind%5<3) {
    p.at(side*19,4+(kind%3-1)*13,side*.39,.82,()=>{
      p.oval(0,0,24,32,'#fff9e6','#896952');
      p.curve('M-25 -6 Q-44 -43 -11 -43 Q6 -42 0 -28 Q-6 -20 -14 -28',null,'#2c4263',9);
      p.oval(0,0,15,10,'#e99c85');
      p.oval(-4,-3,4,4,'#fef5cc');
    });
  }
}

function garden(p, kind, hasDormi, found, tricky) {
  const {oval,curve,at} = p;
  for(let k=0;k<3;k++) {
    const x=(k-1)*55+kind%13-6, y=-20-(kind*37+13*k)%40;
    const green=leaves[(kind+k)%5];
    at(x,y,0,1,()=>{
      curve('M0 78 Q12 50 0 6',null,'#548761',5);
      oval(-8,48,22,10,green,null,.62);
      oval(22,42,22,10,green,null,-.62);
      if ((k+kind)%4===0) {
        curve('M-24 -20 L-10 -8 L0 -25 L10 -8 L24 -20 Q28 20 0 21 Q-28 20 -24 -20',petals[(kind+k)%6],'#cf8275');
        curve('M-12 -5 Q-13 5 -7 10',null,milk,3);
      } else flower(p,0,0,1+(kind+k)%4*.15,petals[(kind+k)%6]);
    });
  }
  if (kind%4===0) {
    oval(0,-12,38,42,milk);
    curve('M-22 -8 Q17 -42 21 -15 Q24 2 4 3 Q-7 3 -3 -8',null,'#8b584d',6);
  }
  peek(p,kind,hasDormi,found,tricky);
  for (let j=0;j<6;j++) oval(-77+j*31,59-(kind+j)%3*6,32,27,leaves[(kind+j)%5],null,j%2?.45:-.45);
  flower(p,kind%2?-48:54,38,.88,petals[(kind+1)%6]);
  flower(p,kind%2?23:-15,55,.6,petals[(kind+3)%6]);
}

function pastry(p, kind, hasDormi, found, tricky) {
  const {oval,box,curve,at}=p;
  oval(0,54,80,15,'#975939');
  const bun = (x,y,scale,index) => at(x,y,(index%3-1)*.17,scale,()=>{
    if(index%4===0){
      box(-38,-55,76,106,18,'#d48642','#a46431');
      oval(0,-35,47,35,'#d48642','#a46431');
      box(-30,-45,60,88,12,milk);
      oval(0,-32,39,30,milk);
      oval(0,-2,20,18,'#ffc85a');
    } else {
      oval(0,0,48,41,'#d79148','#ac6833');
      oval(0,-8,46,35,index%4===1?milk:'#ffcc78');
      if (index%4===2) {
        curve('M-34 -19 Q-25 -1 -8 0 M-13 -33 Q-4 -14 11 -14 M10 -34 Q22 -20 38 -20',null,'#d8914c',6);
      } else {
        curve('M-37 0 C-48 -42 36 -51 34 -5 C32 27 -20 20 -19 -4 Q-15 -23 5 -13 L6 -7',null,index%4===1?'#593e39':'#c37240',8);
      }
    }
  });
  bun(-28,-5,1.08,kind); bun(32,-12,.98,kind+1);
  peek(p,kind,hasDormi,found,tricky);
  bun(kind%2?48:-45,22,.67,kind+2);
  box(-77,30,154,28,14,kind%3===0?'#e78b6a':'#7cbaca',chestnut);
  box(-78,26,156,13,7,milk,chestnut);
  for(let i=-3;i<=3;i++) oval(i*18,48,3,3,milk);
}

function library(p, kind, hasDormi, found, tricky) {
  const {oval,box,curve,at}=p;
  const colors=['#91b698','#f3ac71','#ecd897','#ab9dc3','#ee907a','#80afc5',milk];
  for (let i=0;i<4;i++) {
    let height=86+(kind*23+i*17)%55;
    at(-60+i*40,64,i===3&&kind%2?-.13:0,1,()=>{
      box(-18,-height,36,height,4,colors[(kind+i)%7],chestnut);
      box(-17,-height+10,34,5,2,'#fff4cd');
      box(-17,-17,34,5,2,'#fff4cd');
      if ((kind+i)%3) {
        box(-10,-height+24,20,36,5,milk);
        box(-6,-height+31,12,3,1,peach);
        box(-6,-height+39,12,3,1,peach);
      } else curve('M0 -70 Q2 -58 14 -54 Q2 -52 0 -36 Q-2 -52 -14 -54 Q-2 -58 0 -70',butter,chestnut,2);
    });
  }
  if (kind%3===0) {
    oval(-8,-8,47,45,milk,chestnut);
    oval(-38,-39,12,12,milk,chestnut);
    oval(20,-39,12,12,milk,chestnut);
    oval(-18,-8,4,5,chestnut);oval(2,-8,4,5,chestnut);
    oval(-8,2,6,4,chestnut);
  }
  peek(p,kind,hasDormi,found,tricky);
  for (let i=0;i<2;i++) at((kind%2?-1:1)*(8+i*13),52-23*i,0,1,()=>{
    box(-58,-13,116,24,8,colors[(kind+i+3)%6],chestnut);
    box(-48,-9,105,15,3,milk);
  });
}

function sky(p) {
  const {oval,box,curve,at}=p;
  oval(756,73,39,39,butter);
  for (let i=0;i<3;i++) {
    const x=134+259*i;
    oval(x,72,63,15,milk); oval(x-18,65,28,22,milk); oval(x+20,60,22,21,milk);
  }
  oval(443,237,615,125,'#99c998');
  for (let i=0;i<10;i++) {
    const x=i*97+17;
    box(x,132,11,65,5,chestnut);
    oval(x,116+i%3*14,30,45,leaves[i%5]);
    oval(x-8,108+i%3*14,22,33,'#acd270');
  }
  at(450,98,0,.9,()=>{
    curve('M-34 -18 L34 -18 L49 91 L-49 91Z',milk,chestnut);
    curve('M-52 -14 L0 -62 L52 -14Z',peach,chestnut);
    box(-13,50,26,44,12,'#9a684e');
    for (let i=0;i<4;i++) at(0,0,i*Math.PI/2+.53,1,()=>{
      box(-8,-96,28,67,5,butter,chestnut);
      curve('M-6 0V-94 M-6 -51H18 M-6 -72H18',null,chestnut,4);
    });
    oval(0,0,13,13,peach,chestnut);
  });
}

function room(p, bakery) {
  const {box,curve,oval,at}=p;
  for(let i=0;i<15;i++) {
    if(bakery) box(i*60-1,-30,62,114,28,i%2?milk:'#ef897a',chestnut);
    else {
      const y=10+Math.sin(i/14*Math.PI)*51;
      box(i*60,0,4,y+23,1,'#ffdfb6');
      at(i*60+2,y+23,0,1,()=>curve('M0 -21 L6 -7 L21 -5 L10 5 L14 20 L0 12 L-14 20 L-10 5 L-21 -5 L-6 -7Z',butter));
    }
  }
  box(0,133,900,699,12,'#c88958',chestnut);
  for(let i=0;i<huntHeight;i++){
    box(18,156+i*161,864,148,9,'#825443');
    box(18,176+i*161,864,127,9,'#a66f51');
    box(25,313+i*161,850,4,2,'#efbc85');
  }
  box(309,91,282,57,28,milk,chestnut);
  for (const x of [338,562]) oval(x,119,5,5,peach);
}

export function renderHunt(canvas, place, {order,hidden}, shown, hint, tricky=false, poses) {
  const c=canvas.getContext('2d');
  const p={...paint(c),poses,context:c};
  c.lineJoin=c.lineCap='round';
  c.fillStyle=['#b8e3e5','#ffe8af','#48637a'][place];
  c.fillRect(0,0,paper.width,paper.height);
  if(place===0){
    p.box(0,184,900,700,0,'#b1cb80');sky(p);
  } else {
    room(p,place===1);
    c.textAlign='center'; c.fillStyle=chestnut;
    c.font='bold 29px Pretendard,sans-serif';
    c.fillText(place===1?'도름 베이커리':'별숲 도서관',450,129);
  }
  const tile=[garden,pastry,library][place];
  for(let i=0;i<huntWidth*huntHeight;i++){
    const x=paper.left+paper.w*(.5+i%huntWidth), y=paper.top+paper.h*(.5+Math.floor(i/huntWidth));
    p.at(x,y,0,1,()=>{
      p.pose=order[i];
      tile(p,order[i],hidden.includes(i),shown.has(i),tricky);
      if(shown.has(i)){
        p.oval(0,-1,72,72,'#ffe397',milk);
        p.at(0,8,0,1.02,()=>body(p,true));
      }
      if(hint===i) {
        c.setLineDash([10,8]);
        p.oval(0,0,76,76,null,'#fff');
        p.oval(0,0,72,72,null,'#df5235');
        c.setLineDash([]);
      }
    });
  }
}
