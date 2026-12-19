// Transient practice court. Dimensions fit the unchanged full-size original rider.
export const BUMPER=Object.freeze({halfX:3.45,halfZ:2.7,radius:1.05,seatTop:.72,rootY:.72-.14111661911010742,dock:Object.freeze({x:1.25,z:1.3,yaw:0}),parked:Object.freeze({x:-1.15,z:-.65,yaw:-.35}),maxSpeed:1.1,reverseSpeed:.55,acceleration:1.3,brake:2.4,turnSpeed:1,mountDuration:5.7,boardDuration:5.4,rampDuration:.3});
export const BUMPER_PRACTICE_POINTS=Object.freeze([{x:1.5,z:-1.15},{x:2.05,z:.45},{x:-.05,z:1.5}].map(Object.freeze));
export const CUSHIONS=Object.freeze([
 {name:'딸기',color:'#ff899a'}, {name:'민트',color:'#61dbb4'},
 {name:'레몬',color:'#ffd657'}, {name:'포도',color:'#bd95ef'},
].map(Object.freeze));
export const BUMPER_ROUTES=Object.freeze([
 Object.freeze({name:'구름길',points:BUMPER_PRACTICE_POINTS}),
 Object.freeze({name:'지그재그길',points:Object.freeze([{x:1.85,z:1.35},{x:1.15,z:-1.35},{x:2.15,z:-.05}].map(Object.freeze))}),
]);
export const BUMPER_ACTIVITY=Object.freeze({id:'bumperCourt.car',roomId:'bumperCourt',type:'pose',kind:'bumper',rewardPolicy:'none',poseName:'seesaw',label:'범퍼카 천천히 타기',leaveLabel:'주차하고 내려오기',text:'안쪽을 향해 출발해요. 위로 밀면 전진, 좌우로 방향을 바꾸고 아래로 밀면 후진해요. 원하면 길표시 세 곳을 찾아보세요. 시간 제한은 없고, 자유롭게 타기만 해도 좋아요.',at:{x:1.25,z:4.65},exit:{x:1.25,z:4.65,yaw:0},anchor:{x:1.25,y:BUMPER.rootY,z:1.3,yaw:0},radius:.65,requiresClearApproach:true,enterDuration:BUMPER.mountDuration});
export const BUMPER_ROOM={id:'bumperCourt',label:'구름성 작은 범퍼카장',map:{parent:'amusementIsland',x:89,y:18,label:'작은 범퍼카장',caption:'성 앞에서 이어지는 조용한 운전 연습장'},mapSpawnId:'entry',bounds:{minX:-3.1,maxX:3.1,minZ:-2.05,maxZ:5.25},background:'#e8e9de',spawns:{entry:{x:1.25,z:5.0,yaw:Math.PI}},portals:[{id:'bumperCourt.exit',type:'portal',at:{x:-1.4,z:4.85},radius:.7,label:'구름성 앞마당으로',target:{roomId:'amusementIsland',spawnId:'from-bumper'}}],obstacles:[{id:'bumper.court',x:0,z:0,hx:3.65,hz:2.9},{id:'bumper.boarding-ramp',x:1.25,z:3.5,hx:.86,hz:.45}],interactables:[BUMPER_ACTIVITY],collectibles:[],residents:[],camera:{position:[0,10,23],target:[0,.7,1.1],span:8}};
export const BUMPER_ENTRANCE=Object.freeze({id:'amusementIsland.bumper',type:'portal',at:{x:-1.8,z:6.9},radius:.62,label:'작은 범퍼카장으로',target:{roomId:'bumperCourt',spawnId:'entry'}});
