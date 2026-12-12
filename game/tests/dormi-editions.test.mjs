import test from 'node:test';
import assert from 'node:assert/strict';
import {cookies,photos,constellations} from '../dist/dormi/editions.js';
import {recipeGlaze} from '../dist/dormi/bake.js';
import {patterns} from '../dist/dormi/studio.js';
import {photoDraft} from '../dist/dormi/play-strip.js';
import {scenes} from '../dist/dormi/art-scenes.js';

test('all 32 baking, observatory and photo editions are distinct and keep the existing gallery IDs',()=>{
 const items=[...cookies,...photos,...constellations];
 assert.deepEqual([cookies.length,constellations.length,photos.length],[12,8,12]);
 assert.equal(new Set(items.map(item=>item.id)).size,32);
 assert.equal(new Set(items.map(item=>item.title)).size,32);
 for(const item of items){
  assert.match(item.id,/^(?:cookie|stars|strip)-[a-z0-9]+$/);
  assert.match(item.color,/^#[0-9a-f]{6}$/i);
  assert.ok(item.icon&&item.title);
 }
 for(const key of ['cookie-0','cookie-1','cookie-2','stars-0','stars-1','stars-2','strip-peach','strip-mint','strip-night','strip-lilac']){
  assert.ok(items.some(item=>item.id===key),key);
 }
});
test('each cookie has its own baked decoration even before any hand drawn marks',()=>{
 const glazes=cookies.map(({dough,icing,hint},i)=>{
  assert.match(dough,/^#[0-9a-f]{6}$/i);
  assert.ok(hint);
  const glaze=recipeGlaze(i);
  assert.ok(glaze.includes(icing));
  assert.doesNotMatch(glaze,/undefined|NaN/);
  return glaze;
 });
 assert.equal(new Set(glazes).size,12);
});
test('the eight star charts have separate paths and fully tappable points',()=>{
 assert.equal(patterns.length,constellations.length);
 assert.equal(new Set(patterns.map(path=>JSON.stringify(path))).size,8);
 for(const points of patterns){
  assert.ok(points.length>=8);
  for(const [i,[x,y]] of points.entries()){
   assert.ok(x>=29&&x<=571&&y>=29&&y<=571);
   if(i)assert.ok(Math.hypot(points[i-1][0]-x,points[i-1][1]-y)>25);
  }
 }
});
test('photo drafts are independent and use the same scenes after seasonal reorder or personal imports',()=>{
 const album=[{id:'my-edited',image:'data:image/png;base64,AA=='},...scenes.map(({id})=>({id,image:()=>{}})).reverse()];
 assert.equal(new Set(photos.map(p=>p.scenes.join(':'))).size,12);
 assert.deepEqual(new Set(photos.flatMap(p=>p.scenes)),new Set(scenes.map(scene=>scene.id)));
 for(const [i,theme] of photos.entries()){
  const draft=photoDraft(i,album);
  assert.deepEqual(draft.picks.map(k=>album[k].id),theme.scenes);
  assert.equal(new Set(draft.picks).size,4);
  assert.equal(draft.film,i);
  assert.equal(draft.marks.length,4);
  assert.ok(draft.marks.every(mark=>Number.isInteger(mark)&&mark>0&&mark<12));
  draft.marks.fill(0);draft.picks.fill(0);
  assert.notDeepEqual(draft.marks,photoDraft(i,album).marks);
  assert.notDeepEqual(draft.picks,photoDraft(i,album).picks);
 }
});
