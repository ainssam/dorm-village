// The normal action still owns E. Extra choices only follow a real interactable
// selected by the world's existing proximity, priority and line-of-sight checks.
import {games,localModes} from './catalog.js';
import {tile,pictureURL} from './pictures.js';

const none=[];
const spots=new Map();
for(const [mode,[,,room,id]] of Object.entries(games)){
 if(!spots.has(id))spots.set(id,{room,modes:[]});
 spots.get(id).modes.push(mode);
}
export function fieldModes(room,target){
 const spot=spots.get(target?.id);
 if(!spot||spot.room!==room||target.type==='claw')return none;
 // The two art books and puzzle box already open their primary play on E.
 return target.type==='treasure'?spot.modes.filter(m=>m!==target.mode):spot.modes;
}

const keys=['F','G'];
export function mountFieldPlay({group,getRoom,nearby,canPlay,open}){
 let visible=null,modes=none;
 const doc=group.ownerDocument;
 function start(mode){
  // A touch may finish after the player has walked past the table.
  if(!mode||!modes.includes(mode)||!canPlay()||!fieldModes(getRoom(),nearby()).includes(mode))return;
  open(mode);
 }
 const keydown=e=>{
  const slot=e.code==='KeyF'?0:e.code==='KeyG'?1:-1;
  if(slot<0||!modes[slot]||e.repeat||e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.target?.isContentEditable||e.target?.closest?.('input,select,textarea,dialog'))return;
  e.preventDefault();start(modes[slot]);
 };
 doc.addEventListener('keydown',keydown);
 function choice(mode,i){
  const [label,,,,,pic]=games[mode],{name,index}=tile(pic),button=doc.createElement('button');
  button.type='button';button.dataset.fieldMode=mode;
  button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-label',label);
  button.setAttribute('aria-keyshortcuts',keys[i]);button.title=label+' · '+keys[i];
  const art=doc.createElement('span'),title=doc.createElement('span'),key=doc.createElement('kbd');
  art.setAttribute('aria-hidden','true');art.className='dt-field-art';
  art.style.backgroundImage='url("'+pictureURL(name)+'")';
  art.style.backgroundPosition=(index%2)*100+'% '+Math.floor(index/2)*100+'%';
  title.textContent=label;key.textContent=keys[i];key.setAttribute('aria-hidden','true');
  button.append(art,title,key);
  button.onclick=()=>start(mode);
  return button;
 }
 return target=>{
  const spot=spots.get(target?.id);
  const next=spot&&spot.room===getRoom()&&canPlay()?target.id:null;
  if(next===visible)return;
  visible=next;
  modes=next?fieldModes(spot.room,target):none;
  // Hide the mission shortcut only when it duplicates this exact choice.
  group.dataset.onlyMode=String(modes.length===1&&localModes(spot.room).length===1);
  group.hidden=!modes.length;
  group.replaceChildren(...modes.map(choice));
 };
}
