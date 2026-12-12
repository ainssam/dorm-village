import test from 'node:test';
import assert from 'node:assert/strict';
import {mirrorPoint,positionSticker,placeSticker} from '../dist/dormi/art-extra.js';

test('painted twins share a centre seam with reversible, identical heights',()=>{
 for(let x=0;x<=800;x+=5){
  const p={x,y:123},twin=mirrorPoint(p);
  assert.deepEqual(mirrorPoint(twin),p);
  assert.equal(twin.x+p.x,800);
  assert.equal(twin.y,123);
 }
 assert.deepEqual(mirrorPoint({x:400,y:271}),{x:400,y:271});
});
test('all sticker sizes and rotations keep touch handles visible at paper edges',()=>{
 for(let kind=0;kind<13;kind++)for(let angle=-15;angle<=375;angle+=15)for(const size of [2,127,999]){
  const before={kind,angle,size,x:400,y:450};
  const after=positionSticker(before,{x:-20,y:980});
  assert.ok(after.size>=48&&after.size<=250);
  assert.ok(after.angle>=0&&after.angle<360);
  const a=after.angle*Math.PI/180;
  const margin=after.size*.97*(Math.abs(Math.sin(a))+Math.abs(Math.cos(a)));
  assert.ok(after.x>=margin&&after.y<=800-margin);
  assert.equal(before.x,400);
 }
});
test('new stickers avoid previous pieces where free slots remain, including after a drag',()=>{
 const first=placeSticker([],0);
 const second=placeSticker([first],9);
 const moved=positionSticker(first,{x:180,y:602});
 const fresh=placeSticker([moved,second],10);
 for(const other of [moved,second])assert.ok(Math.hypot(fresh.x-other.x,fresh.y-other.y)>fresh.size+other.size);
});
