import {shoreSound} from './shore-sound.js';
import {roomTrack,newTracks} from './room-music.js';
import {playVillageEffect} from './village-effects.js';
export const MUSIC_TRACKS=Object.freeze([{id:'windowlight',title:'창가의 작은 빛',genre:'피아노 소품',mood:'따뜻한 건반과 느슨한 숨',seconds:43.64},{id:'pocket-kites',title:'주머니 속 연',genre:'스윙 재즈',mood:'통통 튀는 전자 건반과 리듬',seconds:36.92},{id:'afterglow-paperboats',title:'노을 종이배',genre:'앰비언트',mood:'느린 신시사이저와 맑은 울림',seconds:42.35},{id:'clover-waltz',title:'클로버 왈츠',genre:'포크 왈츠',mood:'세 박자 현악기 뜯는 소리',seconds:40},{id:'pixel-parade',title:'픽셀 행진',genre:'8비트 칩튠',mood:'경쾌한 펄스 음색과 전자 드럼',seconds:38.4},...newTracks]);
const ids=new Set(MUSIC_TRACKS.map(t=>t.id));
/** One gesture-owned AudioContext, one playing loop and a bounded decode cache. */
export function createGameAudio({Audio=globalThis.AudioContext||globalThis.webkitAudioContext,fetch:load=globalThis.fetch,storage=null,onState=()=>{}}={}){
 let context=null,output=null,alive=true,enabled=false,room='courtyard',hidden=false,unlocked=false,current=null,request=0,listening=null,listeningVolume=.7,error='',pending=null,audioTransition=Promise.resolve(),audioTransitionCount=0;const blocks=new Set(),buffers=new Map();
 let music=.65,effects=.72,fxBus=null,lastEffect='',lastTime=-1;
 const offsets=new Map();
 let nightMode=null,surf=null,surfMode=null;
 const score=()=>nightMode?'moonlit-cove':roomTrack(room);
 function night(mode,reset=false){
  if(nightMode===mode&&!reset)return;
  nightMode=mode;
  if(reset){
   if(current?.id==='moonlit-cove'&&current.kind==='bgm')stop();
   offsets.delete('moonlit-cove');
  }
  return sync();
 }
 const clamp=v=>Math.max(0,Math.min(1,Number(v)||0));
 function persist(){try{storage?.setItem('dormi-audio-v1',JSON.stringify({enabled,music,effects}));}catch{}}
 function updateBus(){
  const coast=alive&&enabled&&effects&&unlocked&&!hidden&&!listening&&!blocks.size&&['sea','rain'].includes(nightMode)?nightMode:null;
  if(coast!==surfMode){surf?.();surfMode=coast;surf=coast?shoreSound(context,fxBus,coast==='rain'):null;}
  if(fxBus)fxBus.gain.value=alive&&enabled&&!hidden&&!listening?effects:0;
 }
 function setLevels(levels){
  if(Number.isFinite(levels.music))music=clamp(levels.music);
  if(Number.isFinite(levels.effects))effects=clamp(levels.effects);
  persist();updateBus();return sync();
 }
 function effect(id){
  if(!id||!alive||!unlocked||!enabled||hidden||!effects||listening||!fxBus||context?.state!=='running')return false;
  if(lastEffect===id&&context.currentTime-lastTime<.13)return false;
  lastEffect=id;lastTime=context.currentTime;
  return playVillageEffect(context,fxBus,id);
 }
 try{const saved=JSON.parse(storage?.getItem('dormi-audio-v1')??'null');enabled=saved?.enabled===true;
  if(Number.isFinite(saved?.music))music=clamp(saved.music);
  if(Number.isFinite(saved?.effects))effects=clamp(saved.effects);}catch{}
 const state=()=>({enabled,unlocked,music,effects,track:score(),playing:current?.id??null,listening:listening?{...listening}:null,error});const notify=()=>onState(state());
 function stop(){request++;pending=null;if(current){const s=current;current=null;
  if(s.kind==='bgm'&&s.source.buffer?.duration){
   offsets.set(s.id,(s.offset+(context.currentTime-s.started))%s.source.buffer.duration);
  }try{s.source.stop();}catch{}s.source.disconnect();s.gain.disconnect();}}
 function desired(){if(!alive||!unlocked||hidden)return null;if(listening)return listening.playing?{id:listening.id,kind:'listening',volume:listeningVolume}:null;return enabled&&music>0&&!blocks.size?{id:score(),kind:'bgm',volume:music*.46}:null;}
 function decode(id){if(!buffers.has(id)){const promise=load(new URL(`./music/${id}.mp3`,import.meta.url)).then(r=>{if(!r.ok)throw Error('MusicFetch');return r.arrayBuffer();}).then(b=>context.decodeAudioData(b)).catch(e=>{buffers.delete(id);throw e;});if(buffers.size>=3)buffers.delete(buffers.keys().next().value);
  buffers.set(id,promise);}return buffers.get(id);}
 async function sync(){updateBus();const want=desired();if(!want){stop();notify();return;}if(current?.id===want.id&&current.kind===want.kind){if(current.volume!==want.volume){
   const param=current.gain.gain;
   param.cancelScheduledValues?.(context.currentTime);
   param.value=want.volume;current.volume=want.volume;
  }notify();return;}const key=want.kind+':'+want.id;if(pending===key){try{await decode(want.id);}catch{}return;}stop();pending=key;const token=request;try{const buffer=await decode(want.id);if(!alive||token!==request||!desired()||desired().id!==want.id||desired().kind!==want.kind)return;const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=buffer.duration;gain.gain.value=desired().volume;source.connect(gain);gain.connect(output);const bgm=want.kind==='bgm',started=context.currentTime;
  const offset=bgm?offsets.get(want.id)||0:0;
  if(bgm&&gain.gain.linearRampToValueAtTime){
   gain.gain.setValueAtTime(0,started);
   gain.gain.linearRampToValueAtTime(desired().volume,started+.48);
  }
  current={source,gain,id:want.id,kind:want.kind,started,offset,volume:desired().volume};
  pending=null;source.start(0,offset);error='';notify();}catch{if(alive&&token===request){stop();if(want.kind==='listening'&&listening?.id===want.id)listening.playing=false;error='음악을 열지 못했어요. 다시 재생해 주세요';notify();}}}
 function createContext(){context=new Audio({latencyHint:'interactive'});const gain=context.createGain();gain.gain.value=.8;output=gain;fxBus=context.createGain();fxBus.connect(output);updateBus();const limiter=context.createDynamicsCompressor?.();if(limiter){gain.connect(limiter);limiter.connect(context.destination);}else gain.connect(context.destination);}
 function serializeAudio(task){audioTransitionCount++;const work=audioTransition.then(async()=>task());audioTransition=work.then(()=>undefined,()=>undefined);return work.finally(()=>{audioTransitionCount--;});}
 async function resumeTarget(target,{gesture=false}={}){if(!alive||!target||context!==target)return null;try{if(target.state!=='running')await target.resume();if(!alive||context!==target)return null;unlocked=target.state==='running';if(unlocked)error='';else if(gesture)error='소리가 준비되지 않았어요. 다시 눌러 주세요';notify();return unlocked?{context:target,output}:null;}catch{if(alive&&context===target){unlocked=false;error=gesture?'소리가 준비되지 않았어요. 다시 눌러 주세요':'소리가 다시 준비되지 않았어요. 화면을 누르면 재생할 수 있어요';notify();}return null;}}
 function gestureUnlock(){if(!alive)return Promise.resolve(null);if(!Audio){error='이 브라우저는 소리 재생을 지원하지 않아요';notify();return Promise.resolve(null);}try{if(context?.state==='closed'){output?.disconnect();context=null;output=null;unlocked=false;buffers.clear();}if(!context)createContext();const target=context;if(audioTransitionCount)return serializeAudio(()=>resumeTarget(target,{gesture:true}));
  // Invoke resume synchronously in the gesture task. A barrier keeps later lifecycle
  // transitions ordered after it without moving that browser permission call.
  audioTransitionCount++;let release;const barrier=new Promise(resolve=>{release=resolve;});audioTransition=audioTransition.then(()=>barrier).then(()=>undefined,()=>undefined);return Promise.resolve(resumeTarget(target,{gesture:true})).finally(()=>{audioTransitionCount--;release();});
 }catch{unlocked=false;error='소리가 준비되지 않았어요. 다시 눌러 주세요';notify();return Promise.resolve(null);}}
 function resumeContext(){return serializeAudio(async()=>{const target=context;if(!alive||hidden||!enabled||!unlocked||!target||target.state==='closed')return false;if(target.state==='running')return true;const result=await resumeTarget(target);return !!result&&!hidden&&enabled;});}
 function setListeningVolume(value){
  listeningVolume=Math.max(0,Math.min(1,Number(value)||0));
  // Level changes never start or retry playback. Pending decodes read this value
  // when they create their source; an existing listening source updates now.
  if(current?.kind==='listening')current.gain.gain.value=listeningVolume;
 }
 notify();
 function chime(index){
  if(!alive||!enabled||!effects||hidden||listening||!fxBus||context?.state!=='running'||!context.createOscillator)return;
  const bell=context.createOscillator(),level=context.createGain(),now=context.currentTime;
  const tone=[523,659,784,880,1047][(index-1)%5]||659;
  bell.frequency.setValueAtTime(tone,now);bell.frequency.exponentialRampToValueAtTime(tone*1.28,now+.055);
  level.gain.setValueAtTime(.001,now);level.gain.exponentialRampToValueAtTime(.075,now+.021);
  level.gain.exponentialRampToValueAtTime(.001,now+.215);
  bell.connect(level);level.connect(fxBus);bell.onended=()=>{bell.disconnect();level.disconnect();};
  bell.start(now);bell.stop(now+.22);
 }
 return{night,chime,effect,setLevels,snapshot:state,unlock:gestureUnlock,async gesture(){if(!alive||!enabled)return;if(context?.state!=='running'||audioTransitionCount)await gestureUnlock();else unlocked=true;await sync();},async setEnabled(value){enabled=!!value;
  if(enabled&&!music&&!effects){music=.65;effects=.72;}
  persist();updateBus();if(enabled)await gestureUnlock();await sync();},setRoom(id){if(room===id)return;room=id;sync();},block(reason,value){value?blocks.add(reason):blocks.delete(reason);sync();},setHidden(value){const wasHidden=hidden;hidden=!!value;if(hidden&&listening)listening.playing=false;if(hidden){void sync();return;}if(wasHidden){void resumeContext().then(ok=>{if(ok&&!hidden)void sync();});return;}void sync();},suspend(){if(!alive)return Promise.resolve(false);hidden=true;if(listening){listening.playing=false;listening=null;}updateBus();stop();const target=context;const suspended=serializeAudio(async()=>{if(!alive||!target||context!==target||!hidden||target.state!=='running')return false;try{await target.suspend?.();}catch{}return alive&&context===target&&target.state!=='running';});notify();return suspended;},async resume(){if(!alive)return false;hidden=false;if(!enabled||!unlocked){await sync();return false;}const resumed=await resumeContext();if(!resumed){await sync();return false;}await sync();return !!current&&context?.state==='running';},async listen(id){if(!alive||!ids.has(id))return false;const selection={id,playing:true};listening=selection;stop();const ready=await gestureUnlock();if(!alive||listening!==selection)return false;if(!ready)selection.playing=false;await sync();return !!current&&current.id===id&&current.kind==='listening';},pauseListening(){if(listening)listening.playing=false;sync();},stopListening(){listening=null;stop();sync();},setListeningVolume,dispose(){if(!alive)return;alive=false;updateBus();stop();buffers.clear();fxBus?.disconnect();output?.disconnect();context?.close?.();notify();}};
}
