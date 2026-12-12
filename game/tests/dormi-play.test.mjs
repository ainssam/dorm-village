import test from 'node:test';
import assert from 'node:assert/strict';
import {mixPieces, puzzleSizes, swapPieces, koreaDay, hunt, places, huntHeight, huntWidth, imageKey} from '../dist/dormi/play-model.js';
import {paper} from '../dist/dormi/play-garden.js';

test('all puzzle levels start without fixed points, even if the random sequence repeats',()=>{
  assert.deepEqual(puzzleSizes.map(n=>n*n),[4,9,16,25,49]);
  for(const n of puzzleSizes){
    for(const q of [0,.3,.5,.83,.999]) {
      const a=mixPieces(n,()=>q);
      assert.equal(new Set(a).size,n*n);
      assert.ok(a.every((v,i)=>v>=0&&v<n*n&&v!==i));
    }
  }
  assert.throws(()=>mixPieces(0),RangeError);
});

test('the hint always gives a playable move and snapped pieces never move again',()=>{
  for(const n of puzzleSizes){
    let tiles=mixPieces(n,()=>.49);
    for(let turn=0;turn<n*n;turn++){
      const a=tiles.findIndex((v,i)=>v!==i);
      if(a<0)break;
      const dest=tiles[a];
      const before=tiles.slice(), next=swapPieces(tiles,a,dest);
      assert.deepEqual(tiles,before);
      assert.equal(next[dest],dest);
      assert.equal(swapPieces(next,dest,0),next);
      assert.equal(swapPieces(next,-1,dest),next);
      next.forEach((v,i)=>{if(before[i]===i)assert.equal(v,i);});
      tiles=next;
    }
    assert.ok(tiles.every((v,i)=>i===v));
  }
});

test('all twenty spots are inside the illustration and three hiding spots stay distinct',()=>{
  assert.equal(paper.width-paper.left*2,huntWidth*paper.w);
  assert.ok(paper.top+huntHeight*paper.h<=paper.height);
  for(let day=20000;day<20400;day++)for(let j=0;j<places.length;j++){
    const scene=hunt(day,j);
    assert.deepEqual(scene,hunt(day,j));
    assert.notDeepEqual(scene.order,hunt(day,j,1).order);
    assert.equal(new Set(scene.order).size,huntWidth*huntHeight);
    assert.equal(scene.hidden.length,3);
    assert.equal(new Set(scene.hidden.map(i=>i%huntWidth)).size,3);
    assert.equal(new Set(scene.hidden.map(i=>Math.floor(i/huntWidth))).size,3);
  }
});

test('daily book rotates at Korean midnight and supports replay independent of daily order',()=>{
  const t=Date.parse('2026-12-12T15:00:00Z');
  assert.equal(koreaDay(t-1)+1,koreaDay(t));
  assert.equal(koreaDay(t+86399999),koreaDay(t));
  const today=koreaDay(t);
  assert.notEqual(places[today%3],places[(today+1)%3]);
  assert.notDeepEqual(hunt(today,1),hunt(today,1,1));
  assert.notEqual(imageKey('picture A'),imageKey('picture B'));
});

import {comicStories,newComic} from '../dist/dormi/play-comic.js';

test('each comic template keeps four independent scenes when another story is edited',()=>{
  assert.equal(comicStories.length,3);
  for(let story=0;story<comicStories.length;story++){
    const panels=newComic(story);
    const original=newComic(story);
    assert.equal(new Set(panels).size,4);
    assert.equal(new Set(panels.map(p=>p.line)).size,4);
    panels[0].speaker=1;
    panels[0].line=23;
    assert.deepEqual(newComic(story),original);
    assert.deepEqual(panels.slice(1),original.slice(1));
  }
});
