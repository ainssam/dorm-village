import test from 'node:test';
import assert from 'node:assert/strict';
import * as gardens from '../dist/state/garden.js';
import {ROOMS} from '../dist/world/rooms.js';

test('the garden points to unfinished beds, different activities and affordable decorations',()=>{
 const garden=gardens.initialGarden();
 const next=()=>gardens.gardenNextVisit?.({garden,ownedItemIds:[]});
 assert.equal(next()?.activityId,'park.flowers');
 garden.phase='growing';
 const activity=ROOMS[next().roomId].interactables.find(item=>item.id===next().activityId);
 garden.moments.push(activity.discoveryId);
 assert.notEqual(next().activityId,activity.id);
 garden.phase='ready';
 garden.harvestedBedIds=['park.flowers'];
 assert.equal(next().activityId,'park.flowers-west');
 garden.petals=1;
 assert.equal(next().decorationId,'flower-vase');
 assert.equal(gardens.gardenNextVisit({garden,ownedItemIds:['flower-vase']}).activityId,'park.flowers-west');
 assert.equal(gardens.gardenNextVisit({garden:gardens.initialGarden(),ownedItemIds:['flower-vase','flower-wreath']}).activityId,'park.flowers');
});
