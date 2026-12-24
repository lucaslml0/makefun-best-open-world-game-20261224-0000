[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?ref=w8dfntsk)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/lucaslml0/makefun-best-open-world-game-20261224-0000/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?ref=w8dfntsk)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/lucaslml0/makefun-best-open-world-game-20261224-0000/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?ref=w8dfntsk)

# Saltmere Vale

Cross a hand-drawn coastal vale on foot and by sail-cart to relight its three festival lanterns.

Brinewick Harbour, pine highlands, Tallow Market, a windmill ridge, the mere with its sunken bell tower, salt flats and a tidal causeway form one continuous open world. Talk to named folk, follow the gold route marker through a chained festival quest, deliver Pip's parcel, find twelve tide-pearls and ring three viewpoint bells — while the day turns, the tide floods the causeway, and rain showers drift over the ridge.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no network, no libraries: plain canvas 2D and synthesised WebAudio under `game/`. `game/index.html` also opens directly in desktop Chrome.

## Controls

- **WASD / arrows** walk · **Shift** run / sail-boost · **Space** dash hop
- **E** talk, fetch, light lanterns, board / leave the sail-cart (it floats the mere)
- **Mouse** click ground to walk there, click people to talk, wheel to zoom
- **M** full map (click to set a waypoint) · **Q** quest log · **H** help · **P/Esc** pause · **N** mute

## Layout

`game/src/world.js` holds the vale's regions, landmarks, roads and folk; `quests.js` the task chain; `render.js` paints the world; `hud.js` the tracker, minimap and parchment map; `audio.js` synthesises gulls, waves and chimes; `shots.js` stages deterministic screenshots (`?shot=harbour|map|crossing|lantern&seed=1`); `main.js` runs movement, collisions, the tide and the day.

Screenshots in `screenshots/` are staged with `?shot=harbour|map|crossing|lantern&seed=1` (see `shots.json`); `?seed=` reseeds the vale's trees, rocks and flowers.

Built for make.fun: https://make.fun/bounty/best-open-world-game-20261224-0000?ref=w8dfntsk
