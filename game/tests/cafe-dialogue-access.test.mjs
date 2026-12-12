import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ShopResidentController} from '../dist/residents/shop-resident-controller.js';
import {canReachInteraction,findInteraction} from '../dist/interactions.js';
import {canMove} from '../dist/physics.js';
import {ROOMS} from '../dist/world/rooms.js';

function cafe(){
 const residents=new ShopResidentController(ROOMS.bakeryCafe);
 const [dog]=residents.interactions(), world=residents.collisionWorld();
 const player={x:dog.at.x+1.5,z:dog.at.z};
 return {dog,player,world:{...world,interactables:[...world.interactables,dog]}};
}

test('a player beside the café baker can talk without walking through the baker',()=>{
 const {dog,player,world}=cafe();
 assert.equal(dog.id,'resident.cafe-dog');
 assert.equal(canMove(world,player.x,player.z),true);
 assert.equal(findInteraction(world,player)?.id,dog.id);
 assert.equal(canMove(world,dog.at.x,dog.at.z),false);
 assert.equal(canReachInteraction(world,{...player,x:dog.at.x+2},dog),false);
});

test('the café sight line still respects other residents, fixtures and unrelated activities',()=>{
 const {dog,player,world}=cafe();
 const midway={x:dog.at.x+.75,z:dog.at.z};
 const guest={...midway,residentId:'guest',radius:.15};
 assert.equal(canReachInteraction({...world,circles:[...world.circles,guest]},player,dog),false);
 assert.equal(canReachInteraction({...world,obstacles:[...world.obstacles,{...midway,hx:.1,hz:.5}]},player,dog),false);
 assert.equal(canReachInteraction(world,player,{...dog,type:'pose'}),false);
 assert.equal(canReachInteraction(world,player,{...dog,residentId:'other'}),false);
});
