// Heads-up display and full-screen panels: tracker, minimap, the big
// parchment map, title, help, quest log, pause and the festival ending.
import { WORLD, COLORS as C, clamp } from './config.js';
import { LANDMARKS, ROADS, REGIONS } from './world.js';
import { SIDE_QUESTS, QUEST_HINT } from './quests.js';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function panel(ctx, x, y, w, h, fill = 'rgba(255,246,223,.94)') {
  ctx.fillStyle = 'rgba(36,49,58,.28)'; rr(ctx, x + 4, y + 6, w, h, 16); ctx.fill();
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#b99b5f'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 16); ctx.stroke();
}
export function text(ctx, str, x, y, size = 18, color = C.ink, align = 'left', bold = false) {
  ctx.font = `${bold ? '700 ' : ''}${size}px Georgia, serif`; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(str, x, y);
}
export function wrap(ctx, str, x, y, maxW, size = 18, lh = 25, color = C.ink) {
  ctx.font = `${size}px Georgia, serif`; ctx.fillStyle = color; ctx.textAlign = 'left';
  let line = '', yy = y;
  for (const word of str.split(' ')) { if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line, x, yy); yy += lh; line = ''; } line += word + ' '; }
  ctx.fillText(line, x, yy); return yy + lh;
}
export const BUTTONS = {
  start: { x: 490, y: 452, w: 300, h: 62, label: 'Start crossing  →' },
  how: { x: 490, y: 528, w: 300, h: 50, label: 'How to play (H)' },
  resume: { x: 490, y: 380, w: 300, h: 56, label: 'Resume (P)' },
  roam: { x: 440, y: 520, w: 400, h: 58, label: 'Keep exploring the vale' },
};
function button(ctx, b, hot) {
  ctx.fillStyle = hot ? '#1f7a78' : '#2a8a86'; rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
  ctx.strokeStyle = C.gold; ctx.lineWidth = 3; rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.stroke();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 8, 23, '#fff6df', 'center', true);
}
export function drawHud(ctx, s) {
  const W = ctx.canvas.width;
  // quest tracker, top-left
  panel(ctx, 18, 16, 392, s.quest ? 118 : 92);
  text(ctx, s.quest ? '✦ ' + s.quest.title : '✦ Festival of Lanterns', 36, 48, 21, C.teal, 'left', true);
  if (s.quest) { wrap(ctx, s.quest.objective, 36, 76, 356, 17, 22);
    const d = Math.round(Math.hypot(s.objective.x - s.player.x, s.objective.y - s.player.y) / 10);
    text(ctx, `Route marker · ${d} m`, 36, 122, 16, '#8a623f', 'left', true);
    // arrow toward objective
    const a = Math.atan2(s.objective.y - s.player.y, s.objective.x - s.player.x);
    ctx.save(); ctx.translate(372, 108); ctx.rotate(a); ctx.fillStyle = C.gold;
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-9, -9); ctx.lineTo(-9, 9); ctx.fill(); ctx.restore();
  } else wrap(ctx, 'All three lanterns burn. The vale is yours — pearls, bells and parcels remain.', 36, 76, 356, 17, 22);
  // status, bottom-left
  panel(ctx, 18, 612, 392, 92);
  text(ctx, 'Energy', 36, 642, 16, C.ink, 'left', true);
  ctx.fillStyle = '#e3d3a8'; rr(ctx, 110, 628, 190, 16, 8); ctx.fill();
  ctx.fillStyle = s.player.stamina > 25 ? '#5e9c52' : '#c44b3a'; rr(ctx, 110, 628, 190 * s.player.stamina / 100, 16, 8); ctx.fill();
  text(ctx, `◎ ${s.player.coins} coins    ◍ ${s.player.pearls}/12 pearls    ♪ ${s.bells.filter(b => b.rung).length}/3 bells`, 36, 672, 17, C.ink, 'left', true);
  text(ctx, s.player.mode === 'cart' ? 'Sailing the cart — Shift boost · E step off' : 'On foot — WASD move · Shift run · E talk / board', 36, 696, 15, '#5d6a72');
  // clock + tide, top centre
  panel(ctx, 520, 16, 240, 58);
  const hour = 6 + s.tod * 14, hh = Math.floor(hour), mm = Math.floor((hour - hh) * 60);
  text(ctx, `☀ ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}   ~ tide ${s.tide > .62 ? 'high' : s.tide < .38 ? 'low' : 'turning'}`, 640, 52, 19, C.ink, 'center', true);
  drawMinimap(ctx, s);
  // region banner
  if (s.bannerT > 0) { const a = clamp(s.bannerT, 0, 1); ctx.globalAlpha = a;
    panel(ctx, 440, 92, 400, 64); text(ctx, s.region, 640, 134, 30, C.teal, 'center', true); ctx.globalAlpha = 1; }
  // toasts
  s.toasts.forEach((t, i) => { panel(ctx, 390, 560 - i * 52, 500, 44, 'rgba(36,49,58,.92)');
    text(ctx, t.msg, 640, 589 - i * 52, 18, '#fff6df', 'center', true); });
  // interact prompt + dialogue
  if (s.prompt && !s.dialogue) { panel(ctx, 440, 520, 400, 44); text(ctx, s.prompt, 640, 549, 18, C.ink, 'center', true); }
  if (s.dialogue) { panel(ctx, 240, 540, 800, 150);
    text(ctx, s.dialogue.who, 272, 580, 21, C.teal, 'left', true);
    wrap(ctx, s.dialogue.text, 272, 612, 736, 19, 26);
    text(ctx, 'E / click to continue', 1008, 672, 15, '#8a623f', 'right', true); }
  text(ctx, 'M map · Q quests · H help · P pause · N mute · wheel zoom · click to walk', W - 18, 706, 14, 'rgba(255,246,223,.9)', 'right', true);
}
export function drawMinimap(ctx, s) {
  const x = 1028, y = 16, w = 234, h = 162, sx = w / WORLD.w, sy = h / WORLD.h;
  panel(ctx, x - 8, y - 8, w + 16, h + 40);
  ctx.save(); rr(ctx, x, y, w, h, 10); ctx.clip();
  ctx.fillStyle = C.sea; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C.grass; rr(ctx, x + 455 * sx, y + 145 * sy, 3010 * sx, 2070 * sy, 18); ctx.fill();
  ctx.fillStyle = C.salt; rr(ctx, x + 2400 * sx, y + 1700 * sy, 980 * sx, 500 * sy, 8); ctx.fill();
  ctx.fillStyle = '#57a7c4'; ctx.beginPath(); ctx.ellipse(x + 2620 * sx, y + 1340 * sy, 520 * sx, 330 * sy, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = C.path; ctx.lineWidth = 3;
  for (const road of ROADS) { ctx.beginPath(); road.forEach(([px, py], i) => i ? ctx.lineTo(x + px * sx, y + py * sy) : ctx.moveTo(x + px * sx, y + py * sy)); ctx.stroke(); }
  if (s.objective) { ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.setLineDash([3, 5]);
    ctx.beginPath(); ctx.moveTo(x + s.player.x * sx, y + s.player.y * sy); ctx.lineTo(x + s.objective.x * sx, y + s.objective.y * sy); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(x + s.objective.x * sx, y + s.objective.y * sy, 6, 0, 6.29); ctx.fill();
    text(ctx, 'TASK', x + s.objective.x * sx, y + s.objective.y * sy - 10, 11, '#8a5a00', 'center', true); }
  for (const lm of LANDMARKS) { ctx.fillStyle = '#fff6df'; ctx.beginPath(); ctx.arc(x + lm.x * sx, y + lm.y * sy, 4, 0, 6.29); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke(); }
  ctx.fillStyle = '#c44b3a'; ctx.beginPath(); ctx.arc(x + s.player.x * sx, y + s.player.y * sy, 6, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  text(ctx, 'Saltmere Vale — M for map', x + w / 2, y + h + 26, 15, C.ink, 'center', true);
}
export function drawFullMap(ctx, s) {
  ctx.fillStyle = 'rgba(24,34,44,.72)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 90, 42, 1100, 636, '#f7ecc9');
  text(ctx, 'Map of Saltmere Vale', 640, 92, 34, C.teal, 'center', true);
  text(ctx, 'Click anywhere to set a pink waypoint · M / Esc to close', 640, 120, 17, '#8a623f', 'center');
  const x = 140, y = 140, w = 1000, h = 500, sx = w / WORLD.w, sy = h / WORLD.h;
  ctx.save(); rr(ctx, x, y, w, h, 18); ctx.clip();
  ctx.fillStyle = C.sea; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C.sand; rr(ctx, x + 400 * sx, y + 90 * sy, 3120 * sx, 2180 * sy, 50); ctx.fill();
  ctx.fillStyle = C.grass; rr(ctx, x + 455 * sx, y + 145 * sy, 3010 * sx, 2070 * sy, 44); ctx.fill();
  for (const r of REGIONS) { ctx.fillStyle = r.tint + '66'; rr(ctx, x + r.x * sx, y + r.y * sy, r.w * sx, r.h * sy, 30); ctx.fill();
    text(ctx, r.name, x + (r.x + r.w / 2) * sx, y + (r.y + 44) * sy, 16, 'rgba(36,49,58,.75)', 'center', true); }
  ctx.fillStyle = C.salt; rr(ctx, x + 2400 * sx, y + 1700 * sy, 980 * sx, 500 * sy, 20); ctx.fill();
  ctx.fillStyle = '#57a7c4'; ctx.beginPath(); ctx.ellipse(x + 2620 * sx, y + 1340 * sy, 520 * sx, 330 * sy, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = C.path; ctx.lineWidth = 7; ctx.lineJoin = 'round';
  for (const road of ROADS) { ctx.beginPath(); road.forEach(([px, py], i) => i ? ctx.lineTo(x + px * sx, y + py * sy) : ctx.moveTo(x + px * sx, y + py * sy)); ctx.stroke(); }
  if (s.objective) { ctx.strokeStyle = '#d99a26'; ctx.lineWidth = 5; ctx.setLineDash([4, 12]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + s.player.x * sx, y + s.player.y * sy); ctx.lineTo(x + s.objective.x * sx, y + s.objective.y * sy); ctx.stroke(); ctx.setLineDash([]); }
  for (const lm of LANDMARKS) { const px = x + lm.x * sx, py = y + lm.y * sy;
    ctx.fillStyle = '#fff6df'; ctx.beginPath(); ctx.arc(px, py, 13, 0, 6.29); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, lm.icon, px, py + 6, 15, C.ink, 'center', true); text(ctx, lm.name, px, py + 32, 15, C.ink, 'center', true); }
  for (const l of s.lanterns) { ctx.fillStyle = l.lit ? C.gold : '#9aa5ad'; ctx.beginPath(); ctx.arc(x + l.x * sx, y + l.y * sy, 8, 0, 6.29); ctx.fill(); }
  if (s.objective) { const px = x + s.objective.x * sx, py = y + s.objective.y * sy;
    ctx.fillStyle = '#c44b3a'; ctx.beginPath(); ctx.moveTo(px, py - 30); ctx.lineTo(px + 11, py - 8); ctx.lineTo(px - 11, py - 8); ctx.fill();
    text(ctx, 'TASK', px, py - 38, 15, '#c44b3a', 'center', true); }
  if (s.waypoint) { ctx.fillStyle = '#ef8fb5'; ctx.beginPath(); ctx.arc(x + s.waypoint.x * sx, y + s.waypoint.y * sy, 9, 0, 6.29); ctx.fill(); }
  ctx.fillStyle = '#c44b3a'; ctx.beginPath(); ctx.arc(x + s.player.x * sx, y + s.player.y * sy, 9, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); text(ctx, 'YOU', x + s.player.x * sx, y + s.player.y * sy - 16, 14, '#c44b3a', 'center', true);
  ctx.restore();
  text(ctx, s.quest ? `Current task: ${s.quest.objective}` : 'Festival complete — free-roam the vale.', 640, 668, 18, C.ink, 'center', true);
  s.mapRect = { x, y, w, h };
}
export function drawTitle(ctx, s, mouse) {
  const g = ctx.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, '#ffe3a3'); g.addColorStop(.55, '#a8cf7e'); g.addColorStop(1, '#2e7fa8');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(1080, 120, 62, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#79aa68'; ctx.beginPath(); ctx.moveTo(0, 520); ctx.quadraticCurveTo(320, 360, 640, 500); ctx.quadraticCurveTo(960, 620, 1280, 470); ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.fill();
  ctx.fillStyle = '#2e7fa8'; ctx.beginPath(); ctx.moveTo(0, 620); ctx.quadraticCurveTo(420, 560, 840, 630); ctx.quadraticCurveTo(1100, 670, 1280, 620); ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.fill();
  // little lighthouse + windmill silhouettes
  ctx.fillStyle = '#f7f2e4'; ctx.fillRect(150, 330, 44, 190); ctx.fillStyle = '#c44b3a'; ctx.fillRect(150, 380, 44, 34); ctx.fillRect(150, 448, 44, 34);
  ctx.fillStyle = '#33414d'; ctx.beginPath(); ctx.moveTo(140, 332); ctx.lineTo(172, 292); ctx.lineTo(204, 332); ctx.fill();
  ctx.fillStyle = '#e9dcc0'; ctx.beginPath(); ctx.moveTo(1040, 520); ctx.lineTo(1064, 380); ctx.lineTo(1100, 380); ctx.lineTo(1124, 520); ctx.fill();
  ctx.save(); ctx.translate(1082, 392); ctx.rotate(s.time * .5); ctx.strokeStyle = '#fff6df'; ctx.lineWidth = 9;
  for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -92); ctx.stroke(); } ctx.restore();
  panel(ctx, 290, 96, 700, 330);
  text(ctx, 'SALTMERE VALE', 640, 190, 64, C.teal, 'center', true);
  text(ctx, 'Cross a coastal vale on foot and by sail-cart.', 640, 238, 23, C.ink, 'center');
  wrap(ctx, 'Relight the three festival lanterns: fetch oil from the windmill ridge, a singing rope from Tallow Market, then wake Gullspire before dusk. Find tide-pearls, ring viewpoint bells, and mind the tidal causeway.', 370, 282, 540, 19, 27);
  text(ctx, 'WASD / arrows · Shift run · E interact · M map · mouse click to walk', 640, 402, 17, '#8a623f', 'center', true);
  button(ctx, BUTTONS.start, inside(mouse, BUTTONS.start));
  button(ctx, BUTTONS.how, inside(mouse, BUTTONS.how));
  text(ctx, 'An original open-world crossing · keyboard + mouse · sound on first click', 640, 618, 16, '#fff6df', 'center', true);
}
export function drawOverlay(ctx, s, mouse) {
  if (s.overlay === 'map') return drawFullMap(ctx, s);
  ctx.fillStyle = 'rgba(24,34,44,.66)'; ctx.fillRect(0, 0, 1280, 720);
  if (s.overlay === 'help' || s.overlay === 'pause') {
    panel(ctx, 340, 110, 600, 500);
    text(ctx, s.overlay === 'help' ? 'How to cross the vale' : 'Paused', 640, 172, 36, C.teal, 'center', true);
    const lines = ['WASD / arrow keys — walk (Shift to run, drains energy)', 'Space — dash hop', 'E or click a person — talk, fetch, light, board the sail-cart',
      'Sail-cart — WASD steer, Shift sail-boost, E step off; it floats the mere and shallows',
      'Mouse — click ground to walk there; wheel zooms; click map to set a waypoint',
      'M map · Q quest log · H help · P / Esc pause · N mute', '',
      'Deep sea and the mere need the cart; shallows slow your feet.',
      'The causeway floods at high tide. Lanterns and windows glow at dusk.'];
    lines.forEach((l, i) => text(ctx, l, 640, 224 + i * 34, 18, C.ink, 'center'));
    button(ctx, BUTTONS.resume, inside(mouse, BUTTONS.resume));
  } else if (s.overlay === 'quests') {
    panel(ctx, 300, 90, 680, 540);
    text(ctx, 'Quest Log', 640, 150, 36, C.teal, 'center', true);
    text(ctx, s.quest ? `Main: ${s.quest.title}` : 'Main: Festival of Lanterns — complete!', 360, 205, 21, C.teal, 'left', true);
    wrap(ctx, s.quest ? s.quest.objective : 'All three lanterns burn over Saltmere Vale.', 360, 236, 560, 18, 25);
    SIDE_QUESTS.forEach((q, i) => { const y = 320 + i * 92;
      const done = q.id === 'pearls' ? s.player.pearls >= 12 : q.id === 'bells' ? s.bells.every(b => b.rung) : s.parcel === 'done';
      text(ctx, `${done ? '✓' : '○'} ${q.title}`, 360, y, 20, done ? '#5e9c52' : C.ink, 'left', true);
      wrap(ctx, q.text + (q.id === 'pearls' ? ` (${s.player.pearls}/12)` : ''), 360, y + 28, 560, 16, 22, '#5d6a72'); });
    wrap(ctx, QUEST_HINT, 360, 584, 560, 15, 20, '#8a623f');
    text(ctx, 'Q / Esc to close', 640, 626, 16, '#8a623f', 'center', true);
  } else if (s.overlay === 'ending') {
    panel(ctx, 300, 90, 680, 540, 'rgba(36,49,58,.96)');
    text(ctx, '✦ The Festival of Lanterns ✦', 640, 168, 38, C.gold, 'center', true);
    wrap(ctx, 'Harbour, market and Gullspire burn together, and the whole vale answers with windows, fiddles and gull-song. You crossed Saltmere on foot and by sail, and brought the dusk home.', 380, 216, 520, 20, 29, '#fff6df');
    const mins = Math.floor(s.playSeconds / 60), secs = Math.floor(s.playSeconds % 60);
    text(ctx, `Crossing time ${mins}:${String(secs).padStart(2, '0')}   ·   Coins ${s.player.coins}`, 640, 356, 21, '#fff6df', 'center', true);
    text(ctx, `Tide-pearls ${s.player.pearls}/12   ·   Bells ${s.bells.filter(b => b.rung).length}/3   ·   Parcel ${s.parcel === 'done' ? 'delivered' : 'waiting'}`, 640, 396, 21, '#fff6df', 'center', true);
    text(ctx, 'Lantern charm earned: your route marker now glows gold.', 640, 442, 18, C.gold, 'center');
    button(ctx, BUTTONS.roam, inside(mouse, BUTTONS.roam));
  }
}
export function inside(m, b) { return m && m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h; }
