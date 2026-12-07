// Grey Gull Light — puzzle logic: every hotspot action, item use and combination.
// Written fresh for this entry. Returns nothing; mutates state and speaks through say().

import { addItem, removeItem, hasItem, flag, setFlag, say } from './state.js';
import { anselLine, GULL_LINES, WREN_LINES } from './dialogue.js';

export function goTo(s, sceneId) {
  s.scene = sceneId;
  s.selected = null;
  s.overlay = null;
  s.dialogue = null;
  s.moves++;
}

export function handleAction(s, act) {
  s.moves++;
  switch (act) {
    case 'go-dock': goTo(s, 'dock'); break;
    case 'go-cottage': goTo(s, 'cottage'); break;
    case 'go-tower': goTo(s, 'tower'); break;

    case 'take-rope':
      if (hasItem(s, 'rope') || flag(s, 'ropeTaken')) {
        say(s, 'Wren', 'The crate is empty now, just straw and salt.');
      } else {
        addItem(s, 'rope');
        setFlag(s, 'ropeTaken');
        say(s, 'Wren', 'A rope coil! Something fell between the planks — I can fish it out.');
      }
      break;

    case 'fish-key':
      if (flag(s, 'keyTaken')) {
        say(s, 'Wren', 'Nothing left down there but the sea.');
      } else if (hasItem(s, 'rope')) {
        addItem(s, 'key');
        setFlag(s, 'keyTaken');
        say(s, 'Wren', 'Got it — a brass key! It looks like it opens a cupboard.');
      } else {
        say(s, 'Wren', 'Something glints down in the crack, too deep to reach by hand. I need a rope.');
      }
      break;

    case 'gull':
      if (flag(s, 'fishFed')) {
        if (flag(s, 'shard2Taken')) say(s, 'Gull', GULL_LINES[0]);
        else {
          addItem(s, 'shard');
          s.shards++;
          setFlag(s, 'shard2Taken');
          say(s, 'Wren', 'A lens shard! The gull left it where the fish was. That makes ' + s.shards + ' of 3.');
        }
      } else if (hasItem(s, 'fish')) {
        removeItem(s, 'fish');
        setFlag(s, 'fishFed');
        say(s, 'Gull', GULL_LINES[2]);
      } else {
        say(s, 'Gull', GULL_LINES[1]);
      }
      break;

    case 'look-sea':
      say(s, 'Wren', WREN_LINES.sea);
      break;

    case 'take-note':
      if (hasItem(s, 'note') || flag(s, 'noteTaken')) {
        say(s, 'Wren', 'Just dust on the desk now.');
      } else {
        addItem(s, 'note');
        setFlag(s, 'noteTaken');
        say(s, 'Wren', 'A torn note in Ansel’s hand: "the lock turns on 482". The desk drawer!');
      }
      break;

    case 'drawer':
      if (flag(s, 'drawerOpen')) {
        say(s, 'Wren', 'The drawer is open. A lens shard was inside — I already took it.');
      } else if (hasItem(s, 'note')) {
        s.overlay = 'lock';
        say(s, 'Wren', 'A three-digit lock. The note said 482. Turn the dials.');
      } else {
        say(s, 'Wren', 'Locked. Three digits. Someone wrote the code down somewhere...');
      }
      break;

    case 'take-fish':
      if (hasItem(s, 'fish') || flag(s, 'fishTaken')) {
        say(s, 'Wren', 'The pantry is down to jars of pickles.');
      } else {
        addItem(s, 'fish');
        setFlag(s, 'fishTaken');
        say(s, 'Wren', 'Smoked fish, wrapped in oilcloth. The gull at the dock will love this.');
      }
      break;

    case 'cupboard':
      if (flag(s, 'cupboardOpen')) {
        say(s, 'Wren', 'The cupboard stands open. The oil can is already in my pack.');
      } else if (hasItem(s, 'key')) {
        setFlag(s, 'cupboardOpen');
        setFlag(s, 'hasOil');
        addItem(s, 'oilcan');
        say(s, 'Wren', 'The key turns! Inside: an oil can, heavy and full.');
      } else {
        say(s, 'Wren', 'Locked tight. The key must be somewhere — maybe out on the dock.');
      }
      break;

    case 'take-matches':
      if (hasItem(s, 'matches') || flag(s, 'matchesTaken')) {
        say(s, 'Wren', 'Just an empty matchbox now.');
      } else {
        addItem(s, 'matches');
        setFlag(s, 'matchesTaken');
        say(s, 'Wren', 'Matches. The tower is dark — a candle would help.');
      }
      break;

    case 'talk-ansel':
      say(s, 'Ansel', anselLine(s).replace(/^Ansel: /, ''));
      break;

    case 'take-candle':
      if (hasItem(s, 'candle') || hasItem(s, 'litCandle') || flag(s, 'candleTaken')) {
        say(s, 'Wren', 'No more candles on the shelf.');
      } else {
        addItem(s, 'candle');
        setFlag(s, 'candleTaken');
        say(s, 'Wren', 'A stub of candle. If I had matches, I could light it.');
      }
      break;

    case 'floorboard':
      if (flag(s, 'shard3Taken')) {
        say(s, 'Wren', 'The floorboard is open. Nothing else under it.');
      } else if (hasItem(s, 'litCandle')) {
        addItem(s, 'shard');
        s.shards++;
        setFlag(s, 'shard3Taken');
        say(s, 'Wren', 'By candlelight, something glints under the loose floorboard — a lens shard! That makes ' + s.shards + ' of 3.');
      } else {
        say(s, 'Wren', 'A loose floorboard, but it is too dark under here to see. I need light.');
      }
      break;

    case 'crank':
      if (s.crank >= 3) {
        say(s, 'Wren', 'The weights are already up. The stairs are unlocked.');
      } else {
        s.crank++;
        if (s.crank >= 3) {
          setFlag(s, 'stairsOpen');
          say(s, 'Wren', 'Clunk... clunk... CLUNK. The weights rise and the stair bolt slides open!');
        } else {
          say(s, 'Wren', 'The crank turns, heavy. The weights rise a little. (' + s.crank + '/3)');
        }
      }
      break;

    case 'stairs':
      if (flag(s, 'stairsOpen')) goTo(s, 'lamp');
      else say(s, 'Wren', 'The stairs are bolted. The crank by the wall must raise the weights first.');
      break;

    case 'tank':
      if (s.oil) {
        say(s, 'Wren', 'The tank is full of oil. Good.');
      } else if (hasItem(s, 'oilcan')) {
        removeItem(s, 'oilcan');
        s.oil = true;
        say(s, 'Wren', 'Glug, glug... the tank is full. Now the lens.');
      } else {
        say(s, 'Wren', 'The oil tank is empty. The oil can is in the cottage cupboard.');
      }
      break;

    case 'lens':
      if (s.lensFitted) {
        say(s, 'Wren', WREN_LINES.lensDone);
      } else if (s.shards >= 3) {
        s.lensFitted = true;
        removeItem(s, 'shard');
        say(s, 'Wren', 'The three shards click into the frame. The lens is whole again!');
      } else {
        say(s, 'Wren', 'The great lens is cracked — ' + (3 - s.shards) + ' shard' + (3 - s.shards === 1 ? '' : 's') + ' still missing.');
      }
      break;

    case 'prisms':
      if (flag(s, 'prismsSolved')) {
        say(s, 'Wren', 'The prisms are set: gull, sea, shore. Pull the lever.');
      } else if (!s.lensFitted) {
        say(s, 'Wren', 'The prism dials are jammed. The lens must be whole first.');
      } else {
        s.overlay = 'prisms';
        say(s, 'Wren', 'Three dials. The logbook rhyme: face the gull, face the sea, face the shore.');
      }
      break;

    case 'lever':
      if (s.ended) break;
      if (!s.oil) say(s, 'Wren', 'The lever will not budge. The tank is empty — no oil, no light.');
      else if (!s.lensFitted) say(s, 'Wren', 'The lever is locked. The lens is still broken.');
      else if (!flag(s, 'prismsSolved')) say(s, 'Wren', 'The lever is locked. Set the prisms first: gull, sea, shore.');
      else {
        s.ended = true;
        say(s, 'Wren', WREN_LINES.ending);
      }
      break;

    case 'logbook':
      say(s, 'Wren', WREN_LINES.logbook);
      break;

    default:
      say(s, 'Wren', 'Nothing happens.');
  }
}

// Using a selected inventory item on a hotspot.
export function useItemOn(s, itemId, hotspot) {
  if (itemId === 'rope' && hotspot.act === 'fish-key') return handleAction(s, 'fish-key');
  if (itemId === 'key' && hotspot.act === 'cupboard') return handleAction(s, 'cupboard');
  if (itemId === 'fish' && hotspot.act === 'gull') return handleAction(s, 'gull');
  if (itemId === 'oilcan' && hotspot.act === 'tank') return handleAction(s, 'tank');
  say(s, 'Wren', 'That does not work here.');
}

// Combining two inventory items.
export function combineItems(s, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'candle+matches') {
    removeItem(s, 'candle');
    removeItem(s, 'matches');
    addItem(s, 'litCandle');
    say(s, 'Wren', 'The candle catches. A small, brave flame.');
    return true;
  }
  say(s, 'Wren', 'Those two do not go together.');
  return false;
}

// The desk lock overlay: set a dial, or confirm the code.
export function lockDial(s, idx) {
  s.lockDigits[idx] = (s.lockDigits[idx] + 1) % 10;
}

export function lockConfirm(s) {
  if (s.lockDigits.join('') === '482') {
    s.overlay = null;
    setFlag(s, 'drawerOpen');
    addItem(s, 'shard');
    s.shards++;
    say(s, 'Wren', 'Click! Inside the drawer: a lens shard! That makes ' + s.shards + ' of 3.');
    return true;
  }
  say(s, 'Wren', 'The lock rattles. Wrong code.');
  return false;
}

// The prism overlay: cycle a dial, or confirm the setting.
export const PRISM_DIRS = ['N', 'E', 'S', 'W'];

export function prismDial(s, idx) {
  const cur = s.prisms[idx];
  const next = cur === null ? 'N' : PRISM_DIRS[(PRISM_DIRS.indexOf(cur) + 1) % 4];
  s.prisms[idx] = next;
}

export function prismConfirm(s) {
  if (s.prisms[0] === 'E' && s.prisms[1] === 'S' && s.prisms[2] === 'N') {
    s.overlay = null;
    setFlag(s, 'prismsSolved');
    say(s, 'Wren', 'The prisms hum and lock into place — east, south, north. The lever is free!');
    return true;
  }
  say(s, 'Wren', 'The prisms grind and refuse. The rhyme again: gull, sea, shore.');
  return false;
}
