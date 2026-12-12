// Each route retains the map's spawn and collision checks.
export const games={
 color:['도름이 색칠공부','미술실','art','art.dormi-color','24장의 그림에 내 색을 입혀요','spring'],
 trace:['도름이 따라 그리기','미술실','art','art.dormi-trace','동그란 몸부터 꼬불머리까지','studio'],
 puzzle:['도름이 퍼즐','우리 집 놀이방','homePlayroom','homePlayroom.dormi-puzzle','내 그림도 퍼즐이 돼요','friends'],
 find:['숨은 도름이 찾기','별숲 도서관','library','library.shelf.0.books','오늘은 어디에 숨었을까?','library'],
 plush:['도름이 인형 뽑기','구름성 놀이섬','amusementIsland','amusementIsland.claw','인형을 뽑고 침대에 놓아요','ride'],
 cookie:['도름이 쿠키 공방','베이커리','bakeryCafe','bakeryCafe.table','굽고 꾸며서 친구에게 선물해요','baker'],
 strip:['도름이 네 컷','찰칵 사진관','photoStudio','photoStudio.table','내 사진 네 장과 스티커 한 줌','party'],
 postcard:['나만의 그림엽서','마음 우체국','postOffice','postOffice.table','엽서 16종을 꾸미고 답장도 받아요','autumn'],
 stars:['별빛 도름이','천문대 섬','observatoryIsland','observatoryIsland.telescope','밤하늘에 별을 이어요','space'],
 butterfly:['꼬불머리에 나비가!','바람 공원','park','park.flowers','나비에게 길을 그려 주세요','spring'],
 pixel:['한 칸씩 픽셀 그림','우리 집 컴퓨터방','homeStudy','homeStudy.code','작은 네모로 찍는 도름이','sleep'],
 memory:['표정 짝 맞추기','별빛 교실','classroom','classroom.board','도름이의 표정을 기억해요','friends'],
 rhythm:['도름이의 리듬','음악실','music','music.piano','도름이가 들려준 음을 따라 쳐요','party'],
 outfit:['도름이 옷장','꽃잎 공방','workshop','workshop.table','꼬불머리 장식과 옷을 골라요','winter'],
 comic:['도름이 네 컷 만화','별숲 도서관','library','library.shelf.2.books','말풍선으로 만드는 작은 이야기','friends'],
 mirror:['도름이 반쪽 그리기','미술실','art','art.dormi-trace','반대편에 똑같은 선이 생겨요','studio'],
 stickers:['도름이 스티커북','미술실','art','art.dormi-color','나만의 한 장면을 꾸며요','ride'],
 sand:['도름이 모래조각','조개 해변','courtyard','courtyard.shell.middle','모래를 쌓고 조개를 놓아요','summer'],
 shadow:['도름이 그림자극','캠핑장','courtyard','courtyard.campfire.seat.dormi','손전등으로 작은 극장을 열어요','library'],
 sew:['도름이 인형 만들기','꽃잎 공방','workshop','workshop.table','한 땀씩 이어 단추를 달아요','friends'],
 care:['도름이 돌보기','보건실','infirmary','infirmary.bed','보송하게 닦고 이불을 덮어요','sleep'],
 bubble:['도름이 비눗방울','구름 놀이터','playground','playground.swing','크기를 맞춰 하늘로 보내요','summer'],
 shade:['도름이 그림자 연구소','과학실','science','science.light','불빛 아래 다섯 조각을 돌려요','space'],
 compare:['달라진 그림 찾기','별숲 도서관','library','library.shelf.1.books','두 그림 속 작은 차이를 찾아요','autumn']
};
export const localModes=room=>Object.keys(games).filter(k=>games[k][2]===room&&room!=='courtyard');
export const sections={
 '그리기':['color','trace','mirror','pixel','stickers','comic'],
 '두뇌 놀이':['puzzle','find','compare','memory','shade','stars'],
 '만들기':['cookie','strip','postcard','outfit','sew','sand'],
 '함께 놀기':['plush','butterfly','bubble','care','shadow','rhythm']
};
export const friends={
 'moa-playmate':['모아','어? 도름이가 두 명이 됐네! 꼬불머리부터 먹어도 될까?','시소에 앉아서도 볼 수 있게 내 가방에 쏙 넣었어!'],
 'gardener-hedgehog':['토리','꽃밭에 앉아 한 조각씩 먹었어. 달콤한 냄새에 나비도 왔지.','물뿌리개 옆에 세워 뒀어. 아침마다 꽃들이랑 같이 볼게.'],
 'capybara':['카피바라','책을 한 장 넘길 때마다 한 입씩 먹으려 했는데… 벌써 다 먹었어.','오늘 읽은 책에서 가장 좋아하는 장면에 끼워 뒀어.'],
 'armadillo':['아르마딜로','한 손엔 쿠키, 한 손엔 꽃 한 송이. 같이 산책할까?','내가 사는 곳을 그린 지도에 붙였어. 여기가 우리 둘의 비밀 장소야.']
};
export function giftReply(id,kind){
 const f=Object.hasOwn(friends,id)&&friends[id];return f?f[kind==='cookie'?1:2]:'';
}
export function dailyPick(day){
 const modes=Object.values(sections).flat().filter(k=>k!=='postcard');
 return modes[(day*7)%modes.length];
}
