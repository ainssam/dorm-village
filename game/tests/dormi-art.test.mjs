import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pictureIDs,pictureURL,tile} from '../dist/dormi/pictures.js';
import {labelInk,flood,pickRegion,shade} from '../dist/dormi/art-paint.js';
import {scenes} from '../dist/dormi/art-scenes.js';
import {markSegment,traceSteps} from '../dist/dormi/art-trace.js';
import {outfitLabels,outfitPoses,restoreSpiral} from '../dist/dormi/art-outfit.js';

test('twenty-four colouring pages have a distinct ink tile and a full-colour example',()=>{
 assert.equal(scenes.length,24);
 assert.deepEqual(scenes.map(s=>s.id),pictureIDs);
 const tiles=new Set(),files=new Set();
 for(const {id,title} of scenes){
  assert.ok(title);assert.match(id,/^[a-z-]+$/);
  for(const ink of [false,true]){
   const {name,index}=tile(id,ink);
   assert.equal(name.endsWith('-ink'),ink);
   assert.ok(index>=0&&index<4);
   files.add(name);tiles.add(name+'-'+index);
  }
 }
 assert.equal(tiles.size,48);assert.equal(files.size,12);
 for(const name of files){
  const bytes=readFileSync(new URL(pictureURL(name)));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(bytes.length>10000);
 }
 for(const bad of ['__proto__','constructor','<image/>',null])assert.throws(()=>tile(bad));
});

function testPaper(){
 const w=60,h=40,paper=new Uint8ClampedArray(w*h*4).fill(255);
 const pixel=(x,y)=>(y*w+x)*4;
 const line=(x,y)=>paper.fill(42,pixel(x,y),pixel(x,y)+3);
 // Two separate cells with a single missing pixel in their common ink line.
 for(let y=0;y<h;y++)if(y!==20)line(30,y);
 paper.fill(220,pixel(31,15),pixel(31,15)+3);
 return {paper,pixel,mask:labelInk(paper,w,h,1)};
}
test('flood stays within a slightly broken line, preserves edge tone and can be restored',()=>{
 const {paper,pixel,mask}=testPaper();
 const left=pickRegion(mask,3,3),right=pickRegion(mask,57,3);
 assert.equal(mask.ordered.length,2);
 assert.notEqual(left.id,right.id);
 const painted=paper.slice();
 flood(mask,paper,painted,right.id,[255,126,0]);
 assert.equal(painted[pixel(31,15)],220);
 assert.equal(painted[pixel(31,15)+2],0);
 assert.equal(painted[pixel(29,15)+2],255);
 assert.equal(painted[pixel(30,15)+2],42);
 flood(mask,paper,painted,right.id,[255,255,255]);
 assert.deepEqual(painted,paper);
});
test('pencil cannot leave the starting cell when a drag crosses another region',()=>{
 const {paper,pixel,mask}=testPaper();
 const out=paper.slice();
 shade(mask,paper,out,pickRegion(mask,3,5).id,[0,73,51],{x:3,y:5},{x:59,y:5},3);
 assert.equal(out[pixel(25,5)],0);
 assert.equal(out[pixel(25,16)],255);
 assert.equal(out[pixel(30,5)],42);
 assert.equal(out[pixel(35,5)],255);
});
test('five outfit poses share painted sprites and keep the original navy spiral above the fabric',()=>{
 assert.deepEqual(outfitLabels.map(list=>list.length),[5,5,5,8,3]);
 assert.equal(new Set(outfitPoses).size,5);
 assert.ok(outfitPoses.every(i=>Number.isInteger(i)&&i>=0&&i<9));
 const source=Uint8ClampedArray.from([35,49,83,255, 224,202,192,255, 0,0,0,0]);
 const dyed=Uint8ClampedArray.from([45,60,99,255, 195,112,100,255, 0,0,0,0]);
 restoreSpiral(source,dyed);
 assert.deepEqual([...dyed],[35,49,83,255, 195,112,100,255, 0,0,0,0]);
});
test('nine guided strokes accept lifted or reversed paths, never a click or a remote swipe',()=>{
 assert.equal(traceSteps.length,9);
 const samples=Array.from({length:25},(_,i)=>({x:i*4,y:50}));
 const marks=samples.map(()=>null);
 markSegment(samples,marks,{x:28,y:50},{x:28,y:50},18);
 markSegment(samples,marks,{x:10,y:15},{x:120,y:15},18);
 assert.ok(!marks.some(Boolean));
 markSegment(samples,marks,{x:96,y:50},{x:46,y:50},8);
 assert.ok(!marks[0]&&marks.at(-1));
 markSegment(samples,marks,{x:0,y:55},{x:53,y:55},8);
 assert.ok(marks.every(Boolean));assert.equal(marks[12].offset,0);
 assert.ok(marks[0].y>50&&marks[0].y<55,'freehand variation stays visible');
});
test('a straight shortcut through a curved outline does not finish it',()=>{
 const samples=Array.from({length:160},(_,i)=>({x:160*Math.sin(i*Math.PI/80),y:160*Math.cos(i*Math.PI/80)}));
 const marks=samples.map(()=>null);
 markSegment(samples,marks,{x:0,y:-240},{x:0,y:240},29);
 assert.ok(marks.filter(Boolean).length<samples.length*.2);
});
