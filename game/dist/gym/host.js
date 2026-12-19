import {createCurlingController} from './curling-controller.js';
import {createLaserController} from './laser-controller.js';
import {createClimbingController} from './climbing-controller.js';
import {createArcheryController} from './archery-controller.js';
import {createBoxingController} from './boxing-controller.js';
import {createGymController} from './controller.js';
import {createStairController} from './stair-controller.js';
import {mountStarPanel} from './star-panel.js';
/** Keep one owner at the existing gym boundary. Individual games keep their APIs. */
export function createGymHost(options){
 const controllers={curling:createCurlingController(options),laser:createLaserController(options),climbing:createClimbingController(options),archery:createArcheryController(options),boxing:createBoxingController(options),treadmill:createGymController(options),stairs:createStairController(options)};let selected=null;
 let station,refresh;
 function open(tool='treadmill'){
  if(selected?.active||!Object.hasOwn(controllers,tool))return false;
  station=tool;refresh=null;selected=controllers[tool];return selected.open();
 }
 function tick(dt){
  selected?.tick(dt);
  if(!selected?.active){refresh=null;return;}
  if(refresh)refresh();
  else refresh=mountStarPanel(station,selected,options.doc??globalThis.document,options.onGymStar);
 }
 return{open,close(){selected?.close();},cancel(){for(const c of Object.values(controllers))c.cancel();selected=null;refresh=null;},dispose(){for(const c of Object.values(controllers))c.dispose();selected=null;refresh=null;},pause(){selected?.pause();},tick,viewport(w,h){return selected?.viewport(w,h)??{x:0,y:0,width:w,height:h};},get camera(){return selected?.camera;},get active(){return Object.values(controllers).some(c=>c.active);},snapshot(){return selected?.snapshot()??null;}};
}
