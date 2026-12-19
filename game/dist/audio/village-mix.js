import {MUSIC_TRACKS,createGameAudio} from './game-audio.js';
import {gestureSound,poseSound} from './room-music.js';

export function createVillageMix(storage){
 const get=id=>document.getElementById(id);
 const levels=['music','effects'];
 let lastTrack;
 function render(s){
  const label=s.error?'소리 다시 켜기':s.enabled?'소리 끄기':'소리 켜기';
  for(const id of ['bgm-toggle','welcome-audio','mix-toggle']){
   const b=get(id);if(!b)continue;
   b.dataset.error=String(!!s.error);
   b.setAttribute('aria-pressed',String(s.enabled));
   b.setAttribute('aria-label',label);
   const text=id==='bgm-toggle'?(s.error?'재시도':s.enabled?'소리 ♪':'소리'):
    id==='welcome-audio'?(s.error?label:s.enabled?'♫  음악과 효과음 켜짐':'♫  음악과 효과음 켜기'):label;
   if(b.textContent!==text)b.textContent=text;
   b.title=s.error||'음악과 효과음 크기는 메뉴에서 따로 바꿔요';
  }
  for(const key of levels){
   const slider=get('mix-'+key);
   if(slider)slider.value=Math.round(s[key]*100);
  }
  if(get('mix-name')){
   const title=MUSIC_TRACKS.find(t=>t.id===s.track)?.title;
   const msg=s.error||(!s.enabled?'조용한 산책':s.music===0?'효과음만 듣기':'♫  '+title);
   if(lastTrack!==msg){get('mix-name').textContent=msg;lastTrack=msg;}
  }
 }
 const audio=createGameAudio({storage,onState:render});
 const toggle=async()=>{
  const state=audio.snapshot();
  await audio.setEnabled(!!state.error||!state.enabled);
  if(audio.snapshot().enabled)audio.effect('start');
 };
 get('mix-toggle').onclick=toggle;
 for(const key of levels){
  const control=get('mix-'+key);
  control.oninput=()=>{
   const value=Number(control.value)/100;
   if(!audio.snapshot().enabled&&value>0)void audio.setEnabled(true);
   void audio.setLevels({[key]:value});
  };
  control.onchange=()=>{if(key==='effects')audio.effect('wave');};
 }
 let flying=false,playing=null,training=false;
 // Trigger once per real state change, independent of frame rate and input device.
 function cues(airborne,pose,gym){
  if(flying!==airborne){flying=airborne;audio.effect(airborne?'jump':'land');}
  if(playing!==pose){playing=pose;if(pose)audio.effect(poseSound(pose));}
  if(training!==!!gym){training=!!gym;if(training)audio.effect('gym');}
 }
 return Object.assign(audio,{toggle,cues,
  welcome(){get('welcome-audio').onclick=toggle;render(audio.snapshot());},
  action:id=>audio.effect(gestureSound(id))});
}
