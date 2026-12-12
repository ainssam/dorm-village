import {SEASON_ITEMS} from './keepsakes.js';

export const PALETTES = {
 sage:     {label:'새잎',     color:'#a9c6b7'},
 blossom:  {label:'벚꽃',     color:'#efb9c0', season:'spring'},
 sea:      {label:'얕은 바다', color:'#9acde2', season:'summer'},
 apricot:  {label:'살구빛',   color:'#f6bb85', season:'autumn'},
 night:    {label:'겨울밤',   color:'#bcb3e0', season:'winter'}
};
export const seasonLabel={spring:'봄',summer:'여름',autumn:'가을',winter:'겨울'};
export function paletteAvailable(id,owned){
 if(typeof id!=='string'||!Object.hasOwn(PALETTES,id))return false;
 const season=PALETTES[id].season;
 return !season||SEASON_ITEMS[season].some(item=>owned.includes(item));
}
export function validPlacement(placements,slots,owned){
 if(!placements||typeof placements!=='object'||Array.isArray(placements))return false;
 const items=Object.values(placements);
 return new Set(items).size===items.length&&Object.entries(placements).every(([slot,id])=>Object.hasOwn(slots,slot)&&owned.includes(id));
}
export function readRoomStyle(style,slots,owned){
 if(!style||!paletteAvailable(style.palette,owned)||!validPlacement(style.placements,slots,owned))return null;
 return {palette:style.palette,placements:{...style.placements}};
}
export function sameRoomStyle(a,b){
 return !!a&&!!b&&a.palette===b.palette&&Object.keys(a.placements).length===Object.keys(b.placements).length&&
  Object.entries(a.placements).every(([slot,id])=>b.placements[slot]===id);
}
export function currentRoomStyle(p){return {palette:p.homePalette,placements:{...p.placements}};}
