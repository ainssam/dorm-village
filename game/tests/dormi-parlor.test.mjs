import test from 'node:test';
import assert from 'node:assert/strict';
import {dance,differencePair,memoryBoard,moods,notes,seasons,songs} from '../dist/dormi/parlor-cards.js';

test('the three sizes deal pairs and completing a pair makes both cards stay face up',()=>{
 for(const size of [3,6,8]){
  const game=memoryBoard(size,()=>.33);
  assert.equal(game.cards.length,size*2);
  assert.equal(new Set(game.cards).size,size);
  for(let i=0;i<game.cards.length;i++){
   if(game.visible(i))continue;
   const j=game.cards.lastIndexOf(game.cards[i]);
   assert.notEqual(i,j);
   assert.equal(game.choose(i),'peek');
   assert.equal(game.choose(i),'skip');
   assert.equal(game.choose(j),game.turns===size?'done':'pair');
   assert.equal(game.choose(i),'skip');
   assert(game.visible(i)&&game.visible(j));
  }
  assert.equal(game.turns,size);
 }
 assert.equal(new Set(moods).size,9);
 assert.throws(()=>memoryBoard(0),RangeError);
});

test('a mismatch can be covered early and its delayed close never hides the next guess',()=>{
 const game=memoryBoard(6,()=>.65);
 const i=game.cards.findIndex(n=>n!==game.cards[0]);
 const j=game.cards.findIndex((_,index)=>index!==0&&index!==i);
 assert.equal(game.choose(-1),'skip');
 assert.equal(game.choose(0),'peek');assert.equal(game.choose(i),'miss');
 assert(game.visible(0)&&game.visible(i));
 assert.equal(game.choose(j),'peek');
 game.hideMiss();
 assert(!game.visible(i)&&!game.visible(0)&&game.visible(j));
 assert.equal(game.turns,1);
});

test('each illustrated pair has four separate keyboard targets and four visible changes',()=>{
 assert.equal(Object.keys(seasons).length,4);
 for(const key of Object.keys(seasons)){
  const {pictures:[before,after],targets}=differencePair(key,'data:image/jpeg;base64,AAAA');
  const cells=new Set();
  assert.notEqual(before,after);
  assert([before,after].every(p=>p.includes('image/jpeg;base64,AAAA')));
  assert.doesNotMatch(before+after,/undefined|NaN|Infinity/);
  for(const [x,y,a,b,hint] of targets){
   assert.notEqual(a,b);
   assert(x>=48&&x<=752&&y>=48&&y<=752&&hint.length);
   assert.equal(before.includes('translate('+x+' '+y+')'),!!a);
   assert.equal(after.includes('translate('+x+' '+y+')'),!!b);
   cells.add(Math.floor(y/200)*4+Math.floor(x/200));
  }
  assert.equal(cells.size,4);
 }
});
test('melodies have valid pitches and poses from three to six beats',()=>{
 assert.deepEqual(songs.map(s=>s.notes.length),[3,4,5,6]);
 assert(songs.every(s=>s.notes.every(n=>notes[n])));
 assert.equal(new Set(dance).size,notes.length);
 assert(dance.every(i=>moods[i]));
});
