// One arrangement per family of rooms. Keep the three school hallways seamless.
export const newTracks=[
 {id:'cafe-cream',title:'크림빛 오후',genre:'카페 재즈',mood:'창가에서 따뜻한 차 한 모금',seconds:48},
 {id:'field-sun',title:'햇살 응원단',genre:'응원가',mood:'기분 좋게 달리는 리듬',seconds:48},
 {id:'gym-bounce',title:'통통 체육관',genre:'댄스',mood:'발끝이 들썩이는 박자',seconds:42.86},
 {id:'cloud-carousel',title:'구름 회전목마',genre:'오르골 왈츠',mood:'구름 사이로 빙글빙글',seconds:40},
 {id:'sea-breeze',title:'수평선의 바람',genre:'어쿠스틱',mood:'물결 위로 부는 산들바람',seconds:48},
 {id:'moonlit-cove',title:'달빛 포구',genre:'피아노 소품',mood:'달빛 아래 천천히 번지는 건반 소리',seconds:48}
];
const groups={
 'cafe-cream':['bakeryCafe','homeKitchen'],
 'field-sun':['sportsField','amusementCircuit'],
 'gym-bounce':['schoolGym','bumperCourt'],
 'cloud-carousel':['amusementIsland','coasterGarden'],
 'sea-breeze':['villageHarbor','villageAirport','amusementAirport'],
 'pixel-parade':['computerLab','homePlayroom','science'],
 'clover-waltz':['park','art','workshop','schoolHall','schoolHall2','schoolHall3'],
 'pocket-kites':['playground','english','socialStudies','photoStudio'],
 'afterglow-paperboats':['library','infirmary','observatoryIsland','homeStudy','math'],
 'windowlight':['courtyard','home','principalOffice','classroom','postOffice','korean','music']
};
export const roomTracks=Object.freeze(Object.fromEntries(Object.entries(groups)
 .flatMap(([id,rooms])=>rooms.map(room=>[room,id]))));
export const roomTrack=room=>roomTracks[room]??'windowlight';

const gestures={TeaSip:'cafe',ShoulderRoll:'stretch',DoubleClap:'cheer',CarouselHooray:'carousel',
 Wave:'wave',Bow:'bow',NewYearBow:'bow',Cheer:'cheer',Joy:'goal',Jump:'jump',Stretch:'stretch',
 HeadTilt:'think',Think:'think',Showcase:'star','meshy:319':'gym','meshy:388':'gym','meshy:403':'goal','meshy:460':'jump',
 'meshy:38':'bed','meshy:317':'think','meshy:36':'think','meshy:601':'jump','meshy:298':'cheer',
 'meshy:27':'wave','meshy:326':'gym'};
export const gestureSound=id=>gestures[id]??'dance';
export const poseSound=target=>({
 'library.window-chair':'page','home.bed':'bed','playground.swing':'swing',
 'playground.slide':'slide','playground.seesaw':'swing'
}[target.id]??({carousel:'carousel',viking:'viking',coaster:'coaster',bumper:'bumper',kartRace:'kart',sleep:'bed'}[target.kind]));
