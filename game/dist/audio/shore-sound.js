// Two decorrelated shores, with a slower wash under the rain. The source is
// periodic at the loop boundary. No timer, sample download or extra context.
export function shoreSound(context,bus,rain){
 if(!context?.createBiquadFilter||!context.createBuffer)return null;
 const seconds=12,rate=22050,n=seconds*rate,buffer=context.createBuffer(2,n,rate);
 for(let channel=0;channel<2;channel++){
  const out=buffer.getChannelData(channel);
  let brown=0,drop=0;
  for(let i=0;i<n;i++){
   const t=i/n*2*Math.PI,noise=2*Math.random()-1;
   brown=.952*brown+.12*noise;
   const wave=.52+.3*Math.sin(2*t+channel*.49)+.14*Math.sin(3*t-.8*channel);
   if(rain)drop=Math.random()<.003?.4:drop*.990;
   const spray=rain?.12+drop:.045*wave;
   out[i]=(wave*brown+spray*noise)*Math.min(1,i/200,(n-i)/200);
  }
 }
 const wave=context.createBufferSource(),tone=context.createBiquadFilter(),level=context.createGain();
 wave.buffer=buffer;wave.loop=true;tone.type='lowpass';tone.frequency.value=rain?4600:1500;
 wave.connect(tone);tone.connect(level);level.connect(bus);
 const now=context.currentTime;
 level.gain.setValueAtTime(0,now);level.gain.linearRampToValueAtTime(rain?.29:.4,now+.8);
 wave.onended=()=>{wave.disconnect();tone.disconnect();level.disconnect();};
 wave.start();
 return ()=>{const at=context.currentTime;level.gain.cancelScheduledValues(at);
  level.gain.setValueAtTime(level.gain.value,at);level.gain.linearRampToValueAtTime(0,at+.18);wave.stop(at+.2);};
}
