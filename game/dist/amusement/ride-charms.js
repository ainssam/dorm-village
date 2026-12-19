import * as T from 'three';

// Small keepsakes in rider-local space. The Viking camera faces local +Z.
function silhouette(flower){
 const shape=new T.Shape(),n=flower?60:10;
 for(let i=0;i<n;i++){
  const a=i*2*Math.PI/n,r=flower?.78+.22*Math.cos(5*a):(i%2?.49:1);
  shape[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));
 }
 shape.closePath();
 const geometry=new T.ExtrudeGeometry(shape,{depth:.12,bevelSize:.06,bevelThickness:.04,bevelSegments:1});
 geometry.center();
 return geometry;
}
export function createRideCharms(player,kind){
 if(!player?.isObject3D)return null;
 const group=new T.Group(),boat=kind==='viking',objects=[];
 group.name='amusement.ride-play';player.add(group);
 const shapes=[silhouette(false),silhouette(true)];
 const colors=[0xffd34d,0xff88a0,0x66e6db,0xfff3c9].map(color=>new T.MeshBasicMaterial({color}));
 for(let i=0;i<9;i++){
  const piece=new T.Mesh(shapes[0],colors[i%4]);
  objects.push(piece);group.add(piece);
 }
 let poppedAt=-2;
 function pop(){poppedAt=null;}
 function update(s,time){
  if(poppedAt===null)poppedAt=time;
  const age=(time-poppedAt)/.72,play=s.phase==='play',fx=age<1&&!s.gentle;
  group.visible=(play||fx)&&s.phase!=='idle'&&s.phase!=='waiting';
  if(!group.visible)return;
  const cue=objects[0],flower=kind==='carousel'&&s.target===0;
  cue.visible=play&&kind!=='coaster'&&age>.62;
  cue.geometry=shapes[flower?1:0];cue.material=colors[flower?1:0];
  const pulse=s.gentle?0:Math.cos(time*4)*.014,progress=s.gentle?.5:s.position;
  cue.scale.setScalar((boat?.102:.14)+(s.aligned?.032:0)+pulse);
  if(boat)cue.position.set((.5-progress)*.76,s.low?.68:1.22,2.28);
  else cue.position.set((s.target?-.59:.59),1.54+3*pulse,.19);
  cue.rotation.z=pulse*9;
  for(let i=1;i<objects.length;i++){
   const p=objects[i];p.visible=fx;if(!fx)continue;
   const a=2*Math.PI*i/(objects.length-1);
   const radius=.23+(boat?.42:.78)*age;
   p.position.set(Math.cos(a)*radius,(boat?.99:1.2)+Math.sin(a)*radius+age*.27,boat?2.18:Math.sin(2*a)*.42);
   p.rotation.set(0,age*1.6,a+age*2.8);
   p.scale.setScalar((boat?.092:.139)*(1-age));
  }
 }
 return{update,pop,dispose(){group.removeFromParent();for(const v of [...shapes,...colors])v.dispose();}};
}
