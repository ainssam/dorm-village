// Eight bars of 4/4 at 80 bpm. Beat numbers mark the explosion, not the fuse.
// Music and effects share the same clock, including in reduced motion.
export const SHOW_BPM=80,SHOW_DURATION=24;
const beat=60/SHOW_BPM;
const shells=[
 // x, height, radius, palette
 [-3.2,11.5,8.2,0], [3.4,13.5,7.5,1], [-2.7,13.2,6.6,2],
 [1.8,13.5,4.3,3], [-4.1,14.5,6.8,4], [4.2,14.8,6.2,0],
 [0,13.7,4.5,5], [-4.8,12.9,4.4,2], [4.8,15,4.5,3],
 [0,14.4,5.2,1], [-5,14.8,4.9,4], [5,17.7,4.7,0], [0,20.4,5.3,5],
];
const rhythms=[
 [2,4,7,10,13.5,15.5,18,21,21.5,24,27,27.5,28.5],
 [2,4.5,6.5,10,13,15,17.5,20.5,21.5,24,27,28,29],
 [2,5,7,10.5,13.5,15,18,21,22,24.5,27.5,28,29],
 [2,4,6,9,12.5,15,17,20,21,23.5,26.5,27.5,28],
];
const patterns=[
 ['palm','flower','willow','ring','peony','star','star','palm','palm','heart'],
 ['planet','palm','heart','willow','butterfly','peony','ring','flower','flower','peony'],
 ['willow','star','peony','flower','planet','heart','palm','ring','ring','star'],
 ['ring','butterfly','palm','star','willow','flower','flower','peony','peony','planet'],
 ['flower','willow','planet','heart','palm','star','ring','willow','willow','flower'],
 ['butterfly','ring','star','peony','heart','willow','palm','star','star','peony'],
];
const programs=patterns.map((pattern,index)=>{
 let next=0;
 const rhythm=rhythms[index%rhythms.length],flip=index%2===1;
 const friends=flip?['chinchilla','moa-playmate']:['moa-playmate','chinchilla'];
 const residents={3:friends[0],6:friends[1],9:'dormi'};
 return Object.freeze(shells.map(([x,y,radius,palette],i)=>{
  const burstAt=beat*rhythm[i],rise=i===0?burstAt:1.08;
  const resident=residents[i],kind=resident?'cameo':pattern[next++];
  return Object.freeze({
   at:burstAt-rise,burstAt,rise,kind,x:flip?-x:x,y,radius,
   palette:(palette+index*2+Math.floor(index/3))%6,
   ...(resident?{resident,life:i===9?3.9:4.4,hold:1.2}:{}),
   ...(i>=10?{finale:true,life:SHOW_DURATION-burstAt}:{}),
  });
 }));
});
export const PROGRAM_COUNT=programs.length;
export function fireworkScore(edition=0){
 return programs[Number.isSafeInteger(edition)&&edition>=0?edition%PROGRAM_COUNT:0];
}
