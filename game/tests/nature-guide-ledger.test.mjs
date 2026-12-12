import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProgress,reduceProgress,validateProgress} from '../dist/state/progress.js';
import {natureEntries,natureGuideHTML,catchGuideHint} from '../dist/fishing/nature-guide.js';
import {remainingFish} from '../dist/state/fishing.js';
import {FISH} from '../dist/fishing/model.js';

test('catch hints prefer local discoveries, then a different habitat, then cooking',()=>{
 let progress=initialProgress();
 function catchAt(fishId,spotId){
  progress=reduceProgress(progress,{type:'CATCH_FISH',fishId,habitat:FISH[fishId].habitat,spotId,expectedTotal:progress.fishing.total});
  return catchGuideHint(progress.fishing,fishId,spotId);
 }
 assert.match(catchAt('petal-minnow','pond'),/연못 북쪽/);
 assert.match(catchAt('petal-minnow','pondNorth'),/여기서 다른 친구/);
 assert.match(catchAt('moon-carp','pondNorth'),/2\/4.*동남쪽 바닷가/);
 assert.match(catchAt('star-bream','seaNorth'),/3\/4.*동남쪽 바닷가/);
 assert.match(catchAt('ribbon-mackerel','sea'),/4\/4.*구이 접시/);
 progress=reduceProgress(progress,{type:'COOK_FISH',fishId:'ribbon-mackerel',expectedConsumed:0});
 assert.match(catchAt('ribbon-mackerel','sea'),/4\/4.*캠핑장/);
});

for(const [fishId,fish]of Object.entries(FISH))test(`${fishId}: a keepsake and a camp meal remain distinct in the guide`,()=>{
 let progress=initialProgress();
 const apply=action=>{const next=reduceProgress(progress,action);assert.notEqual(next,progress);progress=next;assert.equal(validateProgress(progress).valid,true);};
 const first={at:'2026-11-05T15:00:00.000Z',spotId:fish.habitat};
 for(let i=0;i<3;i++)apply({type:'CATCH_FISH',fishId,habitat:fish.habitat,expectedTotal:i,spotId:first.spotId,caughtAt:first.at});
 apply({type:'COOK_FISH',fishId,expectedConsumed:0});
 let entry=natureEntries(progress.fishing).find(e=>e.id===fishId);
 assert.equal(entry.total,3);assert.equal(entry.remaining,2);assert.equal(entry.keepsakes,1);assert.equal(entry.meals,0);
 const saved=structuredClone(progress);assert.deepEqual(reduceProgress(progress,{type:'COOK_FISH',fishId,expectedConsumed:1}),saved,'reopening a finished keepsake does not consume another fish');
 apply({type:'COOK_FISH',fishId,mode:'meal',expectedConsumed:1});
 entry=natureEntries(progress.fishing).find(e=>e.id===fishId);
 assert.equal(entry.total,3);assert.equal(entry.remaining,1);assert.equal(entry.keepsakes,1);assert.equal(entry.meals,1);
 assert.equal(entry.remaining+entry.keepsakes+entry.meals,entry.total);
 assert.equal(remainingFish(progress.fishing,fishId),entry.remaining);
 assert.deepEqual(progress.fishing.firstCatch[fishId],first,'both cooking modes retain the first discovery');
 assert.match(natureGuideHTML(progress.fishing),/간직한 구이 접시<\/dt><dd>1개/);
});
