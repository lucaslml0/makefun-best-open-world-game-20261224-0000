// Canvas painter for Saltmere Vale. Everything is drawn with paths and
// gradients at run time — there are no image assets in this game.
import { WORLD, COLORS as C, clamp } from './config.js';
import { REGIONS, ROADS, BUILDINGS, LANDMARKS, BUNTING, inMere } from './world.js';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function ellipse(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.29); }

export function drawWorld(ctx, s) {
  const { cam } = s, vw = ctx.canvas.width / cam.zoom, vh = ctx.canvas.height / cam.zoom;
  ctx.save(); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-cam.x, -cam.y);
  // sea everywhere first, then the landmass on top
  const sea = ctx.createLinearGradient(cam.x, cam.y, cam.x, cam.y + vh);
  sea.addColorStop(0, C.sea); sea.addColorStop(1, C.seaDeep);
  ctx.fillStyle = sea; ctx.fillRect(cam.x - 60, cam.y - 60, vw + 120, vh + 120);
  ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const wx = cam.x + ((i * 173 + s.time * 22) % (vw + 120)) - 60, wy = cam.y + ((i * 97) % vh);
    ctx.beginPath(); ctx.arc(wx, wy, 16, .2, 2.6); ctx.stroke(); }
  // land blob with a sandy rim
  ctx.fillStyle = C.sand; rr(ctx, 400, 90, 3120, 2180, 260); ctx.fill();
  ctx.fillStyle = C.grass; rr(ctx, 455, 145, 3010, 2070, 230); ctx.fill();
  for (const r of REGIONS) { ctx.fillStyle = r.tint + '55'; rr(ctx, r.x, r.y, r.w, r.h, 90); ctx.fill(); }
  // highland shading + salt pans
  ctx.fillStyle = 'rgba(90,110,80,.20)'; ellipse(ctx, 1450, 430, 760, 330); ctx.fill();
  ctx.fillStyle = C.salt; rr(ctx, 2400, 1700, 980, 500, 70); ctx.fill();
  ctx.strokeStyle = '#d8c493'; ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) { rr(ctx, 2460 + i * 150, 1760, 120, 150, 18); ctx.stroke(); rr(ctx, 2460 + i * 150, 1960, 120, 150, 18); ctx.stroke(); }
  // the mere and its sunken tower
  const mere = ctx.createRadialGradient(2620, 1340, 60, 2620, 1340, 560);
  mere.addColorStop(0, '#57a7c4'); mere.addColorStop(1, '#2e7fa8');
  ctx.fillStyle = mere; ellipse(ctx, 2620, 1340, 520, 330); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; ellipse(ctx, 2620, 1340, 500, 312); ctx.stroke();
  ctx.fillStyle = '#7d838a'; rr(ctx, 2586, 1252, 68, 110, 8); ctx.fill();
  ctx.fillStyle = '#5d646c'; ctx.beginPath(); ctx.moveTo(2578, 1256); ctx.lineTo(2620, 1196); ctx.lineTo(2662, 1256); ctx.fill();
  ctx.fillStyle = '#2c343c'; rr(ctx, 2606, 1286, 28, 42, 12); ctx.fill();
  ctx.fillStyle = C.gold; ellipse(ctx, 2620, 1312, 10, 13); ctx.fill();
  // tidal causeway (floods as the tide rises)
  const flood = clamp((s.tide - .55) * 2.2, 0, 1);
  ctx.strokeStyle = flood > .5 ? '#7fb6c9' : C.sand; ctx.lineWidth = 92; ctx.lineCap = 'round';
  ctx.beginPath(); ROADS[5].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,90,50,.55)'; ctx.lineWidth = 4; ctx.setLineDash([18, 16]);
  ctx.beginPath(); ROADS[5].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]);
  // roads
  for (let r = 0; r < 5; r++) { ctx.strokeStyle = C.path; ctx.lineWidth = 44; ctx.lineJoin = 'round';
    ctx.beginPath(); ROADS[r].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,105,60,.35)'; ctx.lineWidth = 3; ctx.setLineDash([14, 18]);
    ctx.beginPath(); ROADS[r].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]); }
  // harbour pier + boats
  ctx.fillStyle = C.wood; rr(ctx, 430, 1660, 330, 42, 8); ctx.fill();
  for (const [bx, by, col] of [[520, 1780, '#b5563c'], [600, 1560, '#3f6d8e'], [470, 1900, '#e8b64c']]) {
    ctx.save(); ctx.translate(bx, by + Math.sin(s.time * 1.4 + bx) * 4); ctx.rotate(.3);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(42, 0); ctx.lineTo(26, 20); ctx.lineTo(-26, 20); ctx.fill();
    ctx.strokeStyle = C.wood; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -52); ctx.stroke();
    ctx.fillStyle = '#fff6df'; ctx.beginPath(); ctx.moveTo(2, -50); ctx.lineTo(30, -6); ctx.lineTo(2, -6); ctx.fill(); ctx.restore(); }
  // flowers, rocks
  for (const f of s.props.flowers) { if (!near(f, cam, vw, vh)) continue; ctx.fillStyle = f.c; ellipse(ctx, f.x, f.y, 4, 4); ctx.fill(); }
  for (const r of s.props.rocks) { if (!near(r, cam, vw, vh)) continue; ctx.fillStyle = C.rock;
    ellipse(ctx, r.x, r.y, 16 * r.s, 11 * r.s); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ellipse(ctx, r.x - 5 * r.s, r.y - 4 * r.s, 7 * r.s, 4 * r.s); ctx.fill(); }
  // route line to the current objective (the dotted promise)
  if (s.objective && s.screen === 'play') {
    ctx.strokeStyle = 'rgba(232,182,76,.95)'; ctx.lineWidth = 5; ctx.setLineDash([4, 16]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(s.player.x, s.player.y); ctx.lineTo(s.objective.x, s.objective.y); ctx.stroke(); ctx.setLineDash([]);
    const pulse = 16 + Math.sin(s.time * 4) * 5;
    ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ellipse(ctx, s.objective.x, s.objective.y, pulse, pulse * .55); ctx.stroke();
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(s.objective.x, s.objective.y - 46); ctx.lineTo(s.objective.x + 13, s.objective.y - 22);
    ctx.lineTo(s.objective.x - 13, s.objective.y - 22); ctx.fill();
  }
  if (s.waypoint) { ctx.fillStyle = '#ef8fb5'; ellipse(ctx, s.waypoint.x, s.waypoint.y, 9, 9); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ellipse(ctx, s.waypoint.x, s.waypoint.y, 15, 15); ctx.stroke(); }
  // buildings, market stalls, windmill, lighthouse
  for (const b of BUILDINGS) drawBuilding(ctx, b, s);
  for (let i = 0; i < 6; i++) { const x = 1680 + i * 78, y = 1268 + (i % 2) * 54;
    ctx.fillStyle = ['#b5563c', '#3f6d8e', '#e8b64c'][i % 3]; rr(ctx, x, y, 58, 34, 6); ctx.fill();
    ctx.fillStyle = '#fff6df'; for (let k = 0; k < 4; k++) ctx.fillRect(x + 6 + k * 14, y + 3, 7, 28); }
  drawWindmill(ctx, s); drawLighthouse(ctx, s);
  for (const [[ax, ay], [bx, by]] of BUNTING) { // sagging festival bunting
    ctx.strokeStyle = 'rgba(90,70,40,.7)'; ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2, Math.max(ay, by) + 54, bx, by); ctx.stroke();
    for (let i = 1; i < 9; i++) { const t = i / 9, x = ax + (bx - ax) * t, y = ay + (by - ay) * t + Math.sin(t * Math.PI) * 40;
      ctx.fillStyle = ['#c44b3a', '#e8b64c', '#1f7a78', '#ef8fb5'][i % 4];
      ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.lineTo(x, y + 24); ctx.fill(); } }
  // pearls, bells, lanterns
  for (const p of s.pearls) if (!p.taken) { const bob = Math.sin(s.time * 3 + p.id) * 4;
    ctx.fillStyle = 'rgba(255,240,200,.35)'; ellipse(ctx, p.x, p.y, 20, 12); ctx.fill();
    ctx.fillStyle = '#fff3d6'; ellipse(ctx, p.x, p.y + bob, 9, 9); ctx.fill();
    ctx.fillStyle = '#fff'; ellipse(ctx, p.x - 3, p.y - 3 + bob, 3.5, 3.5); ctx.fill(); }
  for (const b of s.bells) { ctx.fillStyle = C.wood; ctx.fillRect(b.x - 4, b.y - 44, 8, 52); ctx.fillRect(b.x - 26, b.y - 50, 52, 8);
    ctx.fillStyle = b.rung ? C.gold : '#c9a86a'; ctx.beginPath(); ctx.arc(b.x, b.y - 26, 15, 3.14, 0); ctx.lineTo(b.x + 17, b.y - 8); ctx.lineTo(b.x - 17, b.y - 8); ctx.fill();
    label(ctx, b.name, b.x, b.y + 26, 15); }
  for (const l of s.lanterns) { ctx.fillStyle = '#3a4650'; ctx.fillRect(l.x - 4, l.y - 58, 8, 66);
    ctx.fillStyle = l.lit ? '#ffd166' : '#9aa5ad'; rr(ctx, l.x - 13, l.y - 86, 26, 30, 6); ctx.fill();
    ctx.strokeStyle = '#3a4650'; ctx.lineWidth = 3; rr(ctx, l.x - 13, l.y - 86, 26, 30, 6); ctx.stroke();
    if (l.lit) { const g = ctx.createRadialGradient(l.x, l.y - 70, 4, l.x, l.y - 70, 130);
      g.addColorStop(0, 'rgba(255,209,102,.55)'); g.addColorStop(1, 'rgba(255,209,102,0)'); ctx.fillStyle = g; ellipse(ctx, l.x, l.y - 70, 130, 130); ctx.fill(); }
    label(ctx, l.name, l.x, l.y + 28, 15); }
  // trees (sorted with actors would be ideal; canopy over feet reads fine)
  for (const t of s.props.trees) { if (!near(t, cam, vw, vh)) continue;
    ctx.fillStyle = 'rgba(0,0,0,.14)'; ellipse(ctx, t.x + 8, t.y + 10, 24 * t.s, 10 * t.s); ctx.fill();
    ctx.fillStyle = C.wood; ctx.fillRect(t.x - 4, t.y - 6, 8, 20);
    if (t.pine) { ctx.fillStyle = C.pine; for (let i = 0; i < 3; i++) { ctx.beginPath();
      ctx.moveTo(t.x - (30 - i * 7) * t.s, t.y - i * 22 * t.s); ctx.lineTo(t.x + (30 - i * 7) * t.s, t.y - i * 22 * t.s);
      ctx.lineTo(t.x, t.y - (44 + i * 22) * t.s); ctx.fill(); } }
    else { ctx.fillStyle = '#5e9c52'; ellipse(ctx, t.x, t.y - 34 * t.s, 30 * t.s, 27 * t.s); ctx.fill();
      ctx.fillStyle = '#74b264'; ellipse(ctx, t.x - 12 * t.s, t.y - 46 * t.s, 18 * t.s, 15 * t.s); ctx.fill(); } }
  // sheep + gulls
  for (const sh of s.props.sheep) { const x = sh.x + Math.sin(s.time * .12 + sh.ph) * 46, y = sh.y + Math.cos(s.time * .09 + sh.ph) * 30;
    ctx.fillStyle = '#f7f2e4'; ellipse(ctx, x, y, 17, 12); ctx.fill(); ctx.fillStyle = '#4a4238'; ellipse(ctx, x + 16, y - 3, 6, 5); ctx.fill(); }
  // sail-cart, NPCs, player
  drawCart(ctx, s);
  for (const n of s.npcs) drawPerson(ctx, n.x, n.y, n.hue, n.walk, n.name, markerFor(s, n));
  if (s.player.mode !== 'cart') drawPerson(ctx, s.player.x, s.player.y, '#1f7a78', s.player.walk, 'You', null, true);
  // landmark nameplates for the big five
  for (const lm of LANDMARKS) if (near(lm, cam, vw, vh)) label(ctx, lm.name, lm.x, lm.y - 108, 17, true);
  // drifting cloud shadows + rain
  ctx.fillStyle = 'rgba(60,80,90,.13)';
  for (let i = 0; i < 7; i++) { const x = ((i * 613 + s.time * 26) % (WORLD.w + 500)) - 250, y = (i * 389) % WORLD.h;
    ellipse(ctx, x, y, 190, 62); ctx.fill(); ellipse(ctx, x + 110, y + 18, 130, 48); ctx.fill(); }
  if (s.rain > 0) { ctx.strokeStyle = `rgba(190,220,240,${.5 * s.rain})`; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i < 90; i++) { const x = cam.x + ((i * 137 + s.time * 420) % vw), y = cam.y + ((i * 211 + s.time * 640) % vh);
      ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 20); } ctx.stroke(); }
  ctx.restore();
  // gulls in screen space, day/night wash
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) { const x = ((i * 331 + s.time * 46) % 1500) - 100, y = 90 + (i % 3) * 56 + Math.sin(s.time * 2 + i) * 12;
    const flap = Math.sin(s.time * 7 + i * 2) * 8; ctx.beginPath(); ctx.moveTo(x - 15, y + flap); ctx.quadraticCurveTo(x, y - 7, x, y);
    ctx.quadraticCurveTo(x, y - 7, x + 15, y + flap); ctx.stroke(); }
  const dark = darkness(s.tod);
  if (dark > 0) { ctx.fillStyle = `rgba(18,26,58,${dark})`; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    // warm pools around lit lanterns punch back through the dusk
    ctx.save(); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-cam.x, -cam.y);
    for (const l of s.lanterns) if (l.lit) { const g = ctx.createRadialGradient(l.x, l.y - 70, 6, l.x, l.y - 70, 240);
      g.addColorStop(0, 'rgba(255,190,90,.5)'); g.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = g; ellipse(ctx, l.x, l.y - 70, 240, 240); ctx.fill(); }
    ctx.restore(); }
  if (s.tod > .72 && s.tod < .86) { ctx.fillStyle = 'rgba(255,140,70,.13)'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); }
}
export function darkness(tod) { // tod 0=dawn .5=noon .78=dusk 1=midnight-ish
  if (tod < .08) return .32 * (1 - tod / .08);
  if (tod > .78) return Math.min(.52, (tod - .78) * 2.6);
  return 0;
}
function near(p, cam, vw, vh) { return p.x > cam.x - 160 && p.x < cam.x + vw + 160 && p.y > cam.y - 200 && p.y < cam.y + vh + 160; }
export function label(ctx, text, x, y, size = 16, bold = false) {
  ctx.font = `${bold ? '700 ' : ''}${size}px Georgia, serif`; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,246,223,.82)'; const w = ctx.measureText(text).width + 16;
  rr(ctx, x - w / 2, y - size - 4, w, size + 12, 8); ctx.fill();
  ctx.fillStyle = C.ink; ctx.fillText(text, x, y + 2);
}
function drawBuilding(ctx, b, s) {
  ctx.fillStyle = 'rgba(0,0,0,.16)'; rr(ctx, b.x - b.w / 2 + 8, b.y - b.h / 2 + 12, b.w, b.h, 10); ctx.fill();
  ctx.fillStyle = '#f3e5c3'; rr(ctx, b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 8); ctx.fill();
  ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(b.x - b.w / 2 - 8, b.y - b.h / 2 + 16);
  ctx.lineTo(b.x, b.y - b.h / 2 - 34); ctx.lineTo(b.x + b.w / 2 + 8, b.y - b.h / 2 + 16); ctx.fill();
  ctx.fillStyle = '#5d4630'; rr(ctx, b.x - 13, b.y + b.h / 2 - 40, 26, 40, 5); ctx.fill();
  const lit = darkness(s.tod) > .08;
  ctx.fillStyle = lit ? '#ffd166' : '#bfe0ea';
  rr(ctx, b.x - b.w / 2 + 14, b.y - 6, 22, 24, 4); ctx.fill(); rr(ctx, b.x + b.w / 2 - 36, b.y - 6, 22, 24, 4); ctx.fill();
  label(ctx, b.label, b.x, b.y + b.h / 2 + 24, 14);
}
function drawWindmill(ctx, s) {
  const x = 2720, y = 470;
  ctx.fillStyle = '#e9dcc0'; ctx.beginPath(); ctx.moveTo(x - 52, y + 90); ctx.lineTo(x - 30, y - 90); ctx.lineTo(x + 30, y - 90); ctx.lineTo(x + 52, y + 90); ctx.fill();
  ctx.fillStyle = '#8a623f'; ctx.beginPath(); ctx.moveTo(x - 42, y - 88); ctx.lineTo(x, y - 142); ctx.lineTo(x + 42, y - 88); ctx.fill();
  ctx.fillStyle = '#5d4630'; rr(ctx, x - 15, y + 42, 30, 48, 6); ctx.fill();
  ctx.save(); ctx.translate(x, y - 72); ctx.rotate(s.time * .55);
  for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillStyle = '#fff6df';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -118); ctx.lineTo(44, -112); ctx.lineTo(10, -8); ctx.fill();
    ctx.strokeStyle = C.wood; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20, -116); ctx.stroke(); }
  ctx.restore(); ctx.fillStyle = C.gold; ellipse(ctx, x, y - 72, 11, 11); ctx.fill();
}
function drawLighthouse(ctx, s) {
  const x = 330, y = 880;
  ctx.fillStyle = 'rgba(0,0,0,.16)'; ellipse(ctx, x + 10, y + 66, 56, 16); ctx.fill();
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#f7f2e4' : '#c44b3a';
    const wTop = 34 - i * 3, wBot = 40 - i * 3, yy = y + 60 - i * 42;
    ctx.beginPath(); ctx.moveTo(x - wBot, yy); ctx.lineTo(x - wTop, yy - 42); ctx.lineTo(x + wTop, yy - 42); ctx.lineTo(x + wBot, yy); ctx.fill(); }
  ctx.fillStyle = '#33414d'; rr(ctx, x - 30, y - 196, 60, 44, 6); ctx.fill();
  ctx.fillStyle = s.lanterns[2].lit ? '#ffd166' : '#cfe6ee'; rr(ctx, x - 20, y - 188, 40, 30, 4); ctx.fill();
  ctx.fillStyle = '#33414d'; ctx.beginPath(); ctx.moveTo(x - 36, y - 196); ctx.lineTo(x, y - 238); ctx.lineTo(x + 36, y - 196); ctx.fill();
  if (s.lanterns[2].lit || darkness(s.tod) > .15) { const a = s.time * .45;
    const g = ctx.createLinearGradient(x, y - 172, x + Math.cos(a) * 620, y - 172 + Math.sin(a) * 180);
    g.addColorStop(0, 'rgba(255,225,150,.55)'); g.addColorStop(1, 'rgba(255,225,150,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y - 172);
    ctx.lineTo(x + Math.cos(a) * 620 - 60, y - 172 + Math.sin(a) * 180 + 90);
    ctx.lineTo(x + Math.cos(a) * 620 + 60, y - 172 + Math.sin(a) * 180 - 90); ctx.fill(); }
}
function drawCart(ctx, s) {
  const c = s.cart; ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.angle);
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ellipse(ctx, 6, 20, 58, 16); ctx.fill();
  ctx.fillStyle = '#8a623f'; rr(ctx, -52, -20, 104, 42, 14); ctx.fill();
  ctx.fillStyle = '#a87c4f'; rr(ctx, -44, -14, 88, 30, 10); ctx.fill();
  for (const [wx, wy] of [[-34, 24], [34, 24], [-34, -24], [34, -24]]) {
    ctx.fillStyle = '#4a3520'; ellipse(ctx, wx, wy, 13, 13); ctx.fill(); ctx.fillStyle = C.gold; ellipse(ctx, wx, wy, 4, 4); ctx.fill(); }
  ctx.strokeStyle = C.wood; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -96); ctx.stroke();
  const billow = Math.sin(s.time * 2.2) * 10;
  ctx.fillStyle = '#fff6df'; ctx.beginPath(); ctx.moveTo(3, -94); ctx.quadraticCurveTo(58 + billow, -58, 4, -8); ctx.fill();
  ctx.fillStyle = C.teal; ctx.beginPath(); ctx.moveTo(3, -94); ctx.quadraticCurveTo(34 + billow, -76, 4, -52); ctx.fill();
  ctx.fillStyle = '#c44b3a'; ctx.beginPath(); ctx.moveTo(0, -96); ctx.lineTo(30, -88); ctx.lineTo(0, -80); ctx.fill();
  if (s.player.mode === 'cart') { ctx.fillStyle = '#f2c49b'; ellipse(ctx, -16, -2, 11, 11); ctx.fill();
    ctx.fillStyle = '#1f7a78'; rr(ctx, -27, 6, 22, 20, 7); ctx.fill(); ctx.fillStyle = '#e8b64c'; ellipse(ctx, -16, -12, 13, 6); ctx.fill(); }
  ctx.restore();
  if (s.player.mode !== 'cart') label(ctx, 'Sail-cart — E to board', c.x, c.y - 118, 16, true);
}
function markerFor(s, n) {
  const q = s.quest; if (q && q.npc === n.id) return '!';
  if (n.id === 'pip' && s.parcel !== 'done') return '?';
  return null;
}
export function drawPerson(ctx, x, y, hue, walk, name, marker, hero = false) {
  const bob = Math.abs(Math.sin(walk)) * 4, swing = Math.sin(walk) * 9;
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ellipse(ctx, x, y + 24, 17, 7); ctx.fill();
  ctx.strokeStyle = '#3d4a55'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 6, y + 8); ctx.lineTo(x - 6 + swing, y + 24); ctx.moveTo(x + 6, y + 8); ctx.lineTo(x + 6 - swing, y + 24); ctx.stroke();
  ctx.fillStyle = hue; rr(ctx, x - 14, y - 18 - bob, 28, 32, 10); ctx.fill();
  ctx.strokeStyle = hue; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - 14, y - 8 - bob); ctx.lineTo(x - 20, y + 8 - bob - swing * .6);
  ctx.moveTo(x + 14, y - 8 - bob); ctx.lineTo(x + 20, y + 8 - bob + swing * .6); ctx.stroke();
  ctx.fillStyle = '#f2c49b'; ellipse(ctx, x, y - 30 - bob, 12, 12); ctx.fill();
  ctx.fillStyle = hero ? C.gold : '#5d4630'; ellipse(ctx, x, y - 39 - bob, 14, 7); ctx.fill();
  if (hero) { ctx.fillStyle = '#c44b3a'; rr(ctx, x - 5, y - 14 - bob, 10, 22, 4); ctx.fill(); }
  if (name) label(ctx, name, x, y - 56 - bob, 15, hero);
  if (marker) { ctx.fillStyle = marker === '!' ? C.gold : '#7ec8e3'; ellipse(ctx, x + 20, y - 62 - bob, 13, 13); ctx.fill();
    ctx.fillStyle = C.ink; ctx.font = '700 17px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(marker, x + 20, y - 56 - bob); }
}
export { inMere };
