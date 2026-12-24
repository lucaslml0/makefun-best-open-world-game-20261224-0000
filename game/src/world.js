// The vale itself: regions, landmarks, roads, homes, folk and lost pearls.
// Coordinates are world pixels; the camera shows a window onto this one map.
import { makeRng } from './config.js';

export const REGIONS = [
  { name: 'Lighthouse Point', x: 120, y: 620, w: 620, h: 520, tint: '#b7cf8a' },
  { name: 'Brinewick Harbour', x: 520, y: 1320, w: 900, h: 760, tint: '#a8cf7e' },
  { name: 'Pine Highlands', x: 700, y: 120, w: 1500, h: 760, tint: '#79aa68' },
  { name: 'Windmill Ridge', x: 2280, y: 140, w: 980, h: 700, tint: '#b9d189' },
  { name: 'Tallow Market', x: 1420, y: 900, w: 900, h: 700, tint: '#aed184' },
  { name: 'The Mere', x: 2050, y: 980, w: 1050, h: 720, tint: '#9fc98d' },
  { name: 'Salt Flats', x: 2350, y: 1650, w: 1100, h: 620, tint: '#eee0b8' },
  { name: 'Tidal Causeway', x: 900, y: 1980, w: 1500, h: 300, tint: '#e6d29b' },
];
export const LANDMARKS = [
  { id: 'lighthouse', name: 'Gullspire Lighthouse', x: 330, y: 880, icon: 'L' },
  { id: 'harbour', name: 'Brinewick Harbour', x: 820, y: 1680, icon: 'H' },
  { id: 'windmill', name: 'Old Fenwick Windmill', x: 2720, y: 470, icon: 'W' },
  { id: 'market', name: 'Tallow Market', x: 1850, y: 1240, icon: 'M' },
  { id: 'belltower', name: 'Sunken Bell Tower', x: 2620, y: 1330, icon: 'B' },
  { id: 'causeway', name: 'Tidal Causeway', x: 1650, y: 2110, icon: 'C' },
  { id: 'salt', name: 'Saltmere Flats', x: 2920, y: 1960, icon: 'S' },
  { id: 'pine', name: 'Pinewatch Cairn', x: 1450, y: 430, icon: 'P' },
];
export const ROADS = [
  [[820,1680],[1150,1500],[1500,1330],[1850,1240],[2250,1120],[2620,1010]],
  [[1850,1240],[2100,980],[2400,700],[2720,470]],
  [[820,1680],[640,1400],[470,1120],[330,880]],
  [[1150,1500],[1300,1050],[1450,430]],
  [[1850,1240],[2050,1600],[2450,1900],[2920,1960]],
  [[820,1880],[1250,2080],[1650,2110],[2150,2060],[2620,1980]],
  [[2620,1010],[2620,1330]],
];
export const BUILDINGS = [
  // x,y,w,h,roof,label
  [700,1560,120,86,'#b5563c','Chandlery'],[900,1540,110,80,'#3f6d8e','Net Loft'],
  [760,1780,130,88,'#c47a3d','Salt Inn'],[1010,1740,104,76,'#7a5aa0','Ferry House'],
  [620,1720,92,70,'#4d7d55','Smokehouse'],[1080,1560,96,72,'#b5563c','Cooper'],
  [1720,1130,124,86,'#c47a3d','Market Hall'],[1940,1140,104,76,'#3f6d8e','Ropewalk'],
  [1800,1360,110,80,'#b5563c','Tallow Bakery'],[2020,1330,96,70,'#4d7d55','Herb Stall'],
  [2640,560,120,84,'#8a623f','Miller Cottage'],[2860,540,100,72,'#b5563c','Grain Barn'],
  [1380,520,100,72,'#3f6d8e','Pinewatch Hut'],[2820,1840,110,78,'#c9a86a','Salt Shed'],
  [420,1010,96,70,'#3f6d8e',"Keeper's Cottage"],
].map(([x,y,w,h,roof,label]) => ({ x, y, w, h, roof, label }));
export const NPC_DEFS = [
  { id:'mara', name:'Mara Venn', role:'Harbourmaster', x:850, y:1640, hue:'#b5563c', lines:['Festival dusk is coming, and three lanterns still sleep.','Help me wake them and Brinewick will glow.'] },
  { id:'tomas', name:'Tomas Fenwick', role:'Miller', x:2700, y:620, hue:'#8a623f', lines:['Wind is honest work up here.','Lamp oil? Aye, a full flask by the sails.'] },
  { id:'pip', name:'Pip Alder', role:'Market runner', x:1880, y:1210, hue:'#3f6d8e', lines:['Parcels, pearls, gossip — I carry all three.','Mind the causeway when the tide turns.'] },
  { id:'sella', name:'Sella Marr', role:'Rope maker', x:1970, y:1200, hue:'#7a5aa0', lines:['A bell rope should sing, not squeak.','Take this one; it knows the lighthouse.'] },
  { id:'ivo', name:'Ivo Gull', role:'Lighthouse keeper', x:390, y:950, hue:'#e8b64c', lines:['Gullspire has watched a hundred festivals.','Oil, rope, and a brave hand — that is all she asks.'] },
  { id:'noor', name:'Noor Salt', role:'Salt gatherer', x:2900, y:1920, hue:'#1f7a78', lines:['The flats shine brightest after rain.','Tide-pearls hide where gulls argue.'] },
  { id:'bram', name:'Bram Pine', role:'Cairn warden', x:1480, y:470, hue:'#4d7d55', lines:['From Pinewatch you can read the whole vale.','Ring a viewpoint bell and the valley answers.'] },
  { id:'wren', name:'Wren Ossel', role:'Ferry hand', x:1040, y:1830, hue:'#c47a3d', lines:['The sail-cart floats, mostly. Mostly is enough.','Board her with E and mind the shallows.'] },
];
export const PEARLS = [[560,1450],[980,1420],[1280,980],[1520,620],[1760,1060],[2140,900],[2440,760],[2980,760],[2380,1500],[2760,1620],[3180,2060],[1500,2020]]
  .map(([x,y],i) => ({ id:i, x, y, taken:false }));
export const BELLS = [
  { id:'pine', name:'Pinewatch Bell', x:1450, y:400, rung:false },
  { id:'ridge', name:'Ridge Bell', x:3050, y:430, rung:false },
  { id:'salt', name:'Salt Bell', x:3220, y:1880, rung:false },
];
export const LANTERNS = [
  { id:'harbour', name:'Harbour Lantern', x:820, y:1580, lit:false },
  { id:'market', name:'Market Lantern', x:1850, y:1170, lit:false },
  { id:'lighthouse', name:'Gullspire Lantern', x:330, y:840, lit:false },
];
export function scatter(seed) {
  const rng = makeRng(seed * 7919 + 13); const trees = [], rocks = [], flowers = [], sheep = [];
  const zones = [[750,180,1350,620,90],[2350,180,850,520,36],[600,1350,750,600,26],[1450,950,750,550,22]];
  for (const [x,y,w,h,n] of zones) for (let i=0;i<n;i++) trees.push({ x:x+rng()*w, y:y+rng()*h, s:.75+rng()*.8, pine:rng()>.35 });
  for (let i=0;i<70;i++) rocks.push({ x:500+rng()*2950, y:180+rng()*2000, s:.5+rng()*1.1 });
  for (let i=0;i<220;i++) flowers.push({ x:520+rng()*2900, y:200+rng()*1950, c:['#fff','#ffd166','#ef8fb5','#cdb4f0'][i%4] });
  for (let i=0;i<14;i++) sheep.push({ x:1200+rng()*1500, y:500+rng()*900, ph:rng()*6.28 });
  return { trees, rocks, flowers, sheep };
}
// Festival bunting strung between harbour and market rooftops.
export const BUNTING = [[[700,1500],[900,1480]],[[760,1720],[1010,1680]],[[1720,1070],[1940,1080]],[[1800,1300],[2020,1270]]];
export function regionAt(p) {
  let best = 'Saltmere Vale';
  for (const r of REGIONS) if (p.x>=r.x && p.x<=r.x+r.w && p.y>=r.y && p.y<=r.y+r.h) best = r.name;
  return best;
}
export function inMere(p) { const dx=(p.x-2620)/520, dy=(p.y-1340)/330; return dx*dx+dy*dy < 1; }
export function inSea(p) { return p.x < 430 - Math.max(0,(p.y-900))*.08 || p.y > 2240; }
export function onCauseway(p) { return Math.abs(p.y - (2110 - Math.sin((p.x-900)/700)*40)) < 58 && p.x>780 && p.x<2750; }
