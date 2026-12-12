import {scenes} from './art-scenes.js';
import {photos,cookies,constellations} from './editions.js';
import {postcards} from './postcards.js';
import {plushies} from './plush.js';
import {friendInfo} from '../village/friendships.js';

const pages=(prefix,count)=>scenes.slice(0,count).map(({id:scene,title})=>({id:prefix+'-'+scene,scene,title}));
const group=(mode,label,cover,items,goal,action)=>({
 mode,label,cover,goal,action,items:items.map((item,index)=>mode==='plush'
  ?{mode,id:item.id,title:item.title,number:index+1,get image(){return item.image;}}
  :{...item,mode,number:index+1})
});
export const collections=[
 group('color','색칠 도안','studio',pages('color',24),'마음에 드는 색을 칠하고 그림을 완성해요.','색칠하기'),
 group('puzzle','퍼즐','balloon',pages('puzzle',20),'어떤 조각 수로든 퍼즐을 완성하고 간직해요.','퍼즐 맞추기'),
 group('plush','인형','teddy',plushies,'이 인형을 예약하고 뽑기에서 한 번 성공해요.','이 인형 뽑으러 가기'),
 group('cookie','쿠키','swirl',cookies,'쿠키를 굽고 나만의 표정과 무늬를 더해요.','쿠키 굽기'),
 group('postcard','그림엽서','mail',postcards,'그림과 편지지를 골라 마을 친구에게 보내요.','엽서 쓰기'),
 group('strip','특별한 사진','friends',photos,'네 컷을 꾸민 뒤 사진관에서 간직해요.','네 컷 꾸미기'),
 group('stars','별자리','telescope',constellations,'반짝이는 별을 잇고 별자리를 간직해요.','별 잇기')
];
export const allTreasures=collections.flatMap(g=>g.items);
export const byTreasure=new Map(allTreasures.map(t=>[t.id,t]));
export function workTreasure(work){
 if(!work||work.mode==='plush')return;
 // Each printed picture is one puzzle regardless of the number of pieces.
 // Photos and self-made puzzles are still personal works, outside the set.
 const id=work.mode==='puzzle'?work.id.replace(/-(?:4|9|16|25|49)$/,''):work.collectible??work.id;
 const item=byTreasure.get(id);
 return item?.mode===work.mode?item:undefined;
}
export const bonusFor={cookie:'color-baker',stars:'puzzle-space',strip:'card-friends',butterfly:'plush-daisy'};
export const giftText={
 'color-baker':'쿠키 공방에서도 받을 수 있어요.',
 'puzzle-space':'별자리를 완성하면 천문대에서 선물해요.',
 'plush-daisy':'공원에서 나비와 놀아도 만날 수 있어요.',
 'card-friends':'사진관에서 네 컷을 간직해도 받아요.',
 'color-hedgehog':'반가운 이웃이 생기면 받는 선물이에요.'
};
export function findStamps(works,p,relationships){
 const ids=new Set();
 for(const id of p.plush)if(byTreasure.get(id)?.mode==='plush')ids.add(id);
 for(const id of p.stamps||[])if(byTreasure.has(id)&&byTreasure.get(id).mode!=='plush')ids.add(id);
 for(const w of works){
  const item=workTreasure(w);if(item)ids.add(item.id);
  const bonus=bonusFor[w.mode];if(bonus&&bonus!=='plush-daisy')ids.add(bonus);
 }
 if(Object.keys(relationships||{}).some(id=>friendInfo(relationships,id).level>=2))ids.add('color-hedgehog');
 return ids;
}
// Link each activity to a particular next stop, even the ones without their own shelf.
export const nextItem={
 color:'puzzle-studio',trace:'color-rain',mirror:'color-boat',pixel:'puzzle-music',stickers:'strip-party',comic:'card-library',
 puzzle:'card-ride',find:'puzzle-library',compare:'puzzle-garden',memory:'cookie-1',shade:'stars-5',stars:'puzzle-space',
 cookie:'color-baker',strip:'card-friends',postcard:'color-mail',outfit:'plush-ribbon',sew:'plush-sit',sand:'strip-ocean',
 plush:'color-teddy',butterfly:'plush-daisy',bubble:'strip-picnic',care:'plush-nap',shadow:'card-camp',rhythm:'color-music'
};
