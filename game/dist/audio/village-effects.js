// All parts of a gesture share one audio clock. Times are in seconds, pitches
// in Hz. The soft attack and release leave room for the village music.
const tone=(at,length,from,to,peak,attack=.008,type='sine')=>({at,length,from,to,peak,attack,type});
const pluck=(at,hz,peak=.044,length=.20)=>tone(at,length,hz*1.012,hz,peak,.005,'triangle');
const air=(at,length,from,to,peak,attack)=>tone(at,length,from,to,peak,attack,'air');

const sounds={
 jump:[tone(0,.18,294,784,.063,.014),tone(.052,.14,659,988,.019)],
 land:[tone(0,.125,167,79,.077,.006,'triangle'),air(.004,.09,1250,390,.075,.011)],
 wave:[tone(0,.13,587,784,.041),tone(.155,.18,659,880,.035),air(0,.29,900,1700,.026,.09)],
 cheer:[pluck(0,392),pluck(.085,494),pluck(.17,587),tone(.26,.30,758,784,.05,.014)],
 stretch:[tone(0,.31,196,440,.041,.15),tone(.26,.33,440,330,.034,.04),air(.18,.38,760,460,.046,.14)],
 dance:[tone(0,.13,168,90,.074),pluck(.055,392,.04,.11),air(.15,.07,3900,1800,.044,.005),
  pluck(.228,523,.042,.13),tone(.32,.15,175,99,.061),pluck(.38,659,.03,.13)],
 think:[tone(0,.14,440,392,.04),tone(.22,.24,494,740,.042,.035)],
 bow:[air(0,.23,1400,520,.055,.054),pluck(.025,440,.033),tone(.15,.23,362,294,.041,.02)],

 swing:[air(0,.35,480,1900,.094,.16),tone(.055,.18,370,494,.024,.062),
  air(.34,.32,1800,570,.067,.093),tone(.39,.19,494,370,.018,.05)],
 slide:[air(0,.43,2800,700,.064,.08),tone(.02,.39,880,247,.036,.05),pluck(.395,262,.034,.13)],
 carousel:[pluck(0,523),tone(0,.20,1052,1047,.012),pluck(.2,659,.036),pluck(.33,784,.038),
  tone(.47,.29,660,659,.035,.012)],
 coaster:[pluck(0,131,.048,.065),pluck(.068,165,.04,.07),air(.072,.51,610,2600,.11,.23),
  tone(.14,.43,622,155,.031,.072),air(.38,.34,1900,540,.085,.045)],
 viking:[tone(0,.40,132,247,.047,.19,'triangle'),air(0,.60,440,1400,.088,.25),
  tone(.32,.37,247,110,.043,.066,'triangle'),pluck(.645,147,.027,.11)],
 bumper:[tone(0,.12,175,82,.068,.005),tone(.016,.13,392,262,.043,.012,'triangle'),tone(.126,.15,523,330,.033)],
 kart:[tone(0,.28,82,164,.057,.036,'triangle'),tone(.245,.33,131,220,.046,.042,'triangle'),
  air(.11,.45,520,1650,.075,.11),pluck(.228,196,.028,.071)],

 bed:[air(0,.46,1260,310,.107,.12),tone(.045,.28,196,93,.044,.023),tone(.28,.27,175,147,.019,.064)],
 page:[air(0,.16,780,3600,.084,.055),air(.096,.21,4100,840,.081,.03),pluck(.26,185,.022,.08)],
 // Two tiny ceramic contacts, each with an inharmonic rim resonance.
 cafe:[tone(0,.24,1190,1188,.026,.003),tone(0,.115,1937,1936,.011,.003),
  tone(.101,.37,1320,1318,.029,.004),tone(.101,.19,2216,2214,.009,.003),pluck(.115,392,.02,.1)],
 gym:[pluck(0,294,.048,.11),pluck(.107,392,.044,.12),tone(.2,.19,570,587,.036)],
 goal:[pluck(0,392,.05,.16),pluck(.08,523,.047,.18),pluck(.165,659,.042,.19),
  tone(.25,.36,776,784,.046),tone(.25,.36,520,523,.023)],
 star:[tone(0,.28,873,880,.032),tone(.069,.31,1040,1047,.03),tone(.151,.31,1310,1319,.024),
  tone(.245,.42,1554,1568,.021),tone(.26,.37,783,784,.017)],
 stop:[tone(0,.12,494,440,.038),tone(.097,.18,349,330,.034)],
 start:[pluck(0,440,.039,.12),tone(.095,.21,568,659,.044)]
};
export const EFFECTS=Object.freeze(Object.keys(sounds));

// One short, reusable mono breath per context. Each voice sweeps a different
// band of it. A quieter pitched brush works on minimal Web Audio implementations.
const breaths=new WeakMap();
function breath(context){
 if(!context.createBuffer||!context.createBufferSource||!context.createBiquadFilter)return null;
 if(breaths.has(context))return breaths.get(context);
 try{
  const rate=context.sampleRate,buffer=context.createBuffer(1,Math.ceil(rate*.65),rate);
  const samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  breaths.set(context,buffer);
  return buffer;
 }catch{return null;}
}

function disconnect(voice){
 const {source,filter,gain}=voice;
 try{if(source)source.onended=null;}catch{}
 for(const node of [source,filter,gain]){try{node?.disconnect();}catch{}}
}

/** Schedule a one-shot effect on an already unlocked, caller-owned output. */
export function playVillageEffect(context,output,id){
 if(!output||context?.state!=='running'||!context.createGain||!context.createOscillator||
    typeof id!=='string'||!Object.hasOwn(sounds,id))return false;
 const voices=[];
 try{
  const now=context.currentTime;
  if(!Number.isFinite(now))return false;
  for(const part of sounds[id]){
   const voice={};voices.push(voice);
   const at=now+part.at,end=at+part.length,brush=part.type==='air';
   const buffer=brush?breath(context):null;
   const source=voice.source=buffer?context.createBufferSource():context.createOscillator();
   const gain=voice.gain=context.createGain();
   if(buffer){
    source.buffer=buffer;
    const filter=voice.filter=context.createBiquadFilter();
    filter.type='bandpass';filter.Q.value=.78;
    filter.frequency.setValueAtTime(part.from,at);
    filter.frequency.exponentialRampToValueAtTime(part.to,end);
    source.connect(filter);filter.connect(gain);
   }else{
    const ratio=brush ? .34 : 1;
    source.type=brush?'sine':part.type;
    source.frequency.setValueAtTime(part.from*ratio,at);
    source.frequency.exponentialRampToValueAtTime(part.to*ratio,end);
    source.connect(gain);
   }
   const peak=brush&&!buffer?part.peak*.16:part.peak;
   const envelope=gain.gain;
   envelope.setValueAtTime(.0001,at);
   if(envelope.linearRampToValueAtTime)envelope.linearRampToValueAtTime(peak,at+part.attack);
   else envelope.exponentialRampToValueAtTime(peak,at+part.attack);
   envelope.exponentialRampToValueAtTime(peak*.19,at+part.length*.72);
   envelope.exponentialRampToValueAtTime(.0001,end);
   gain.connect(output);
   source.onended=()=>disconnect(voice);
   source.start(at);source.stop(end+.004);
  }
  return true;
 }catch{
  // An interrupted setup must also cancel any later notes already scheduled.
  for(const voice of voices){
   try{voice.source?.stop();}catch{}
   disconnect(voice);
  }
  return false;
 }
}
