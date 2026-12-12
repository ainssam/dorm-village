// The IDs of the original three recipes, three trails and four films are also
// stored on older works. Keep them stable independently of menu order.
export const cookies=[
 ['0','버터 데이지','🌼','#ffe3a2','#f6c37b','#fff0ad','고소한 버터 반죽에 우유꽃을 올려요.'],
 ['1','딸기 하트','🍓','#ffd6db','#f49b88','#e75d78','딸기 잼으로 빨간 하트를 만들어요.'],
 ['2','더블 초코칩','🍫','#efcfb8','#aa7056','#724233','코코아 위에 초코칩을 콕콕 심어요.'],
 ['3','민트 초코','🌿','#c4f1df','#85c6a5','#407f76','민트 크림에 초코 조각을 섞어요.'],
 ['4','레몬 햇살','🍋','#fff0a9','#f8cd56','#f0a72b','상큼한 레몬 한 조각을 얹어요.'],
 ['5','단풍 시럽','🍁','#ffd6b0','#d17a46','#a8462c','시럽을 바르고 단풍잎을 올려요.'],
 ['6','체리 생크림','🍒','#ffd0cf','#e9ac99','#fff3e1','부드러운 생크림에 체리를 한 쌍 얹어요.'],
 ['7','블루베리 달밤','🫐','#ded1ff','#ab89ce','#64488f','보랏빛 크림에 초승달을 띄워요.'],
 ['8','수박 소풍','🍉','#ffcec0','#f38876','#77ba69','수박 껍질을 두르고 초코 씨를 찍어요.'],
 ['9','녹차 네 잎','🍀','#dfefad','#afc56a','#4e8e4b','녹차 쿠키에 행운의 잎을 붙여요.'],
 ['10','눈꽃 우유','❄️','#d5edff','#efdbc3','#8ac4e2','우유 아이싱으로 눈꽃을 그려요.'],
 ['11','별사탕 축제','🌈','#ffdcf4','#efb17b','#cf689d','분홍 크림에 별사탕을 뿌려요.']
].map(([key,title,icon,color,dough,icing,hint])=>({id:'cookie-'+key,title,icon,color,dough,icing,hint}));

export const constellations=[
 ['0','손 흔드는 도름이','👋','#ffebbb','#283353','#ffda7d'],
 ['1','도름이의 하트','💗','#ffd1dd','#553153','#ff97b3'],
 ['2','별빛 소원','⭐','#fff0af','#293862','#ffdd6a'],
 ['3','달빛 돛단배','⛵','#bfebee','#174959','#79e3db'],
 ['4','나비의 춤','🦋','#e2d4ff','#3b3264','#d7afff'],
 ['5','구름성 왕관','👑','#ffddb9','#61394b','#ffb967'],
 ['6','꿈꾸는 고래','🐳','#c6ddff','#183b66','#86caff'],
 ['7','포근한 우리 집','🏡','#c5edd4','#23474a','#a1eb9c']
].map(([key,title,icon,color,sky,thread])=>({id:'stars-'+key,title,icon,color,sky,thread}));

export const photos=[
 ['peach','살구빛 하루','🌅','#ffdbbc','#974a3a',['spring','friends','ride','sleep'],[3,1,5,2]],
 ['mint','초록 정원','🌱','#c4e5cc','#365e54',['rain','garden','spring','hedgehog'],[6,3,1,5]],
 ['night','별 헤는 밤','🌙','#424b76','#fff2c9',['telescope','library','space','sleep'],[7,4,2,1]],
 ['lilac','라일락 화실','🎨','#e4dbf2','#655075',['studio','pottery','music','garden'],[5,3,2,1]],
 ['ocean','여름 바닷가','🐚','#ace3eb','#275773',['summer','boat','friends','balloon'],[8,1,2,8]],
 ['acorn','도토리 원정대','🍂','#f4c98a','#724632',['autumn','hedgehog','camp','library'],[9,6,1,3]],
 ['snow','첫눈이 왔어','⛄','#d6e9ff','#425886',['winter','teddy','baker','sleep'],[10,1,5,2]],
 ['party','생일 초대장','🎂','#ffcadc','#874258',['party','mail','friends','music'],[4,5,1,2]],
 ['picnic','소풍 도시락','🧺','#ecedac','#475632',['friends','baker','spring','summer'],[1,9,3,6]],
 ['bread','오늘의 빵집','🥐','#eec6a6','#743924',['baker','swirl','autumn','party'],[5,9,10,1]],
 ['ticket','회전목마 표','🎠','#ffdf85','#884839',['ride','balloon','music','party'],[11,2,5,4]],
 ['orbit','달나라 여행','🚀','#403765','#fbdaff',['space','telescope','sleep','winter'],[2,4,7,10]]
].map(([key,title,icon,color,ink,scenes,marks])=>({id:'strip-'+key,title,icon,color,ink,scenes,marks}));
