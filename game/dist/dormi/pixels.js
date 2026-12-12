export const sprite=[
 '......111.......',
 '.....1...1......',
 '.....1.11.......',
 '......1.........',
 '....11111111....',
 '...1000000001...',
 '..100555555001..',
 '..105155551501..',
 '..104551155401..',
 '...1000000001...',
 '..100333333001..',
 '.10033344333001.',
 '..110333333011..',
 '....10000001....',
 '....100111001...',
 '....111..111....'
];
const colors=['#fffaf2','#323254','#4692bd','#68bca5','#ef8496','#ffe1ac','#ffb637','#bb91cb','#ae6849','#fff48c'];
const labels=['크림','남색','파랑','민트','분홍','살구','주황','보라','밤색','레몬'];
export function pixelPaper({paper,tools,actions,tell,paint,point,button,choices,listen,save}){
 let ink=2,grid=sprite.join('').split(''),mirror=false,drag=null,cursor=0;
 const history=[],n=16;
 function board(edit=false){
  return '<rect width="600" height="600" fill="#d0ecef"/>'+grid.map((c,i)=>{
   const x=12+i%n*36,y=12+Math.floor(i/n)*36;
   const stroke=edit?'stroke="#768588" stroke-opacity=".27" stroke-width="1"':'';
   return c!=='.'||edit?`<rect x="${x}" y="${y}" width="36" height="36" fill="${colors[c]||'none'}" ${stroke}/>`:'';
  }).join('')+(edit&&mirror?'<path d="M300 12V588" stroke="#904f35" stroke-width="3" stroke-dasharray="8 8"/>':'');
 }
 function render(keyboard=false){
  paint(board(true)+(keyboard?`<rect x="${14+cursor%n*36}" y="${14+Math.floor(cursor/n)*36}" width="32" height="32" fill="none" stroke="#de5437" stroke-width="5"/>`:''));
  undo.disabled=!history.length;done.disabled=!history.length||grid.every(cell=>cell==='.');
 }
 function change(){history.push(grid.slice());if(history.length>60)history.shift();}
 function dot(i){
  grid[i]=ink;if(mirror)grid[i-2*(i%n)+n-1]=ink;
 }
 function trace(e){
  const [x,y]=point(e).map(v=>Math.floor((v-12)/36));
  if(Math.min(x,y)<0||Math.max(x,y)>15)return;
  cursor=y*n+x;dot(cursor);render();
 }
 const colorsUI=choices('한 칸에 한 가지 색',[...labels,'지우개'],ink,i=>ink=i<10?i:'.');
 colors.forEach((c,i)=>colorsUI[i].style.setProperty('--c',c));
 const twin=button('좌우 대칭',()=>{mirror=!mirror;twin.setAttribute('aria-pressed',String(mirror));render();});
 twin.setAttribute('aria-pressed','false');
 const undo=button('되돌리기',()=>{if(history.length)grid=history.pop();render();});
 button('기본 도안',()=>{change();grid=sprite.join('').split('');render();});
 button('빈 격자',()=>{change();grid=Array(256).fill('.');render();});
 const done=save('pixel-mosaic','한 칸씩 그린 도름이',()=>board());
 paper.ariaLabel='16칸씩 16줄, 방향키로 칸을 고르고 Space로 색칠해요.';
 tell('꾹 누르고 움직이면 선이 그어져요. 좌우 대칭으로 반대편도 함께 칠해 봐요.');
 listen(paper,'pointerdown',e=>{if(!e.isPrimary)return;change();drag=e.pointerId;paper.setPointerCapture(drag);trace(e);});
 listen(paper,'pointermove',e=>{if(e.pointerId===drag)trace(e);});
 listen(paper,'lostpointercapture',()=>drag=null);
 listen(paper,'keydown',e=>{
  const moves={ArrowRight:1,ArrowLeft:-1,ArrowUp:-16,ArrowDown:16};
  if(e.code==='Space'||e.code==='Enter'){change();dot(cursor);}
  else if(moves[e.code])cursor=(cursor+256+moves[e.code])%256;
  else return;
  e.preventDefault();render(true);
 });
 render();
}
