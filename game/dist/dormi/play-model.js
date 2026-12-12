// Each index corresponds to one spot on the board. Once a tile fits, it stays put.
export const puzzleSizes = [2, 3, 4, 5, 7];

function shuffle(values, random) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

export function mixPieces(side, random = Math.random) {
  if (!puzzleSizes.includes(side)) throw new RangeError('Unknown puzzle size');
  const tiles = shuffle(Array.from({length:side * side}, (_,i) => i), random);
  // Remove fixed points, even for short or repetitive random sequences.
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i] !== i) continue;
    const j = (i + 1) % tiles.length;
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  return tiles;
}

export function swapPieces(tiles, a, b) {
  if (a === b || ![a,b].every(i => Number.isInteger(i) && i >= 0 && i < tiles.length && tiles[i] !== i)) return tiles;
  const result = tiles.slice();
  [result[a], result[b]] = [tiles[b], tiles[a]];
  return result;
}

export function koreaDay(ms = Date.now()) {
  return Math.floor((ms + 9 * 3600000) / 86400000);
}

export const places = [
  {id:'park', title:'풍차 꽃밭', clue:'꽃잎 사이에 하얀 얼굴이 쏙!'},
  {id:'bakery', title:'고소한 빵집', clue:'빵 틈에 숨어서 초콜릿인 척해요.'},
  {id:'library', title:'별숲 도서관', clue:'책장에 까만 꼬불머리가 삐죽!'}
];
export const huntWidth = 5, huntHeight = 4;
export function hunt(day, place, round = 0) {
  let seed = (day * 31 + place * 127 + round * 3203) >>> 0;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const order = shuffle(Array.from({length:huntHeight * huntWidth}, (_,i) => i), random);
  // One hiding place per row and column at most, so finds are spread out.
  const hidden = [];
  for (const i of order) {
    if (hidden.every(x => x % huntWidth !== i % huntWidth && Math.floor(x / huntWidth) !== Math.floor(i / huntWidth))) hidden.push(i);
    if (hidden.length === 3) break;
  }
  return {hidden, order};
}

// A stable content key keeps different photos from changing places if the album is reordered.
export function imageKey(image) {
  let key = 2166136261;
  for (let i = 0; i < image.length; i++) key = Math.imul(key ^ image.charCodeAt(i), 16777619);
  return (key >>> 0).toString(36);
}
