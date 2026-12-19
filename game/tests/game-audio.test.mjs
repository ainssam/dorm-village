import test from 'node:test';import assert from 'node:assert/strict';
const module=await import('../dist/audio/game-audio.js').catch(()=>({}));
function harness({enabled=false}={}){let creations=0;const sources=[];class Audio{constructor(){creations++;this.currentTime=0;this.state='suspended';this.destination={};}resume(){this.state='running';return Promise.resolve();}suspend(){this.state='suspended';return Promise.resolve();}close(){this.state='closed';return Promise.resolve();}createGain(){return{gain:{value:1,setValueAtTime(){},linearRampToValueAtTime(){}},connect(){},disconnect(){}};}createDynamicsCompressor(){return{connect(){},disconnect(){}};}createBufferSource(){const s={connect(){},disconnect(){},start(){this.started=true;},stop(){this.stopped=true;},buffer:null};sources.push(s);return s;}decodeAudioData(){return Promise.resolve({duration:40});}}const writes=[];const audio=module.createGameAudio({Audio,fetch:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)}),storage:{getItem(){return enabled?JSON.stringify({enabled:true}):null;},setItem(k,v){writes.push([k,v]);}}});return{audio,sources,writes,creations:()=>creations};}
function lifecycleAudio({delayedDecode=false}={}){const sources=[],contexts=[],resumeQueue=[],suspendQueue=[],decodeQueue=[];let resumeMode='normal',suspendMode='normal';const node=()=>({gain:{value:1},connect(){},disconnect(){},start(){this.started=true;},stop(){this.stopped=true;}});class Audio{constructor(){this.state='suspended';this.currentTime=0;this.destination={};contexts.push(this);}resume(){if(resumeMode==='fail'){resumeMode='normal';return Promise.reject(Error('autoplay blocked'));}if(resumeMode==='defer')return new Promise(resolve=>resumeQueue.push(()=>{this.state='running';resolve();}));this.state='running';return Promise.resolve();}suspend(){if(suspendMode==='defer')return new Promise(resolve=>suspendQueue.push(()=>{this.state='suspended';resolve();}));this.state='suspended';return Promise.resolve();}close(){this.state='closed';return Promise.resolve();}createGain(){return node();}createDynamicsCompressor(){return node();}createBufferSource(){const s=node();sources.push(s);return s;}decodeAudioData(){return delayedDecode?new Promise(resolve=>decodeQueue.push(()=>resolve({duration:40}))):Promise.resolve({duration:40});}}const audio=module.createGameAudio({Audio,fetch:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)}),storage:{getItem:()=>null,setItem(){}}});return{audio,sources,contexts,setResumeMode:value=>resumeMode=value,setSuspendMode:value=>suspendMode=value,releaseResume:()=>resumeQueue.splice(0).forEach(resolve=>resolve()),releaseSuspend:()=>suspendQueue.splice(0).forEach(resolve=>resolve()),releaseDecode:()=>decodeQueue.splice(0).forEach(resolve=>resolve()),get resumePending(){return resumeQueue.length;},get suspendPending(){return suspendQueue.length;},get decodePending(){return decodeQueue.length;}};}
const settle=()=>new Promise(r=>setTimeout(r,0));
test('background stays silent before explicit gesture, uses one context and pauses for activities',async()=>{assert.equal(typeof module.createGameAudio,'function');const h=harness();h.audio.setRoom('home');assert.equal(h.creations(),0);await h.audio.setEnabled(true);await settle();assert.equal(h.creations(),1);assert.equal(h.audio.snapshot().playing,'windowlight');h.audio.block('modal',true);assert.equal(h.audio.snapshot().playing,null);h.audio.block('modal',false);await settle();assert.equal(h.audio.snapshot().playing,'windowlight');h.audio.setRoom('sportsField');await settle();assert.equal(h.audio.snapshot().playing,'field-sun');assert.equal(h.creations(),1);h.audio.dispose();assert(h.sources.every(s=>s.stopped));assert(h.writes.every(([key])=>key==='dormi-audio-v1'));});
test('listening owns one source, pause and late decode cannot restart after close',async()=>{assert.equal(typeof module.createGameAudio,'function');const h=harness();await h.audio.setEnabled(true);h.audio.block('modal',true);await h.audio.listen('afterglow-paperboats');await settle();assert.equal(h.audio.snapshot().playing,'afterglow-paperboats');h.audio.pauseListening();assert.equal(h.audio.snapshot().playing,null);h.audio.stopListening();h.audio.setHidden(true);await h.audio.listen('windowlight');await settle();assert.equal(h.audio.snapshot().playing,null);h.audio.dispose();});
test('muting a listening track while decoding applies the latest gain before first sample',async()=>{let resolve,lastGain;class Audio{constructor(){this.currentTime=0;this.state='running';this.destination={};}resume(){return Promise.resolve();}close(){}createGain(){lastGain={gain:{value:1},connect(){},disconnect(){}};return lastGain;}createBufferSource(){return{connect(){},disconnect(){},start(){},stop(){}};}decodeAudioData(){return new Promise(r=>resolve=r);}}const a=module.createGameAudio({Audio,fetch:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)})});const pending=a.listen('windowlight');await settle();a.setListeningVolume(0);resolve({duration:40});await pending;assert.equal(lastGain.gain.value,0);a.dispose();});
test('unsupported browser exposes a useful audio error instead of claiming playback',async()=>{const a=module.createGameAudio({Audio:null});await a.setEnabled(true);assert.equal(a.snapshot().playing,null);assert(a.snapshot().error.includes('지원'));a.dispose();});
test('repeated BFCache and focus resumes reuse the enabled context and exactly one loop',async()=>{const h=harness();await h.audio.setEnabled(true);await settle();assert.equal(h.audio.snapshot().playing,'windowlight');const contextCount=h.creations();for(let cycle=0;cycle<2;cycle++){h.audio.suspend();await settle();assert.equal(h.audio.snapshot().enabled,true);assert.equal(h.audio.snapshot().playing,null);assert(h.sources.every(s=>s.stopped));assert.equal(h.creations(),contextCount);h.audio.setHidden(false);await h.audio.resume();await settle();assert.equal(h.audio.snapshot().enabled,true);assert.equal(h.audio.snapshot().playing,'windowlight');assert.equal(h.creations(),contextCount);assert.equal(h.sources.filter(s=>s.started&&!s.stopped).length,1);}h.audio.dispose();});
test('BFCache return stays silent until a fresh gesture when no context was unlocked',async()=>{const h=harness({enabled:true});h.audio.suspend();await h.audio.resume();await settle();assert.equal(h.audio.snapshot().enabled,true);assert.equal(h.audio.snapshot().playing,null);assert.equal(h.creations(),0);await h.audio.gesture();await settle();assert.equal(h.audio.snapshot().playing,'windowlight');assert.equal(h.creations(),1);h.audio.dispose();});
test('failed background resume preserves the setting and retries only after a gesture',async()=>{const h=lifecycleAudio();await h.audio.setEnabled(true);await settle();await h.audio.suspend();h.setResumeMode('fail');assert.equal(await h.audio.resume(),false);assert.equal(h.audio.snapshot().enabled,true);assert.equal(h.audio.snapshot().playing,null);assert(h.audio.snapshot().error);await h.audio.gesture();await settle();assert.equal(h.audio.snapshot().enabled,true);assert.equal(h.audio.snapshot().playing,'windowlight');assert.equal(h.sources.filter(s=>s.started&&!s.stopped).length,1);assert.equal(h.contexts.length,1);h.audio.dispose();});
test('stale decode cannot revive during BFCache return, but its bounded cache can serve one resumed loop',async()=>{const h=lifecycleAudio({delayedDecode:true});const starting=h.audio.setEnabled(true);await settle();assert.equal(h.decodePending,1);h.audio.suspend();h.releaseDecode();await starting;await settle();assert.equal(h.sources.filter(s=>s.started&&!s.stopped).length,0);assert.equal(h.contexts.length,1);assert.equal(await h.audio.resume(),true);await settle();assert.equal(h.sources.filter(s=>s.started&&!s.stopped).length,1);assert.equal(h.contexts.length,1);h.audio.dispose();});
test('an in-flight asynchronous resume cannot recreate playback after ordinary disposal',async()=>{const h=lifecycleAudio();await h.audio.setEnabled(true);await settle();await h.audio.suspend();h.setResumeMode('defer');const pending=h.audio.resume();await settle();assert.equal(h.resumePending,1);h.audio.dispose();h.releaseResume();assert.equal(await pending,false);assert.equal(h.sources.filter(s=>s.started&&!s.stopped).length,0);});
test('a delayed suspend is serialized before a pageshow resume and leaves one live loop',async()=>{const h=lifecycleAudio();await h.audio.setEnabled(true);await settle();assert.equal(h.audio.snapshot().playing,'windowlight');h.setSuspendMode('defer');const suspending=h.audio.suspend();await settle();assert.equal(h.suspendPending,1);assert.equal(h.contexts[0].state,'running','the fake deliberately delays the state transition');const returning=h.audio.resume();h.releaseSuspend();assert.equal(await suspending,true);assert.equal(await returning,true);await settle();assert.equal(h.contexts[0].state,'running');assert.equal(h.sources.filter(s=>s.started&&!s.stopped).length,1);assert.equal(h.contexts.length,1);h.audio.dispose();});
test('a focus-visible resume waits for delayed suspend before synchronizing audio',async()=>{const h=lifecycleAudio();await h.audio.setEnabled(true);await settle();h.setSuspendMode('defer');const suspending=h.audio.suspend();await settle();assert.equal(h.suspendPending,1);h.audio.setHidden(false);h.releaseSuspend();assert.equal(await suspending,true);await settle();assert.equal(h.contexts[0].state,'running');assert.equal(h.sources.filter(s=>s.started&&!s.stopped).length,1);assert.equal(h.contexts.length,1);h.audio.dispose();});

test('night walk keeps one score, restarts on first burst and resumes the original room',async()=>{
 const h=harness(),a=h.audio;
 a.setRoom('park');
 await a.night('sea');
 assert.equal(h.creations(),0);
 await a.setEnabled(true);
 assert.equal(a.snapshot().playing,'moonlit-cove');
 const loop=h.sources.at(-1);
 for(const place of ['rain','fire','show'])await a.night(place);
 assert.equal(h.sources.at(-1),loop);
 await a.night('show',true);
 assert.equal(loop.stopped,true);
 assert.equal(h.sources.filter(s=>s.started&&!s.stopped).length,1);
 a.setHidden(true);
 assert.equal(a.snapshot().playing,null);
 await a.night('sky');
 assert.equal(a.snapshot().playing,null);
 await a.resume();
 assert.equal(a.snapshot().playing,'moonlit-cove');
 await a.night(null);
 assert.equal(a.snapshot().playing,'clover-waltz');
 await a.setEnabled(false);
 await a.night('show',true);
 assert.equal(a.snapshot().playing,null);
 assert.equal(h.creations(),1);
 a.dispose();
});
test('ocean and rain use an independent loop with a short, bounded fade on exit',async()=>{
 const {shoreSound}=await import('../dist/audio/shore-sound.js');
 const node=()=>({connect(){},disconnect(){}}),timeline=[];
 const c={currentTime:0,createBuffer:()=>({getChannelData:()=>new Float32Array(22050*12)}),
  createBiquadFilter(){return {...node(),frequency:{}};},
  createGain(){return {...node(),gain:{value:0,setValueAtTime(){},cancelScheduledValues(){},linearRampToValueAtTime(value,time){timeline.push([value,time]);}}};},
  createBufferSource(){return {...node(),start(){timeline.push(this.loop);},stop(at){timeline.push(at);this.onended();}};}
 };
 for(const rain of [true,false]){
  const stop=shoreSound(c,{},rain);
  assert.equal(timeline[1],true);assert.ok(timeline[0][0]>0);
  c.currentTime=1;stop();
  assert.deepEqual(timeline.slice(-2),[[0,1.18],1.2]);
  timeline.length=0;c.currentTime=0;
 }
});
