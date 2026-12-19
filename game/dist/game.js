import {attachOutdoorLife} from './world/outdoor-life.js';
import {mountFieldPlay} from './dormi/field.js';
import {newWorkKey} from './dormi/store.js';
import {createTreasureBook} from './dormi/book.js';
import {frameSpot,plushSpot} from './dormi/display.js';
import {kstDay} from './village/season-walk.js';
import {KEEPSAKES} from './village/keepsakes.js';
import {HARBOR_GREETING,HARBOR_GUIDE} from './transport/harbor-staff.js';
import {AIRPORT_GREETING,AIRPORT_GUIDE} from './aviation/airport-staff.js';
import {visitPoint} from './village/visit-point.js';
import {shelfCamera} from './village/shelf-camera.js';
import {SLOTS as HOME_SLOTS} from './world/rooms.js';
import {memoryNotice} from './village/memory-cards.js';
import {mountKartInput} from './amusement/kart-input.js';
import {createClawController} from './amusement/claw-controller.js';
import {createClawCamera} from './amusement/claw-camera.js';
import {createFishScoopController} from './amusement/fish-scoop-controller.js';
import {createAmusementFoodHost} from './amusement/food-cart-order.js';
import {AIRPORT_LOOKOUT,AIRPORT_SEAT} from './aviation/main-airfield-layout.js';
import {createGymHost as createGymController} from './gym/host.js';
import {HARBOR_LOOKOUT,HARBOR_SEAT} from './transport/harbor-lighthouse-layout.js';
import {entryLocation,isMapDestinationCurrent} from './world/location.js';
import {createLookoutGameHost,renderLookoutFrame} from './island-connections/host.js';
import {LOOKOUT,LOOKOUT_SEAT} from './island-connections/layout.js';
import {createFlightGameHost,renderFlightGameFrame} from './aviation/host.js';
import {createBoatGameHost,renderBoatGameFrame} from './transport/host.js';
import {createQuietTime} from './village/quiet-time.js';
import {createAutoPlay} from './village/auto-play.js';
import {createParade} from './village/parade.js';
import {mountRidePlay} from './amusement/ride-play.js';
import {mountCoasterControls} from './amusement/coaster-controls.js';
import {COASTER_COPY} from './amusement/coaster-layout.js';
import {mountBumperInput} from './amusement/bumper-input.js';
import {WORLD_SEASON_LABELS,WORLD_SEASON_NOTE} from './world/seasonal-appearance.js';
import {beginTelescopeReturn} from './observatory/host.js';
import {createWeatherHost} from './weather/host.js';
import {mountWeatherSettings,mountWeatherSummary} from './weather/settings.js';
import {createRestSkyHold} from './rest-sky.js';
import {tentContains} from './plaza/tent-layout.js';
import {attachTeaTime} from './bakery/tea-attachment.js';
import {createCafeFoodHost} from './bakery/food-host.js';
import {FOOD_MEAL_IDS} from './state/food-catalog.js';
import {renderProduceFrame} from './produce/host.js';
import {createProduceGameHost} from './produce/game-integration.js';
import {createBakeryGameHost} from './bakery/game-integration.js';
import {createSquareController} from './square/controller.js';
import {renderSquareFrame} from './square/host.js';
import {createCampViewModes} from './plaza/camp-view-modes.js';
import {createPlazaController} from './plaza/controller.js';
import {PLAZA} from './plaza/layout.js';
import {canApproachCampSeat,withCampCollision} from './plaza/game-integration.js';
import {createFishingController} from './fishing/controller.js';
import {acquireSaveWriter} from './state/save-writer.js';
import {gatheringInteraction,gatheringAvailable,materialBag,MATERIAL_NODES,MATERIAL_LABELS,GATHERING_RECIPES} from './state/gathering.js';
import {SAVE_KEYS} from './state/save-keys.js';
import {updateActivityRigs} from './activity-rigs.js';
import {createRideFraming} from './amusement/ride-framing.js';
import {EquipmentHandoff} from './residents/equipment-handoff.js';
function createGameEquipmentHandoff(){
 const handoff=new EquipmentHandoff(),cancel=handoff.cancel.bind(handoff);
 handoff.cancel=()=>{const pending=handoff.pending;cancel();if(pending?.roomId==='music')(view?.getZoneView?.('music')??(room.id==='music'?view:null))?.cancelResidentEquipmentRequest?.();};
 return handoff;
}
const equipmentHandoff=createGameEquipmentHandoff();
import {createElevatorCamera} from './school/elevator-camera.js';
import {applySchoolCameraEntry} from './school/entry-camera.js';
import {createElevatorController} from './school/elevator-controller.js';
import {isSchoolWorld,schoolHallId} from './world/school-floor-layout.js';
import {createBaseballController} from './school/baseball-controller.js';
import {Locomotion,WALK_SPEED,SPRINT_SPEED} from './locomotion.js';
import {createRaceController} from './school/race-controller.js';
import {setupHud} from './hud.js';
import {roomEntryZoom} from './camera-framing-policy.js';
import {prepareSeatTarget} from './world/seating.js';
import {houseRoomFraming} from './home/framing.js';
import {createPassingController} from './school/passing-controller.js';
import {canCarryBook,moveCarryingBook} from './library/carry-collision.js';
import {createQuestController} from './library/quest-controller.js';
import {createVillageMix} from './audio/village-mix.js';
import {createMusicController} from './school/music-controller.js';
import {attachMusicAsset} from './school/piano-view.js';
import {createThrowController} from './school/throw-controller.js';
import {createCafeController} from './village/cafe-controller.js';
import {attachCafeCustomers} from './village/cafe-customers.js';
import {createSkyView} from './world/sky-view.js';
import {createPhotoSession} from './village/photo-scene.js';
import {shopDoorCrossing} from './village/walk-portals.js';
import {createPhotoStore,retainedPhotoIds,PHOTO_STORE_KEY} from './village/photo-storage.js';
import {createPhotoArrivalCamera} from './village/photo-arrival.js';
import {MAX_PHOTOS,cleanPhoto,WALL_SLOTS} from './village/photo-config.js';
import {createVillageTools} from './village/tools.js';
import {houseCameraZone,HOUSE_CAMERA} from './home/layout.js';
import {createHomeTools} from './home/tools.js';
import {resolveWorldSpawn} from './world/safe-spawn.js';
import {worldFor,safeZoneLocation,zoneBounds} from './world/connected-layout.js';
import {toWorld,toLocal,worldYaw,localYaw} from './world/coordinates.js';
import {trackZone} from './world/zone-tracker.js';
import {buildConnectedWorld,attachWorldResidents} from './world/connected-builder.js';
import {CLAY} from './world/toy-kit.js';
import {createSchoolTools} from './school/tools.js';
import {attachResidents} from './resident-view.js';
import {libraryReadingTarget} from './state/library.js';
import {gardenInteraction,gardenMessage,gardenCanHarvest,gardenRemaining} from './state/garden.js';
import * as THREE from 'three';
import {move,canMove,RADIUS} from './physics.js';
import {GRAVITY,findLandingSurface,shouldFallFromSupport} from './vertical-support.js';
import {withParkBenchJumpCollision,DORMI_BODY_HEIGHT} from './world/park-jump-layout.js';
import {campChairFeetSupported,campChairJumpInRange,campChairLandingAssistTarget,withCampChairJumpCollision} from './world/camp-chair-jump-layout.js';
import {ROOMS,mapDestination} from './world/rooms.js';
import {buildRoom} from './world/builders.js';
import {RoomManager} from './world/room-manager.js';
import {reduceProgress,startInSquare} from './state/progress.js';
import {calendarSeason} from './state/produce-season.js';
import {loadSave,commitSave,resetSave,SAVE_KEY,BACKUP_KEY} from './state/save.js';
import {findInteraction,lineClear} from './interactions.js';
import {setupInput} from './input.js';
import {setupCamera} from './camera.js';
import {setupUI} from './ui.js';
import {loadDormi} from './assets.js';
import {ActivitySession,activityExit} from './activities.js';
import {createDormiPoser} from './dormi-poses.js';
import {createDoreumiMotionPlayer} from './doreumi-motion-player.js';
import {openDoreumiMotionMenu,fetchDoreumiMotions} from './doreumi-motion-menu.js';
import {createActivityProps} from './activity-props.js';
import {QualityMonitor,applyQuality,isQualitySampleEligible} from './quality.js';
const $=s=>document.querySelector(s),canvas=$('#scene'),stage=$('#stage');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const writer=await acquireSaveWriter(navigator.locks);
const storage={getItem:k=>window.localStorage.getItem(k),setItem:(k,v)=>{if((SAVE_KEYS.includes(k)||k===PHOTO_STORE_KEY)&&!writer.writable)throw Error('ReadOnlySession');window.localStorage.setItem(k,v);},removeItem:k=>{if(!writer.writable)throw Error('ReadOnlySession');window.localStorage.removeItem(k);}};
const gameAudio=createVillageMix(storage);
const photoStore=createPhotoStore(storage);
let baseline=loadSave(storage,{writerReady:writer.writable}),adoptionStatus=null;
if(writer.writable&&baseline.needsUpgrade){const recovered=baseline.status==='recovered';const adopted=commitSave(storage,baseline.state,baseline);if(adopted.status==='saved'){baseline=adopted.baseline;adoptionStatus=recovered?'recovered':'migrated';}else{baseline={...(adopted.baseline??baseline),blocked:true};adoptionStatus='migration-failed';}}
let progress=startInSquare(baseline.state),saveStatus=!writer.writable?'read-only':adoptionStatus??baseline.status;
let stroll=null,pals=null,treasure=null,flightTools=null,boatTools=null,lookoutTools=null,resetting=false,resetGeneration=0;
let renderer,model,ready=false,failed=false,transitionLock=false,modalLock=false,room=ROOMS[progress.location.roomId],view,manager,input,ui,hud,cam,effectiveQuality='medium',monitor=new QualityMonitor();
const locomotion=new Locomotion();let locomotionPose=false,bakeryHost=null,bakeryCameraTicket=null;
const activity=new ActivitySession(), rideFraming=createRideFraming();let poser,props,schoolTools,homeTools,villageTools,doreumiMotions,lastDoreumiMotion,motionFacing;
const restSky=createRestSkyHold(()=>({roomId:room.id,activity:activity.active,state:activity.state,exitRequested:activity.exitRequested,scene:view,inside:room.id==='courtyard'&&tentContains(player.position)}));
let produceHost=null;
let weatherHost=null,weatherSummaryCleanup=null;
let libraryQuest,passingTools,raceTools,baseballTools,gymTools;
let elevatorTools,square,fishing,fishScoop,plaza,campModes,marshmallow,marshmallowLoading=false,campFrameSignature='',plazaFrameSignature='';
let photoActive=false,skyView,cafeTools,cafeActive=false,musicTools,cafeFoodHost,amusementFoodHost=null;
let houseFocus=null,campusFocus=null,houseCameraFocus=null;
let totalElapsed=0,lastFrame=performance.now(),lastAction=null;
const timings={transitionMs:[],frameIntervals:[]};
function createRideArrivalInteractionGuard(){let portalId=null;return{arrive(id){portalId=id??null;},clear(){portalId=null;},filter(world,player){if(!portalId)return world;const portal=(world.portals??[]).find(item=>item.id===portalId);if(!portal||Math.hypot(player.x-portal.at.x,player.z-portal.at.z)>portal.radius){portalId=null;return world;}return{...world,portals:(world.portals??[]).filter(item=>item.id!==portalId),interactables:(world.interactables??[]).filter(item=>item.id!==portalId)};}};}
const rideArrivalInteraction=createRideArrivalInteractionGuard();
const RIDE_RETURN_PORTALS={'from-kart':'amusementIsland.kart','from-coaster':'amusementIsland.coaster','from-bumper':'amusementIsland.bumper'};
const preparationPosition=new THREE.Vector3();
const scene=new THREE.Scene(),player=new THREE.Group(),camera=new THREE.OrthographicCamera(-7,7,5,-5,.1,100);
// Shared by module-level activity hosts as well as the animation loop.
const velocity=new THREE.Vector3();
player.position.y=.05;scene.add(player);scene.background=new THREE.Color(CLAY.sky);
const locked=()=>!!view?.clawMachine?.controller?.active||!!fishScoop?.active||!!amusementFoodHost?.busy||!!gymTools?.active||!ready||failed||resetting||transitionLock||modalLock||cafeActive||!!boatTools?.active||!!boatTools?.blocked||!!flightTools?.active||!!flightTools?.blocked||!!elevatorTools?.active||!!fishing?.active||!!plaza?.busy||!!marshmallow?.active||!!square?.active||!!lookoutTools?.active;
function bakeryCameraPosition(){return bakeryHost?.cameraPosition()??player.position;}
function canPerformDoreumiMotion(){return !!model&&!locked()&&!activity.active&&!libraryQuest?.busy&&!libraryQuest?.carrying&&!photoActive&&!campModes?.active&&!produceHost?.active&&!cafeFoodHost?.busy&&!fishCooking?.active&&!preparation?.active&&!homeTools?.robotActive&&!homeTools?.cookingActive&&!bakeryHost?.ownsPose&&!locomotion.airborne&&locomotion.height===0&&!document.hidden;}
function syncDoreumiMotionButtons(){const allowed=canPerformDoreumiMotion();for(const id of ['doreumi-open','doreumi-menu']){const b=$('#'+id);b.disabled=!allowed;b.title=allowed?'춤·점프·인사를 골라 해봐요':'하던 놀이를 마치고 바닥에 서면 할 수 있어요';}}
function syncDoreumiPerformance(state){if(state.phase==='playing')gameAudio.action(state.id);const panel=$('#doreumi-performance');panel.hidden=state.phase==='idle';$('#doreumi-motion-status').textContent=state.phase==='loading'?state.label+' 준비 중…':state.phase==='error'?'동작을 불러오지 못했어요':state.label;$('#doreumi-retry').hidden=state.phase!=='error';$('#doreumi-stop').textContent=state.phase==='error'?'닫기':'그만하기';updateLock();}
async function performDoreumiMotion(entry){if(!entry||!canPerformDoreumiMotion())return;lastDoreumiMotion=entry;$('#scene').focus({preventScroll:true});await doreumiMotions.play(entry);}
function openDoreumiMotions(){if(!canPerformDoreumiMotion())return;doreumiMotions?.cancel();openDoreumiMotionMenu({ui,room:room.id,play:performDoreumiMotion});}
function stopLocomotion(){const keepParkSupport=room?.id==='park'&&locomotion.verticalMode&&!locomotion.airborne&&!!locomotion.vertical?.supportId&&!activity.active&&!transitionLock&&!resetting,keepCampChairSupport=room?.id==='courtyard'&&locomotion.verticalMode&&(locomotion.vertical?.supportId==='courtyard.camp-chair.1.seat'||locomotion.vertical?.fallingFromSupportId==='courtyard.camp-chair.1.seat')&&!activity.active&&!transitionLock&&!resetting,preserveVertical=keepParkSupport||keepCampChairSupport;if(preserveVertical){locomotion.moving=false;locomotion.sprinting=false;locomotion.poseAmount=0;}else locomotion.cancel();if(bakeryHost?.ownsPose)return;if(locomotionPose){poser?.reset();if(model){model.position.y=preserveVertical?locomotion.height:0;model.rotation.z=0;}locomotionPose=false;}}
function updateLock(){if((doreumiMotions?.active||doreumiMotions?.snapshot().phase==='error')&&!canPerformDoreumiMotion())doreumiMotions.cancel();syncDoreumiMotionButtons();if(locked())activity.coasterControls?.pause();if(locked())activity.bumperInput?.pause();if(locked())activity.kartInput?.pause();if(locked()){equipmentHandoff.cancel();zoneView()?.cancelResidentActivities?.();}document.body.classList.toggle('elevator-riding',!!elevatorTools?.active);const blocked=locked()||!!produceHost?.active||!!cafeFoodHost?.busy||!!activity.active||!!libraryQuest?.busy||!!campModes?.blocksMovement;if(blocked)ui?.syncField?.(null);input?.setLocked(blocked);input?.setJumpEnabled(!blocked&&!libraryQuest?.carrying&&(!bakeryHost||bakeryHost.canJump()));if(blocked&&!boatTools?.active&&!flightTools?.active&&!lookoutTools?.active)stopLocomotion();if(cam)cam.setEnabled(!locked()&&!campModes?.active&&!view?.vikingPOV?.active);for(const id of ['hud-menu','camera-home','settings','camera-reset','village-map','daybook','materials-bag','nature-guide','sky-open','weather-open','zoom-out','zoom-in','camera-left','camera-right','camera-tilt','camera-tilt-down','camera-tilt-up','bgm-toggle'])$("#"+id).disabled=!!view?.clawMachine?.controller?.active||!!fishScoop?.active||!ready||failed||transitionLock||!!fishing?.active||!!plaza?.busy||!!marshmallow?.active||!!square?.active||!!boatTools?.active||!!boatTools?.blocked||!!flightTools?.active||!!flightTools?.blocked||!!lookoutTools?.active;if((boatTools?.active&&!boatTools?.blocked)||(flightTools?.active&&!flightTools?.blocked)||lookoutTools?.active)$('#bgm-toggle').disabled=!ready||failed;for(const id of ['camera-home','camera-reset','zoom-out','zoom-in','camera-left','camera-right','camera-tilt','camera-tilt-down','camera-tilt-up'])$("#"+id).disabled ||=!!campModes?.active||!!view?.vikingPOV?.active;}
function fail(text){if(failed)return;stroll?.quiet?.dispose();stroll?.dispose();pals?.dispose();doreumiMotions?.cancel();rideArrivalInteraction.clear();view?.clawMachine?.controller?.cancel();fishScoop?.cancel();amusementFoodHost?.dispose();gymTools?.cancel();failed=true;resetGeneration++;lookoutTools?.dispose();boatTools?.dispose();weatherHost?.dispose();flightTools?.dispose();weatherSummaryCleanup?.();produceHost?.cancel();zoneView()?.teaTime?.cancel('failed');cafeFoodHost?.suspend('scene');bakeryHost?.abort();bakeryHost?.dispose();square?.cancel();campModes?.cancel();marshmallow?.cancel();fishCooking?.cancel();plaza?.dispose();fishing?.cancel();preparation?.cancel();elevatorTools?.dispose();libraryQuest?.cancel();gameAudio.dispose();skyView?.dispose();cam?.dispose();failed=true;ready=false;homeTools?.cancel();schoolTools?.cancel();villageTools?.cancel();cafeTools?.close();ui?.close();endActivity();input?.clear();manager?.cancel();$('#loading').hidden=true;$('#fallback').hidden=false;if(text)$('#fallback-text').textContent=text;document.body.dataset.state='error';updateLock();}
$('#retry').onclick=()=>location.reload();
function setSave(status){saveStatus=status;ui.setSaveStatus(status);cam?.resize();}
function save(){const result=commitSave(storage,progress,baseline);if(result.status==='saved'){progress=result.savedState;baseline=result.baseline;}else if(result.status==='conflict'){baseline={...baseline,blocked:true};}else if(result.baseline)baseline=result.baseline;setSave(result.status);return result;}
function makeFishScoopTools(){return createFishScoopController({stage,ui,input,reduced,getView:()=>zoneView(),getRoom:()=>room.id,getActors:()=>({player,model,poser}),isAllowed:()=>room.id==='amusementIsland'&&!locked()&&!activity.active&&!libraryQuest?.busy&&!photoActive&&!ui.mapActive&&!ui.skyActive&&!document.hidden,onActive:value=>{if(value)campModes?.cancel({suppressReentry:true});input?.clear();cam?.setActivityViewport(value);if(!value)cam?.resizeActivityReturn();updateLock();lastAction=null;}});}
function makeClawTools(){return createClawController({stage,ui,getPlush:()=>treasure.getPlush(),onPlush:prize=>treasure.onPlush(prize),getView:()=>zoneView(),getRoom:()=>room.id,getActors:()=>({player,model,poser}),createCamera:createClawCamera,clearInput:()=>{input?.clear();velocity.set(0,0,0);},onActive:value=>{input?.clear();cam?.setActivityViewport(value);if(!value)cam?.resizeActivityReturn();updateLock();lastAction=null;},isAllowed:()=>room.id==='amusementIsland'&&!locked()&&!activity.active&&!libraryQuest?.busy&&!photoActive&&!locomotion.airborne&&!ui.mapActive&&!ui.skyActive&&!document.hidden});}
function makeAmusementFoodTools(){return createAmusementFoodHost({stage,getRoom:()=>room.id,getView:()=>view,getActors:()=>({player,model,poser}),isAllowed:()=>room.id==='amusementIsland'&&!activity.active&&!libraryQuest?.busy&&!photoActive&&!locomotion.airborne&&!ui.mapActive&&!ui.skyActive&&!document.hidden&&!modalLock&&!transitionLock,onChange:()=>{input?.clear();velocity.set(0,0,0);updateLock();lastAction=null;}});}
function zoneView(id=room.id){return view?.getZoneView?.(id)??view;}
function entryZoom(phoneZoom=1.25){return roomEntryZoom({width:stage.clientWidth,height:stage.clientHeight,coarse:matchMedia('(pointer: coarse)').matches},phoneZoom);}
function updateHouseFocus(smooth=true,fullRoom=false){
 if(view?.worldId!=='house'){houseFocus=null;houseCameraFocus=null;return;}const next=houseCameraZone(player.position,houseFocus);if(next===houseFocus)return;houseFocus=next;if(smooth&&cam.isOverview())return;houseCameraFocus=next;
 if(next==='corridor'){cam.reframe({...ROOMS.home,camera:HOUSE_CAMERA},player.position,null,{smooth:smooth&&!reduced});return;}
 const framing=houseRoomFraming(next);
 cam.reframe({...ROOMS[next],camera:framing.camera},player.position,framing.bounds,{smooth:smooth&&!reduced,zoom:fullRoom?1:entryZoom(),interior:!fullRoom});
}
function updateCampusFocus(smooth=true,fullRoom=false){campusFocus=applySchoolCameraEntry({worldId:view?.worldId,roomId:room.id,previous:campusFocus,cam,position:player.position,smooth,fullRoom,reduced,entryZoom});}

function weatherSceneContext(){const matrix=camera.matrixWorld.elements;return {ready,failed,roomId:room.id,quality:effectiveQuality,viewport:cam?.getViewport()?.worldRect??{x:0,y:0,width:stage.clientWidth,height:stage.clientHeight},cameraRight:{x:matrix[0],z:matrix[2]},modalOpen:!!ui?.modalOpen||modalLock,transitioning:transitionLock||!!cam?.isTransitioning?.(),campActive:!!campModes?.active,insideTent:room.id==='courtyard'&&tentContains(player.position),fireworks:!!plaza?.busy,photoActive,fishingActive:!!fishing?.active,cookingActive:!!fishCooking?.active,marshmallowActive:!!marshmallow?.active,squareActive:!!square?.active,activityCameraOwned:!!view?.clawMachine?.controller?.active||!!gymTools?.active||!!lookoutTools?.active||!!flightTools?.active||!!boatTools?.active||['carousel','viking','bumper','coaster','kartRace'].includes(activity.active?.kind)||!!produceHost?.active||!!preparation?.active||!!elevatorTools?.active||!!baseballTools?.active||!!raceTools?.active||!!passingTools?.active||!!schoolTools?.throwing||!!musicTools?.active||!!cafeTools?.active||!!homeTools?.cookingActive||!!homeTools?.robotActive||!!cam?.isBakeryActivityActive?.()};}
function collision(){const base=view?.collisionWorldAt?.(player.position)??view?.collisionWorld?.()??view?.residents?.collisionWorld()??room;return withCampChairJumpCollision(withParkBenchJumpCollision(withCampCollision(base,room.id,plaza?.collisionCircles()),room.id),room.id);}
function interactionWorld(){const world=view?.interactionWorld?.(room.id,player.position)??room;return {...world,interactables:[...(world.interactables??[]).filter(t=>gatheringAvailable(t.harvestNodeId,document.body?.dataset?.worldSeason)),...(cafeFoodHost?.targets()??[])]};}
function nearby(){if(pals?.active)return null;if(libraryQuest?.active)return libraryQuest.nearby();const world=rideArrivalInteraction.filter(interactionWorld(),player.position);return findInteraction(world,player.position,view?.interactionWorld?[]:view?.residents?.interactions(),collision());}
function placeAtLocal(id,p){const w=toWorld(id,p);player.position.set(w.x,p.y??.05,w.z);player.rotation.set(p.pitch??0,worldYaw(id,p.yaw??0),p.roll??0,'YXZ');}
function sync(){if(!view)return;gameAudio.setRoom(room.id);view.updateDiscoveries?.(progress.discoveryIds??[]);view.updateGarden?.(progress.garden);view.updateProduce?.(progress);view.updateGathering?.(progress);ui.render(progress,room.id);treasure?.refresh(view.getZoneView?.('home')?.root??(room.id==='home'?view.root:null));zoneView()?.villageView?.update(progress.village);(view.getZoneView?.('home')??(room.id==='home'?view:null))?.photoWall?.update(progress.village);for(const s of view.stars){s.group.visible=s.ring.visible=!progress.collectedIds.includes(s.id);}view.getZoneView?.('home')?.updateDecorations(progress.placements);if(room.id==='home'&&!view.getZoneView)view.updateDecorations(progress.placements);(view.getZoneView?.('home')??(room.id==='home'?view:null))?.updateHomePalette?.(progress.homePalette);}
let preparation=null,preparationLoading=false,fishCooking=null,fishCookingLoading=false;
async function openMarshmallow(){if(lookoutTools?.active||square?.active||marshmallowLoading||!ready||failed||transitionLock||modalLock||fishCooking?.active||fishing?.active||plaza?.busy||document.hidden||room.id!=='courtyard')return;const wanted=zoneView();marshmallowLoading=true;try{const module=await import('./marshmallow/controller.js');if(!plaza?.snapshot()?.burning)await plaza?.toggleFire();if(lookoutTools?.active||room.id!=='courtyard'||zoneView()!==wanted||transitionLock||modalLock||document.hidden)return;endActivity();input?.clear();stopLocomotion();plaza?.close();marshmallow??=module.createMarshmallowController({stage,ui,getRoom:()=>room.id,getView:()=>zoneView(),getActors:()=>({player,model,poser}),reduced,isAllowed:()=>!lookoutTools?.active&&ready&&!failed&&!transitionLock&&!modalLock&&!fishCooking?.active&&!fishing?.active&&!plaza?.busy&&!photoActive&&!ui.mapActive&&!ui.skyActive,onActive:value=>{if(value)campModes?.cancel({suppressReentry:true});input?.clear();cam?.setActivityViewport(value);updateLock();lastAction=null;}});marshmallow.open();}catch{ui.toast('꼬치를 준비하지 못했어요. 다시 눌러 주세요');}finally{marshmallowLoading=false;}}
async function openFishCooking(mode='home'){if(fishCookingLoading||locked()||room.id!==(mode==='camp'?'courtyard':'homeKitchen'))return;const wanted=room.id;fishCookingLoading=true;try{const module=await import('./fishing/cooking-controller.js');if(room.id!==wanted||locked())return;plaza?.close();fishCooking??=module.createFishCookingController({ui,getProgress:()=>progress,transact,canSave:()=>!baseline.blocked&&!baseline.needsUpgrade&&writer.writable,getRoom:()=>room.id,getView:()=>zoneView(),getActors:()=>({scene,player,model,poser}),stage,reduced,onActive:value=>{if(value)campModes?.cancel({suppressReentry:true});cam?.setActivityViewport(value);lastAction=null;}});fishCooking.open(mode);}catch{ui.toast('요리 자리를 준비하지 못했어요. 다시 열어 주세요');}finally{fishCookingLoading=false;}}
async function openPreparation(recipeId){if(preparationLoading||locked()||GATHERING_RECIPES[recipeId]?.roomId!==room.id)return;const wanted=zoneView();preparationLoading=true;try{const module=await import('./gathering/preparation-controller.js');if(zoneView()!==wanted||GATHERING_RECIPES[recipeId]?.roomId!==room.id||locked())return;preparation??=module.createPreparationController({ui,getProgress:()=>progress,transact,canSave:()=>!baseline.blocked&&writer.writable,getView:()=>zoneView(),getActors:()=>({scene,player,model,poser}),stage,reduced});preparation.open(recipeId);}catch{ui.toast('작업대를 준비하지 못했어요. 다시 열어 주세요');}finally{preparationLoading=false;}}
function dispatch(action){if(baseline.blocked||!writer.writable)return false;const old=progress;if(action.type==='DISCOVER')action={...action,gatheringEpoch:progress.gathering.epoch+1};if(!transact(action))return false;if(action.type==='COLLECT_STAR')gameAudio.effect('star');const note=action.type==='DISCOVER'&&old.discoveryIds?.length!==progress.discoveryIds?.length?memoryNotice(old.discoveryIds??[],progress.discoveryIds):'';
 if(note&&old.garden?.phase===progress.garden?.phase)ui.toast(note,4200);
 if(old.garden?.phase!==progress.garden?.phase){if(progress.garden.phase==='growing')ui.toast('물을 줬어요! 메뉴 → 기록에서 꽃을 키울 놀이를 골라요',5000);if(progress.garden.phase==='ready')ui.toast(note?'꽃이 피고 그림엽서도 왔어요 · 메뉴 → 기록':'꽃이 활짝 피었어요! 메뉴 → 기록에서 수확하러 가요',5000);}if(!old.ownedItemIds.includes('star-lamp')&&progress.ownedItemIds.includes('star-lamp'))ui.toast('별등을 받았어요! 집에 놓으러 가 볼까요?',5000);if(!old.completedActivityIds.length&&progress.completedActivityIds.length)ui.toast('우리 집에 별빛이 켜졌어요 ✦',4500);
 if(old.walk.day!==progress.walk.day){
  const name=KEEPSAKES[progress.walk.itemId].label;
  ui.toast('오늘의 발견 · '+name+'! 메뉴 → 산책 수첩에서 친구에게 보여 줘요',6200);
 }
 return true;}
function transact(action){if(baseline.blocked||baseline.needsUpgrade||!writer.writable)return false;const next=reduceProgress(progress,action,
 ['DISCOVER','FRIEND_TALK','FRIEND_SHARE'].includes(action.type)?{day:kstDay()}:
 action.type==='PRODUCE_WATER'?{calendarSeason:calendarSeason()}:action.type==='HARVEST_MATERIAL'&&action.id==='park.leaves.west'?{worldSeason:calendarSeason()}:undefined);if(next===progress)return false;const result=commitSave(storage,next,baseline);if(result.status!=='saved'){if(result.status==='conflict')baseline={...baseline,blocked:true};else if(result.baseline)baseline=result.baseline;setSave(result.status);return false;}progress=result.savedState;baseline=result.baseline;setSave('saved');sync();return true;}
function savePhoto(config,data){if(baseline.blocked)return {ok:false,message:'기존 저장을 보호 중이에요. 저장 안내를 확인해 주세요'};if(progress.village.photos.length>=MAX_PHOTOS)return {ok:false,message:'사진첩이 가득 찼어요. 사진 파일을 보관한 뒤 사진첩에서 한 장 빼 주세요'};const id='photo_'+newWorkKey().replaceAll('-',''),photo={id,...config,createdAt:new Date().toISOString()};if(!cleanPhoto(photo))return {ok:false,message:'사진 설정을 다시 골라 주세요'};const saved=photoStore.put(id,data,retainedPhotoIds(storage,progress));if(saved.status!=='saved')return {ok:false,message:'사진을 저장할 공간이 없거나 저장을 사용할 수 없어요. 액자는 만들지 않았어요'};if(!transact({type:'ADD_PHOTO',photo})){photoStore.rollback(saved);return {ok:false,message:'액자 정보를 저장하지 못했어요. 저장 안내를 확인한 뒤 다시 시도해 주세요'};}return {ok:true,id};}
const photoViewClose=$('#photo-view-close');
function closePhotoArrival(){
 cam?.clearPhotoArrival?.();
}
photoViewClose.onclick=()=>{closePhotoArrival();canvas.focus({preventScroll:true});};
canvas.addEventListener('pointerdown',closePhotoArrival,true);
canvas.addEventListener('wheel',closePhotoArrival,{capture:true,passive:true});
$('#move-stick')?.addEventListener('pointerdown',closePhotoArrival,true);
document.addEventListener('keydown',event=>{
 if(!photoViewClose.hidden&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Escape','KeyE'].includes(event.code)&&(event.target===photoViewClose||!event.target?.closest?.('button,input,select,textarea')))closePhotoArrival();
},true);
// Guided visits use the same interaction point and collision rules as walking.
// Keep the ordinary map spawn in the save. Never auto-start an activity.
function approachGuideStop(activityId){
 if(!activityId||locked()||activity.active||libraryQuest?.active||campModes?.active)return false;
 const world=interactionWorld(),ground=collision(),extra=view?.interactionWorld?[]:view?.residents?.interactions()??[];
 // These two actors load only as the player approaches the pier or runway.
 // Walk up to their defined greeting points even before their models appear.
 const staff=room.id==='courtyard'&&[[HARBOR_GREETING,HARBOR_GUIDE],[AIRPORT_GREETING,AIRPORT_GUIDE]].find(([t])=>t.id===activityId);
 let point;
 if(staff){
  const [{at},guide]=staff;
  if(canMove(ground,at.x,at.z))point={...at,yaw:Math.atan2(guide.x-at.x,guide.z-at.z)};
 }else point=visitPoint(world,ground,extra,activityId);
 if(!point)return false;
 input.clear();stopLocomotion();doreumiMotions?.cancel();cam.clearPhotoArrival?.();
 const {x,z,yaw}=point;
 if(bakeryHost)bakeryHost.resetTo({x,z,y:.05});
 else player.position.set(x,.05,z);
 player.rotation.set(0,yaw??worldYaw(room.id,Math.PI),0);
 cam.snapFollow(player.position);lastAction=null;
 return true;
}
async function travelMap(id,{arrival,activityId}={}){
 const destination=mapDestination(id);
 if(!destination)return false;
 const here=isMapDestinationCurrent(id,room,player.position)&&!(activityId&&bakeryHost);
 const arrived=(here&&!(activityId&&(activity.active||libraryQuest?.active||campModes?.active)))||await travel(destination)==='entered';
 if(arrived&&room.id===id&&arrival){
  const suited=!activityId||approachGuideStop(activityId);
  ui.toast(suited?arrival:'이곳에 도착했어요. 주변을 둘러보고 가까이 다가가 보세요',5500,true);
 }else if(arrived&&room.id===id&&activityId)approachGuideStop(activityId);
 return arrived&&room.id===id;
}
function viewShelf(slotId){
 const slot=HOME_SLOTS[slotId],root=zoneView('home')?.root;
 if(room.id!=='home'||!root||!slot||!progress.placements[slotId]||locked())return;
 cam.clearPhotoArrival();
 const wasVisible=player.visible;
 cam.setPhotoArrival(shelfCamera(root,slot),()=>{photoViewClose.hidden=true;player.visible=wasVisible;});
 player.visible=false;
 photoViewClose.hidden=false;photoViewClose.focus({preventScroll:true});
}
async function showPhotoWall(slotId,photoId){
 const slot=WALL_SLOTS[slotId];
 if(!slot||progress.village.wallPlacements[slotId]!==photoId||!photoStore.get(photoId))return false;
 if(!await travelMap('home')||locked())return false;
 const root=zoneView('home')?.photoWall?.root;
 if(!root?.getObjectByName(slotId))return false;
 const shelf=zoneView('home')?.decorationRoot;
 cam.setPhotoArrival(createPhotoArrivalCamera(root,slot),()=>{
  if(shelf)shelf.visible=true;
  photoViewClose.hidden=true;
 });
 if(shelf)shelf.visible=false;
 photoViewClose.hidden=false;
 photoViewClose.focus({preventScroll:true});
 ui.toast(slot.label+'에 걸어 둔 사진이에요',4000);
 return true;
}
function openRobotFromSeat(){
 if(locked()||room.id!=='homeStudy'||activity.active?.id!=='homeStudy.chair'||activity.state!=='active'||activity.exitRequested)return false;
 return homeTools.open({tool:'code'});
}
async function travel(target){pals?.stop();doreumiMotions?.cancel();view?.clawMachine?.controller?.cancel();fishScoop?.cancel();amusementFoodHost?.cancel();gymTools?.cancel();lookoutTools?.cancel('travel');if(flightTools?.active||flightTools?.blocked||boatTools?.active||boatTools?.blocked)return;produceHost?.cancel();zoneView()?.teaTime?.cancel('travel');cafeFoodHost?.suspend('transition');square?.cancel();campModes?.cancel();marshmallow?.cancel();fishCooking?.cancel();plaza?.cancel();libraryQuest?.cancel();fishing?.cancel();preparation?.cancel();cafeTools?.close();if(activity.active?.kind==='coaster')endActivity();if(locked())return;const priorVertical=locomotion.captureVertical(player.position.y);locomotion.cancel();villageTools?.cancel();endActivity();const started=performance.now();const result=await manager.transitionTo(target);if(result!=='entered'&&priorVertical){const restored=locomotion.restoreVertical(priorVertical);if(restored&&Number.isFinite(restored.rootY))player.position.y=restored.rootY;}if(result==='failed')ui.toast('공간을 열지 못했어요. 문 앞에서 다시 시도해 주세요.',5000);if(result==='entered'){timings.transitionMs.push(Math.round(performance.now()-started));if(timings.transitionMs.length>40)timings.transitionMs.shift();}return result;}
function restoreActivity(a){
 activity.ridePlay?.dispose();activity.ridePlay=null;
 rideFraming.reset();
 if(a?.kind==='viking')view?.vikingPOV?.release(view);
 if(a?.kind==='coaster'){activity.coasterControls?.dispose();activity.coasterControls=null;input?.clear();zoneView()?.setCoasterFrame?.();}
 if(a?.kind==='kartRace'){activity.kartInput?.dispose();activity.kartInput=null;input?.clear();zoneView()?.setKartFrame?.();}
 if(a?.kind==='bumper'){activity.bumperInput?.dispose();activity.bumperInput=null;input?.clear();zoneView()?.setBumperFrame?.();}
 if(a?.id===PLAZA.seats[0].id)plaza?.releaseSeat();
 zoneView()?.setResidentPlayerActivity?.(null);
 if(a)placeAtLocal(a.ownerRoomId??room.id,activityExit(a));
 bakeryHost?.endActivity(a);if(bakeryCameraTicket){cam?.endBakeryActivity?.(bakeryCameraTicket);bakeryCameraTicket=null;}
 poser?.reset();if(model){model.position.set(0,0,0);model.rotation.set(0,0,0);}props?.setActivity(null);zoneView()?.setCarouselAngle?.(0);zoneView()?.setVikingFrame?.();zoneView()?.setRockingAngle?.(0);zoneView()?.setSwingAngle?.(0);if(zoneView()?.residentSpaceUse?.phase!=='join-exit')zoneView()?.setSeesawAngle?.(0);zoneView()?.setRideCompanion?.(null);zoneView()?.setActivityProgress?.(null,0);ui?.activity(null);updateLock();lastAction=null;
}
function endActivity(){cafeFoodHost?.cancel('stand');if(!activity.active)return;const a=activity.active;activity.cancel();restoreActivity(a);}
function cancelMusicChairIntent(){
 if(room.id!=='music')return;
 equipmentHandoff.cancel();zoneView()?.cancelResidentEquipmentRequest?.();zoneView()?.cancelResidentActivities?.();
}
function playPianoFromSeat(){
 if(locked()||document.hidden||room.id!=='music'||activity.active?.id!=='music.piano-seat'||activity.state!=='active'||activity.exitRequested)return false;
 const resting={...activity};let canResume=true;
 const resume=()=>{
  if(!canResume)return;canResume=false;
  if(!ready||failed||transitionLock||room.id!=='music'||activity.active)return;
  // Restore the exact resting session, including its safe exit and discovery state.
  Object.assign(activity,resting);const a=activity.active,p=activity.sample(reduced);
  placeAtLocal(a.ownerRoomId??room.id,p);model.position.set(0,0,0);model.rotation.set(0,0,0);poser?.setPose(a.kind,p.pose,p.poseTime??(reduced?0:activity.activeTime));
  props?.setActivity(a);zoneView()?.setResidentPlayerActivity?.(a.id);ui.activity(a,activity.state,progress.discoveryIds?.includes(a.discoveryId));updateLock();lastAction=null;
 };
 // The instrument owns the same original actor until a normal close returns the seat.
 // Explicit cancellation during travel/failure never invokes this resume callback.
 endActivity();const opened=musicTools.open('piano',{onClose:resume});if(!opened)resume();return opened;
}
function interact(exitOnly=false,requestedTarget=null){if(!requestedTarget&&pals?.active){if(exitOnly)pals.stop();return;}if(doreumiMotions?.active){doreumiMotions.cancel();if(!requestedTarget)return;}
 if(view?.clawMachine?.controller?.active){if(exitOnly)view.clawMachine.controller.close();return;}
 if(fishScoop?.active){if(exitOnly)fishScoop.close();return;}
 if(amusementFoodHost?.active){if(exitOnly)amusementFoodHost.cancel();return;}
 if(gymTools?.active){if(exitOnly)gymTools.close();return;}
 if(lookoutTools?.active){if(exitOnly)lookoutTools.close();return;}
 if(requestedTarget?.type==='island-lookout'){lookoutTools?.open(requestedTarget);return;}
 if(flightTools?.active){flightTools.cancelOrSkip();return;}
 if(boatTools?.active){boatTools.cancelOrSkip();return;}
 if(produceHost?.active){if(exitOnly)produceHost.cancel();return;}
 if(activity.active?.kind==='coaster'&&locked()){activity.coasterControls?.leave();if(activity.requestExit())lastAction=null;return;}
 if(locked())return;
 if(bakeryHost&&!activity.active){const s=bakeryHost.snapshot();if(s.airborne||locomotion.airborne||!['floor1','floor2'].includes(s.support.surface))return;}
 if(activity.active){cafeFoodHost?.cancel('stand');activity.coasterControls?.leave();activity.bumperInput?.leave();activity.kartInput?.leave();if(activity.requestExit())lastAction=null;return;}
 if(exitOnly){equipmentHandoff.cancel();if(libraryQuest?.active)libraryQuest.cancel();return;}
 if(libraryQuest?.busy)return;
 const target=libraryReadingTarget(gatheringInteraction(gardenInteraction(requestedTarget??nearby(),progress.garden),progress,document.body?.dataset?.worldSeason),progress.library);if(!target)return;if(room.id==='music'&&equipmentHandoff.pending?.roomId==='music'&&equipmentHandoff.pending.target.id!==target.id)equipmentHandoff.cancel();if(target.type==='island-lookout'){lookoutTools?.open(target);return;}if(baseline.blocked&&(target.harvestNodeId||target.type==='garden')){ui.toast('이 탭은 저장할 수 없어 재료를 모으지 않아요. 저장 안내를 확인해 주세요',4500);return;}input.clear();
 if(libraryQuest?.active){libraryQuest.interact(target);updateLock();return;}
 if(target.kind==='carousel'&&!target.carouselSeat){
  ui.workshop('어디에 탈까요?',`<p>마음에 드는 자리를 골라요. 빙글빙글 돌면서 리본도 모을 수 있어요.</p>
    <div class="carousel-seats"><button data-carousel-seat="horse"><span aria-hidden="true">🎠</span><b>말 타기</b>오르락내리락</button>
    <button data-carousel-seat="coach"><span aria-hidden="true">👑</span><b>마차 타기</b>편안히 한 바퀴</button></div>`,()=>{
   document.querySelectorAll('[data-carousel-seat]').forEach(button=>button.onclick=()=>ui.switchTo(()=>{
    if(nearby()?.id!==target.id||locked())return;
    const horse=button.dataset.carouselSeat==='horse';
    interact(false,{...target,carouselSeat:horse?'horse':'carriage',...(horse?{label:'회전목마 말 타기',text:'말과 함께 오르내리며 한 바퀴 돌아요. 리본 놀이에 도전해 보세요.'}:{})});
   }));
  },{kind:'pal-book',returnButton:false});return;
 }
 if(target.type==='treasure')treasure.open(target.mode);
 else if(target.type==='libraryQuest')libraryQuest.start();
 else if(target.type==='portal')travel(target.target);else if(target.type==='decorate')ui.decorate();else if(target.type==='map')ui.map();
  else if(target.type==='flight')flightTools?.open(target);
 else if(target.type==='boat'){boatTools?.open(target);}
 else if(target.type==='claw'){if(target.id!=='amusementIsland.claw')return;const machine=zoneView()?.clawMachine;if(machine){machine.controller??=makeClawTools();machine.controller.open();}}
 else if(target.type==='telescope'){if(room.id!=='observatoryIsland'||target.id!=='observatoryIsland.telescope'||Math.hypot(player.position.x-target.at.x,player.position.z-target.at.z)>target.radius||!lineClear(collision(),player.position,target.at,RADIUS)){ui.toast('망원경 앞 표시까지 걸어와 주세요');return;}ui.telescope();}
 else if(target.type==='elevator')elevatorTools?.open();
 else if(target.type==='squareGroup')square?.open();
 else if(target.type==='plazaNight')plaza?.open();
 else if(target.type==='schoolTool'){
  if(target.id==='music.listen'){
   if(zoneView()?.requestResidentEquipment?.(target.id)===false){if(equipmentHandoff.queue(target,room.id))ui.toast('친구가 일어나는 중이에요. 여기 있으면 이어서 앉아요',4500);return;}
   equipmentHandoff.cancel();
  }
  schoolTools.open(target);
 }
 else if(target.type==='gymTool'){gymTools?.open(target.tool);}
 else if(target.type==='produce'){produceHost.open(target);}
 else if(target.type==='fishing'){if(!lineClear(collision(),player.position,target.at,RADIUS)){ui.toast('낚시 발판 앞쪽으로 조금 더 와 주세요');return;}fishing.open(target.spotKey??target.habitat);}
 else if(target.type==='fishScoop'){if(room.id!=='amusementIsland'||target.id!=='amusementIsland.fish-scoop')return;if(!fishScoop?.open())ui.toast('연못 입구의 뜰채 표지 가까이에서 시작해 주세요');}
 else if(target.type==='fishCooking')openFishCooking(target.mode);
 else if(target.type==='gatheredKitchen')ui.gatheredRecipes();
 else if(target.type==='homeTool')homeTools.open(target);
 else if(target.type==='cafeFood')cafeFoodHost?.open(target.mode);
 else if(target.type==='amusementFood'){amusementFoodHost??=makeAmusementFoodTools();if(!amusementFoodHost.open(target))ui.toast('카트 앞에서 간식을 고를 수 있어요');}
 else if(target.type==='villageTool'){if(room.id==='bakeryCafe'&&target.tool==='bakery')cafeTools.open();else villageTools.open(target);}
 else if(target.type==='books')ui.books(target.bookId);else if(target.type==='loan')ui.loan();else if(target.type==='resident')ui.resident(target);
 else if(target.type==='garden'){if(gardenCanHarvest(progress.garden,target.id)){if(!transact({type:'HARVEST_FLOWERS',id:target.id})){ui.toast('저장하지 못해 꽃잎을 거두지 않았어요',4000);return;}ui.toast(progress.garden.phase==='ready'?`꽃잎 3개를 모았어요! 다른 꽃밭 ${gardenRemaining(progress.garden)}곳에도 꽃이 남아 있어요`:'세 꽃밭의 꽃잎을 모두 모았어요! 다시 물을 주면 함께 자라요',5000);}else ui.message('우리 꽃밭',gardenMessage(progress.garden));}
 else if(target.type==='pose'){
  const campSeat=target.id===PLAZA.seats[0].id;if(campSeat&&!canApproachCampSeat(room.id,player.position,collision(),target)){ui.toast('오른쪽 통나무 자리 앞까지 걸어와 주세요');return;}
  if((target.seating||target.kind==='sleep'||target.requiresClearApproach)&&!lineClear(collision(),player.position,target.at,RADIUS)){ui.toast(target.approachHint??(target.requiresClearApproach?'운동기구 정면으로 조금 더 와 주세요':'의자 옆 초록 표시 쪽으로 조금 더 와 주세요'));return;}
  const seat=prepareSeatTarget(target,{guests:[...(zoneView()?.cafeGuestSnapshot?.()??[]),...(zoneView()?.teaGuestSnapshot?.()??[])],cozyCorner:progress.village.cafe.upgrades.cozyCorner});if(!seat){ui.toast('손님이 쓰는 자리예요. 다른 빈 의자에 앉아 주세요');return;}const localTarget=libraryReadingTarget({...seat.localTarget??seat,ownerRoomId:room.id},progress.library),local=toLocal(room.id,player.position);if(zoneView()?.requestResidentEquipment&&!zoneView().requestResidentEquipment(localTarget.id)){if(equipmentHandoff.queue(target,room.id))ui.toast('친구가 내려오는 중이에요. 여기 있으면 이어서 타요',4500);return;}equipmentHandoff.cancel();if(campSeat&&!plaza?.claimSeat(target.id))return;const started=activity.start(localTarget,{x:local.x,y:player.position.y,z:local.z,yaw:localYaw(room.id,player.rotation.y)},target.companion?zoneView()?.getRideCompanion?.():null);if(started&&bakeryHost){if(!bakeryHost.beginActivity(localTarget)){activity.cancel();ui.toast('친구가 지나가는 중이에요. 잠깐 뒤 앉아 주세요');return;}bakeryCameraTicket=cam?.beginBakeryActivity?.()??null;}if(!started&&campSeat)plaza?.releaseSeat();if(started){
   if(['carousel','viking','coaster'].includes(localTarget.kind)&&!stroll?.active){
    activity.ridePlay=mountRidePlay({stage,kind:localTarget.kind,ride:activity[localTarget.kind],player,reduced,
     isAllowed:()=>!locked()&&!ui.mapActive&&!ui.skyActive&&!document.hidden,onWin:()=>{gameAudio.effect('goal');return pals?.win('sky')??false;}});
   }
   if(localTarget.kind==='coaster'){activity.coaster.setReduced(reduced);activity.coasterControls=mountCoasterControls({stage,ride:activity.coaster,walking:input,isAllowed:()=>!lookoutTools?.active&&ready&&!failed&&!locked()&&!ui.mapActive&&!ui.skyActive&&!document.hidden,onChange:()=>cam?.resize()});}if(localTarget.kind==='bumper')activity.bumperInput=mountBumperInput({stage,ride:activity.bumper,walking:input,isAllowed:()=>!lookoutTools?.active&&ready&&!failed&&!locked()&&!ui.mapActive&&!ui.skyActive&&!document.hidden,onChange:()=>cam?.resize(),showDirections:false,scopeSelector:'#move-stick',getExternalIntent:()=>input?.getDrivingStick?.(),useDrivingStick:true});if(localTarget.kind==='kartRace')activity.kartInput=mountKartInput({stage,ride:activity.kartRace,walking:input,isAllowed:()=>!lookoutTools?.active&&ready&&!failed&&!locked()&&!ui.mapActive&&!ui.skyActive&&!document.hidden,onChange:()=>cam?.resize()});zoneView()?.setResidentPlayerActivity?.(localTarget.id);props?.setActivity(target);ui.activity(target,target.companion&&zoneView()?.isRideCompanionReady?.()===false?'joining':activity.state,progress.discoveryIds?.includes(target.discoveryId),(progress.garden.phase==='seed'&&target.kind==='water')||(progress.garden.phase==='growing'&&target.kind!=='water'&&!progress.garden.moments.includes(target.discoveryId)));updateLock();lastAction=null;}
 }else if(target.type==='activity'){zoneView().activate?.(target.id,{reduced});ui.toast(target.text,4500);}else ui.message(target.label,target.text);
}
ui=setupUI({welcomeAudio:gameAudio.welcome,openPals:()=>pals.open(),openBook:()=>treasure.open(),startFromGuide:mode=>treasure.startFromGuide(mode),giftMemory:id=>treasure?.memory(id),canOpenModal:()=>!view?.clawMachine?.controller?.active&&!lookoutTools?.active&&!flightTools?.active&&!flightTools?.blocked&&!boatTools?.active&&!boatTools?.blocked,mountWeatherSettings:root=>mountWeatherSettings(root,{host:weatherHost}),storage,prepareTelescope:()=>{stopLocomotion();return beginTelescopeReturn(()=>({roomId:room.id,scene:view,player,model,camera,controls:cam.controls,failed,viewport:{width:stage.clientWidth,height:stage.clientHeight},resize:()=>cam.resize()}));},prepareSky:()=>restSky.begin(),canRestSky:()=>restSky.canOpen(),canPlaneView:()=>room.id==='courtyard'&&activity.active?.id===AIRPORT_SEAT.id&&activity.state==='active'&&!activity.exitRequested,openPlaneView:()=>lookoutTools?.open(AIRPORT_LOOKOUT),canHarborView:()=>room.id==='courtyard'&&activity.active?.id===HARBOR_SEAT.id&&activity.state==='active'&&!activity.exitRequested,openHarborView:()=>lookoutTools?.open(HARBOR_LOOKOUT),canIslandView:()=>room.id==='courtyard'&&activity.active?.id===LOOKOUT_SEAT.id&&activity.state==='active'&&!activity.exitRequested,openIslandView:()=>lookoutTools?.open(LOOKOUT),guidanceChanged:()=>{if(lookoutTools?.active)lookoutTools.resize();else if(campModes?.active||plaza?.busy)cam?.resizeActivityReturn();else cam?.resize();},playPianoFromSeat,isProduceReady:()=>true,showCafePouch:()=>activity.active?.floor==='floor2'&&room.id==='bakeryCafe'&&activity.state==='active'?cafeFoodHost?.open('dine'):false,prepareModal:()=>hud?.prepareModal(),getProgress:()=>progress,getWorldSeason:calendarSeason,canSave:()=>!baseline.blocked&&writer.writable,prepareRecipe:openPreparation,isMapDestinationCurrent:id=>isMapDestinationCurrent(id,room,player.position),getPosition:()=>({x:player.position.x,z:player.position.z}),lock:value=>{if(value){cam?.clearPhotoArrival?.();view?.clawMachine?.controller?.cancel();fishScoop?.cancel();amusementFoodHost?.cancel();produceHost?.cancel();cafeFoodHost?.suspend('modal');marshmallow?.cancel();fishing?.cancel();if(!restSky.held&&!lookoutTools?.holdsSeatForMap&&!['carousel','viking','bumper','coaster','kartRace'].includes(activity.active?.kind))endActivity();}else lookoutTools?.releaseMapSeat?.();modalLock=value;gameAudio.block('modal',value&&$('#modal')?.className!=='sky-viewer'&&!['schoolGym','sportsField','amusementIsland','bakeryCafe','amusementCircuit','coasterGarden','bumperCourt'].includes(room.id));updateLock();},interact,travelMap,openRobotFromSeat,toggleBgm:()=>{if(!locked()||(boatTools?.active&&!boatTools?.blocked&&!failed)||(flightTools?.active&&!flightTools?.blocked&&!failed)||(lookoutTools?.active&&!failed))void gameAudio.toggle();},rotateCamera:angle=>{cam?.clearPhotoArrival?.();if(!locked()&&!campModes?.active&&!view?.vikingPOV?.active)cam?.rotateBy(angle);},setCameraTilt:degrees=>{cam?.clearPhotoArrival?.();if(!locked()&&!view?.vikingPOV?.active)cam?.setTilt(degrees);},tiltCamera:delta=>{cam?.clearPhotoArrival?.();if(!locked()&&!view?.vikingPOV?.active)cam?.tiltBy(delta);},zoomCamera:factor=>{cam?.clearPhotoArrival?.();if(!locked()&&!view?.vikingPOV?.active)cam?.zoomBy(factor);},toggleCamera:()=>{cam?.clearPhotoArrival?.();if(!locked()&&!view?.vikingPOV?.active){cam?.follow(bakeryCameraPosition(),0);cam?.toggle();if(cam?.getMode()==='walk'){if(view?.worldId==='house'&&houseCameraFocus!==houseCameraZone(player.position,houseFocus)){houseFocus=null;updateHouseFocus();}if(isSchoolWorld(view?.worldId)&&cam.getRoomId()!==room.id){campusFocus=null;updateCampusFocus();}}updateLock();}},resetCamera:()=>{cam?.clearPhotoArrival?.();if(view?.clawMachine?.controller?.active||view?.vikingPOV?.active||lookoutTools?.active||campModes?.active)return;if(bakeryHost)cam?.follow(bakeryCameraPosition(),0);cam?.reset();houseFocus=null;campusFocus=null;updateHouseFocus(false,true);updateCampusFocus(false,true);updateLock();},quality:value=>{dispatch({type:'SET_QUALITY',quality:value});monitor=new QualityMonitor();effectiveQuality=applyQuality(renderer,sun,value);cam.resize();},returnEntry:()=>{if(view?.clawMachine?.controller?.active||lookoutTools?.active||flightTools?.active||flightTools?.blocked||boatTools?.active||boatTools?.blocked||resetting||failed)return;amusementFoodHost?.cancel();endActivity();const resolved=entryLocation(view?.navigationAddress??progress.location,room),spawn=resolved?.spawn??Object.values(room.spawns)[0];const safe=view?.resolveSpawn?view.resolveSpawn(spawn):resolveWorldSpawn(room,spawn,collision());if(!safe){ui.toast('입구에 친구가 있어요. 잠깐 뒤 다시 해 주세요.');return;}locomotion.cancel();player.position.set(safe.x,safe.y,safe.z);player.rotation.set(0,safe.yaw,0);bakeryHost?.resetTo({...safe,surface:'floor1'});view?.prepareEndpoint?.(resolved?.endpointId);cam?.snapFollow?.(player.position);view?.beginEntryPresentation?.(cam,bakeryCameraPosition());input.clear();ui.toast('입구로 돌아왔어요. 모은 별과 배치는 그대로예요.');},retrySave:save,preview:(placements,palette=progress.homePalette)=>{
 const home=view?.getZoneView?.('home')??view;
 home?.updateDecorations(placements);home?.updateHomePalette?.(palette);
},viewShelf,decorate:transact,library:dispatch,reset:async()=>{if(resetting||failed||flightTools?.active||flightTools?.blocked||boatTools?.active||boatTools?.blocked)return false;view?.clawMachine?.controller?.cancel();fishScoop?.cancel();amusementFoodHost?.cancel();const ticket=++resetGeneration;resetting=true;locomotion.cancel();lookoutTools?.cancel('reset');boatTools?.retire('reset');flightTools?.retire('reset');updateLock();try{square?.cancel();campModes?.cancel();marshmallow?.cancel();plaza?.cancel();libraryQuest?.cancel();cafeTools?.close();endActivity();const result=resetSave(storage,baseline);if(result.status==='reset-incomplete'){progress=result.savedState;baseline=result.baseline;setSave(result.status);sync();return false;}if(result.status!=='saved'){setSave(result.status);return false;}progress=result.savedState;baseline=result.baseline;rideArrivalInteraction.clear();setSave('saved');const palsCleared=pals.clear();const cleared=photoStore.clear();const artCleared=await schoolTools.resetArt();const bookCleared=await treasure.clear();if(ticket!==resetGeneration||failed||flightTools?.active||flightTools?.blocked||boatTools?.active||boatTools?.blocked)return false;if(!cleared||!artCleared||!bookCleared||!palsCleared){setSave('reset-incomplete');sync();return false;}const outcome=await manager.transitionTo(progress.location);if(ticket!==resetGeneration||failed)return false;if(outcome==='failed'){sync();ui.toast('저장은 초기화했지만 교실을 열지 못했어요. 다시 열어 주세요.');}else ui.toast('새로운 작은 하루를 시작해요');return true;}finally{if(ticket===resetGeneration){resetting=false;updateLock();}}}});
gymTools=createGymController({ui,onGymStar:()=>{gameAudio.effect('goal');return pals?.win('moon')??false;},getView:()=>zoneView(),getActors:()=>({player,model,poser}),stage,reduced,clearInput:()=>{input?.clear();velocity.set(0,0,0);},onChange:()=>{updateLock();lastAction=null;},isAllowed:()=>room.id==='schoolGym'&&!locked()&&!activity.active&&!libraryQuest?.busy&&!photoActive&&!locomotion.airborne&&!ui.mapActive&&!document.hidden});
libraryQuest=createQuestController({ui,getProgress:()=>progress,transact,getView:()=>zoneView(),getActors:()=>({player,model,poser}),getPosition:()=>toLocal('library',player.position),getRoom:()=>room.id,onChange:()=>{updateLock();lastAction=null;}});
const throwing=createThrowController({ui,getView:()=>zoneView(),getActors:()=>({player,model,poser}),stage,isAllowed:()=>!lookoutTools?.active&&ready&&!failed&&!transitionLock&&!modalLock&&!cafeActive&&!photoActive&&!ui.mapActive&&!document.hidden&&room.id==='sportsField'});
passingTools=createPassingController({ui,getView:()=>zoneView(),getActors:()=>({player,model,poser}),stage,reduced,isAllowed:()=>!lookoutTools?.active&&ready&&!failed&&!transitionLock&&!modalLock&&!cafeActive&&!photoActive&&!document.hidden&&['sportsField','schoolGym'].includes(room.id)});
raceTools=createRaceController({ui,getRabbit:()=>progress.friends?.['athletic-rabbit'],getView:()=>zoneView(),getActors:()=>({player,model,poser}),stage,reduced,isAllowed:()=>!lookoutTools?.active&&ready&&!failed&&!transitionLock&&!modalLock&&!cafeActive&&!photoActive&&!ui.mapActive&&!document.hidden&&room.id==='sportsField'});
baseballTools=createBaseballController({ui,getView:()=>zoneView(),getActors:()=>({player,model,poser}),stage,reduced,isAllowed:()=>!lookoutTools?.active&&ready&&!failed&&!transitionLock&&!modalLock&&!cafeActive&&!photoActive&&!ui.mapActive&&!document.hidden&&room.id==='sportsField'});
musicTools=createMusicController({ui,getView:()=>zoneView(),getActors:()=>({player,model,poser}),audio:gameAudio,stage,reduced,isAllowed:()=>!lookoutTools?.active&&ready&&!failed&&!transitionLock&&!modalLock&&!cafeActive&&!photoActive&&!document.hidden&&document.hasFocus?.()!==false&&room.id==='music'});
schoolTools=createSchoolTools({ui,canSave:()=>writer.writable&&!baseline.blocked,getView:()=>zoneView(),reduced,throwing,passing:passingTools,race:raceTools,baseball:baseballTools,music:musicTools,audio:gameAudio});
homeTools=createHomeTools({ui,getView:()=>zoneView(),getProgress:()=>progress,transact,getActors:()=>({player,model,poser,scene}),discover:id=>dispatch({type:'DISCOVER',id}),reduced});
villageTools=createVillageTools({ui,getProgress:()=>progress,transact,openPreparation,getView:()=>zoneView(),photoStore,savePhoto,showWall:showPhotoWall,createPhotoSession:()=>createPhotoSession({scene,studioView:zoneView(),player,model,poser,onActive:value=>{if(value)campModes?.cancel({suppressReentry:true});photoActive=value;}})});
function offerEndTeaTime(){cafeTools?.close();ui.workshop('친구와 차 한잔 중이에요','<p>친구에게 인사한 뒤 다시 가게를 열 수 있어요. 친구가 계단을 내려가는 동안 잠깐 기다려 주세요.</p><button id="cafe-end-tea" type="button">인사하고 티타임 마치기</button><button type="button" data-close>계속 쉬기</button>',()=>{$('#cafe-end-tea').onclick=()=>{zoneView()?.teaTime?.cancel('leave');ui.close();};});}
cafeTools=createCafeController({reduced,canStartBusiness:()=>!zoneView()?.teaTime?.active,onBusinessBlocked:offerEndTeaTime,getProgress:()=>progress,transact,getView:()=>zoneView(),stage,isAllowed:()=>!lookoutTools?.active&&ready&&!failed&&!transitionLock&&!modalLock&&!ui.mapActive&&!document.hidden&&room.id==='bakeryCafe'&&!zoneView()?.teaTime?.active,onActive:value=>{if(value)campModes?.cancel({suppressReentry:true});cafeActive=value;input?.clear();if(!value){poser?.reset();}updateLock();},onGift:()=>villageTools.open({tool:'bakery'})});
fishing=createFishingController({ui,getView:()=>zoneView(),getActors:()=>({scene,player,model,poser}),getRoom:()=>room.id,getProgress:()=>progress,transact,canSave:()=>writer.writable&&!baseline.blocked,stage,reduced,onActive:value=>{if(value)campModes?.cancel({suppressReentry:true});input?.clear();cam?.setActivityViewport(value);gameAudio.block('fishing',value);updateLock();lastAction=null;}});
square=createSquareController({ui,stage,getView:()=>zoneView(),getActors:()=>({player,model,poser}),getRoom:()=>room.id,getWorld:()=>collision(),getQuality:()=>effectiveQuality,reduced,isAllowed:()=>!lookoutTools?.active&&ready&&!failed&&!transitionLock&&!modalLock&&!fishing?.active&&!fishCooking?.active&&!marshmallow?.active&&!plaza?.busy&&!preparation?.active&&!photoActive&&!ui.mapActive&&!ui.skyActive,beforeStart:()=>{campModes?.cancel({suppressReentry:true});endActivity();input?.clear();stopLocomotion();equipmentHandoff.cancel();zoneView()?.cancelResidentActivities?.();},resolveReturn:p=>resolveWorldSpawn(room,{...p,yaw:player.rotation.y},collision()),onActive:(value,{current})=>{if(value)plaza?.tick(0,{paused:true});input?.clear();if(current){cam?.setActivityViewport(value);if(!value){cam?.resizeActivityReturn();for(const s of view?.stars??[])s.group.visible=s.ring.visible=!progress.collectedIds.includes(s.id);}}gameAudio.block('square',value);updateLock();lastAction=null;}});
function sitBySea(id){
 if(!approachGuideStop(id))return false;
 const target=nearby();
 if(target?.id!==id)return false;
 interact(false,target);
 return activity.active?.id===id;
}
plaza=createPlazaController({stage,ui,gameAudio,reduced,onBurstStart:()=>gameAudio.night('show',true),getActivity:()=>({activity:activity.active,state:activity.state}),getShowSource:()=>activity.state==='active'?campModes?.captureForShow(activity.active?.id):null,getQuality:()=>effectiveQuality,getRoom:()=>room.id,getView:()=>zoneView(),getActors:()=>({player,model,poser}),getCamera:()=>stroll?.quiet?.camera??camera,getReturnViewport:()=>cam?.getRestorationViewport(),getEffectsViewport:()=>{const tool=marshmallow?.active?marshmallow:fishCooking?.active?fishCooking:fishing?.active?fishing:null;return tool?.camera?{camera:tool.camera,height:tool.viewport(stage.clientWidth,stage.clientHeight).height}:campModes?.active?{camera:campModes.camera,height:stage.clientHeight}:null;},onSit:seat=>{if(!sitBySea(seat.id))ui.toast('지금은 자리에 앉기 어려워요. 잠시 후 다시 와 주세요.');},onMarshmallow:openMarshmallow,onBusy:value=>{if(value)campModes?.cancel({suppressReentry:true,preserveHandoff:true});document.body.classList.toggle('plaza-show',value);plazaFrameSignature='';input?.clear();cam?.setActivityViewport(value);updateLock();lastAction=null;}});
ui.setSaveStatus(saveStatus);
hud=setupHud();
treasure=createTreasureBook({
 ui,storage,photoStore,audio:gameAudio,getProgress:()=>progress,getRoom:()=>room.id,travel:travelMap,
 canWrite:()=>writer.writable&&!baseline.blocked&&!baseline.needsUpgrade,
 canPlay:()=>!locked()&&!activity.active&&!locomotion.airborne&&!libraryQuest?.active&&!photoActive&&!produceHost?.active&&!cafeFoodHost?.busy,
 onClaw(){
  const target=nearby();
  if(target?.id==='amusementIsland.claw')interact(false,target);
  else ui.toast('인형 뽑기의 집게 앞에서 행동 버튼을 눌러 주세요.',4500);
 },
 async showAtHome(kind){
  if(!await travelMap('home')||locked())return;
  const root=zoneView('home')?.root;if(!root)return;
  const shelf=zoneView('home').decorationRoot;
  const spot=kind==='bed'?{...plushSpot,y:1.14}:frameSpot;
  cam.setPhotoArrival(createPhotoArrivalCamera(root,spot,kind==='bed'?{rise:2.6,vertical:1.12,horizontal:.79}:{rise:.38,vertical:1.15,horizontal:.94}),()=>{
   if(shelf)shelf.visible=true;photoViewClose.hidden=true;player.visible=true;
  });
  if(shelf)shelf.visible=false;
  player.visible=false;photoViewClose.hidden=false;photoViewClose.focus({preventScroll:true});
 }
});
pals=createParade({ui,stage,player,scene,camera,storage,reduced,getRoom:()=>room.id,travel:travelMap,
 canSave:()=>writer.writable&&!baseline.blocked&&!baseline.needsUpgrade,
 canPlay:()=>!locked()&&!activity.active&&!locomotion.airborne&&!libraryQuest?.active&&!photoActive&&!produceHost?.active&&!cafeFoodHost?.busy,
 chime:gameAudio.chime});
stroll=createAutoPlay({stage,button:$('#auto-play'),ui,travel:travelMap,
 prepare(){
  hud.close();if(locked()||!ready||activity.active||libraryQuest?.active||campModes?.active||produceHost?.active||photoActive||locomotion.airborne||cafeFoodHost?.busy)return false;
  pals.stop();input.clear();stopLocomotion();doreumiMotions?.cancel();cam.clearPhotoArrival?.();
  $('#message').classList.remove('show');return true;
 },
 view:()=>({room:room.id,position:player.position,camera,nearby,ground:collision,
  paused:locked()||document.hidden,motion:doreumiMotions?.active,
  activity:activity.active,time:activity.activeTime,
  point:id=>visitPoint(interactionWorld(),collision(),view?.interactionWorld?[]:view?.residents?.interactions()??[],id)}),
 cue:gameAudio.effect,cancelMotion:()=>doreumiMotions?.cancel(),
 async perform(id,valid){
  const entry=(await fetchDoreumiMotions()).find(m=>m.id===id);
  return !!entry&&valid()&&canPerformDoreumiMotion()&&await doreumiMotions.play(entry);
 },
 stopWalking:()=>{input.clear();stopLocomotion();},activate:t=>interact(false,t),exit:()=>activity.requestExit(),finish:endActivity
});
stroll.quiet=createQuietTime({stage,ui,stroll,audio:gameAudio,camera,scene,reduced,
 prepare(){
  hud.close();
  if(locked()||activity.active||libraryQuest?.active||produceHost?.active||photoActive||locomotion.airborne||cafeFoodHost?.busy){
   ui.toast('지금 하던 놀이를 마치고 함께 쉬어요.');return false;
  }
  pals.stop();input.clear();stopLocomotion();doreumiMotions?.cancel();cam.clearPhotoArrival?.();
  campModes?.cancel({suppressReentry:true});return true;
 },
 view:()=>({room:room.id,pose:activity.active?.id,phase:activity.state,plaza,camp:campModes,
  locked:locked(),blocked:!!marshmallow?.active||!!fishCooking?.active||!!fishing?.active||photoActive||transitionLock}),
 travel:travelMap,seat:sitBySea,leave:endActivity
});
$('#dormi-book').onclick=()=>treasure.open();
$('#hud-menu').addEventListener('click',async()=>{
 if($('#hud-panel').hidden||!ready)return;
 ui.updateWalkLabel();
 const info=await treasure.collectionCount();
 if(info)$('#dormi-book small').textContent='24가지 놀이 · 보물 '+info.count+' / '+info.total;
});
ui.syncField=mountFieldPlay({
 group:$('#dt-field'),nearby,getRoom:()=>room.id,open:mode=>treasure.open(mode),
 canPlay:()=>!locked()&&!activity.active&&!doreumiMotions?.active&&!locomotion.airborne&&!libraryQuest?.active&&
  !campModes?.active&&!photoActive&&!produceHost?.active&&!cafeFoodHost?.busy&&!bakeryHost?.ownsPose&&
  !document.hidden&&!ui.mapActive&&!ui.skyActive&&!cam?.isOverview()&&$('#hud-panel').hidden
});
weatherHost=createWeatherHost({stage,layer:$('#weather-layer')});
weatherSummaryCleanup=mountWeatherSummary($('#weather-menu-summary'),{host:weatherHost});
produceHost=createProduceGameHost({getProgress:()=>progress,transact,canSave:()=>writer.writable&&!baseline.blocked&&!baseline.needsUpgrade,getRoom:()=>room.id,getView:()=>zoneView(),getActors:()=>({player,model,poser}),getCollision:collision,getCamera:()=>camera,getCameraTarget:()=>cam.controls.target,isAllowed:()=>!lookoutTools?.active&&ready&&!failed&&!transitionLock&&!modalLock&&!photoActive&&!ui.mapActive&&!ui.skyActive&&!fishing?.active&&!plaza?.busy,ui,reduced,onActive:value=>{input?.clear();stopLocomotion();cam?.setActivityViewport(value);updateLock();lastAction=null;}});
cafeFoodHost=createCafeFoodHost({stage,getEnabledMeals:()=>FOOD_MEAL_IDS,getEnabledDrinks:()=>['americano','latte','appleJuice','strawberryJuice','peachJuice','pearJuice','mandarinJuice'],getProgress:()=>progress,transact,canSave:()=>!baseline.blocked&&!baseline.needsUpgrade&&writer.writable,getRoom:()=>room.id,getView:()=>zoneView(),getActors:()=>({player,model,poser}),getSupport:()=>{const s=bakeryHost?.snapshot();return s?{...s.support,airborne:s.airborne||locomotion.airborne}:null;},getActivity:()=>activity.active?{token:activity.active,state:activity.state,target:activity.active}:null,getNearby:()=>nearby(),isVisible:()=>ready&&!failed&&!transitionLock&&!modalLock&&!cafeActive&&!document.hidden&&!ui.mapActive&&!ui.skyActive,isAllowed:()=>!lookoutTools?.active&&ready&&!failed&&!transitionLock&&!modalLock&&!cafeActive&&!document.hidden&&document.hasFocus()&&!ui.mapActive&&!ui.skyActive,onOpenChange:open=>{if(open)hud?.close();input?.clear();updateLock();},reduced});
$('#doreumi-open').onclick=openDoreumiMotions;$('#doreumi-menu').onclick=openDoreumiMotions;$('#doreumi-stop').onclick=()=>{doreumiMotions?.cancel();$('#scene').focus();};$('#doreumi-retry').onclick=()=>performDoreumiMotion(lastDoreumiMotion);window.addEventListener('blur',()=>doreumiMotions?.cancel());document.addEventListener('visibilitychange',()=>{if(document.hidden)doreumiMotions?.cancel();});
input=setupInput({interact,onCancel:stopLocomotion,canUseActions:()=>!locked(),openMap:()=>ui.map(),rotateCamera:angle=>{cam?.clearPhotoArrival?.();if(!locked()&&!campModes?.active&&!view?.vikingPOV?.active)cam?.rotateBy(angle);},resetCamera:()=>{cam?.clearPhotoArrival?.();if(view?.clawMachine?.controller?.active||view?.vikingPOV?.active||lookoutTools?.active||campModes?.active)return;if(bakeryHost)cam?.follow(bakeryCameraPosition(),0);cam?.reset();houseFocus=null;campusFocus=null;updateHouseFocus(false,true);updateCampusFocus(false,true);updateLock();}});
fishScoop=makeFishScoopTools();
updateLock();
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});}catch(error){fail();console.warn('3D context unavailable',error);}
const sun=new THREE.DirectionalLight('#fff0d4',4.3);
if(renderer){
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.94;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('3D 화면 연결이 잠시 끊겼어요. 아래 버튼으로 다시 열어 주세요. 마지막으로 저장한 놀이는 남아 있어요.');});
 const hemi=new THREE.HemisphereLight('#fbfff3','#aab39b',2.6);scene.add(hemi);sun.position.set(-3,9,7);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.5,far:25});sun.shadow.normalBias=.04;sun.shadow.bias=-.0002;sun.shadow.radius=4;scene.add(sun,sun.target);const fill=new THREE.DirectionalLight('#d8e9ff',1.2);fill.position.set(4,5,-3);scene.add(fill);
 skyView=createSkyView({scene,hemi,sun,fill,stage,renderCanvas:canvas,onClock:mood=>{const label=$('#world-clock');if(label){label.textContent=`한국 ${mood.clock} · ${WORLD_SEASON_LABELS[mood.season]}`;label.setAttribute('role','timer');label.setAttribute('aria-label',`마을 · 한국 ${mood.clock} · ${mood.label} · ${WORLD_SEASON_LABELS[mood.season]}`);label.setAttribute('aria-description',WORLD_SEASON_NOTE);label.title=WORLD_SEASON_NOTE;}document.body.dataset.dayPhase=mood.id;document.body.dataset.worldSeason=mood.season;}});
 effectiveQuality=applyQuality(renderer,sun,progress.settings.quality);cam=setupCamera(camera,canvas,stage,renderer,{onTiltChange(degrees){const value=Math.round(degrees),slider=$('#camera-tilt'),label=$('#camera-tilt-readout');if(slider){slider.value=String(value);slider.setAttribute('aria-valuetext',value+'도');}if(label)label.textContent=value+'°';},onZoomChange(zoom){const label=$('#zoom-readout');if(label)label.textContent=`${Math.round(zoom*100)}%`;},onModeChange(mode){document.body.dataset.cameraMode=mode;const b=$('#camera-reset');b.querySelector('.tool-label').textContent=mode!=='walk'?'따라가기':isSchoolWorld(view?.worldId)?'현재 층 전체':'전체 보기';b.setAttribute('aria-label',mode!=='walk'?'도름이 따라가기':isSchoolWorld(view?.worldId)?'현재 층 전체 보기':'마을 전체 보기');b.setAttribute('aria-pressed',String(mode!=='walk'));b.title=mode!=='walk'?'돌아가도 선택한 각도와 확대 배율을 유지해요':'공간 전체를 둘러봐요';const fit=$('#camera-home');fit.textContent=(isSchoolWorld(view?.worldId)||view?.worldId==='house')?'방 맞춤':'시점 복원';fit.title='공간에 맞는 100% 시점으로 복원 · R';}});
 campModes=createCampViewModes({sourceCamera:camera,getMood:()=>skyView?.getState()?.id,getReturnViewport:()=>cam.getRestorationViewport(),getInteriorRoots:()=>[zoneView()?.root.getObjectByName('plaza.tent.interior')].filter(Boolean),getPlayer:()=>player,reduced,onActiveChange:active=>{document.body.classList.toggle('camp-view-active',active);campFrameSignature='';cam.setActivityViewport(active);updateLock();lastAction=null;}});campModes.fit(stage.clientWidth,stage.clientHeight);
 const contact=new THREE.Mesh(new THREE.CircleGeometry(.51,24),new THREE.MeshBasicMaterial({color:'#78846a',transparent:true,opacity:.15,depthWrite:false}));contact.rotation.x=-Math.PI/2;contact.position.y=-.006;player.add(contact);
 manager=new RoomManager({getHostView:()=>view,prepare:async def=>{if((isSchoolWorld(worldFor(def.id))||worldFor(def.id)==='house'))return attachMusicAsset(await attachWorldResidents(buildConnectedWorld(worldFor(def.id),progress)));const next=await attachResidents(buildRoom(def,progress),def);if(def.id==='bakeryCafe'){await attachCafeCustomers(next,()=>progress.village.cafe);attachTeaTime(next,{getCafe:()=>progress.village.cafe,getSceneEpoch:()=>zoneView(),getRoom:()=>room.id,getPlayerSeat:()=>room.id==='bakeryCafe'&&activity.state==='active'&&!activity.exitRequested&&activity.active?.id==='bakeryCafe.chair-left'?{token:activity.active,target:activity.active,state:activity.state}:null,armConsumption:(itemId,options)=>cafeFoodHost?.armConsumption(itemId,options),onChange:()=>{lastAction=null;}});}next.worldId=def.id;attachOutdoorLife(next,def.id);return attachMusicAsset(next);},lock:value=>{if(value){view?.clawMachine?.controller?.cancel();fishScoop?.cancel();lookoutTools?.cancel('transition');produceHost?.cancel();marshmallow?.cancel();plaza?.cancel();}transitionLock=value;updateLock();},fade:async out=>{const element=$('#fade');if(element.classList.contains('active')===out)return;element.classList.toggle('active',out);if(!reduced)await new Promise(r=>setTimeout(r,150));},commit(next,def,spawn,target,{sameWorld=false}={}){locomotion.cancel();view?.clawMachine?.controller?.cancel();fishScoop?.cancel();amusementFoodHost?.sceneChanged();gymTools?.cancel();lookoutTools?.cancel('root-replaced');const safe=next.resolveSpawn?next.resolveSpawn(spawn):resolveWorldSpawn(def,spawn,next.collisionWorld?.()??next.residents?.collisionWorld()??def);if(!safe)throw Error('No unoccupied spawn');zoneView()?.teaTime?.cancel('scene-change');cafeFoodHost?.sceneChanged();endActivity();bakeryHost?.dispose();bakeryHost=null;bakeryCameraTicket=null;libraryQuest?.cancel();schoolTools?.cancel();homeTools?.cancel();view=next;room=def;next.navigationAddress={...target};next.prepareEndpoint?.(target.roomId);if(!sameWorld)(next.getZoneView?.('home')??(def.id==='home'?next:null))?.setPhotoStore(photoStore);next.setActiveZone?.(def.id);if(next.zones)for(const v of next.zones.values())schoolTools.restore(v);else schoolTools.restore(next);if(!sameWorld)scene.add(next.root);scene.background=new THREE.Color(def.id==='courtyard'?def.background:CLAY.sky);player.position.set(safe.x,safe.y,safe.z);player.rotation.set(0,safe.yaw,0);if(def.id==='bakeryCafe')bakeryHost=createBakeryGameHost({player,model,poser,locomotion,view:next});cam.setBakeryTransportEnabled?.(def.id==='bakeryCafe',{reducedMotion:reduced});if(!sameWorld){cam.apply({...def,camera:next.camera??def.camera},bakeryCameraPosition(),next.root);next.beginEntryPresentation?.(cam,bakeryCameraPosition());houseFocus=null;houseCameraFocus=null;campusFocus=null;}else cam.snapFollow?.(player.position);updateHouseFocus(false);updateCampusFocus(false);input?.clear();if(progress.location.roomId!==target.roomId||progress.location.spawnId!==target.spawnId){if(!dispatch({type:'ENTER_ROOM',location:target}))sync();}else sync();document.body.dataset.room=room.id;rideArrivalInteraction.arrive(def.id==='amusementIsland'&&target.roomId==='amusementIsland'?RIDE_RETURN_PORTALS[target.spawnId]:null);}});
 elevatorTools=createElevatorController({ride:createElevatorCamera({getPlayer:()=>player,getLights:()=>[hemi,sun,fill]}),ui,getView:()=>view,getPlayer:()=>player.position,transition:(target,options)=>manager.transitionTo(target,options),cancelTransition:()=>manager.cancel(),clearInput:()=>{input?.clear();stopLocomotion();},onChange:updateLock,isAllowed:()=>!locked()&&!activity.active&&!libraryQuest?.active,reduced});
 function makeBoatTools(){return createBoatGameHost({getContext:()=>({room,view,manager,scene,player,model,poser,cam,camera,stage,ui,sync}),setRoom:def=>{room=def;},isAllowed:()=>!locked()&&!activity.active&&!libraryQuest?.busy&&!photoActive&&!campModes?.active&&!ui.mapActive&&!ui.skyActive,clearInput:()=>{input?.clear();velocity.set(0,0,0);},stopLocomotion,onChange:()=>{updateLock();lastAction=null;},onFatal:()=>fail('배 이동을 마무리하지 못했어요. 새로고침하면 마을 광장에서 이어 해요.'),openMap:()=>ui.map(),getMood:()=>skyView?.getState()??{id:'day'},reduced});}
 function makeFlightTools(){return createFlightGameHost({getContext:()=>({room,view,manager,scene,player,model,poser,cam,camera,stage,ui,sync}),setRoom:def=>{room=def;},isAllowed:()=>!locked()&&!activity.active&&!libraryQuest?.busy&&!photoActive&&!campModes?.active&&!ui.mapActive&&!ui.skyActive,clearInput:()=>{input?.clear();velocity.set(0,0,0);},stopLocomotion,onChange:()=>{updateLock();lastAction=null;},onFatal:()=>fail('비행 이동을 마무리하지 못했어요. 새로고침하면 마을 광장에서 이어 해요.'),openMap:()=>ui.map(),getMood:()=>skyView?.getState()??{id:'day'},reduced});}
 function makeLookoutTools(){return createLookoutGameHost({getContext:()=>({room,view,scene,player,model,poser,activity,cam,camera,stage}),isAllowed:target=>!locked()&&(!activity.active||((target?.id===LOOKOUT.id&&activity.active?.id===LOOKOUT_SEAT.id)||(target?.id===HARBOR_LOOKOUT.id&&activity.active?.id===HARBOR_SEAT.id)||(target?.id===AIRPORT_LOOKOUT.id&&activity.active?.id===AIRPORT_SEAT.id))&&activity.state==='active'&&!activity.exitRequested)&&!locomotion.airborne&&locomotion.height===0&&!cam?.isTransitioning()&&!libraryQuest?.active&&!libraryQuest?.busy&&!photoActive&&!campModes?.active&&!plaza?.snapshot()?.panel&&!produceHost?.active&&!cafeFoodHost?.busy&&!fishing?.active&&!fishCooking?.active&&!fishCookingLoading&&!marshmallow?.active&&!marshmallowLoading&&!plaza?.busy&&!square?.active&&!preparation?.active&&!preparationLoading&&!ui.modalOpen&&!ui.mapActive&&!ui.skyActive&&!document.hidden,clearInput:()=>{input?.clear();velocity.set(0,0,0);},onChange:()=>{hud?.close();ui.interaction(null,true);updateLock();lastAction=null;},openMap:()=>ui.map(),getMood:()=>skyView?.getState()??{id:'day'},reduced});}
 Promise.all([loadDormi(),manager.transitionTo(progress.location)]).then(([loaded,outcome])=>{if(outcome==='failed')throw Error('Room failed');if(failed)return;model=loaded;player.add(model);poser=createDormiPoser(model);doreumiMotions=createDoreumiMotionPlayer({model,poser,isAllowed:canPerformDoreumiMotion,beforePlay:()=>{input.clear();stopLocomotion();model.position.y=0;motionFacing=player.rotation.y;player.rotation.y=Math.atan2(camera.position.x-player.position.x,camera.position.z-player.position.z);locomotionPose=false;},onFinish:()=>{if(motionFacing!==undefined){player.rotation.y=motionFacing;motionFacing=undefined;}},onChange:syncDoreumiPerformance});props=createActivityProps(player);boatTools=makeBoatTools();flightTools=makeFlightTools();lookoutTools=makeLookoutTools();ready=true;$('#loading').hidden=true;document.body.dataset.state='ready';updateLock();performance.mark('dormi-playable');if(saveStatus==='new')ui.welcome?.();if(saveStatus==='read-only')ui.message('이 탭은 둘러보기 모드예요',writer.reason==='another-tab'?'다른 탭에서 저장 중이에요. 여기서는 산책할 수 있지만 채집·제작·진행은 저장하지 않아요. 이 탭에서 이어 하려면 다른 게임 탭을 닫고 새로고침해 주세요.':'이 브라우저에서는 안전한 저장 잠금을 사용할 수 없어요. 여기서는 산책할 수 있지만 채집·제작·진행은 저장하지 않아요. 최신 Safari·Chrome·Firefox의 공개 링크에서 다시 열어 주세요.');else if(saveStatus==='migration-failed')ui.message('이전 놀이를 그대로 보관했어요','저장 공간이나 접근 문제로 새 재료가방을 준비하지 못했어요. 이 탭은 둘러보기만 할 수 있어요. 공간을 확인하고 새로고침하면 다시 시도해요.');else if(['corrupted','future-version'].includes(saveStatus))ui.message('이전 저장을 그대로 둘게요',saveStatus==='future-version'?'더 새 버전에서 만든 저장이에요. 지금은 임시로 놀 수 있고 기존 저장은 바뀌지 않아요. 초기화하려면 설정에서 직접 선택해 주세요.':'저장을 읽지 못했어요. 지금은 임시로 놀 수 있고 원래 데이터는 바뀌지 않아요. 새로 시작하려면 설정에서 직접 초기화해 주세요.');else if(saveStatus==='recovered')ui.toast('이전의 정상 저장을 불러왔어요',4500);}).catch(error=>{console.error('World load failed',error);fail('도름이의 세계를 불러오지 못했어요. 인터넷 연결을 확인한 뒤 다시 열어 주세요.');});
 const forward=new THREE.Vector3(),right=new THREE.Vector3();
 function frame(now){weatherHost?.update(weatherSceneContext());if(failed)return;requestAnimationFrame(frame);const ms=now-lastFrame;lastFrame=now;const dt=Math.min(ms/1000,.045);if(lookoutTools?.active){if(!document.hidden)skyView?.update({roomId:room.id,view,layout:cam.getViewport()});renderLookoutFrame({lookout:lookoutTools,renderer,dt});return;}if(boatTools?.active){renderBoatGameFrame({boat:boatTools,renderer,scene,camera,stage,player,sun,dt,ms,sampleFrame:(sample,eligible)=>{if(eligible){timings.frameIntervals.push(Number(sample.toFixed(2)));if(timings.frameIntervals.length>3600)timings.frameIntervals.shift();}if(progress.settings.quality==='auto'&&monitor.sample(sample,eligible)){effectiveQuality=applyQuality(renderer,sun,'low');boatTools.resize();ui.toast('더 부드럽게 놀 수 있도록 화면을 가볍게 바꿨어요');}}});return;}if(flightTools?.active){renderFlightGameFrame({flight:flightTools,renderer,scene,camera,stage,player,sun,dt,ms,sampleFrame:(sample,eligible)=>{if(eligible){timings.frameIntervals.push(Number(sample.toFixed(2)));if(timings.frameIntervals.length>3600)timings.frameIntervals.shift();}if(progress.settings.quality==='auto'&&monitor.sample(sample,eligible)){effectiveQuality=applyQuality(renderer,sun,'low');flightTools.resize();ui.toast('더 부드럽게 놀 수 있도록 화면을 가볍게 바꿨어요');}}});return;}activity.coasterControls?.sync();activity.bumperInput?.sync(dt);activity.kartInput?.sync(dt);if(ui.mapActive||ui.skyActive||document.hidden){if(ui.skyActive&&!document.hidden)stroll?.quiet?.tick(Math.min(ms/1000,.25));produceHost?.cancel();if(square?.active)square.pause();if(marshmallow?.active&&!marshmallow.snapshot().paused)marshmallow.pause();plaza?.tick(0,{paused:true});campModes?.update({roomId:room.id,position:player.position,activity:activity.active,activityState:activity.state,paused:true,scene});return;}if(produceHost?.active){renderProduceFrame({produceHost,cam,renderer,scene,stage,view,player,camera,sun,dt,reduced});return;}if(square?.active){renderSquareFrame({square,renderer,scene,stage,view,position:player.position,dt,ms,sampleFrame:(sample,eligible)=>{if(eligible){timings.frameIntervals.push(Number(sample.toFixed(2)));if(timings.frameIntervals.length>3600)timings.frameIntervals.shift();}if(progress.settings.quality==='auto'&&monitor.sample(sample,eligible)){effectiveQuality=applyQuality(renderer,sun,'low');cam.resizeActivityReturn();ui.toast('더 부드럽게 놀 수 있도록 화면을 가볍게 바꿨어요');}}});return;}if(plaza?.busy&&campModes?.active)campModes.cancel({suppressReentry:true});if(campModes?.active){const r=cam.getRestorationViewport(),key=[stage.clientWidth,stage.clientHeight,r.x,r.y,r.width,r.height].join('|');if(key!==campFrameSignature){campFrameSignature=key;cam.resizeActivityReturn();campModes.fit(stage.clientWidth,stage.clientHeight);}}if(plaza?.busy){const r=cam.getRestorationViewport(),key=[stage.clientWidth,stage.clientHeight,r.x,r.y,r.width,r.height].join('|');if(key!==plazaFrameSignature){plazaFrameSignature=key;cam.resizeActivityReturn();plaza.fit(stage.clientWidth,stage.clientHeight);}}plaza?.tick(dt,{showDt:Math.min(ms/1000,.25),paused:(modalLock&&!fishCooking?.active)||transitionLock||!!fishing?.active||!!preparation?.active||photoActive});elevatorTools?.tick(dt);if(elevatorTools?.active&&elevatorTools.camera){const liftCamera=elevatorTools.fitCamera(stage.clientWidth,stage.clientHeight);ui.interaction(null,true);sun.position.set(player.position.x-3,9,player.position.z+7);sun.target.position.set(player.position.x,0,player.position.z);sun.target.updateMatrixWorld();renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);renderer.render(scene,liftCamera);return;}if(fishScoop?.active){fishScoop.tick(dt,{paused:modalLock||transitionLock||ui.mapActive||ui.skyActive||document.hidden});if(fishScoop.active){player.getWorldPosition(preparationPosition);view?.updateVisibility?.(fishScoop.camera,preparationPosition,{focusRoom:room.id});view?.animate?.(dt);fishScoop.viewport(stage.clientWidth,stage.clientHeight);sun.position.set(preparationPosition.x-3,9,preparationPosition.z+7);sun.target.position.copy(preparationPosition);sun.target.updateMatrixWorld();renderer.setScissorTest(false);renderer.clear();renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);renderer.render(scene,fishScoop.camera);return;}}if(fishing?.active){fishing.tick(dt);view?.animate?.(dt);player.getWorldPosition(preparationPosition);view?.updateVisibility?.(fishing.camera,preparationPosition,{focusRoom:room.id});const r=fishing.viewport(stage.clientWidth,stage.clientHeight);sun.position.set(preparationPosition.x-3,9,preparationPosition.z+7);sun.target.position.copy(preparationPosition);sun.target.updateMatrixWorld();renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);renderer.setScissor(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.setViewport(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.render(scene,fishing.camera);renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);return;}if(photoActive){renderer.render(scene,camera);return;}if(marshmallow?.active){marshmallow.tick(dt);view?.animate?.(dt);view?.updateVisibility?.(marshmallow.camera,player.position,{focusRoom:room.id});const r=marshmallow.viewport(stage.clientWidth,stage.clientHeight);sun.position.set(player.position.x-3,9,player.position.z+7);sun.target.position.set(player.position.x,0,player.position.z);sun.target.updateMatrixWorld();renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);renderer.setScissor(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.setViewport(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.render(scene,marshmallow.camera);renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);return;}if(fishCooking?.active){fishCooking.tick(dt);player.getWorldPosition(preparationPosition);view?.updateVisibility?.(fishCooking.camera,preparationPosition,{focusRoom:room.id});const r=fishCooking.viewport(stage.clientWidth,stage.clientHeight);sun.position.set(preparationPosition.x-3,9,preparationPosition.z+7);sun.target.position.copy(preparationPosition);sun.target.updateMatrixWorld();renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);renderer.setScissor(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.setViewport(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.render(scene,fishCooking.camera);renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);return;}if(preparation?.active){preparation.tick(dt);player.getWorldPosition(preparationPosition);view?.updateVisibility?.(preparation.camera,preparationPosition,{focusRoom:room.id});const r=preparation.viewport(stage.clientWidth,stage.clientHeight);sun.position.set(preparationPosition.x-3,9,preparationPosition.z+7);sun.target.position.copy(preparationPosition);sun.target.updateMatrixWorld();renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);renderer.setScissor(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.setViewport(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.render(scene,preparation.camera);renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);return;}skyView?.update({roomId:room.id,view,layout:plaza?.busy||campModes?.active?null:cam.getViewport()});const claw=view?.clawMachine?.controller;if(claw?.active){claw.tick(dt,{paused:globalThis.document?.hasFocus?.()===false});if(claw.active){const r=claw.viewport(stage.clientWidth,stage.clientHeight);if(claw.active){view?.updateVisibility?.(claw.camera,player.position);view?.animate?.(dt);sun.position.set(player.position.x-3,9,player.position.z+7);sun.target.position.copy(player.position);sun.target.updateMatrixWorld();renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);renderer.setScissor(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.setViewport(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.render(scene,claw.camera);renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);return;}}}if(gymTools?.active){gymTools.tick(dt);if(gymTools.active){view?.updateVisibility?.(gymTools.camera,player.position,{focusRoom:'schoolGym'});const r=gymTools.viewport(stage.clientWidth,stage.clientHeight);sun.position.set(player.position.x-3,9,player.position.z+7);sun.target.position.copy(player.position);sun.target.updateMatrixWorld();renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);renderer.setScissor(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.setViewport(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.render(scene,gymTools.camera);renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);return;}}if(baseballTools?.active){baseballTools.tick(dt);view?.animate?.(dt);view?.updateVisibility?.(baseballTools.camera,player.position,{focusRoom:'sportsField'});sun.position.set(player.position.x-3,9,player.position.z+7);sun.target.position.set(player.position.x,0,player.position.z);sun.target.updateMatrixWorld();const r=baseballTools.viewport(stage.clientWidth,stage.clientHeight);renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);renderer.setScissor(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.setViewport(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.render(scene,baseballTools.camera);renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);return;}if(raceTools?.active){raceTools.tick(dt);view?.animate?.(dt);view?.updateVisibility?.(raceTools.camera,player.position,{focusRoom:'sportsField'});sun.position.set(player.position.x-3,9,player.position.z+7);sun.target.position.set(player.position.x,0,player.position.z);sun.target.updateMatrixWorld();const r=raceTools.viewport(stage.clientWidth,stage.clientHeight);renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);renderer.setScissor(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.setViewport(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.render(scene,raceTools.camera);renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);return;}if(passingTools?.active){passingTools.tick(dt);view?.animate?.(dt);view?.updateVisibility?.(passingTools.camera,player.position,{focusRoom:room.id});sun.position.set(player.position.x-3,9,player.position.z+7);sun.target.position.set(player.position.x,0,player.position.z);sun.target.updateMatrixWorld();const r=passingTools.viewport(stage.clientWidth,stage.clientHeight);renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);renderer.setScissor(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.setViewport(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.render(scene,passingTools.camera);renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);return;}if(schoolTools?.throwing){schoolTools.tick(dt);view?.animate?.(dt);view?.updateVisibility?.(schoolTools.throwCamera,player.position);sun.position.set(player.position.x-3,9,player.position.z+7);sun.target.position.set(player.position.x,0,player.position.z);sun.target.updateMatrixWorld();const r=schoolTools.throwViewport(stage.clientWidth,stage.clientHeight);renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);renderer.setScissor(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.setViewport(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.render(scene,schoolTools.throwCamera);renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);return;}if(musicTools?.active){musicTools.tick(dt);view?.animate?.(dt);view?.updateVisibility?.(musicTools.camera,player.position,{focusRoom:'music'});sun.position.set(player.position.x-3,9,player.position.z+7);sun.target.position.set(player.position.x,0,player.position.z);sun.target.updateMatrixWorld();const r=musicTools.viewport(stage.clientWidth,stage.clientHeight);renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);renderer.setScissor(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.setViewport(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.render(scene,musicTools.camera);renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);return;}totalElapsed+=dt;const questWasBusy=libraryQuest?.busy;libraryQuest?.tick(dt);if(questWasBusy!==libraryQuest?.busy)updateLock();homeTools?.tick(dt);if(!view?.vikingPOV?.active&&!cafeActive&&!plaza?.busy&&!campModes?.active&&!(activity.active?.kind==='coaster'&&activity.coaster?.paused)&&!(activity.active?.kind==='bumper'&&activity.bumper?.paused)&&!(activity.active?.kind==='kartRace'&&activity.kartRace?.paused)&&!cam.isBakeryActivityActive?.()&&(!bakeryHost||(!locked()&&globalThis.document?.hasFocus?.()!==false))){cam.follow(bakeryCameraPosition(),room.id==='amusementIsland'&&(locked()||globalThis.document?.hasFocus?.()===false)?0:dt);cam.controls.update();}cafeTools?.tick(dt);view?.updateCafeGuests?.(dt,cafeTools?.running&&!modalLock,reduced);view?.animate?.(room.id==='amusementIsland'&&(locked()||globalThis.document?.hasFocus?.()===false)?0:dt);view?.updateResidents?.(dt,player.position,locked()||!!activity.active||!!libraryQuest?.busy||document.hidden,reduced,{currentRoomId:room.id,playerActivity:activity.active?.id,playerContact:!bakeryHost||player.position.y<1.6332,blocked:locked()||!!libraryQuest?.busy,camera,viewportHeight:stage.clientHeight});equipmentHandoff.tick({roomId:room.id,position:player.position,paused:locked()||!!activity.active,ready:id=>zoneView()?.requestResidentEquipment?.(id)??true,start:target=>interact(false,target)});const shownRoom=cam.getPresentationRoomId();if(view?.updateVisibility)view.updateVisibility(view?.vikingPOV?.camera??amusementFoodHost?.camera??plaza?.camera??campModes?.camera??rideFraming.camera??camera,player.position,{focusRoom:!cam.isOverview()&&(!cam.isTransitioning()||isSchoolWorld(view.worldId))?(view.worldId==='house'?houseFocus:isSchoolWorld(view.worldId)&&!schoolHallId(shownRoom)?shownRoom:null):null,overview:cam.isOverview()&&!amusementFoodHost?.active});else view?.occluders.forEach(o=>o.visible=camera.position.x-player.position.x>-.6);
  const {x,z}=stroll?.tick(dt)??input.state.axes,freeMovement=!locked()&&!activity.active&&!libraryQuest?.busy&&!campModes?.blocksMovement&&(!bakeryHost||stroll?.active||globalThis.document?.hasFocus?.()!==false);
  const sprinting=freeMovement&&!libraryQuest?.carrying&&input.state.sprinting,speed=sprinting?SPRINT_SPEED:WALK_SPEED;
  const requestedJump=input.state.consumeJump();if(doreumiMotions?.active&&(!canPerformDoreumiMotion()||x||z||requestedJump))doreumiMotions.cancel();syncDoreumiMotionButtons();
  if(requestedJump&&freeMovement&&!libraryQuest?.carrying&&(!bakeryHost||bakeryHost.canJump())){const world=collision();if(room.id==='park'||campChairJumpInRange(world,room.id,player.position.x,player.position.z)){const support=findLandingSurface(world,player.position.x,player.position.z);locomotion.jump(Math.max(0,player.position.y-.05),support?.id??null,true);}else locomotion.jump();}
  let moving=false;const priorPosition={x:player.position.x,z:player.position.z};
  if(bakeryHost&&!activity.active){velocity.set(0,0,0);if(freeMovement&&(x||z)){camera.getWorldDirection(forward);forward.y=0;forward.normalize();right.crossVectors(forward,THREE.Object3D.DEFAULT_UP).normalize();velocity.copy(forward).multiplyScalar(z).addScaledVector(right,x);}const p=bakeryHost.update(dt,{x:velocity.x,z:velocity.z,sprinting},{paused:!freeMovement||!!doreumiMotions?.playing});moving=Math.hypot(p.x-priorPosition.x,p.z-priorPosition.z)>.00001;if(p.ownsPose)locomotionPose=false;input.setJumpEnabled(freeMovement&&!libraryQuest?.carrying&&bakeryHost.canJump());}
  else if(!locked()&&!activity.active&&!libraryQuest?.busy&&!campModes?.blocksMovement&&(x||z)){(campModes?.camera??camera).getWorldDirection(forward);forward.y=0;forward.normalize();right.crossVectors(forward,THREE.Object3D.DEFAULT_UP).normalize();velocity.copy(forward).multiplyScalar(z).addScaledVector(right,x);const bx=player.position.x,bz=player.position.z;const target=Math.atan2(velocity.x,velocity.z),difference=Math.atan2(Math.sin(target-player.rotation.y),Math.cos(target-player.rotation.y)),yaw=player.rotation.y+difference*Math.min(1,dt*12),world=collision();if(libraryQuest?.carrying){if(canCarryBook(world,player.position,yaw))player.rotation.y=yaw;moveCarryingBook(world,player.position,velocity.x*dt*speed,velocity.z*dt*speed,player.rotation.y);}else if((room.id==='park'||room.id==='courtyard')&&locomotion.verticalMode){const support=world.supports?.find(s=>s.id===locomotion.vertical.supportId||s.id===locomotion.vertical.fallingFromSupportId),vertical={footY:Math.max(0,player.position.y-.05+locomotion.height),actorHeight:DORMI_BODY_HEIGHT,yaw:player.rotation.y,ignoreObstacleIds:support?.platformObstacleIds??[]};move(world,player.position,velocity.x*dt*speed,velocity.z*dt*speed,RADIUS,vertical);if(canMove(world,player.position.x,player.position.z,RADIUS,{...vertical,yaw}))player.rotation.y=yaw;}else{move(world,player.position,velocity.x*dt*speed,velocity.z*dt*speed);player.rotation.y=yaw;}moving=Math.hypot(player.position.x-bx,player.position.z-bz)>.00001;}
  if(!locked()&&!activity.active&&(!bakeryHost||bakeryHost.canExitRoom())){const door=shopDoorCrossing(room,priorPosition,player.position);if(door)travel(door);}
  if(!locked()&&!activity.active&&(isSchoolWorld(view?.worldId)||view?.worldId==='house')){const next=trackZone(view.worldId,room.id,player.position);if(next!==room.id){locomotion.cancel();cancelMusicChairIntent();if(next!=='library')libraryQuest?.cancel();room=ROOMS[next];view.setActiveZone(next);if(!dispatch({type:'ENTER_ROOM',location:safeZoneLocation(next)}))sync();document.body.dataset.room=next;lastAction=null;}}
  if(view?.worldId==='house'&&!locked())updateHouseFocus();if(isSchoolWorld(view?.worldId)&&!locked())updateCampusFocus();
  const stillFree=!locked()&&!activity.active&&!libraryQuest?.busy&&!campModes?.blocksMovement&&(!bakeryHost||stroll?.active||globalThis.document?.hasFocus?.()!==false);
  if(stillFree&&room.id==='courtyard'&&locomotion.verticalMode&&locomotion.airborne&&locomotion.vertical.velocity<0&&locomotion.vertical.supportId!=='courtyard.camp-chair.1.seat'&&locomotion.vertical.fallingFromSupportId!=='courtyard.camp-chair.1.seat'){
   const world=collision(),seat=world.supports?.find(s=>s.id==='courtyard.camp-chair.1.seat'),state=locomotion.vertical,before=state.surfaceY+state.offset,after=before+state.velocity*dt-.5*GRAVITY*dt*dt;
   if(seat&&before>=seat.y&&after<=seat.y){const target=campChairLandingAssistTarget(world,room.id,player.position.x,player.position.z,player.rotation.y,{canOccupy:(surface,x,z,yaw)=>canMove(world,x,z,RADIUS,{footY:surface.y,actorHeight:DORMI_BODY_HEIGHT,yaw})});if(target){player.position.x=target.x;player.position.z=target.z;}}
  }
  if(stillFree&&!bakeryHost?.ownsPose){const distance=Math.hypot(player.position.x-priorPosition.x,player.position.z-priorPosition.z);if((room.id==='park'||room.id==='courtyard')&&locomotion.verticalMode){const world=collision();if(shouldFallFromSupport(locomotion.vertical,{world,x:player.position.x,z:player.position.z,free:stillFree}))locomotion.fallFromSupport();locomotion.update(dt,{distance,sprinting,world,x:player.position.x,z:player.position.z,yaw:player.rotation.y,canOccupy:(surface,x,z)=>{const clear=canMove(world,x,z,RADIUS,{footY:surface.y,actorHeight:DORMI_BODY_HEIGHT,yaw:player.rotation.y});return clear&&(surface.id!=='courtyard.camp-chair.1.seat'||campChairFeetSupported(x,z,player.rotation.y));}});if(locomotion.vertical.landed)player.position.y=.05+(locomotion.vertical.supportId?locomotion.vertical.surfaceY:0);}else locomotion.update(dt,{distance,sprinting});}
  if(model&&!doreumiMotions?.playing&&!activity.active&&!homeTools?.robotActive&&!homeTools?.cookingActive&&!cafeActive&&!bakeryHost?.ownsPose){
   model.position.y=locomotion.height;
   model.rotation.z=0;
   if(stillFree&&!libraryQuest?.carrying){poser?.setPose('run',Math.min(reduced?.15:1,locomotion.poseAmount),locomotion.phase/8);locomotionPose=true;}
  }
  doreumiMotions?.tick(dt);
  contact.scale.setScalar(1-locomotion.height*.3);contact.material.opacity=.15-locomotion.height*.10;
  if(activity.active){
   cafeFoodHost?.beforeActivityFrame();
   const a=activity.active,joining=!!a.companion&&zoneView()?.isRideCompanionReady?.()===false;activity.update(stroll?.active?((locked()||globalThis.document?.hidden||(joining&&activity.state==='active'))?0:dt):(['carousel','viking','bumper','coaster','kartRace'].includes(a.kind)&&(locked()||globalThis.document?.hasFocus?.()===false))||modalLock||(bakeryHost&&(locked()||!!libraryQuest?.busy||!!campModes?.blocksMovement||globalThis.document?.hasFocus?.()===false))||(joining&&activity.state==='active')?0:dt);
   activity.ridePlay?.sync();
   const harvest=activity.claimMaterial();if(harvest){const ok=transact(harvest);props?.setHarvestResult(ok);const r=MATERIAL_NODES[harvest.id];ui.toast(ok?`${MATERIAL_LABELS[r.material]} ${r.yield}개를 재료가방에 넣었어요!`:!gatheringAvailable(harvest.id,calendarSeason())?'가을이 지나 지금은 낙엽을 줍지 않았어요. 보관한 낙엽은 그대로예요':'저장하지 못해 재료를 가져가지 않았어요',4000);}
   const id=cafeFoodHost?.blocksAutomaticDiscovery?null:activity.claimDiscovery();if(id){dispatch({type:'DISCOVER',id});if(a.bookId&&!stroll?.active)dispatch({type:'READ_BOOK',bookId:a.bookId});}
   if(activity.active){const p=activity.sample(reduced);placeAtLocal(a.ownerRoomId??room.id,p);model.position.set(0,0,0);model.rotation.set(0,0,0);if(!cafeFoodHost?.ownsArms){if(['viking','kartRace','bumper','carousel'].includes(a.kind)&&p.walk>0)poser?.setPose('run',p.walk,p.walkTime);else poser?.setPose(a.poseName??(a.standing?'readStanding':a.kind),p.pose,p.poseTime??(reduced?0:activity.activeTime));}if(a.groundedGather&&poser)model.position.y=-Math.max(0,poser.getState().bodyBounds.min[1]);props?.update(activity.activeTime,p.pose,reduced,poser?.getAnchors(),model.position.y);updateActivityRigs(zoneView(),a,p);if(a.kind==='viking'&&view?.vikingPOV){const pov=view.vikingPOV;if(!pov.active){pov.begin({sourceCamera:camera,controls:cam.controls,player,model,owner:view,width:stage.clientWidth,height:stage.clientHeight,resizeSource:()=>cam.resizeActivityReturn()});updateLock();}pov.frame({owner:view,driver:activity.viking,width:stage.clientWidth,height:stage.clientHeight,paused:locked()||globalThis.document?.hasFocus?.()===false});}if(a.companion)zoneView().setRideCompanion?.(activity.sampleCompanion(reduced));zoneView().setActivityProgress?.(a,Math.min(activity.activeTime/2,1));ui.activity(a,joining&&activity.state!=='exiting'?'joining':activity.state,progress.discoveryIds?.includes(a.discoveryId),(progress.garden.phase==='seed'&&a.kind==='water')||(progress.garden.phase==='growing'&&a.kind!=='water'&&!progress.garden.moments.includes(a.discoveryId)));}
   else restoreActivity(a);
  }
  view?.ambience?.update(dt,{reduced,paused:document.hidden||locked()||!!activity.active||!!plaza?.busy,overview:cam.isOverview(),weather:weatherHost});
  view?.updatePresentation?.(dt,player.position,{paused:!stillFree||cafeActive,reducedMotion:reduced,overview:cam.isOverview()});
  cafeFoodHost?.frame(dt);
  amusementFoodHost?.frame(dt);
  contact.visible=!activity.active&&!homeTools?.robotActive&&!homeTools?.cookingActive&&!bakeryHost?.snapshot().airborne;
  if(view)for(const s of view.stars){if(!s.group.visible)continue;s.group.position.y=.88+(reduced?0:Math.sin(totalElapsed*2)*.08);s.mesh.rotation.y=reduced?.35:totalElapsed*.65;if(!locked()&&!activity.active&&Math.hypot(player.position.x-(s.worldAt??s.group.position).x,player.position.z-(s.worldAt??s.group.position).z)<.63&&lineClear(collision(),player.position,s.worldAt??s.group.position))dispatch({type:'COLLECT_STAR',id:s.id});}
  const target=doreumiMotions?.active?null:equipmentHandoff.decorate(produceHost.decorate(activity.active?{id:activity.active.id+'.exit',type:'leave',label:activity.active.companion&&zoneView()?.isRideCompanionReady?.()===false?'모아가 오는 중 · 내려오기':activity.exitRequested?(activity.active.kind==='coaster'?(activity.coaster.state==='dismount'?COASTER_COPY.dismount:['opening','unsealing'].includes(activity.coaster.state)?COASTER_COPY.preparing:COASTER_COPY.returning):activity.active.kind==='kartRace'?(activity.kartRace.dismount?'앞으로 내려오는 중…':'코스를 따라 주차 중…'):activity.active.kind==='bumper'?(activity.bumper.dismount?'천천히 내려오는 중…':'출발 자리로 주차 중…'):'도착하면 내려와요'):activity.state==='exiting'?'내려오는 중…':activity.active.kind==='coaster'?(['lap','opening'].includes(activity.coaster.state)?COASTER_COPY.return:COASTER_COPY.leave):activity.active.leaveLabel??'일어나기'}:!locked()?gatheringInteraction(gardenInteraction(nearby(),progress.garden),progress,document.body?.dataset?.worldSeason):null)),actionKey=`${target?.id}|${target?.label}|${locked()}|${activity.state}|${activity.exitRequested}`;if(actionKey!==lastAction){ui.interaction(target,locked()||activity.state==='exiting'||activity.exitRequested);lastAction=actionKey;}
  pals?.tick(dt,stillFree&&!doreumiMotions?.active&&!cam.isOverview()&&!photoActive&&!document.hidden&&$('#hud-panel').hidden&&(stroll?.active||document.hasFocus()));
  ui.syncField?.(target);
  campModes?.update({roomId:room.id,position:player.position,activity:activity.active,activityState:activity.state,paused:modalLock||transitionLock||!!plaza?.busy||!!marshmallow?.active,scene});campModes?.tick(dt);stroll?.quiet?.tick(Math.min(ms/1000,.25));
  const lightX=(view?.camera??room.camera).follow?player.position.x:0,lightZ=(view?.camera??room.camera).follow?player.position.z:0;const lightY=bakeryHost?.snapshot().cameraTransportY??0;sun.position.set(lightX-3,9+lightY,lightZ+7);sun.target.position.set(lightX,lightY,lightZ);sun.target.updateMatrixWorld();
  gameAudio.cues(locomotion.airborne,activity.active,gymTools?.active);
  const eligible=isQualitySampleEligible({ready,hidden:document.hidden,locked:locked(),cafeActive,plazaBusy:!!plaza?.busy,modalLock,transitionLock});if(eligible){timings.frameIntervals.push(Number(ms.toFixed(2)));if(timings.frameIntervals.length>3600)timings.frameIntervals.shift();}if(progress.settings.quality==='auto'&&monitor.sample(ms,eligible)){effectiveQuality=applyQuality(renderer,sun,'low');cam.resize();ui.toast('더 부드럽게 놀 수 있도록 화면을 가볍게 바꿨어요');}
  if(cafeTools?.active){const r=cafeTools.viewport(stage.clientWidth,stage.clientHeight);renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);renderer.setScissor(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.setViewport(r.x,stage.clientHeight-r.y-r.height,r.width,r.height);renderer.render(scene,cafeTools.camera);renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);}else if(campModes?.active&&!plaza?.busy)campModes.render(scene,chosenCamera=>renderer.render(scene,chosenCamera));else if(plaza?.busy)plaza.render(scene,c=>renderer.render(scene,c));else {
   const rideCamera = rideFraming.frame({
    source:camera, stage, activity:activity.active, phase:activity.state,
    exiting:activity.exitRequested, coasterPhase:activity.coaster?.state, position:player.position,
    dt:locked()||globalThis.document?.hasFocus?.()===false?0:dt,
    reduced, manual:cam.hasManualFrame()
   });
   if(stroll?.quiet?.camera&&!plaza?.busy)stroll.quiet.render(renderer);
   else renderer.render(scene,cam.getPhotoArrival?.()??view?.vikingPOV?.camera??amusementFoodHost?.camera??plaza?.camera??rideCamera??camera);
   activity.ridePlay?.afterRender?.(canvas,rideCamera??camera);
  }
  weatherHost?.frame(now,weatherSceneContext());
 }
 requestAnimationFrame(frame);
 window.addEventListener('storage',event=>{if((event.key===SAVE_KEY&&event.newValue!==baseline.raw)||event.key===BACKUP_KEY||event.key===null||event.key===PHOTO_STORE_KEY){baseline={...baseline,blocked:true};setSave('conflict');}});
 const readState=()=>({ready,autoPlay:stroll?.snapshot(),pals:pals?.snapshot(),ambience:view?.ambience?.snapshot()??null,walk:structuredClone(progress.walk),friends:structuredClone(progress.friends),homePalette:progress.homePalette,otherRoom:structuredClone(progress.otherRoom),doreumiMotion:doreumiMotions?.snapshot()??null,clawRuntime:view?.clawMachine?.controller?.snapshot()??null,fishScoopRuntime:fishScoop?.snapshot()??null,lookoutRuntime:lookoutTools?.snapshot()??null,flightRuntime:flightTools?.snapshot()??null,boatRuntime:boatTools?.snapshot()??null,weatherRuntime:weatherHost?.getState()??null,produceRuntime:produceHost?.snapshot()??null,produce:structuredClone(progress.produce),cafeFoodRuntime:cafeFoodHost?.snapshot()??null,amusementFoodRuntime:amusementFoodHost?.snapshot()??null,cafeFood:structuredClone(progress.cafeFood),bakeryRuntime:bakeryHost?.snapshot()??null,squareRuntime:square?.snapshot()??null,tentRuntime:campModes?.snapshot()??null,marshmallowRuntime:marshmallow?.snapshot()??null,fishCookingRuntime:fishCooking?.snapshot()??null,plazaRuntime:plaza?.snapshot()??null,fishingRuntime:fishing?.snapshot()??null,fishing:structuredClone(progress.fishing),musicChairRestRuntime:(view?.getZoneView?.('music')??(room.id==='music'?view:null))?.musicChairRest?.snapshot()??null,mathResidentRuntime:(view?.getZoneView?.('math')??(room.id==='math'?view:null))?.mathRedPanda?.snapshot()??null,saveWritable:writer.writable&&!baseline.blocked,preparationRuntime:preparation?.snapshot(),materials:materialBag(progress),gathering:structuredClone(progress.gathering),residentSpaceUse:zoneView()?.residentSpaceUse?.snapshot()??null,elevatorRuntime:elevatorTools?.snapshot(),schoolFloor:view?.floor?.number??null,locomotion:locomotion.snapshot(),gymRuntime:gymTools?.snapshot(),baseballRuntime:baseballTools?.snapshot(),raceRuntime:raceTools?.snapshot(),passingRuntime:passingTools?.snapshot(),libraryQuestRuntime:libraryQuest?.snapshot(),buildRuntime:homeTools?.buildSnapshot(),robotRuntime:homeTools?.robotSnapshot(),cookingRuntime:homeTools?.cookingSnapshot(),sky:skyView?.getState(),cafeRuntime:cafeTools?.snapshot(),throwRuntime:schoolTools?.throwSnapshot(),musicRuntime:musicTools?.snapshot(),audio:gameAudio.snapshot(),village:structuredClone(progress.village),residents:(zoneView()?.residents?.snapshot()??[]).map(r=>toWorld(room.id,r)),worldResidents:view?.residents?.snapshot()??[],library:{...progress.library,readBookIds:[...progress.library.readBookIds]},activity:activity.active?{id:activity.active.id,kind:activity.active.kind,phase:activity.state,elapsed:activity.activeTime}:null,discoveryIds:[...(progress.discoveryIds??[])],pose:poser?.getState(),won:progress.completedActivityIds.includes('first-stars'),roomId:room.id,worldId:view?.worldId??room.id,localPosition:toLocal(room.id,{x:player.position.x,z:player.position.z}),worldPosition:{x:player.position.x,z:player.position.z},transitionPhase:manager.phase,inputLocked:locked(),starsCollected:progress.collectedIds.length,collectedIds:[...progress.collectedIds],ownedItemIds:[...progress.ownedItemIds],rewardClaimIds:[...progress.rewardClaimIds],completedActivityIds:[...progress.completedActivityIds],placements:{...progress.placements},garden:{...progress.garden,moments:[...progress.garden.moments],harvestedBedIds:[...(progress.garden.harvestedBedIds??[])]},saveStatus,revision:progress.revision,position:{x:+player.position.x.toFixed(3),y:+player.position.y.toFixed(3),z:+player.position.z.toFixed(3)},camera:{mode:cam.getMode(),x:camera.position.x,y:camera.position.y,z:camera.position.z,target:{x:cam.controls.target.x,y:cam.controls.target.y,z:cam.controls.target.z},zoom:camera.zoom},quality:effectiveQuality,renderer:{...renderer.info.render,memory:{...renderer.info.memory},pixelRatio:renderer.getPixelRatio(),buffer:{width:canvas.width,height:canvas.height}},timings:{transitionMs:[...timings.transitionMs],frameIntervals:[...timings.frameIntervals]}});
 window.addEventListener('resize',()=>{if(lookoutTools?.active)lookoutTools.resize();else if(square?.active||plaza?.busy||campModes?.active)cam?.resizeActivityReturn();else cam?.resize();boatTools?.resize();flightTools?.resize();plaza?.fit(stage.clientWidth,stage.clientHeight);campModes?.fit(stage.clientWidth,stage.clientHeight);equipmentHandoff.cancel();zoneView()?.cancelResidentActivities?.();});
 window.addEventListener('pageshow',event=>{if(event.persisted){void gameAudio.resume();if(model&&poser&&lookoutTools?.disposed)lookoutTools=makeLookoutTools();if(model&&poser&&fishScoop?.disposed)fishScoop=makeFishScoopTools();if(model&&poser&&boatTools?.disposed)boatTools=makeBoatTools();if(model&&poser&&flightTools?.disposed)flightTools=makeFlightTools();if(room.id==='bakeryCafe'&&bakeryHost?.disposed)bakeryHost=createBakeryGameHost({player,model,poser,locomotion,view,position:bakeryHost.snapshot().support});baseline={...baseline,blocked:true,writerReady:false};setSave('read-only');if(!ui.message('새로고침해서 이어 해요','뒤로가기로 돌아온 화면은 저장 잠금을 다시 확인해야 해요. 새로고침 전에는 채집·제작·진행을 저장하지 않아요.'))ui.toast('둘러보기 모드예요 · 새로고침 전에는 진행을 저장하지 않아요',8000);}});
window.addEventListener('pagehide',event=>{doreumiMotions?.cancel();const persisted=event?.persisted===true;if(persisted)stroll?.quiet?.suspend();else{stroll?.quiet?.dispose();stroll?.dispose();pals?.dispose();}view?.clawMachine?.controller?.cancel();fishScoop?.dispose();amusementFoodHost?.dispose();amusementFoodHost=null;gymTools?.cancel();resetGeneration++;resetting=false;lookoutTools?.dispose();boatTools?.dispose();flightTools?.dispose();if(!persisted)weatherSummaryCleanup?.();produceHost?.cancel();zoneView()?.teaTime?.cancel('pagehide');cafeFoodHost?.suspend('pagehide');square?.cancel({restore:false});if(persisted)campModes?.cancel();else campModes?.dispose();marshmallow?.cancel();fishCooking?.cancel();if(persisted)plaza?.cancel();else plaza?.dispose();fishing?.cancel();preparation?.cancel();equipmentHandoff.cancel();zoneView()?.cancelResidentActivities?.();if(persisted)elevatorTools?.cancel();else elevatorTools?.dispose();libraryQuest?.cancel();if(persisted)gameAudio.suspend();else gameAudio.dispose();cafeTools?.close();homeTools?.cancel();schoolTools?.cancel();villageTools?.cancel();ui?.close();endActivity();bakeryHost?.abort();bakeryHost?.dispose();writer.release();});
 window.dormiGame=Object.freeze({getState:readState});
 if(document.modelContext?.registerTool){const lifecycle=new AbortController();const register=t=>{try{Promise.resolve(document.modelContext.registerTool(t,{signal:lifecycle.signal})).catch(()=>{});}catch{}};register({name:'read_game_state',description:'Read the current room, star collection, decorations and save status.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true,untrustedContentHint:false},execute(input){if(input&&Object.keys(input).length)throw Error('No arguments expected');return readState();}});register({name:'restart_game',description:'Open the visible confirmation dialog for erasing saved progress. This does not erase anything by itself.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:false,untrustedContentHint:false},execute(input){if(input&&Object.keys(input).length)throw Error('No arguments expected');if(!locked())ui.confirmReset();return readState();}});window.addEventListener('pagehide',event=>{if(event?.persisted!==true)lifecycle.abort();});}
}

window.addEventListener('pointerdown',()=>{if(ready&&!locked())gameAudio.gesture();},{passive:true});window.addEventListener('keydown',e=>{if(ready&&!locked()&&!e.ctrlKey&&!e.altKey&&!e.metaKey)gameAudio.gesture();});window.addEventListener('blur',()=>{gameAudio.setHidden(true);cancelMusicChairIntent();});window.addEventListener('focus',()=>gameAudio.setHidden(document.hidden));document.addEventListener('visibilitychange',()=>{gameAudio.setHidden(document.hidden);if(document.hidden)cancelMusicChairIntent();});
