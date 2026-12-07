// Grey Gull Light — dialogue lines.
// Ansel the keeper remembers what Wren has done; the gull answers in its own way.

export function anselLine(s) {
  if (s.ended) return 'Ansel: "There she burns. You did it, apprentice."';
  if (s.lensFitted) return 'Ansel: "The lens is whole again. Now the prisms — gull, sea, shore."';
  if (s.shards >= 3) return 'Ansel: "Three shards! Fit them into the lens frame, careful now."';
  if (flag2(s, 'stairsOpen')) return 'Ansel: "Stairs are open. The tank takes oil, the lens takes shards."';
  if (s.crank >= 3) return 'Ansel: "Hear that? The weights are up. Mind the stairs, they are steep."';
  if (flag2(s, 'cupboardOpen')) return 'Ansel: "Oil can, yes. And take the matches — dark corners hate a flame."';
  if (flag2(s, 'drawerOpen')) return 'Ansel: "A shard in my own drawer? I must have hidden it years ago."';
  if (flag2(s, 'fishFed')) return 'Ansel: "The gull likes you. It only trades with people it trusts."';
  if (s.inv.includes('key')) return 'Ansel: "A brass key! That opens my cupboard. The oil can is inside."';
  if (s.inv.includes('note')) return 'Ansel: "My old note... 482, that was the drawer code. I wrote it down and forgot."';
  if (s.inv.includes('rope')) return 'Ansel: "Rope, good. Something fell between the dock planks last week — fish it out."';
  return 'Ansel: "The lamp is dark and the storm is coming, Wren. We relight it tonight, or the ships turn back."';
}

function flag2(s, k) {
  return !!s.flags[k];
}

export const GULL_LINES = [
  'The gull watches you with one bright eye.',
  'The gull hops closer, hopeful.',
  'The gull snatches the fish and drops something shiny in return.',
];

export const WREN_LINES = {
  intro: 'Wren: "One night. One lamp. How hard can it be?"',
  sea: 'Wren: "The ships are waiting out there. They need the light."',
  logbook: 'Wren: "The logbook says: Face the gull, face the sea, face the shore."',
  lensDone: 'Wren: "The lens is whole. Now the prisms."',
  leverReady: 'Wren: "Oil, lens, prisms... pull the lever."',
  ending: 'Wren: "The light is back!"',
};
