// Deterministic staged scenes for screenshots (?shot=harbour|map|crossing|lantern).
// Each one puts the real game into a truthful state and freezes it there.
export function applyShot(s, name) {
  s.screen = 'play'; s.overlay = null; s.dialogue = null; s.frozen = true;
  if (name === 'harbour') {
    s.cam.zoom = .62; // wide enough to hold harbour, cart and Gullspire in one frame
    s.player.x = 900; s.player.y = 1150; s.cart.x = 1040; s.cart.y = 1280; s.cart.angle = -.25;
    s.questStage = 0; s.tod = .34; s.region = 'Brinewick Harbour'; s.bannerT = 1;
    s.toast('Mara: "Wake the three lanterns before festival dusk."');
  } else if (name === 'map') {
    s.player.x = 1500; s.player.y = 1330; s.questStage = 1; s.tod = .42; s.overlay = 'map';
    s.waypoint = { x: 2720, y: 560 };
  } else if (name === 'crossing') {
    s.cam.zoom = .7;
    s.player.mode = 'cart'; s.player.x = 2450; s.player.y = 820; s.cart.x = 2450; s.cart.y = 820; s.cart.angle = -.5;
    s.questStage = 1; s.tod = .48; s.region = 'Windmill Ridge'; s.bannerT = 1;
    s.toast('Sail-cart crossing — windmill ridge ahead');
  } else if (name === 'lantern') {
    s.cam.zoom = .8;
    s.player.x = 620; s.player.y = 900; s.cart.x = 730; s.cart.y = 1030; s.cart.angle = .4;
    s.questStage = 6; s.lanterns.forEach(l => l.lit = true); s.tod = .92; s.region = 'Lighthouse Point'; s.bannerT = 1;
    s.player.coins = 120; s.player.pearls = 7; s.toast('✦ Gullspire lit — festival task complete!');
  }
  s.syncQuest();
}
