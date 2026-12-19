import {scenes} from './art-scenes.js';
export const sheetIDs=['seasons','village','stories','rambles','wonders','kindness'];
export const pictureIDs=scenes.map(scene=>scene.id);
const cache=new Map();
export function tile(id,ink=false){
 const i=pictureIDs.indexOf(id);
 if(i<0)throw Error('Unknown scene');
 return {name:sheetIDs[i>>2]+(ink?'-ink':''),index:i%4};
}
export const pictureURL=name=>new URL('./pictures/'+name+'.webp',import.meta.url).href;
async function atlas(name){
 if(!cache.has(name)){
  const img=new Image();
  img.src=pictureURL(name);
  cache.set(name,img.decode().then(()=>img).catch(error=>{cache.delete(name);throw error;}));
 }
 return cache.get(name);
}
async function crop({name,index},cols,margin){
 const img=await atlas(name),width=img.naturalWidth/cols,height=img.naturalHeight/cols;
 const canvas=document.createElement('canvas');
 canvas.width=Math.floor(width)-2*margin;canvas.height=Math.floor(height)-2*margin;
 const c=canvas.getContext('2d');
 c.drawImage(img,Math.round((index%cols)*width)+margin,Math.round(Math.floor(index/cols)*height)+margin,canvas.width,canvas.height,0,0,canvas.width,canvas.height);
 return canvas;
}
export const loadScene=(id,ink=false)=>crop(tile(id,ink),2,ink?5:3);
// Frames are aligned to the face, with a little room around the painted curl.
export async function loadDormi(index){
 if(!Number.isInteger(index)||index<0||index>8)throw Error('Unknown pose');
 const img=await atlas('poses');
 const x=[246,621,1009,242,620,1010,244,620,1006][index],row=Math.floor(index/3);
 const y=[0,414,819][row],height=[411,403,432][row];
 const sheet=document.createElement('canvas');sheet.width=sheet.height=440;
 sheet.getContext('2d').drawImage(img,x-175,y,350,height,45,Math.round((440-height)/2),350,height);
 return sheet;
}

export function illustration(id){
 const {name,index}=tile(id);
 return `<span aria-hidden="true" class="dt-painting" style="background-image:url('${pictureURL(name)}');background-position:${index%2?'99.5%':'.5%'} ${index>1?'99.5%':'.5%'}"></span>`;
}
