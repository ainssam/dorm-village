// Keep image data out of the village save and the player's photo quota.
// Artwork is append-only until a player explicitly discards a version.
export const BOOK_KEY='dormi.treasure.pocket.v1';
export const GALLERY_DB='dormi.treasure.gallery.v1';
export const GALLERY_LIMIT=120;
// WebViews can support IndexedDB without exposing randomUUID. These keys
// only distinguish local artwork versions, including exports in read-only tabs.
export function newWorkKey(source=globalThis.crypto){
 if(typeof source?.randomUUID==='function')return source.randomUUID();
 const bytes=new Uint8Array(16);
 if(typeof source?.getRandomValues==='function')source.getRandomValues(bytes);
 else for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);
 return Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
}
const validKey=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,110}$/.test(id);
export function validWork(w){
 return !!w&&validKey(w.id)&&validKey(w.key)&&validKey(w.mode)&&typeof w.title==='string'&&w.title.length<=120&&
  Number.isSafeInteger(w.time)&&typeof w.image==='string'&&w.image.length<5600000&&
  /^data:image\/(?:png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(w.image);
}
export function pocketStore(storage,canWrite){
 function read(){
  const raw=storage.getItem(BOOK_KEY);
  if(raw===null)return {plush:[],bed:null,gifts:{}};
  const p=JSON.parse(raw);
  if((p?.stamps!==undefined&&(!Array.isArray(p.stamps)||!p.stamps.every(validKey)))||!Array.isArray(p?.plush)||!p.plush.every(validKey)||!(p.bed===null||p.plush.includes(p.bed))||
    !p.gifts||typeof p.gifts!=='object'||Array.isArray(p.gifts))throw Error('InvalidPocket');
  return p;
 }
 // Old saves have no stamps. Keep the stamp ledger independent of gallery deletions.
 function addStamps(p,ids){
  if(!ids.every(validKey))return false;
  p.stamps=[...new Set([...(p.stamps||[]),...ids])];
  return true;
 }
 function update(change){
  try{
   if(!canWrite())return false;
   const p=read();if(!change(p))return false;
   storage.setItem(BOOK_KEY,JSON.stringify(p));return true;
  }catch{return false;}
 }
 return {
  current(){try{return read();}catch{return {plush:[],bed:null,gifts:{},error:true};}},
  win:id=>update(p=>{if(!validKey(id)||p.plush.includes(id))return false;p.plush.push(id);p.bed??=id;return true;}),
  display:id=>update(p=>{if(id!==null&&!p.plush.includes(id))return false;p.bed=id;return true;}),
  record:ids=>update(p=>addStamps(p,ids)),
  gift:(friend,kind,day,cardId=null)=>update(p=>{if(!validKey(friend)||!['cookie','postcard'].includes(kind))return false;if(cardId!==null&&(kind!=='postcard'||!validKey(cardId)||!cardId.startsWith('card-')||!addStamps(p,[cardId])))return false;
   p.gifts[friend]=cardId?{kind,day,cardId}:{kind,day};return true;}),
  clear(){try{if(!canWrite())return false;storage.removeItem(BOOK_KEY);return true;}catch{return false;}}
 };
}
export function galleryStore(canWrite){
 const transact=(write,fn)=>new Promise((resolve,reject)=>{
  let db,tx,value,done=false;
  const stop=error=>{
   if(done)return;
   done=true;clearTimeout(timer);db?.close();
   error?reject(error):resolve(value);
  };
  const timer=setTimeout(()=>{try{tx?.abort();}catch{}stop(Error('StorageTimeout'));},6000);
  try{
   const request=globalThis.indexedDB.open(GALLERY_DB,1);
   request.onupgradeneeded=()=>request.result.createObjectStore('works',{keyPath:'key'});
   request.onerror=request.onblocked=()=>stop(Error('StorageUnavailable'));
   request.onsuccess=()=>{
    db=request.result;
    if(done){db.close();return;}
    try{
     if(write&&!canWrite())throw Error('ReadOnly');
     tx=db.transaction('works',write?'readwrite':'readonly');
     tx.oncomplete=()=>stop();tx.onabort=()=>stop(Error('TransactionAborted'));
     fn(tx.objectStore('works'),v=>{value=v;});
    }catch(e){stop(e);}
   };
  }catch(e){stop(e);}
 });
 return {
  all:()=>transact(false,(s,set)=>{const r=s.getAll();r.onsuccess=()=>set(r.result.filter(validWork).sort((a,b)=>b.time-a.time));}),
  // All previous versions, including the one hanging at home, remain available.
  add:w=>transact(true,(s,set)=>{
   if(!validWork(w))throw Error('InvalidWork');
   const r=s.count();r.onsuccess=()=>{if(r.result>=GALLERY_LIMIT){set(false);return;}s.add(w);set(true);};
  }),
  frame:key=>transact(true,(s,set)=>{
   const r=s.getAll();r.onsuccess=()=>{
    if(key!==null&&!r.result.some(w=>w.key===key&&validWork(w))){set(false);return;}
    for(const w of r.result)if(!!w.frame!==(w.key===key))s.put({...w,frame:w.key===key});
    set(true);
   };
  }),
  remove:key=>transact(true,(s,set)=>{s.delete(key);set(true);}),
  clear:()=>transact(true,(s,set)=>{s.clear();set(true);})
 };
}
