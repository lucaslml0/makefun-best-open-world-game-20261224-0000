// Saltmere Vale — shared constants and a tiny seeded random source.
// Authored for this entry; every number here tunes the vale by hand.
export const WORLD = { w: 3600, h: 2400 };
export const VIEW = { w: 1280, h: 720 };
export const COLORS = {
  ink: '#24313a', paper: '#fff6df', gold: '#e8b64c', teal: '#1f7a78',
  sea: '#2e7fa8', seaDeep: '#1d5f86', sand: '#ecd9a3', grass: '#8fbf6f',
  meadow: '#a8cf7e', pine: '#4d7d55', salt: '#f3ead2', rock: '#8a8d90',
  roof: '#b5563c', roof2: '#3f6d8e', wood: '#8a623f', path: '#d9bd83',
};
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp = (a, b, t) => a + (b - a) * t;
export const ZOOM = { min: .62, max: 1.7, start: 1 }; // wheel / + / - camera range
