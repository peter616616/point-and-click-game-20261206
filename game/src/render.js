// Grey Gull Light — canvas renderer: painted scenes, character, hotspots,
// inventory strip, dialogue box, overlays and the ending. All art is drawn
// in code; no image files are loaded.

import { SCENES } from './scenes.js';
import { ITEMS, objective } from './state.js';

export const W = 1280;
export const H = 800;
const TOP = 54;
const DIALOGUE_Y = 646;
const INV_Y = 730;

// ---- small helpers ----
function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [t, c] of stops) g.addColorStop(t, c);
  return g;
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(640, 400, 300, 640, 400, 780);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function stars(ctx, seed) {
  ctx.fillStyle = 'rgba(255,255,240,0.8)';
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 70; i++) {
    const x = rnd() * W, y = TOP + rnd() * 180, r = rnd() * 1.6 + 0.4;
    ctx.globalAlpha = 0.3 + rnd() * 0.6;
    circle(ctx, x, y, r);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawWren(ctx, x, y, lit) {
  // Wren, the apprentice: a small cloaked figure with a lantern.
  ctx.save();
  ctx.translate(x, y);
  if (lit) {
    const g = ctx.createRadialGradient(14, -30, 4, 14, -30, 70);
    g.addColorStop(0, 'rgba(255,214,120,0.55)');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g;
    circle(ctx, 14, -30, 70);
    ctx.fill();
  }
  ctx.fillStyle = '#2c3e50';
  ctx.beginPath();
  ctx.moveTo(-16, 0); ctx.lineTo(0, -58); ctx.lineTo(16, 0); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  circle(ctx, 0, -64, 10); ctx.fill();
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath(); ctx.arc(0, -68, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f4c95d';
  ctx.fillRect(10, -34, 7, 10);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(9, -36, 9, 3);
  ctx.restore();
}

function drawGull(ctx, x, y, t) {
  const bob = Math.sin(t / 500) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#f2f2f2';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, 20, -12, 9); ctx.fill();
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath(); ctx.moveTo(28, -14); ctx.lineTo(38, -11); ctx.lineTo(28, -9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#222';
  circle(ctx, 23, -14, 2); ctx.fill();
  ctx.fillStyle = '#cfd6dd';
  ctx.beginPath(); ctx.ellipse(-8, -8, 14, 5, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawAnsel(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#4a3b2c';
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(0, -66); ctx.lineTo(20, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b98a';
  circle(ctx, 0, -72, 11); ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath(); ctx.arc(0, -76, 12, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.fillRect(-11, -66, 22, 5);
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(-14, -46, 28, 8);
  ctx.restore();
}

// ---- scene painters ----
function paintDock(ctx, s, t) {
  ctx.fillStyle = grad(ctx, 0, TOP, 0, 420, [[0, '#1b2a4a'], [0.6, '#3a5a7a'], [1, '#6a8aa8']]);
  ctx.fillRect(0, TOP, W, 420 - TOP);
  stars(ctx, 1234);
  // moon
  ctx.fillStyle = '#f4ead0';
  circle(ctx, 1080, 130, 34); ctx.fill();
  ctx.fillStyle = 'rgba(244,234,208,0.25)';
  circle(ctx, 1080, 130, 48); ctx.fill();
  // sea
  ctx.fillStyle = grad(ctx, 0, 420, 0, 640, [[0, '#2c4a63'], [1, '#16283a']]);
  ctx.fillRect(0, 420, W, 220);
  ctx.strokeStyle = 'rgba(200,220,235,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 445 + i * 30;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, y + Math.sin(x / 90 + t / 700 + i) * 5);
    ctx.stroke();
  }
  // lighthouse silhouette
  ctx.fillStyle = '#1c2733';
  ctx.beginPath();
  ctx.moveTo(1150, 430); ctx.lineTo(1172, 180); ctx.lineTo(1208, 180); ctx.lineTo(1230, 430);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4c95d';
  ctx.fillRect(1168, 150, 44, 30);
  ctx.fillStyle = 'rgba(244,201,93,0.16)';
  ctx.beginPath(); ctx.moveTo(1168, 165); ctx.lineTo(900, 100); ctx.lineTo(900, 230); ctx.closePath(); ctx.fill();
  // dock planks
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(0, 560, W, 90);
  ctx.strokeStyle = '#3e2f20';
  ctx.lineWidth = 3;
  for (let x = 0; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x, 650); ctx.stroke(); }
  ctx.fillStyle = '#6d563e';
  ctx.fillRect(120, 600, 130, 44);
  ctx.fillStyle = '#4a3826';
  ctx.fillRect(120, 600, 130, 8);
  drawGull(ctx, 1010, 420, t);
  drawWren(ctx, 560, 560, s.inv.includes('litCandle'));
}

function paintCottage(ctx, s, t) {
  ctx.fillStyle = grad(ctx, 0, TOP, 0, 650, [[0, '#6b4a2f'], [1, '#3d2716']]);
  ctx.fillRect(0, TOP, W, 650 - TOP);
  // wooden wall planks
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 90; y < 650; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // fireplace glow
  const flick = 0.5 + Math.sin(t / 180) * 0.12;
  const g = ctx.createRadialGradient(1080, 520, 10, 1080, 520, 220);
  g.addColorStop(0, `rgba(255,150,60,${0.5 * flick + 0.25})`);
  g.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = g;
  ctx.fillRect(850, 300, 430, 350);
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(1020, 470, 120, 120);
  ctx.fillStyle = '#ff9a3c';
  ctx.beginPath(); ctx.moveTo(1050, 580); ctx.quadraticCurveTo(1060, 520, 1080, 500); ctx.quadraticCurveTo(1100, 530, 1110, 580); ctx.closePath(); ctx.fill();
  // desk
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(240, 520, 340, 26);
  ctx.fillRect(260, 546, 14, 90);
  ctx.fillRect(546, 546, 14, 90);
  ctx.fillStyle = '#8d6238';
  ctx.fillRect(400, 546, 120, 60);
  ctx.fillStyle = '#f4ead0';
  ctx.fillRect(300, 490, 60, 34);
  ctx.strokeStyle = '#888';
  ctx.beginPath(); ctx.moveTo(310, 500); ctx.lineTo(350, 500); ctx.moveTo(310, 510); ctx.lineTo(345, 510); ctx.stroke();
  // pantry shelves
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(760, 380, 160, 14);
  ctx.fillRect(760, 460, 160, 14);
  ctx.fillStyle = '#c98a4b';
  ctx.fillRect(780, 340, 34, 40);
  ctx.fillRect(830, 340, 34, 40);
  ctx.fillStyle = '#8a6a3b';
  ctx.fillRect(780, 420, 50, 40);
  // cupboard
  ctx.fillStyle = '#5d3f24';
  ctx.fillRect(1000, 330, 110, 190);
  ctx.fillStyle = '#e8b98a';
  circle(ctx, 1096, 430, 5); ctx.fill();
  // candle on the floor
  ctx.fillStyle = '#f4ead0';
  ctx.fillRect(616, 620, 10, 22);
  drawAnsel(ctx, 180, 560);
  drawWren(ctx, 700, 600, s.inv.includes('litCandle'));
}

function paintTower(ctx, s, t) {
  ctx.fillStyle = grad(ctx, 0, TOP, 0, 650, [[0, '#3a3f4a'], [1, '#1d2129']]);
  ctx.fillRect(0, TOP, W, 650 - TOP);
  ctx.fillStyle = '#4a4f5a';
  for (let y = 80; y < 650; y += 70) {
    for (let x = ((y / 70) % 2) * 60; x < W; x += 120) {
      ctx.fillRect(x, y, 110, 62);
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 54, W, 596);
  // stairs
  ctx.fillStyle = '#6a6f7a';
  for (let i = 0; i < 7; i++) {
    ctx.fillRect(1060 + i * 14, 540 - i * 52, 120 - i * 8, 18);
  }
  // crank wheel
  ctx.strokeStyle = '#b08d4f';
  ctx.lineWidth = 8;
  circle(ctx, 950, 480, 46); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(950, 480); ctx.lineTo(950 + Math.cos(t / 900) * 46, 480 + Math.sin(t / 900) * 46); ctx.stroke();
  ctx.fillStyle = '#8a6a3b';
  circle(ctx, 950, 480, 10); ctx.fill();
  // weights
  const lift = Math.min(s.crank, 3) * 40;
  ctx.fillStyle = '#3c3f46';
  ctx.fillRect(860, 520 - lift, 60, 80);
  ctx.strokeStyle = '#222';
  ctx.beginPath(); ctx.moveTo(890, 520 - lift); ctx.lineTo(890, 300); ctx.stroke();
  // candle shelf + floorboard
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(250, 540, 110, 14);
  ctx.fillStyle = '#f4ead0';
  ctx.fillRect(300, 516, 10, 24);
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(580, 620, 130, 26);
  ctx.strokeStyle = '#3e2f20';
  ctx.strokeRect(580, 620, 130, 26);
  drawWren(ctx, 500, 600, s.inv.includes('litCandle'));
}

function paintLamp(ctx, s, t) {
  ctx.fillStyle = grad(ctx, 0, TOP, 0, 650, [[0, '#0e1a2e'], [1, '#274a6b']]);
  ctx.fillRect(0, TOP, W, 650 - TOP);
  stars(ctx, 777);
  // lamp room windows
  ctx.fillStyle = 'rgba(180,210,240,0.14)';
  ctx.fillRect(120, 120, 180, 220);
  ctx.fillRect(980, 120, 180, 220);
  // big lens
  const glow = s.ended ? 1 : (s.lensFitted ? 0.55 : 0.25);
  const lg = ctx.createRadialGradient(640, 330, 20, 640, 330, 190);
  lg.addColorStop(0, `rgba(255,230,150,${glow})`);
  lg.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = lg;
  circle(ctx, 640, 330, 190); ctx.fill();
  ctx.fillStyle = 'rgba(200,225,245,0.85)';
  ctx.beginPath(); ctx.ellipse(640, 330, 78, 120, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(640, 330, 78, 120, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(90,60,20,0.6)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(640, 330, 78, 120 * (1 - Math.abs(i) * 0.18), 0, -0.6 + i * 0.2, 0.6 + i * 0.2);
    ctx.stroke();
  }
  // shards fitted
  ctx.fillStyle = '#ffd76a';
  for (let i = 0; i < (s.lensFitted ? 3 : s.shards); i++) {
    ctx.fillRect(600 + i * 26, 200, 18, 30);
  }
  // oil tank
  ctx.fillStyle = '#3c3f46';
  ctx.fillRect(210, 540, 100, 100);
  ctx.fillStyle = s.oil ? '#c98a2b' : '#222';
  ctx.fillRect(222, 552, 76, 76);
  ctx.fillStyle = '#8a6a3b';
  ctx.fillRect(250, 520, 20, 22);
  // prism dials
  for (let i = 0; i < 3; i++) {
    const x = 950 + i * 50, y = 420;
    ctx.fillStyle = '#2c3e50';
    circle(ctx, x, y, 26); ctx.fill();
    ctx.fillStyle = '#f4c95d';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.prisms[i] || '?', x, y);
  }
  // lever
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(1150, 620); ctx.lineTo(s.ended ? 1180 : 1130, 540); ctx.stroke();
  ctx.fillStyle = '#c0392b';
  circle(ctx, s.ended ? 1180 : 1130, 540, 12); ctx.fill();
  // logbook
  ctx.fillStyle = '#f4ead0';
  ctx.fillRect(400, 640, 60, 16);
  drawWren(ctx, 330, 600, s.inv.includes('litCandle'));
}

// ---- hotspots ----
function drawHotspots(ctx, s, t, hoverId) {
  const list = SCENES[s.scene].hotspots;
  for (const h of list) {
    const pulse = 1 + Math.sin(t / 450 + h.x) * 0.12;
    const r = h.r * 0.32 * pulse;
    ctx.save();
    ctx.globalAlpha = hoverId === h.id ? 0.95 : 0.6;
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = hoverId === h.id ? 4 : 2.5;
    circle(ctx, h.x, h.y, r);
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    circle(ctx, h.x, h.y, 5);
    ctx.fill();
    ctx.restore();
    if (hoverId === h.id) {
      ctx.font = 'bold 17px sans-serif';
      const tw = ctx.measureText(h.label).width;
      ctx.fillStyle = 'rgba(10,16,26,0.88)';
      ctx.fillRect(h.x - tw / 2 - 10, h.y - r - 34, tw + 20, 26);
      ctx.fillStyle = '#ffd76a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.label, h.x, h.y - r - 21);
    }
  }
}

// ---- chrome: top bar, dialogue, inventory ----
function drawTopBar(ctx, s) {
  ctx.fillStyle = '#101826';
  ctx.fillRect(0, 0, W, TOP);
  ctx.fillStyle = '#f4c95d';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Grey Gull Light', 16, 28);
  ctx.fillStyle = '#cfe0ee';
  ctx.font = '15px sans-serif';
  ctx.fillText('Objective: ' + objective(s), 230, 28);
  const labels = ['Hint', 'Sound: ' + (s.soundOn === false ? 'Off' : 'On'), 'Save', 'Restart'];
  ctx.font = 'bold 14px sans-serif';
  labels.forEach((label, i) => {
    const x = 1000 + i * 68;
    ctx.fillStyle = '#22314a';
    ctx.fillRect(x, 12, 60, 30);
    ctx.strokeStyle = '#3d5578';
    ctx.strokeRect(x, 12, 60, 30);
    ctx.fillStyle = '#dfe9f5';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + 30, 28);
  });
}

export function topBarHit(x, y) {
  if (y < 12 || y > 42) return null;
  const labels = ['hint', 'sound', 'save', 'restart'];
  for (let i = 0; i < 4; i++) {
    const bx = 1000 + i * 68;
    if (x >= bx && x <= bx + 60) return labels[i];
  }
  return null;
}

function itemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e8d9b0';
  switch (id) {
    case 'rope': ctx.strokeStyle = '#e8d9b0'; ctx.lineWidth = 4; circle(ctx, 0, 0, 12); ctx.stroke(); circle(ctx, 0, 0, 6); ctx.stroke(); break;
    case 'key': ctx.fillRect(-12, -3, 20, 6); circle(ctx, -12, 0, 7); ctx.strokeStyle = '#e8d9b0'; ctx.lineWidth = 3; circle(ctx, -12, 0, 7); ctx.stroke(); ctx.fillRect(4, 3, 4, 8); break;
    case 'note': ctx.fillRect(-11, -14, 22, 28); ctx.fillStyle = '#333'; ctx.fillRect(-7, -8, 14, 2); ctx.fillRect(-7, -1, 14, 2); ctx.fillRect(-7, 6, 10, 2); break;
    case 'fish': ctx.beginPath(); ctx.ellipse(0, 0, 15, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(22, -7); ctx.lineTo(22, 7); ctx.closePath(); ctx.fill(); break;
    case 'matches': ctx.fillStyle = '#a33'; ctx.fillRect(-12, -10, 24, 20); ctx.fillStyle = '#f4c95d'; ctx.fillRect(-8, -14, 4, 8); ctx.fillRect(0, -14, 4, 8); ctx.fillRect(8, -14, 4, 8); break;
    case 'candle': ctx.fillRect(-4, -12, 8, 24); break;
    case 'litCandle': ctx.fillRect(-4, -8, 8, 20); ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(0, -16, 5, 9, 0, 0, Math.PI * 2); ctx.fill(); break;
    case 'oilcan': ctx.fillRect(-10, -8, 20, 18); ctx.fillRect(6, -14, 10, 6); break;
    case 'shard': ctx.fillStyle = '#bcd8f0'; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(10, 6); ctx.lineTo(-10, 6); ctx.closePath(); ctx.fill(); break;
    default: circle(ctx, 0, 0, 10); ctx.fill();
  }
  ctx.restore();
}

function drawInventory(ctx, s) {
  ctx.fillStyle = '#101826';
  ctx.fillRect(0, INV_Y, W, H - INV_Y);
  ctx.fillStyle = '#8fa8c4';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Pack', 16, INV_Y + 34);
  const items = s.inv.slice();
  items.forEach((id, i) => {
    const x = 90 + i * 64;
    const sel = s.selected === id;
    ctx.fillStyle = sel ? '#3d5578' : '#1c2940';
    ctx.fillRect(x, INV_Y + 10, 54, 50);
    ctx.strokeStyle = sel ? '#ffd76a' : '#3d5578';
    ctx.lineWidth = sel ? 3 : 1.5;
    ctx.strokeRect(x, INV_Y + 10, 54, 50);
    itemIcon(ctx, id, x + 27, INV_Y + 32);
    const count = id === 'shard' ? s.shards : 1;
    if (count > 1) {
      ctx.fillStyle = '#ffd76a';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('x' + count, x + 50, INV_Y + 52);
    }
    ctx.fillStyle = '#cfe0ee';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, x + 27, INV_Y + 66);
  });
  if (items.length === 0) {
    ctx.fillStyle = '#5a6b82';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Empty — click things in the scene to pick them up. Click an item, then a hotspot, to use it.', 90, INV_Y + 34);
  }
}

export function inventoryHit(s, x, y) {
  if (y < INV_Y + 10 || y > INV_Y + 60) return null;
  const items = s.inv.slice();
  for (let i = 0; i < items.length; i++) {
    const bx = 90 + i * 64;
    if (x >= bx && x <= bx + 54) return items[i];
  }
  return null;
}

function drawDialogue(ctx, s) {
  if (!s.dialogue) {
    ctx.fillStyle = 'rgba(16,24,38,0.85)';
    ctx.fillRect(0, DIALOGUE_Y, W, INV_Y - DIALOGUE_Y);
    ctx.fillStyle = '#9fb4cc';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(SCENES[s.scene].tagline, 24, DIALOGUE_Y + 42);
    return;
  }
  ctx.fillStyle = 'rgba(16,24,38,0.94)';
  ctx.fillRect(0, DIALOGUE_Y, W, INV_Y - DIALOGUE_Y);
  ctx.strokeStyle = '#3d5578';
  ctx.strokeRect(1, DIALOGUE_Y + 1, W - 2, INV_Y - DIALOGUE_Y - 2);
  ctx.fillStyle = '#f4c95d';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(s.dialogue.speaker, 24, DIALOGUE_Y + 10);
  ctx.fillStyle = '#eef3f8';
  ctx.font = '17px sans-serif';
  wrapText(ctx, s.dialogue.text, 24, DIALOGUE_Y + 36, W - 48, 22);
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = w;
      cy += lh;
    } else line = test;
  }
  ctx.fillText(line, x, cy);
}

// ---- overlays ----
function overlayPanel(ctx, title) {
  ctx.fillStyle = 'rgba(5,10,20,0.72)';
  ctx.fillRect(0, TOP, W, INV_Y - TOP);
  ctx.fillStyle = '#16233a';
  ctx.fillRect(390, 170, 500, 300);
  ctx.strokeStyle = '#f4c95d';
  ctx.lineWidth = 2;
  ctx.strokeRect(390, 170, 500, 300);
  ctx.fillStyle = '#f4c95d';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 640, 205);
}

export function overlayHit(s, x, y) {
  if (!s.overlay) return null;
  // dials
  for (let i = 0; i < 3; i++) {
    const dx = 490 + i * 150;
    if (x >= dx - 45 && x <= dx + 45 && y >= 260 && y <= 330) return { type: 'dial', idx: i };
  }
  if (x >= 560 && x <= 720 && y >= 390 && y <= 432) return { type: 'confirm' };
  if (x >= 800 && x <= 868 && y >= 180 && y <= 214) return { type: 'close' };
  return { type: 'none' };
}

function drawLockOverlay(ctx, s) {
  overlayPanel(ctx, 'Desk Drawer — Three Digits');
  ctx.fillStyle = '#cfe0ee';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('The torn note said 482. Click a dial to turn it.', 640, 238);
  s.lockDigits.forEach((d, i) => {
    const dx = 490 + i * 150;
    ctx.fillStyle = '#0e1626';
    ctx.fillRect(dx - 45, 260, 90, 70);
    ctx.strokeStyle = '#3d5578';
    ctx.strokeRect(dx - 45, 260, 90, 70);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 40px monospace';
    ctx.fillText(String(d), dx, 296);
  });
  ctx.fillStyle = '#2c5a2e';
  ctx.fillRect(560, 390, 160, 42);
  ctx.fillStyle = '#eef3f8';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('Unlock', 640, 412);
  ctx.fillStyle = '#5a2a2a';
  ctx.fillRect(800, 180, 68, 34);
  ctx.fillStyle = '#eef3f8';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('Close', 834, 198);
}

function drawPrismOverlay(ctx, s) {
  overlayPanel(ctx, 'Prism Dials');
  ctx.fillStyle = '#cfe0ee';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Face the gull, face the sea, face the shore. (E, S, N)', 640, 238);
  const labels = ['Gull', 'Sea', 'Shore'];
  s.prisms.forEach((d, i) => {
    const dx = 490 + i * 150;
    ctx.fillStyle = '#0e1626';
    ctx.fillRect(dx - 45, 260, 90, 70);
    ctx.strokeStyle = '#3d5578';
    ctx.strokeRect(dx - 45, 260, 90, 70);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 40px monospace';
    ctx.fillText(d || '?', dx, 296);
    ctx.fillStyle = '#8fa8c4';
    ctx.font = '14px sans-serif';
    ctx.fillText(labels[i], dx, 352);
  });
  ctx.fillStyle = '#2c5a2e';
  ctx.fillRect(560, 390, 160, 42);
  ctx.fillStyle = '#eef3f8';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('Set prisms', 640, 412);
  ctx.fillStyle = '#5a2a2a';
  ctx.fillRect(800, 180, 68, 34);
  ctx.fillStyle = '#eef3f8';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('Close', 834, 198);
}

function drawEnding(ctx, t) {
  const beam = 0.6 + Math.sin(t / 400) * 0.15;
  ctx.fillStyle = '#0a1220';
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(640, 300, 20, 640, 300, 420);
  g.addColorStop(0, `rgba(255,230,150,${beam})`);
  g.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT IS BACK', 640, 300);
  ctx.fillStyle = '#eef3f8';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Wren relit Grey Gull Light. The ships come home.', 640, 360);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#9fb4cc';
  ctx.fillText('Click anywhere to play again.', 640, 420);
}

// ---- main entry ----
export function render(ctx, s, t, hoverId) {
  ctx.clearRect(0, 0, W, H);
  if (s.ended) {
    drawEnding(ctx, t);
    return;
  }
  if (s.scene === 'dock') paintDock(ctx, s, t);
  else if (s.scene === 'cottage') paintCottage(ctx, s, t);
  else if (s.scene === 'tower') paintTower(ctx, s, t);
  else paintLamp(ctx, s, t);
  drawHotspots(ctx, s, t, hoverId);
  vignette(ctx);
  drawTopBar(ctx, s);
  drawDialogue(ctx, s);
  drawInventory(ctx, s);
  if (s.overlay === 'lock') drawLockOverlay(ctx, s);
  else if (s.overlay === 'prisms') drawPrismOverlay(ctx, s);
}
