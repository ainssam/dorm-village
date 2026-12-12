import test from 'node:test';
import assert from 'node:assert/strict';
import {sandWidth,sandHeight,sandForm,castPortrait,sculpt,shadeSand} from '../dist/dormi/play-sand.js';
import {newShow,frameAt} from '../dist/dormi/play-shadow.js';

test('the stamp preserves empty paper, rounds the mask and engraves the dark face marks',()=>{
  const pixels=new Uint8ClampedArray(sandWidth*sandHeight*4);
  for(let y=26;y<202;y++)for(let x=56;x<240;x++){
    const value=(x>146&&x<154&&y>101&&y<120)?12:250;
    pixels.set([value,value,value,255],(y*sandWidth+x)*4);
  }
  const cast=castPortrait(pixels);
  assert.ok(cast[115*sandWidth+150]<cast[115*sandWidth+163]);
  assert.equal(cast[115*sandWidth+51],0);
  assert.ok(cast[115*sandWidth+56]>0);
  assert.ok(cast[115*sandWidth+56]<cast[115*sandWidth+75]);
  assert.ok(cast.every(h=>h>=0&&h<=42));
  assert.ok(sandForm('mound')[125*sandWidth+150]>20);
  assert.throws(()=>castPortrait(new Uint8ClampedArray(42)),RangeError);
});

test('sand brush fills a continuous horizontal stroke, attenuates at edges and never underflows',()=>{
  const blank=sandForm('clear');
  const origin={x:38,y:60},end={x:260,y:60};
  sculpt(blank,origin,end,16,1);
  const row=blank.slice(60*sandWidth+38,60*sandWidth+260);
  assert.ok(row.every(h=>h>0));
  assert.ok(blank[60*sandWidth+55]>blank[73*sandWidth+55]);
  for(let j=0;j<15;j++)sculpt(blank,origin,origin,8,1);
  assert.equal(blank[60*sandWidth+38],42);
  for(let j=0;j<15;j++)sculpt(blank,origin,origin,8,-1);
  assert.equal(blank[60*sandWidth+38],0);
  sculpt(blank,{x:0,y:0},{x:sandWidth,y:sandHeight},26,-1);
  assert.ok(blank.every(h=>Number.isFinite(h)&&h>=0&&h<=42));
});

test('a new ridge changes highlights while the grain stays still between brush strokes',()=>{
  const field=sandForm('clear');
  const result=()=>{const pixels=new Uint8ClampedArray(field.length*4);shadeSand(field,pixels);return pixels;};
  const before=result();
  assert.deepEqual(before,result());
  sculpt(field,{x:40,y:55},{x:40,y:55},26,1);
  const after=result();
  const spot=x=>4*(55*sandWidth+x);
  assert.ok(after[spot(30)+1]>after[spot(50)+1]);
  assert.equal(after[spot(127)+1],before[spot(127)+1]);
  assert.equal(after[spot(40)+3],255);
});

test('the theatre keeps independent scenes, interpolates lamp and actors, then holds the final scene',()=>{
  const show=newShow(),second=newShow();
  show[0].light.x=123;
  assert.notEqual(second[0].light.x,123);
  assert.deepEqual(frameAt(show,0).frame,show[0]);
  const moving=frameAt(show,1725);
  for(const control of ['light','hero','guest']) for(const axis of ['x','y']){
    assert.equal(moving.frame[control][axis],(show[0][control][axis]+show[1][control][axis])/2);
  }
  assert.deepEqual(frameAt(show,1725,true).frame,show[0]);
  assert.deepEqual(frameAt(show,2300,true).frame,show[1]);
  for(const ms of [6900,20000]){
    assert.deepEqual(frameAt(show,ms).frame,show[2]);
    assert.equal(frameAt(show,ms).ended,true);
  }
});
