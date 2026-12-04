import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ResidentController} from '../dist/residents.js';
import {SchoolResidentController} from '../dist/residents/school-resident-controller.js';
import {ShopResidentController} from '../dist/residents/shop-resident-controller.js';
import {ROOMS} from '../dist/world/rooms.js';

test('resident actions use 과 after a final consonant',()=>{
 const [nurse]=new SchoolResidentController(ROOMS.infirmary).interactions();
 const [postPenguin]=new ShopResidentController(ROOMS.postOffice).interactions();
 assert.equal(nurse.label,'수달 보건 선생님과 이야기하기');
 assert.equal(postPenguin.label,'우편 펭귄과 이야기하기');
});

test('resident actions use 와 after a vowel',()=>{
 const [fox]=new ShopResidentController(ROOMS.photoStudio).interactions();
 const [moa]=new ResidentController(ROOMS.playground).interactions();
 assert.equal(fox.label,'사진사 여우와 이야기하기');
 assert.equal(moa.label,'모아와 이야기하기');
});
