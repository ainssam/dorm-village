import test from 'node:test';
import assert from 'node:assert/strict';
import {setupUI} from '../dist/ui.js';
import {initialProgress} from '../dist/state/progress.js';
import {modalShell} from './helpers/observatory-modal-shell.mjs';

test('map reveals room lists on narrow screens and travel after room selection on short screens',async t=>{
 const shell=modalShell(),progress=initialProgress(),scrolls=[],trips=[];
 let narrow=true,short=false,pick;
 const original=globalThis.matchMedia;
 globalThis.matchMedia=query=>({matches:query.includes('max-height')?short:narrow});
 t.after(()=>{if(original)globalThis.matchMedia=original;else delete globalThis.matchMedia;});
 const ui=setupUI({
  storage:null,getProgress:()=>progress,lock(){},travelMap:id=>trips.push(id),
  loadMapView:()=>({mountMapView(host,{onSelect}){
   pick=onSelect;
   return {select(){},dispose(){}};
  }})
 });
 t.after(()=>{ui.close();shell.flush();shell.restore();});
 ui.render(progress,'schoolHall');ui.map();await new Promise(setImmediate);
 for(const id of ['school','home']){
  const directory=shell.find('#'+id+'-directory');
  directory.scrollIntoView=options=>{assert.equal(directory.hidden,false);scrolls.push([id,options.block]);};
 }
 assert.equal(shell.doc.activeElement.dataset.mapPlace,'schoolHall');
 const travel=shell.find('#map-travel');
 travel.scrollIntoView=options=>scrolls.push(['travel',options.block]);
 shell.find('[data-map-place="schoolHall"]').onclick();
 assert.deepEqual(scrolls,[['school','start']]);
 shell.find('[data-map-place="math"]').onclick();
 assert.equal(scrolls.length,1,'choosing a classroom preserves the current floor');
 shell.find('[data-map-link="home"]').onclick();
 assert.deepEqual(scrolls.at(-1),['home','start']);
 pick('schoolHall');
 assert.equal(scrolls.length,3,'a 3D building tap also reveals the classroom list');
 narrow=false;
 pick('home');
 assert.equal(scrolls.length,3,'a side-by-side map should stay put');
 assert.deepEqual(trips,[],'choosing a building never triggers travel');
 short=true;
 shell.find('[data-map-place="homeStudy"]').onclick();
 assert.deepEqual(scrolls.at(-1),['travel','center']);
 assert.equal(shell.doc.activeElement,travel);
 assert.deepEqual(trips,[]);
 shell.find('#map-travel').onclick();shell.flush();
 assert.deepEqual(trips,['homeStudy']);
});
