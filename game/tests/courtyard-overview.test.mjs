import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {ROOMS} from '../dist/world/rooms.js';
import {buildRoom} from '../dist/world/builders.js';
import {initialProgress} from '../dist/state/progress.js';
import {setupCamera} from '../dist/camera.js';
import {courtyardOverviewPoints} from '../dist/camera-fit.js';

test('courtyard overview fits its curved coast, woodland fringe and distant isles on resize, preserving the walking camera',()=>{
 const saved={ResizeObserver:globalThis.ResizeObserver,document:globalThis.document};
 globalThis.ResizeObserver=class{observe(){}disconnect(){}};
 const stage={clientWidth:1280,clientHeight:820,getBoundingClientRect:()=>({top:0}),querySelector:s=>s==='.bottom-controls'?{getBoundingClientRect:()=>({top:stage.clientHeight-76})}:null};
 globalThis.document={createElement:()=>({getContext:()=>null}),querySelector:s=>s==='.topbar'?{getBoundingClientRect:()=>({bottom:108})}:null};
 const canvas=Object.assign(new EventTarget(),{style:{},getRootNode:()=>new EventTarget()});
 const camera=new THREE.OrthographicCamera(),view=buildRoom(ROOMS.courtyard,initialProgress()),cam=setupCamera(camera,canvas,stage,{setSize(){}});
 try{
  cam.apply(ROOMS.courtyard,ROOMS.courtyard.spawns.square,view.root);
  const walk=camera.position.clone(),zoom=camera.zoom;
  const points=courtyardOverviewPoints(view.root);
  assert(points.some(v=>v.z<-49&&v.y>=4));
  assert(points.some(v=>v.x>60));
  const sand=view.root.getObjectByName('village.sand-shore');
  sand.updateWorldMatrix(true,false);
  cam.toggle();
  for(const [width,height] of [[1280,820],[390,844],[320,568],[844,390],[1280,820]]){
   stage.clientWidth=width;stage.clientHeight=height;cam.resize();
   assert(cam.isOverview());
   for(const point of points){
    const p=point.clone().project(camera);
    assert(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<1);
   }
   const outline=new THREE.Box3(),v=new THREE.Vector3(),pos=sand.geometry.attributes.position;
   for(let i=0;i<pos.count;i++)outline.expandByPoint(v.fromBufferAttribute(pos,i).applyMatrix4(sand.matrixWorld).project(camera));
   assert(outline.min.x>-1&&outline.max.x<1&&outline.min.y>-1&&outline.max.y<1);
   if(width===1280||width<height)assert((outline.max.x-outline.min.x)/2>.70);
  }
  cam.zoomBy(1.6);
  assert.equal(camera.zoom,1.6);
  cam.toggle();
  assert(camera.position.distanceTo(walk)<.00001);
  assert.equal(camera.zoom,zoom);
  cam.toggle();
  assert.equal(camera.zoom,1);
  cam.rotateBy(Math.PI);
  camera.updateMatrixWorld();
  for(const p of points)assert(Math.abs(p.clone().project(camera).z)<1);
 }finally{cam.dispose();view.dispose();Object.assign(globalThis,saved);}
});

test('portrait plaza includes the strolling armadillo, fades to normal on exit and yields to manual framing',()=>{
 const saved={ResizeObserver:globalThis.ResizeObserver,document:globalThis.document};
 globalThis.ResizeObserver=class{observe(){}disconnect(){}};
 globalThis.document={querySelector:()=>null};
 const stage={clientWidth:390,clientHeight:844};
 const canvas=Object.assign(new EventTarget(),{style:{},getRootNode:()=>new EventTarget()});
 const root=new THREE.Group();
 root.userData={mainHarbor:true,mainAirfield:true,mainIslandOverviewBounds:{min:[-23,-.5,-48],max:[43,7,39]}};
 const camera=new THREE.OrthographicCamera(),cam=setupCamera(camera,canvas,stage,{setSize(){}});
 const span=()=>(camera.right-camera.left)/camera.zoom,spawn={x:0,z:3.1,y:.05};
 try{
  cam.apply(ROOMS.courtyard,spawn,root);
  for(const [w,h] of [[320,568],[390,844]]){
   stage.clientWidth=w;stage.clientHeight=h;cam.resize();
   for(const [x,z] of [[-4.23,-.18],[-3.88,-1.34]]){
    const screenX=(1+new THREE.Vector3(x,.7,z).project(camera).x)*w/2;
    assert(screenX>.65*w/span(),String(screenX));
   }
  }
  const atStart=span();
  for(let x=0;x<9;x+=.1){
   const before=span();cam.follow({...spawn,x},1/60);
   assert(span()<=before+1e-7&&before-span()<.08);
  }
  assert(Math.abs(span()-atStart/1.36)<1e-8);
  cam.snapFollow(spawn);
  assert(Math.abs(span()-atStart)<1e-8);
  camera.updateMatrixWorld();
  const before=new THREE.Vector3(0,.5,3.1).project(camera);
  cam.zoomBy(1);
  assert(new THREE.Vector3(0,.5,3.1).project(camera).distanceTo(before)<1e-7);
  cam.zoomBy(1.15);cam.follow({...spawn,x:11},.03);
  assert(Math.abs(span()-atStart/1.15)<1e-7);
 }finally{cam.dispose();Object.assign(globalThis,saved);}
});

test('meadow approach opens the view for the windmill, then hands it to the player',()=>{
 const saved={ResizeObserver:globalThis.ResizeObserver,document:globalThis.document};
 globalThis.ResizeObserver=class{observe(){}disconnect(){}};
 globalThis.document={querySelector:()=>null};
 const stage={clientWidth:1280,clientHeight:820};
 const canvas=Object.assign(new EventTarget(),{style:{},getRootNode:()=>new EventTarget()});
 const root=new THREE.Group();
 root.userData={mainHarbor:true,mainAirfield:true,mainIslandOverviewBounds:{min:[-23,-.5,-48],max:[43,7,39]}};
 const camera=new THREE.OrthographicCamera(),cam=setupCamera(camera,canvas,stage,{setSize(){}});
 const here={x:10.1,z:-33.5,y:.05},top=new THREE.Vector3(9.7,6.25,-35.9);
 try{
  cam.apply(ROOMS.courtyard,here,root);cam.snapFollow(here);camera.updateMatrixWorld();
  const p=top.clone().project(camera);
  assert(p.y<.84&&p.y>.1,String(p.y));
  const player=new THREE.Vector3(here.x,.8,here.z);
  const before=player.clone().project(camera);
  assert(before.y>-.65&&before.y<0);
  cam.zoomBy(1);camera.updateMatrixWorld();
  assert(player.clone().project(camera).distanceTo(before)<1e-7);
  const manual=camera.zoom;
  cam.follow({x:7,z:-18,y:.05},.04);
  assert.equal(camera.zoom,manual);
 }finally{cam.dispose();Object.assign(globalThis,saved)}
});
