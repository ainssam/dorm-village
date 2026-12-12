import test from 'node:test';
import assert from 'node:assert/strict';
import {careSVG as care,days,seam,seamLine,toySVG as toy} from '../dist/dormi/parlor-craft.js';

const poses=Array.from({length:9},(_,i)=>'data:image/png;base64,AA'+i+'A');
const toySVG=(...args)=>toy(...args,poses);
const careSVG=(...args)=>care(...args,poses);

test('eight distinct seam guides close the outline only when the last point is reached',()=>{
 assert.equal(seam.length,8);
 for(let i=0;i<seam.length;i++){
  const [x,y]=seam[i];
  for(let j=0;j<i;j++){
   const [a,b]=seam[j];
   assert(Math.hypot(x-a,y-b)*270/800>44,'touch targets overlap');
  }
  assert.equal((seamLine(i).match(/Q/g)||[]).length,Math.max(i-1,0));
 }
 assert.equal(seamLine(8).split('Q').length,9);
 assert(seamLine(8).endsWith('400 242'));
});

test('16 unique fabric and button pairs retain the stitched artwork and bounded dimensions',()=>{
 const images=new Set();
 for(let fabric=0;fabric<4;fabric++)for(let button=0;button<4;button++){
  const svg=toySVG(fabric,button,8);
  assert.match(svg,/width="800" height="800"/);
  assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
  assert.notEqual(svg,toySVG(fabric,button,7));
  assert(svg.includes('url(#felt)'));
  assert(svg.includes(poses[0]));
  images.add(svg);
 }
 assert.equal(images.size,16);
});

test('all three rest scenes clear the selected spots and react to each pat and blanket',()=>{
 const keepsakes=new Set();
 for(let day=0;day<days.length;day++){
  const removed=new Set();
  const motif=days[day][5];
  for(const n of [2,3,1,0]){
   assert.equal(careSVG(day,-1,removed,0).split(motif).length,5-removed.size);
   removed.add(n);
  }
  for(let blanket=0;blanket<4;blanket++){
   const stages=[0,1,2,3].map(pats=>careSVG(day,blanket,removed,pats));
   assert.equal(new Set(stages).size,4);
   const last=stages.at(-1);
   assert(!last.includes(motif));
   assert(last.includes('url(#gingham)'));
   assert(last.includes(poses[2]));
   assert.doesNotMatch(last,/NaN|undefined|Infinity/);
   keepsakes.add(last);
  }
 }
 assert.equal(keepsakes.size,12);
});
