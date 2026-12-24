// The festival chain and the vale's side errands. Each step names where
// the route marker should point and what pressing E there will do.
export const MAIN_QUEST = [
  { title:'The Three Sleeping Lanterns', objective:'Talk to Mara Venn at Brinewick Harbour', x:850, y:1640, npc:'mara',
    say:'Mara: "Oil from the windmill, rope from the market, then light all three. The vale is yours to cross."', reward:10 },
  { title:'Oil from the Ridge', objective:'Fetch lamp oil from Old Fenwick Windmill', x:2720, y:560, item:'Lamp oil',
    say:'Tomas hands you a flask of golden lamp oil. It smells of pine and patience.', reward:15 },
  { title:'A Rope That Sings', objective:'Collect the bell rope from Sella at Tallow Market', x:1970, y:1200, npc:'sella', item:'Bell rope',
    say:'Sella: "There. Now wake the harbour, market and Gullspire lanterns before dusk."', reward:15 },
  { title:'Wake the Harbour Lantern', objective:'Light the Harbour Lantern (E)', x:820, y:1580, lantern:'harbour',
    say:'The harbour lantern blooms amber. Gulls applaud in their own way.', reward:20 },
  { title:'Wake the Market Lantern', objective:'Light the Market Lantern (E)', x:1850, y:1170, lantern:'market',
    say:'Market stalls glow; someone starts tuning a fiddle.', reward:20 },
  { title:'Wake Gullspire', objective:'Climb to Gullspire Lighthouse and light its lantern (E)', x:330, y:840, lantern:'lighthouse',
    say:'Gullspire throws a warm beam across the mere. The festival can begin!', reward:40 },
];
// Hints the quest log can whisper when a crossing feels long.
export const QUEST_HINT = 'The sail-cart floats: board it at the harbour to cross the mere and the shallows far faster than feet.';
export const SIDE_QUESTS = [
  { id:'parcel', title:'Pip\'s Parcel', text:'Carry Pip\'s parcel from Tallow Market to the windmill, then bring the receipt back.' },
  { id:'pearls', title:'Twelve Tide-Pearls', text:'Find 12 lost tide-pearls scattered where gulls argue (shores, ridge and flats).' },
  { id:'bells', title:'Viewpoint Bells', text:'Ring the bells at Pinewatch, the Ridge and the Salt Flats.' },
];
