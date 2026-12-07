// Grey Gull Light — bootstrap, input, game loop and save/load.
// A point-and-click mystery: relight the lighthouse lamp before the storm.

import { freshState, objective, hint, say, clearDialogue, hasItem } from './state.js';
import { SCENES } from './scenes.js';
import { handleAction, useItemOn, combineItems, lockDial, lockConfirm, prismDial, prismConfirm, goTo } from './puzzles.js';
import { render, W, H, topBarHit, inventoryHit, overlayHit } from './render.js';
import { clickSound, pickupSound, successSound, gullSound, crankSound, startAmbience, setEnabled, isEnabled } from './audio.js';

const SAVE_KEY = 'grey-gull-light-save-v1';

let state = freshState();
state.soundOn = true;
let hoverId = null;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch { /* storage unavailable: play on without saving */ }
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const loaded = JSON.parse(raw);
    if (!loaded || typeof loaded !== 'object' || !loaded.scene) return false;
    state = { ...freshState(), ...loaded };
    state.soundOn = loaded.soundOn !== false;
    return true;
  } catch {
    return false;
  }
}

function restartGame() {
  const soundOn = state.soundOn;
  state = freshState();
  state.soundOn = soundOn;
  say(state, 'Wren', 'One night. One lamp. How hard can it be?');
  saveGame();
}

function hotspotAt(x, y) {
  const list = SCENES[state.scene].hotspots;
  for (const h of list) {
    const dx = x - h.x, dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

function act(h) {
  const before = JSON.stringify([state.inv, state.shards, state.crank, state.oil, state.lensFitted, state.ended]);
  if (state.selected) {
    const item = state.selected;
    state.selected = null;
    if (h.act === 'fish-key' || h.act === 'cupboard' || h.act === 'gull' || h.act === 'tank') {
      useItemOn(state, item, h);
    } else {
      handleAction(state, h.act);
    }
  } else {
    handleAction(state, h.act);
  }
  const after = JSON.stringify([state.inv, state.shards, state.crank, state.oil, state.lensFitted, state.ended]);
  if (after !== before) {
    if (state.ended) successSound();
    else if (h.act === 'gull') gullSound();
    else if (h.act === 'crank') crankSound();
    else pickupSound();
  } else {
    clickSound();
  }
  if (h.act.startsWith('go-')) startAmbience();
  saveGame();
}

function onClick(x, y) {
  startAmbience();
  if (state.ended) {
    restartGame();
    return;
  }
  // Overlay first.
  if (state.overlay) {
    const hit = overlayHit(state, x, y);
    if (!hit || hit.type === 'none') return;
    if (hit.type === 'close') {
      state.overlay = null;
      state.dialogue = null;
      return;
    }
    if (hit.type === 'dial') {
      if (state.overlay === 'lock') lockDial(state, hit.idx);
      else prismDial(state, hit.idx);
      clickSound();
      return;
    }
    if (hit.type === 'confirm') {
      const ok = state.overlay === 'lock' ? lockConfirm(state) : prismConfirm(state);
      if (ok) successSound();
      else clickSound();
      return;
    }
  }
  // Top bar buttons.
  const bar = topBarHit(x, y);
  if (bar) {
    if (bar === 'hint') {
      state.hintCount++;
      say(state, 'Hint', hint(state));
    } else if (bar === 'sound') {
      state.soundOn = !state.soundOn;
      setEnabled(state.soundOn);
      say(state, 'Wren', state.soundOn ? 'Sound on.' : 'Sound off.');
    } else if (bar === 'save') {
      saveGame();
      say(state, 'Wren', 'Progress saved.');
    } else if (bar === 'restart') {
      restartGame();
    }
    clickSound();
    return;
  }
  // Inventory strip.
  const item = inventoryHit(state, x, y);
  if (item) {
    if (state.selected && state.selected !== item) {
      const a = state.selected;
      state.selected = null;
      combineItems(state, a, item);
    } else {
      state.selected = state.selected === item ? null : item;
    }
    clickSound();
    saveGame();
    return;
  }
  // Dialogue box: click dismisses.
  if (state.dialogue && y >= 646 && y < 730) {
    clearDialogue(state);
    return;
  }
  // Scene hotspots.
  const h = hotspotAt(x, y);
  if (h) act(h);
}

function onMove(x, y) {
  if (state.overlay || state.ended) { hoverId = null; return; }
  const h = hotspotAt(x, y);
  hoverId = h ? h.id : null;
  const item = inventoryHit(state, x, y);
  canvas.style.cursor = h || item || topBarHit(x, y) ? 'pointer' : 'default';
}

function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (W / rect.width),
    y: (e.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('click', (e) => {
  const p = canvasPos(e);
  onClick(p.x, p.y);
});
canvas.addEventListener('mousemove', (e) => {
  const p = canvasPos(e);
  onMove(p.x, p.y);
});
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  const t = e.touches[0];
  const p = canvasPos(t);
  onClick(p.x, p.y);
}, { passive: false });

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.overlay) {
    state.overlay = null;
    state.dialogue = null;
  }
});

// Debug/test hook used by the scripted playthrough: lets a test drive the
// game by hotspot id and read state. Not part of the story.
window.__greyGull = {
  get state() { return state; },
  clickHotspot(id) {
    const h = SCENES[state.scene].hotspots.find((x) => x.id === id);
    if (!h) return false;
    onClick(h.x, h.y);
    return true;
  },
  selectItem(id) {
    if (hasItem(state, id)) { state.selected = id; return true; }
    return false;
  },
  overlayAction(type, idx) {
    if (type === 'dial') {
      if (state.overlay === 'lock') lockDial(state, idx);
      else prismDial(state, idx);
    } else if (type === 'confirm') {
      if (state.overlay === 'lock') lockConfirm(state);
      else prismConfirm(state);
    }
  },
  objective: () => objective(state),
  restart: () => restartGame(),
};

if (!loadGame()) {
  say(state, 'Wren', 'One night. One lamp. How hard can it be?');
}

let last = 0;
function loop(t) {
  render(ctx, state, t, hoverId);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
