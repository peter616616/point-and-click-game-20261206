// Grey Gull Light — game state and inventory.
// Freshly written for the best-point-and-click-game-20261206-2000 bounty.

export const ITEMS = {
  rope: { name: 'Rope Coil', blurb: 'A sturdy coil of rope, still smelling of salt.' },
  key: { name: 'Brass Key', blurb: 'A small brass key, green at the edges.' },
  note: { name: 'Torn Note', blurb: 'A scrap in the keeper’s hand: "the lock turns on 482".' },
  fish: { name: 'Smoked Fish', blurb: 'Wrapped in oilcloth. The gull will want this.' },
  matches: { name: 'Matches', blurb: 'A damp box, but the heads are dry.' },
  candle: { name: 'Candle', blurb: 'A stub of tallow candle.' },
  litCandle: { name: 'Lit Candle', blurb: 'A small, brave flame.' },
  oilcan: { name: 'Oil Can', blurb: 'Heavy with lamp oil.' },
  shard: { name: 'Lens Shard', blurb: 'A curved piece of the great lens, cold as glass.' },
};

export function freshState() {
  return {
    scene: 'dock',
    inv: [],
    shards: 0,
    flags: {},
    prisms: [null, null, null],
    crank: 0,
    oil: false,
    lensFitted: false,
    ended: false,
    dialogue: null, // { speaker, text }
    overlay: null, // 'lock' | 'prisms' | null
    lockDigits: [0, 0, 0],
    selected: null, // inventory item id selected for use
    hintCount: 0,
    moves: 0,
  };
}

export function hasItem(s, id) {
  return s.inv.includes(id);
}

export function addItem(s, id) {
  if (!s.inv.includes(id)) s.inv.push(id);
}

export function removeItem(s, id) {
  s.inv = s.inv.filter((x) => x !== id);
}

export function flag(s, k) {
  return !!s.flags[k];
}

export function setFlag(s, k, v = true) {
  s.flags[k] = v;
}

export function say(s, speaker, text) {
  s.dialogue = { speaker, text };
}

export function clearDialogue(s) {
  s.dialogue = null;
}

// The current objective, in story order. Drives the objective bar and hints.
export function objective(s) {
  if (s.ended) return 'The light is back. The ships are safe.';
  if (!flag(s, 'prismsSolved')) {
    if (s.lensFitted) return 'Set the three prisms: gull, sea, shore.';
    if (s.shards >= 3) return 'Fit the three lens shards into the great lens.';
    if (s.oil) return 'Find the last lens shard. Candlelight shows what dark hides.';
    if (flag(s, 'stairsOpen')) return 'Fill the oil tank in the lamp room.';
    if (s.crank >= 3) return 'Climb the stairs to the lamp room.';
    if (flag(s, 'hasOil')) return 'Wind the crank three times to raise the weights.';
    if (hasItem(s, 'oilcan')) return 'Carry the oil to the tower.';
    if (flag(s, 'cupboardOpen')) return 'Take the oil can from the cupboard.';
    if (hasItem(s, 'key')) return 'Unlock the cupboard in the cottage.';
    if (flag(s, 'fishFed')) return 'Take the shard the gull left behind.';
    if (hasItem(s, 'fish')) return 'The gull at the dock is hungry. Feed it.';
    if (flag(s, 'drawerOpen')) return 'Read the note, then look for the cupboard key.';
    if (hasItem(s, 'note')) return 'The desk drawer is locked. The note knows the code.';
    if (hasItem(s, 'rope')) return 'Something glints in the crack between the dock planks.';
    return 'Find a way to reach what glints in the dock planks.';
  }
  return 'Pull the lever. Light the lamp.';
}

export function hint(s) {
  const steps = [
    'The crate on the dock holds a rope coil. Take it.',
    'Use the rope on the crack in the dock planks to fish out the brass key.',
    'In the cottage, take the torn note from the desk. It knows the drawer code.',
    'Open the desk drawer with the code from the note: 482.',
    'The pantry holds smoked fish. The gull at the dock loves smoked fish.',
    'Feed the fish to the gull. It will trade you a lens shard.',
    'Unlock the cupboard with the brass key and take the oil can.',
    'Light the candle with the matches, then look at the tower floorboards.',
    'Wind the crank three times. The weights rise and the stairs unlock.',
    'Fill the oil tank, fit the three shards, then set the prisms: gull, sea, shore.',
  ];
  let idx = 0;
  if (hasItem(s, 'rope')) idx = 1;
  if (hasItem(s, 'key')) idx = 2;
  if (hasItem(s, 'note')) idx = 3;
  if (flag(s, 'drawerOpen')) idx = 4;
  if (hasItem(s, 'fish')) idx = 5;
  if (flag(s, 'fishFed')) idx = 6;
  if (flag(s, 'cupboardOpen')) idx = 7;
  if (hasItem(s, 'litCandle')) idx = 8;
  if (s.crank >= 3) idx = 9;
  if (s.lensFitted) idx = 9;
  return steps[idx];
}
