// Grey Gull Light — scene definitions: hotspots, exits and labels.
// Coordinates are in the 1280x800 canvas space; the scene area runs y 54..640
// (top bar above, dialogue box and inventory strip below). Hotspots are circles.

export const SCENES = {
  dock: {
    name: 'The Dock',
    tagline: 'Grey water, grey sky, and one dark lighthouse.',
    hotspots: [
      { id: 'crate', x: 180, y: 560, r: 52, label: 'Crate', act: 'take-rope' },
      { id: 'crack', x: 640, y: 600, r: 44, label: 'Crack in the planks', act: 'fish-key' },
      { id: 'gull', x: 1010, y: 420, r: 56, label: 'The gull', act: 'gull' },
      { id: 'sea', x: 1180, y: 180, r: 60, label: 'The sea', act: 'look-sea' },
      { id: 'to-cottage', x: 90, y: 300, r: 54, label: 'Keeper’s cottage', act: 'go-cottage' },
      { id: 'to-tower', x: 1190, y: 560, r: 54, label: 'Tower foot', act: 'go-tower' },
    ],
  },
  cottage: {
    name: 'Keeper’s Cottage',
    tagline: 'Warmth, woodsmoke, and a keeper who forgets where he puts things.',
    hotspots: [
      { id: 'desk-note', x: 330, y: 440, r: 48, label: 'Torn note', act: 'take-note' },
      { id: 'drawer', x: 470, y: 520, r: 48, label: 'Desk drawer', act: 'drawer' },
      { id: 'pantry', x: 820, y: 410, r: 50, label: 'Pantry', act: 'take-fish' },
      { id: 'cupboard', x: 1050, y: 400, r: 54, label: 'Cupboard', act: 'cupboard' },
      { id: 'matches', x: 620, y: 580, r: 42, label: 'Matches', act: 'take-matches' },
      { id: 'ansel', x: 180, y: 450, r: 58, label: 'Keeper Ansel', act: 'talk-ansel' },
      { id: 'to-dock', x: 90, y: 600, r: 50, label: 'Back to the dock', act: 'go-dock' },
      { id: 'to-tower', x: 1190, y: 600, r: 50, label: 'Tower foot', act: 'go-tower' },
    ],
  },
  tower: {
    name: 'Tower Foot',
    tagline: 'Cold stone, a crank, and stairs that climb into the dark.',
    hotspots: [
      { id: 'candle', x: 300, y: 520, r: 46, label: 'Candle', act: 'take-candle' },
      { id: 'floorboard', x: 640, y: 600, r: 48, label: 'Loose floorboard', act: 'floorboard' },
      { id: 'crank', x: 950, y: 460, r: 56, label: 'Crank', act: 'crank' },
      { id: 'stairs', x: 1180, y: 330, r: 60, label: 'Stairs to the lamp room', act: 'stairs' },
      { id: 'to-cottage', x: 90, y: 600, r: 50, label: 'Back to the cottage', act: 'go-cottage' },
    ],
  },
  lamp: {
    name: 'The Lamp Room',
    tagline: 'Glass, brass, and the great dark lens waiting for its light.',
    hotspots: [
      { id: 'tank', x: 260, y: 560, r: 54, label: 'Oil tank', act: 'tank' },
      { id: 'lens', x: 640, y: 330, r: 78, label: 'The great lens', act: 'lens' },
      { id: 'prisms', x: 1000, y: 420, r: 56, label: 'Prism dials', act: 'prisms' },
      { id: 'lever', x: 1150, y: 560, r: 52, label: 'Lever', act: 'lever' },
      { id: 'logbook', x: 430, y: 600, r: 46, label: 'Logbook', act: 'logbook' },
      { id: 'to-tower', x: 90, y: 600, r: 50, label: 'Down to the tower foot', act: 'go-tower' },
    ],
  },
};

export function sceneHotspots(sceneId) {
  return SCENES[sceneId].hotspots;
}
