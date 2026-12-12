import test from 'node:test';
import assert from 'node:assert/strict';
import {postcards,makePostcard} from '../dist/dormi/postcards.js';
import {tile} from '../dist/dormi/pictures.js';

test('sixteen letters keep stable IDs, two lines and a different original picture for every stamp',()=>{
 assert.equal(postcards.length,16);
 for(const attr of ['id','scene','title','message'])assert.equal(new Set(postcards.map(p=>p[attr])).size,16);
 assert.equal(postcards[9].id,'card-friends');
 const pictures=new Set();
 for(const [i,p] of postcards.entries()){
  assert.equal(p.id,'card-'+p.scene);
  assert.equal(p.number,i+1);
  assert.match(p.color,/^#[0-9a-f]{6}$/i);
  assert.equal(p.lines.length,2);
  assert.equal(p.lines.join(' '),p.message);
  assert(p.lines.every(s=>s.length>0&&s.length<=15));
  const t=tile(p.scene);
  assert(t.name);
  pictures.add(t.name+'-'+t.index);
 }
 assert.equal(pictures.size,16);
});

test('an unknown card, external image or vector never reaches a decoder or remote URL',async()=>{
 await assert.rejects(makePostcard('not-a-card'),/그림엽서/);
 for(const bad of ['https://example.org/test.png','data:image/svg+xml;base64,PHN2Zz4=',true,'']){
  await assert.rejects(makePostcard('card-friends',bad),/내 그림/);
 }
});
