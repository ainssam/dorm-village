import test from 'node:test';
import assert from 'node:assert/strict';
import {createTreasureBook,storageNotice} from '../dist/dormi/book.js';
import {games} from '../dist/dormi/catalog.js';
import {GALLERY_LIMIT,newWorkKey,validWork} from '../dist/dormi/store.js';
import {validPhotoId} from '../dist/village/photo-config.js';

test('artwork and photo keys still work in a browser without randomUUID',()=>{
 const native='1d4bcb03-a1c1-4acb-9809-d661f341eaa3';
 assert.equal(newWorkKey({randomUUID:()=>native}),native);
 let version=0;
 const webview={getRandomValues:bytes=>bytes.fill(++version)};
 const keys=[newWorkKey(webview),newWorkKey(webview),newWorkKey(null)];
 assert.equal(keys[0],'01'.repeat(16));
 assert.notEqual(keys[0],keys[1]);
 for(const key of keys){
  assert.ok(validWork({key,id:'pixel-mosaic',mode:'pixel',time:1,title:'도름이',image:'data:image/png;base64,YnQ='}));
  assert.ok(validPhotoId('photo_'+key));
 }
});

test('storage warnings distinguish read-only play, a damaged pocket and a full or unavailable gallery',()=>{
 const normal={writable:true,count:GALLERY_LIMIT-1};
 assert.equal(storageNotice(normal),'');
 assert.match(storageNotice({...normal,count:GALLERY_LIMIT}),/가득.*PNG/);
 assert.match(storageNotice({...normal,unavailable:true}),/열지 못.*PNG/);
 assert.match(storageNotice({...normal,pocketError:true}),/기존 기록/);
 assert.match(storageNotice({...normal,writable:false,count:GALLERY_LIMIT}),/이 창.*PNG/);
});

test('all 24 guide entries close the guide before checking play state and travelling to the actual activity',async()=>{
 for(const [mode,[,,room,activityId]] of Object.entries(games)){
  let onClose,started;
  const calls=[];
  const book=createTreasureBook({
   ui:{switchTo:fn=>{onClose=fn;},workshop:()=>{started='book';}},
   canPlay:()=>{calls.push('ready');return true;},
   travel:async(id,stop)=>{calls.push([id,stop]);return true;},
   onClaw:()=>{started='claw';}
  });
  book.startFromGuide(mode);
  assert.deepEqual(calls,[],mode);
  await onClose();
  assert.deepEqual(calls.slice(0,2),['ready',[room,{activityId}]],mode);
  assert.equal(started,mode==='plush'?'claw':'book',mode);
 }
});

test('a busy player keeps their current activity and unknown guide modes never close the guide',async()=>{
 let onClose,message;
 const book=createTreasureBook({
  ui:{switchTo:fn=>{onClose=fn;},toast:text=>{message=text;}},
  canPlay:()=>false,travel:()=>assert.fail('must not travel while busy')
 });
 for(const mode of ['missing','constructor',null])book.startFromGuide(mode);
 assert.equal(onClose,undefined);
 book.startFromGuide('color');
 await onClose();
 assert.match(message,/하던 놀이를 마치고/);
});
