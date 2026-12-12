// Native options keep all themes reachable by keyboard and touch. The arrows
// let children browse illustrations without opening a long menu each time.
export function editionPicker(parent,label,items,initialId,onChange){
 const row=document.createElement('div');
 row.className='ds-editions';
 const heading=document.createElement('strong');
 const select=document.createElement('select');
 select.setAttribute('aria-label',label);
 for(const {id,icon,title} of items)select.append(new Option(icon+' '+title,id));
 function move(i,notify=true){
  const index=(i+items.length)%items.length;
  select.selectedIndex=index;
  heading.textContent=label+' · '+(index+1)+' / '+items.length;
  if(notify)onChange(index);
 }
 select.onchange=()=>move(select.selectedIndex);
 const arrow=(direction,name)=>{
  const b=document.createElement('button');
  b.type='button';b.setAttribute('aria-label',name+' '+label);
  b.textContent=direction===1?'›':'‹';
  b.onclick=()=>move(select.selectedIndex+direction);
  return b;
 };
 row.append(heading,arrow(-1,'이전'),select,arrow(1,'다음'));
 parent.append(row);
 move(Math.max(0,items.findIndex(item=>item.id===initialId)),false);
 return select.selectedIndex;
}
