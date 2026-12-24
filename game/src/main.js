// Saltmere Vale — game state, movement, interactions and the main loop.
// One continuous vale, crossed on foot or by sail-cart, with a chained
// festival quest, side errands, a tide and a turning day.
import { WORLD, ZOOM, clamp, dist } from './config.js';
import { NPC_DEFS, PEARLS, BELLS, LANTERNS, BUILDINGS, scatter, regionAt, inMere, inSea, onCauseway } from './world.js';
import { MAIN_QUEST } from './quests.js';
import { drawWorld } from './render.js';
import { drawHud, drawTitle, drawOverlay, BUTTONS, inside } from './hud.js';
import { ValeAudio } from './audio.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const audio = new ValeAudio();

const s = {
  screen: 'title', overlay: null, frozen: false, time: 0, playSeconds: 0,
  tod: .3, tide: .4, rain: 0, region: 'Brinewick Harbour', bannerT: 0,
  player: { x: 880, y: 1700, walk: 0, stamina: 100, coins: 0, pearls: 0, mode: 'foot', dash: 0 },
  cart: { x: 980, y: 1780, angle: -.2 },
  cam: { x: 0, y: 0, zoom: 1 },
  npcs: NPC_DEFS.map((n, i) => ({ ...n, homeX: n.x, homeY: n.y, walk: i, ph: i * 1.7 })),
  pearls: PEARLS.map(p => ({ ...p })), bells: BELLS.map(b => ({ ...b })),
  lanterns: LANTERNS.map(l => ({ ...l })), props: scatter(seed),
  questStage: 0, quest: null, objective: null, parcel: 'none',
  waypoint: null, clickTarget: null, dialogue: null, prompt: '', toasts: [], mapRect: null,
  toast(msg) { this.toasts.unshift({ msg, t: 4.2 }); this.toasts = this.toasts.slice(0, 3); },
  syncQuest() {
    this.quest = MAIN_QUEST[this.questStage] || null;
    this.objective = this.quest ? { x: this.quest.x, y: this.quest.y } : null;
  },
};
s.syncQuest();
const keys = new Set(); const mouse = { x: 0, y: 0 };
let lastRegion = s.region, stepAcc = 0, gullAcc = 0;

function blocked(p, mode) {
  if (p.x < 90 || p.y < 70 || p.x > WORLD.w - 60 || p.y > WORLD.h - 60) return true;
  if (mode === 'foot') {
    if (inSea(p) && !onCauseway(p)) return true;
    if (inMere(p)) { const dx = (p.x - 2620) / 440, dy = (p.y - 1340) / 262; if (dx * dx + dy * dy < 1) return true; }
    for (const b of BUILDINGS) if (Math.abs(p.x - b.x) < b.w / 2 + 8 && Math.abs(p.y - b.y) < b.h / 2 + 14 && p.y > b.y - b.h / 2) return true;
  }
  return false;
}
function slowWater(p) { return inMere(p) || (inSea(p) && onCauseway(p) && s.tide > .62); }
function nearestInteract() {
  const p = s.player, q = s.quest;
  if (p.mode === 'cart') return { label: 'E — step off the sail-cart', act: disembark };
  if (q && dist(p, q) < 105) return { label: `E — ${q.objective.replace(/ \(E\)$/, '')}`, act: advanceQuest };
  for (const b of s.bells) if (!b.rung && dist(p, b) < 80) return { label: `E — ring the ${b.name}`, act: () => ringBell(b) };
  if (dist(p, s.cart) < 95) return { label: 'E — board the sail-cart (it floats!)', act: board };
  for (const n of s.npcs) if (dist(p, n) < 85) return { label: `E — talk to ${n.name}, ${n.role}`, act: () => talk(n) };
  return null;
}
function board() { s.player.mode = 'cart'; audio.creak(); s.toast('Aboard the sail-cart — WASD steer, Shift sail-boost'); }
function disembark() {
  const spots = [{ x: s.cart.x + 62, y: s.cart.y + 30 }, { x: s.cart.x - 62, y: s.cart.y + 30 }, { x: s.cart.x, y: s.cart.y + 76 }];
  const spot = spots.find(p => !blocked(p, 'foot'));
  if (!spot) { s.toast('Deep water here — sail to shore before stepping off.'); audio.splash(); return; }
  s.player.mode = 'foot'; s.player.x = spot.x; s.player.y = spot.y;
  audio.splash(); s.toast('Stepped off onto solid vale.');
}
function talk(n) {
  audio.blip();
  if (n.id === 'pip') {
    if (s.parcel === 'none') { s.parcel = 'carry'; s.dialogue = { who: 'Pip Alder', text: 'Take this parcel to Tomas at the windmill, then bring me his receipt. Mind the ridge path!' }; return; }
    if (s.parcel === 'receipt') { s.parcel = 'done'; s.player.coins += 30; audio.chime(); s.toast('Parcel delivered ✓ +30 coins'); s.dialogue = { who: 'Pip Alder', text: 'Receipt received! The vale runs on legs like yours.' }; return; }
  }
  if (n.id === 'tomas' && s.parcel === 'carry') {
    s.parcel = 'receipt'; s.dialogue = { who: 'Tomas Fenwick', text: 'Parcel received. Here is Pip\'s receipt — and mind the sail-cart on the ridge road.' }; return;
  }
  s.dialogue = { who: `${n.name} · ${n.role}`, text: n.lines[Math.floor(s.time / 7 + n.ph) % n.lines.length] };
}
function ringBell(b) {
  b.rung = true; audio.bell(); s.player.coins += 12;
  const n = s.bells.filter(x => x.rung).length;
  s.toast(`♪ ${b.name} rings over the vale (${n}/3) +12 coins`);
  if (n === 3) { audio.chime(); s.toast('All viewpoint bells rung — the valley answers!'); }
}
function advanceQuest() {
  const q = s.quest; if (!q) return;
  if (q.lantern) { const l = s.lanterns.find(x => x.id === q.lantern); if (l) l.lit = true; }
  s.player.coins += q.reward; audio.chime();
  s.dialogue = { who: q.title, text: q.say };
  s.questStage++; s.syncQuest();
  s.toast(`Task complete ✓ +${q.reward} coins`);
  if (!s.quest) { s.overlay = 'ending'; s.tod = Math.max(s.tod, .82); audio.festival(); }
}
function update(dt) {
  s.time += dt;
  if (s.screen !== 'play' || s.overlay || s.frozen) return;
  s.playSeconds += dt;
  s.tod = (s.tod + dt / 420) % 1;                    // a full day in seven minutes
  s.tide = .5 + Math.sin(s.time / 55) * .5;          // tide turns about every minute
  s.rain = Math.max(0, Math.sin(s.time / 47) - .82) * 4;
  s.toasts.forEach(t => t.t -= dt); s.toasts = s.toasts.filter(t => t.t > 0);
  s.bannerT = Math.max(0, s.bannerT - dt * .5);
  for (const n of s.npcs) { // gentle wander around home
    const tx = n.homeX + Math.sin(s.time * .16 + n.ph) * 70, ty = n.homeY + Math.cos(s.time * .13 + n.ph) * 46;
    const d = Math.hypot(tx - n.x, ty - n.y);
    if (d > 4) { n.x += (tx - n.x) / d * 26 * dt; n.y += (ty - n.y) / d * 26 * dt; n.walk += dt * 6; }
  }
  if (s.dialogue) return;
  const p = s.player;
  let mx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  let my = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
  if (!mx && !my && s.clickTarget) {
    const d = dist(p, s.clickTarget);
    if (d < 14) s.clickTarget = null; else { mx = (s.clickTarget.x - p.x) / d; my = (s.clickTarget.y - p.y) / d; }
  }
  const moving = !!(mx || my), len = Math.hypot(mx, my) || 1; mx /= len; my /= len;
  const run = keys.has('shift') && p.stamina > 2;
  if (p.dash > 0) p.dash -= dt;
  if (moving) {
    let speed = p.mode === 'cart' ? (run ? 430 : 285) : (run ? 305 : 185);
    if (p.mode === 'foot' && slowWater(p)) speed *= .48;
    if (p.dash > 0) speed *= 1.9;
    const nx = p.x + mx * speed * dt, ny = p.y + my * speed * dt;
    if (!blocked({ x: nx, y: p.y }, p.mode)) p.x = nx;
    if (!blocked({ x: p.x, y: ny }, p.mode)) p.y = ny;
    p.walk += dt * (run ? 13 : 9);
    if (p.mode === 'cart') { s.cart.x = p.x; s.cart.y = p.y; s.cart.angle = Math.atan2(my, mx) + Math.PI / 2; }
    p.stamina = clamp(p.stamina + (run ? -17 : 7) * dt, 0, 100);
    stepAcc += dt * speed;
    if (stepAcc > 95) { stepAcc = 0; if (p.mode === 'cart') audio.creak(); else if (slowWater(p)) audio.splash(); else audio.footstep(); }
  } else p.stamina = clamp(p.stamina + 13 * dt, 0, 100);
  gullAcc += dt; if (gullAcc > 9) { gullAcc = 0; audio.gull(); }
  for (const pearl of s.pearls) if (!pearl.taken && dist(p, pearl) < 42) {
    pearl.taken = true; p.pearls++; p.coins += 8; audio.pickup();
    s.toast(`◍ Tide-pearl found (${p.pearls}/12) +8 coins`);
    if (p.pearls === 12) { audio.chime(); s.toast('All twelve tide-pearls! Noor will be astonished.'); }
  }
  const region = regionAt(p);
  if (region !== lastRegion) { lastRegion = region; s.region = region; s.bannerT = 1.6; }
  const near = nearestInteract(); s.prompt = near ? near.label : '';
}
function camera() {
  const vw = canvas.width / s.cam.zoom, vh = canvas.height / s.cam.zoom;
  s.cam.x = clamp(s.player.x - vw / 2, 0, Math.max(0, WORLD.w - vw));
  s.cam.y = clamp(s.player.y - vh / 2, 0, Math.max(0, WORLD.h - vh));
  if (vw >= WORLD.w) s.cam.x = (WORLD.w - vw) / 2;
  if (vh >= WORLD.h) s.cam.y = (WORLD.h - vh) / 2;
}
function draw() {
  camera();
  if (s.screen === 'title') { drawTitle(ctx, s, mouse); return; }
  drawWorld(ctx, s); drawHud(ctx, s);
  if (s.overlay) drawOverlay(ctx, s, mouse);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  update(dt); draw(); requestAnimationFrame(frame);
}
function interact() {
  audio.wake();
  if (s.dialogue) { s.dialogue = null; return; }
  const near = nearestInteract(); if (near) near.act();
}
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); keys.add(k); audio.wake();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (s.screen === 'title') { if (k === 'enter' || k === ' ') start(); if (k === 'h') { start(); s.overlay = 'help'; } return; }
  if (k === 'e') interact();
  else if (k === ' ') { if (s.player.stamina > 12) { s.player.dash = .28; s.player.stamina -= 10; audio.splash(); } }
  else if (k === 'm') s.overlay = s.overlay === 'map' ? null : 'map';
  else if (k === 'q') s.overlay = s.overlay === 'quests' ? null : 'quests';
  else if (k === 'h') s.overlay = s.overlay === 'help' ? null : 'help';
  else if (k === 'p' || k === 'escape') s.overlay = s.overlay ? null : 'pause';
  else if (k === 'n') s.toast(audio.toggle() ? 'Sound muted (N)' : 'Sound on (N)');
  else if (k === '+' || k === '=') s.cam.zoom = clamp(s.cam.zoom * 1.12, ZOOM.min, ZOOM.max);
  else if (k === '-') s.cam.zoom = clamp(s.cam.zoom / 1.12, ZOOM.min, ZOOM.max);
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
function start() { s.screen = 'play'; s.bannerT = 1.6; audio.wake(); s.toast('Talk to Mara at the harbour — follow the gold route'); }
canvas.addEventListener('mousemove', e => { const r = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * 1280 / r.width; mouse.y = (e.clientY - r.top) * 720 / r.height; });
canvas.addEventListener('wheel', e => { e.preventDefault(); s.cam.zoom = clamp(s.cam.zoom * (e.deltaY < 0 ? 1.1 : .9), ZOOM.min, ZOOM.max); }, { passive: false });
canvas.addEventListener('click', () => {
  audio.wake();
  if (s.screen === 'title') { if (inside(mouse, BUTTONS.start)) start(); else if (inside(mouse, BUTTONS.how)) { start(); s.overlay = 'help'; } return; }
  if (s.overlay === 'map' && s.mapRect) {
    const r = s.mapRect;
    if (mouse.x > r.x && mouse.x < r.x + r.w && mouse.y > r.y && mouse.y < r.y + r.h) {
      s.waypoint = { x: (mouse.x - r.x) / r.w * WORLD.w, y: (mouse.y - r.y) / r.h * WORLD.h };
      s.clickTarget = { ...s.waypoint }; s.toast('Waypoint set — click again on the ground to walk');
    }
    s.overlay = null; return;
  }
  if (s.overlay === 'ending') { if (inside(mouse, BUTTONS.roam)) s.overlay = null; return; }
  if (s.overlay) { if (inside(mouse, BUTTONS.resume)) s.overlay = null; return; }
  if (s.dialogue) { s.dialogue = null; return; }
  const wx = s.cam.x + mouse.x / s.cam.zoom, wy = s.cam.y + mouse.y / s.cam.zoom;
  for (const n of s.npcs) if (Math.hypot(wx - n.x, wy - n.y) < 55 && dist(s.player, n) < 130) { talk(n); return; }
  if (Math.hypot(wx - s.cart.x, wy - s.cart.y) < 70 && dist(s.player, s.cart) < 130) { interact(); return; }
  s.clickTarget = { x: wx, y: wy }; s.waypoint = { x: wx, y: wy };
});
const shot = params.get('shot');
if (shot) applyShot(s, shot);
// hooks for headless play-tests (also handy in the console)
window.__saltmere = { s, start, interact, advanceQuest, talk, ringBell, board, disembark,
  teleport(x, y) { s.player.x = x; s.player.y = y; if (s.player.mode === 'cart') { s.cart.x = x; s.cart.y = y; } },
  press(k) { dispatchEvent(new KeyboardEvent('keydown', { key: k })); },
  release(k) { dispatchEvent(new KeyboardEvent('keyup', { key: k })); } };
requestAnimationFrame(frame);
