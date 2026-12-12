// Run from game/ with a local Playwright Chromium. Portraits are rendered
// straight from the game's rigs and materials, without starting the game.
import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {FRIENDS} from '../dist/village/friendships.js';

const out='dist/village/portraits';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({viewport:{width:1120,height:540}});
 // Intercept every request inside this page. The only resources needed are
 // the local ES modules and GLB models, even if no preview server is running.
 await page.route('**/*',route=>{
  const {pathname}=new URL(route.request().url());
  if(pathname==='/')return route.fulfill({contentType:'text/html',body:`<!doctype html>
   <script type="importmap">{"imports":{"three":"./vendor/three.module.js","three/addons/":"./vendor/addons/"}}</script>
   <style>body{margin:0;display:grid;grid-template-columns:repeat(7,160px);background:#f5ead5;font:13px system-ui;text-align:center}img{display:block;border-radius:50%;background:#c6e9e2}</style>`});
  if(!/^\/(?:vendor|residents|world|school)\/[\w./-]+\.(?:js|glb)$/.test(pathname)||pathname.includes('..'))return route.abort();
  return route.fulfill({path:'dist'+pathname,contentType:pathname.endsWith('.glb')?'model/gltf-binary':'text/javascript'});
 });
 await page.goto('http://127.0.0.1/');
 page.on('requestfailed',r=>console.warn('Missing module',r.url()));
 const images=await page.evaluate(async ids=>{
  const THREE=await import('three');
  const {createResident,residentSpecies}=await import('./residents/residents.js');
  const {createShopResident,SHOP_RESIDENTS}=await import('./residents/shop-residents.js');
  const {createSchoolResident,SCHOOL_RESIDENT_SPECS}=await import('./residents/school-residents.js');
  const {createTransportStaff,TRANSPORT_STAFF_SPECS}=await import('./residents/transport-staff.js');
  const makers={
   'moa-playmate':(await import('./residents/moa-playmate.js')).createMoaPlaymate,
   'gardener-hedgehog':(await import('./residents/gardener-hedgehog.js')).createGardener,
   'principal-bear':async()=> (await import('./residents/principal-resident.js')).createPrincipalResident({seated:0,action:'idle'}),
   'science-fly':(await import('./residents/science-fly.js')).createScienceFly,
   'math-redpanda':async()=> (await (await import('./residents/math-redpanda.js')).createMathRedPanda()).root,
   'athletic-rabbit':(await import('./residents/athletic-rabbit.js')).createAthleticRabbit,
   'baseball-tiger':(await import('./residents/baseball-tiger.js')).createBaseballTiger,
   'athletic-turtle':async()=> (await import('./residents/athletic-turtle.js')).createAthleticTurtle({showBarbell:false}),
   'computer-robot-dog':(await import('./residents/robot-dog.js')).createRobotDog
  };
  function create(id){
   if(residentSpecies.includes(id))return createResident(id);
   if(Object.hasOwn(SHOP_RESIDENTS,id))return createShopResident(id);
   if(Object.hasOwn(SCHOOL_RESIDENT_SPECS,id))return createSchoolResident(id);
   if(Object.hasOwn(TRANSPORT_STAFF_SPECS,id))return createTransportStaff(id);
   return makers[id]();
  }
  const scene=new THREE.Scene(),renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
  renderer.setSize(160,160);
  const key=new THREE.DirectionalLight(0xfff2df,2.1),rim=new THREE.DirectionalLight(0xffefd8,2.35);
  key.position.set(-3,4,4);rim.position.set(3,2,-3);
  scene.add(new THREE.HemisphereLight(0xfffaff,0xffdec7,1.85),key,rim);
  // Radius, vertical focus and horizontal focus in model heights. Leave
  // breathing room for long ears, an acorn cap and the robot's broad visor.
  const framing={
   'moa-playmate':[.45,.60,0],
   chinchilla:[.43,.65,0],
   'athletic-rabbit':[.435,.635,.025],
   'math-redpanda':[.45,.65,-.025],
   'computer-robot-dog':[.50,.625,-.065]
  };
  const results={};
  for(const [i,id] of ids.entries()){
   const actor=await create(id);
   scene.add(actor);
   actor.rotation.y=(i%2?1:-1)*.16;
   actor.updateMatrixWorld(true);
   const bounds=new THREE.Box3().setFromObject(actor,true);
   const height=bounds.max.y-bounds.min.y;
   const [scale,y,x]=framing[id]??[.41,.675,0];
   const radius=height*scale,focus=bounds.min.y+height*y;
   const camera=new THREE.OrthographicCamera(-radius,radius,radius,-radius,.01,20);
   camera.position.set(height*x,focus+.45,6);
   camera.lookAt(height*x,focus,0);
   renderer.render(scene,camera);
   const src=renderer.domElement.toDataURL('image/webp',.94);
   if(!src.startsWith('data:image/webp;'))throw Error('WebP encoding unavailable');
   results[id]=src.split(',')[1];
   const card=document.createElement('div'),img=document.createElement('img');
   img.src=src;await img.decode();card.append(img,id);document.body.append(card);
   scene.remove(actor);
  }
  renderer.dispose();
  return results;
 },Object.keys(FRIENDS));
 await mkdir(out,{recursive:true});
 for(const [id,data] of Object.entries(images))await writeFile(out+'/'+id+'.webp',Buffer.from(data,'base64'));
 if(process.env.PORTRAIT_SHEET)await page.screenshot({path:process.env.PORTRAIT_SHEET,fullPage:true});
 console.log('Rendered',Object.keys(images).length,'portraits');
}finally{await browser.close();}
