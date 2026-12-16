// Rendering for Lumen Reef at a fixed 1280x720 stage: the aquarium hall
// backdrop, glass twin tanks with bubble-ring markers, the HUD with its
// remaining counter, and the cover / complete / rank screens. Pure drawing
// from state — input lives in main.js, rules in state.js.

import { drawWater, drawProp, drawOctopusMascot } from './art.js';
import { SCENES, PANEL_W, PANEL_H, buildPanels } from './scenes.js';
import { remaining, formatClock, rankFor, RULES } from './state.js';
import { rngKit } from './rng.js';

export const STAGE_W = 1280;
export const STAGE_H = 720;
export const PANEL_A = { x: 34, y: 122 };
export const PANEL_B = { x: 670, y: 122 };

const FONT = 'system-ui, "Segoe UI", Roboto, sans-serif';
const GOLD = '#ffd23f';
const INK = '#eaf7ff';
const DIM = '#9fd3e8';

function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function text(ctx, str, x, y, size, color, weight = 600, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
  ctx.textAlign = 'left';
}

// The dark aquarium hall behind everything: gradient, light shafts,
// drifting dust bubbles and a floor glow.
export function drawHall(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  g.addColorStop(0, '#06283d');
  g.addColorStop(0.6, '#041a2e');
  g.addColorStop(1, '#020e1c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = 'rgba(90,190,230,0.10)';
  for (let i = 0; i < 4; i++) {
    const x = 120 + i * 320 + Math.sin(t * 0.3 + i * 2) * 16;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 90, 0);
    ctx.lineTo(x + 240, STAGE_H);
    ctx.lineTo(x + 60, STAGE_H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  const rng = rngKit(20261216);
  for (let i = 0; i < 46; i++) {
    const x = rng.range(0, STAGE_W);
    const y = (rng.range(0, STAGE_H) - t * rng.range(6, 18)) % STAGE_H;
    const yy = y < 0 ? y + STAGE_H : y;
    ctx.beginPath();
    ctx.arc(x, yy, rng.range(1.2, 3.6), 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(170,225,255,0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  const floor = ctx.createRadialGradient(640, 730, 60, 640, 730, 720);
  floor.addColorStop(0, 'rgba(60,170,220,0.22)');
  floor.addColorStop(1, 'rgba(60,170,220,0)');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 480, STAGE_W, 240);
}

// One glass tank: water, props, markers, frame, rivets, label chip.
// `view` carries found flags, hint pulse, ripples and the crosshair.
export function drawTank(ctx, origin, scene, props, diffs, view, label, sublabel) {
  const { x, y } = origin;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  rr(ctx, x - 7, y - 7, PANEL_W + 14, PANEL_H + 14, 20, '#0d3a52');
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, PANEL_W, PANEL_H, 14);
  ctx.clip();
  ctx.translate(x, y);
  drawWater(ctx, scene.palette, scene.seed, view.t);
  for (const prop of props) drawProp(ctx, prop, view.t);

  // Hint pulse: expanding sonar rings around a hidden difference.
  if (view.hintTarget >= 0 && view.t < view.hintUntil) {
    const d = diffs[view.hintTarget];
    for (let i = 0; i < 3; i++) {
      const frac = ((view.t * 0.9 + i / 3) % 1);
      ctx.beginPath();
      ctx.arc(d.x, d.y, 14 + frac * 62, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,210,63,${0.75 * (1 - frac)})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }

  // Bubble-ring markers on found differences.
  diffs.forEach((d, i) => {
    if (!view.found[i]) return;
    drawBubbleRing(ctx, d.x, d.y, d.r * 0.94, view.t, i === view.justFound);
  });

  // Wrong-click ripples.
  for (const rip of view.ripples || []) {
    const age = view.t - rip.at;
    if (age < 0 || age > 0.7) continue;
    const frac = age / 0.7;
    ctx.beginPath();
    ctx.arc(rip.x, rip.y, 10 + frac * 34, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,90,90,${0.9 * (1 - frac)})`;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,90,90,${0.95 * (1 - frac)})`;
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    const s = 9;
    ctx.beginPath();
    ctx.moveTo(rip.x - s, rip.y - s);
    ctx.lineTo(rip.x + s, rip.y + s);
    ctx.moveTo(rip.x + s, rip.y - s);
    ctx.lineTo(rip.x - s, rip.y + s);
    ctx.stroke();
  }

  // Keyboard crosshair, mirrored on both tanks.
  if (view.crosshair) {
    const { x: cx, y: cy } = view.crosshair;
    ctx.strokeStyle = 'rgba(255,210,63,0.95)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx, cy, 21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (const [dx, dy] of [[0, -30], [0, 30], [-30, 0], [30, 0]]) {
      ctx.moveTo(cx + dx * 0.72, cy + dy * 0.72);
      ctx.lineTo(cx + dx, cy + dy);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fillStyle = GOLD;
    ctx.fill();
  }

  // Glass shine.
  const shine = ctx.createLinearGradient(0, 0, PANEL_W, PANEL_H);
  shine.addColorStop(0, 'rgba(255,255,255,0.13)');
  shine.addColorStop(0.28, 'rgba(255,255,255,0.02)');
  shine.addColorStop(0.55, 'rgba(255,255,255,0)');
  shine.addColorStop(1, 'rgba(255,255,255,0.05)');
  ctx.fillStyle = shine;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.restore();

  // Frame + rivets.
  ctx.strokeStyle = '#2e7ea6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x - 7, y - 7, PANEL_W + 14, PANEL_H + 14, 20);
  ctx.stroke();
  ctx.fillStyle = '#9fd3e8';
  for (const [rx, ry] of [[x - 1, y - 1], [x + PANEL_W + 1, y - 1], [x - 1, y + PANEL_H + 1], [x + PANEL_W + 1, y + PANEL_H + 1]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Label chip overlapping the top edge.
  const labelW = 252;
  rr(ctx, x + 16, y - 19, labelW, 36, 10, '#083049');
  ctx.strokeStyle = '#2e7ea6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x + 16, y - 19, labelW, 36, 10);
  ctx.stroke();
  text(ctx, label, x + 30, y - 1, 19, GOLD, 800);
  text(ctx, sublabel, x + 30 + ctx.measureText(label).width + 34, y - 1, 14.5, DIM, 600);
}

// The gold bubble ring stamped on a found difference, with satellite
// bubbles and a satisfying pop scale right after the find.
export function drawBubbleRing(ctx, x, y, r, t, fresh = false) {
  const rr2 = r * (fresh ? 1.13 : 1);
  ctx.save();
  ctx.shadowColor = 'rgba(255,190,40,0.8)';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(x, y, rr2, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5.5;
  ctx.stroke();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, rr2 - 6.5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,243,176,0.9)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + t * 0.7;
    const bx = x + Math.cos(a) * rr2;
    const by = y + Math.sin(a) * rr2;
    ctx.beginPath();
    ctx.arc(bx, by, 4.6 + (i % 3), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(220,245,255,0.35)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // Little check badge at the ring's shoulder.
  const bx = x + rr2 * 0.72;
  const by = y - rr2 * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 12.5, 0, Math.PI * 2);
  ctx.fillStyle = '#2a9d5c';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 5.5, by + 0.5);
  ctx.lineTo(bx - 1.5, by + 4.5);
  ctx.lineTo(bx + 6, by - 4.5);
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// HUD buttons (hint / pause / mute) — rects shared with main.js hit tests.
export const HUD_BUTTONS = [
  { id: 'hint', x: 1032, y: 18, w: 104, h: 40, label: 'HINT' },
  { id: 'pause', x: 1146, y: 18, w: 52, h: 40, label: '❚❚' },
  { id: 'mute', x: 1206, y: 18, w: 52, h: 40, label: '♪' },
];

export function drawHud(ctx, run, view) {
  const scene = run.scene;
  // Title block, left.
  text(ctx, 'LUMEN REEF', 36, 34, 27, INK, 900);
  text(ctx, `${scene.name} — tank ${run.sceneIndex + 1} of ${SCENES.length}`, 36, 66, 17.5, INK, 800);
  text(ctx, scene.sub.replace(/^Tank \d+ · /, ''), 36, 92, 14.5, '#6fb6d4', 600);

  // The counter, centre stage: found, remain, and one pip per difference.
  const found = run.foundCount;
  const left = remaining(run);
  const counter = `${found} of ${run.diffs.length} found — ${left} remain`;
  rr(ctx, 440, 14, 400, 76, 16, 'rgba(8,48,73,0.92)');
  ctx.strokeStyle = '#2e7ea6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(440, 14, 400, 76, 16);
  ctx.stroke();
  text(ctx, counter, 640, 42, 27, left === 0 ? '#7bf1a8' : INK, 900, 'center');
  const pipGap = 30;
  const pipX0 = 640 - ((run.diffs.length - 1) * pipGap) / 2;
  run.diffs.forEach((d, i) => {
    const x = pipX0 + i * pipGap;
    ctx.beginPath();
    ctx.arc(x, 72, 9, 0, Math.PI * 2);
    if (run.found[i]) {
      ctx.fillStyle = GOLD;
      ctx.fill();
      ctx.strokeStyle = '#fff3b0';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 4, 72);
      ctx.lineTo(x - 1, 75.5);
      ctx.lineTo(x + 4.5, 68.5);
      ctx.strokeStyle = '#7a5a12';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(159,211,232,0.75)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - 3, 69, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fill();
    }
  });

  // Timer + score, right of centre.
  const urgent = run.timeLeft <= 20 && run.status === 'playing';
  const pulse = urgent ? 1 + Math.sin(view.t * 8) * 0.05 : 1;
  ctx.save();
  ctx.translate(922, 38);
  ctx.scale(pulse, pulse);
  text(ctx, formatClock(run.timeLeft), 0, 0, 34, urgent ? '#ff7a7a' : INK, 900, 'center');
  ctx.restore();
  // Timer bar.
  rr(ctx, 862, 62, 120, 10, 5, 'rgba(255,255,255,0.16)');
  const frac = Math.max(0, run.timeLeft / run.timeTotal);
  rr(ctx, 862, 62, 120 * frac, 10, 5, urgent ? '#ff5a5a' : frac < 0.35 ? '#ffb703' : '#2ad4a7');
  text(ctx, `SCORE ${run.score}`, 922, 90, 16, GOLD, 800, 'center');

  for (const btn of HUD_BUTTONS) {
    const active = (btn.id === 'mute' && view.muted) || (btn.id === 'pause' && view.paused);
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 11, active ? '#7a4a12' : '#083049');
    ctx.strokeStyle = '#2e7ea6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 11);
    ctx.stroke();
    const label = btn.id === 'hint' ? `HINT ×${run.hintsLeft}` : btn.label;
    text(ctx, label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 16.5,
      btn.id === 'hint' && run.hintsLeft === 0 ? '#5f8296' : INK, 800, 'center');
  }
  text(ctx, `wrong −${RULES.wrongPoints} · hint −${RULES.hintPoints}`, 1145, 76, 13.5, '#6fb6d4', 600, 'center');
}

// Footer: the keeper's log line (last event) + controls reminder.
export function drawFooter(ctx, message, messageKind) {
  const color = messageKind === 'good' ? '#7bf1a8'
    : messageKind === 'bad' ? '#ff9a9a' : DIM;
  text(ctx, message, 640, 652, 19, color, 700, 'center');
  text(ctx,
    'Click either tank to bubble-ring a change  ·  Arrows/WASD + Space  ·  H hint  ·  P pause  ·  R restart  ·  M mute  ·  1–6 tanks',
    640, 688, 15, '#6fb6d4', 600, 'center');
}

// Full play screen.
export function drawPlay(ctx, run, view) {
  drawHall(ctx, view.t);
  drawHud(ctx, run, view);
  const tankView = {
    t: view.t,
    found: run.found,
    hintTarget: run.hintTarget,
    hintUntil: view.t + Math.max(0, run.hintUntil - run.clock),
    ripples: view.ripples,
    crosshair: view.crosshair,
    justFound: view.justFound,
  };
  drawTank(ctx, PANEL_A, run.scene, run.propsA, run.diffs, tankView, 'TANK A', 'last night');
  drawTank(ctx, PANEL_B, run.scene, run.propsB, run.diffs, tankView, 'TANK B', 'this morning');
  drawFooter(ctx, view.message, view.messageKind);
  if (view.paused) drawOverlayCard(ctx, view, 'Paused', [
    'The octopus waits. She is very patient.',
    'Press P or click ❚❚ to keep hunting.',
  ], [{ id: 'resume', label: 'Keep hunting' }, { id: 'menu', label: 'Back to cover' }]);
}

// Dimmed overlay card with title, lines and buttons. Returns button rects.
export function drawOverlayCard(ctx, view, title, lines, buttons, extra) {
  ctx.fillStyle = 'rgba(2,14,28,0.72)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  const w = 620;
  const h = 330 + (extra ? 70 : 0);
  const x = (STAGE_W - w) / 2;
  const y = (STAGE_H - h) / 2 - 16;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 34;
  rr(ctx, x, y, w, h, 24, '#07304a');
  ctx.restore();
  ctx.strokeStyle = '#2e7ea6';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 24);
  ctx.stroke();
  text(ctx, title, STAGE_W / 2, y + 58, 40, INK, 900, 'center');
  lines.forEach((line, i) => {
    text(ctx, line, STAGE_W / 2, y + 112 + i * 34, 20, DIM, 600, 'center');
  });
  if (extra) extra(ctx, x, y, w, h);
  const btnW = 200;
  const totalW = buttons.length * btnW + (buttons.length - 1) * 18;
  const rects = buttons.map((btn, i) => ({
    id: btn.id,
    x: STAGE_W / 2 - totalW / 2 + i * (btnW + 18),
    y: y + h - 82,
    w: btnW,
    h: 54,
    label: btn.label,
  }));
  for (const rect of rects) drawButton(ctx, rect, view.hoverId === rect.id);
  view.overlayButtons = rects;
  return rects;
}

export function drawButton(ctx, rect, hover = false, primary = true) {
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 14, hover ? '#ffb703' : primary ? GOLD : '#0d4a68');
  ctx.strokeStyle = hover ? '#fff3b0' : primary ? '#ffe9a8' : '#2e7ea6';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 14);
  ctx.stroke();
  text(ctx, rect.label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 19,
    primary || hover ? '#4a3205' : INK, 900, 'center');
}

export function drawStars(ctx, cx, cy, stars, size = 30) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2.3);
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k / 10) * Math.PI * 2;
      const r = k % 2 === 0 ? size : size * 0.46;
      const px = x + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (i < stars) {
      ctx.fillStyle = GOLD;
      ctx.fill();
      ctx.strokeStyle = '#fff3b0';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(159,211,232,0.6)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  }
}

// Scene-complete overlay over the finished tanks.
export function drawSceneComplete(ctx, run, view) {
  drawPlay(ctx, run, { ...view, paused: false });
  const isLast = run.sceneIndex === SCENES.length - 1;
  drawOverlayCard(ctx, view, `${run.scene.name} — all ringed!`, [
    `Every change bubble-ringed with ${formatClock(run.timeLeft)} to spare.`,
    `Score ${run.score}  ·  time bonus +${run.timeBonus}  ·  wrong rings ${run.wrong}  ·  hints ${run.hintsUsed}`,
  ], [
    ...(isLast ? [] : [{ id: 'next', label: 'Next tank →' }]),
    { id: 'replay', label: 'Replay tank' },
    { id: 'menu', label: 'Cover' },
  ], (c, x, y, w) => drawStars(c, STAGE_W / 2, y + 208, run.stars, 34));
}

export function drawTimeout(ctx, run, view) {
  drawPlay(ctx, run, { ...view, paused: false });
  const left = remaining(run);
  drawOverlayCard(ctx, view, 'The doors are open!', [
    `${left} change${left === 1 ? '' : 's'} slipped past in ${run.scene.name}.`,
    'The octopus is already redecorating. Try the tank again.',
  ], [
    { id: 'replay', label: 'Try again' },
    { id: 'menu', label: 'Cover' },
  ], (c) => drawOctopusMascot(c, STAGE_W / 2, 486, 0.52, view.t, 'sleepy'));
}

// Cover screen: title, culprit, a live twin-tank preview with rings and
// counter, and the six tank cards (campaign select).
export const COVER_CARDS = SCENES.map((scene, i) => ({
  id: `scene-${i}`,
  index: i,
  x: 46 + i * 202,
  y: 512,
  w: 190,
  h: 118,
}));

export function drawCover(ctx, campaign, view) {
  drawHall(ctx, view.t);
  text(ctx, 'LUMEN REEF', 64, 66, 64, INK, 900);
  text(ctx, 'The Octopus Did It', 66, 118, 31, GOLD, 800);
  text(ctx, 'Every night she sneaks between the twin tanks and rearranges one of them.',
    66, 156, 19.5, DIM, 600);
  text(ctx, 'Before the doors open, bubble-ring every change she made.',
    66, 184, 19.5, DIM, 600);
  drawOctopusMascot(ctx, 1072, 142, 0.88, view.t, 'grin');

  // Twin-tank preview of Tank 1, three changes already ringed.
  const scene = SCENES[0];
  const { a, b, diffs } = buildPanels(scene);
  const scale = 0.545;
  const previewView = {
    t: view.t,
    found: diffs.map((d, i) => i < 3),
    hintTarget: -1,
    hintUntil: 0,
    ripples: [],
    crosshair: null,
    justFound: -1,
  };
  for (const [props, ox, label, sub] of [
    [a, 238, 'TANK A', 'last night'],
    [b, 724, 'TANK B', 'this morning'],
  ]) {
    ctx.save();
    ctx.translate(ox, 216);
    ctx.scale(scale, scale);
    ctx.translate(-ox, -216);
    drawTank(ctx, { x: ox, y: 216 }, scene, props, diffs, previewView, label, sub);
    ctx.restore();
  }
  // Counter chip over the preview seam.
  rr(ctx, 490, 196, 300, 44, 22, '#083049');
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(490, 196, 300, 44, 22);
  ctx.stroke();
  text(ctx, '3 of 7 found — 4 remain', 640, 219, 21, INK, 900, 'center');

  // Tank cards.
  SCENES.forEach((s, i) => {
    const card = COVER_CARDS[i];
    const locked = i >= campaign.unlocked;
    const best = campaign.best[i];
    const hover = view.hoverId === card.id && !locked;
    ctx.save();
    if (hover) {
      ctx.shadowColor = 'rgba(255,210,63,0.55)';
      ctx.shadowBlur = 18;
    }
    rr(ctx, card.x, card.y, card.w, card.h, 16, locked ? '#0a2438' : '#083049');
    ctx.restore();
    ctx.strokeStyle = hover ? GOLD : '#2e7ea6';
    ctx.lineWidth = hover ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(card.x, card.y, card.w, card.h, 16);
    ctx.stroke();
    // Mini water swatch.
    const g = ctx.createLinearGradient(0, card.y + 10, 0, card.y + 52);
    g.addColorStop(0, s.palette.top);
    g.addColorStop(1, s.palette.deep);
    rr(ctx, card.x + 10, card.y + 10, card.w - 20, 40, 10, g);
    text(ctx, `${i + 1}`, card.x + 24, card.y + 31, 24, '#ffffff', 900, 'center');
    text(ctx, s.name, card.x + card.w / 2, card.y + 68, 17.5, locked ? '#5f8296' : INK, 800, 'center');
    if (locked) {
      text(ctx, '🔒 finish the tank before', card.x + card.w / 2, card.y + 94, 13.5, '#5f8296', 600, 'center');
    } else if (best) {
      drawStars(ctx, card.x + card.w / 2, card.y + 92, best.stars, 11);
      text(ctx, `best ${best.score}`, card.x + card.w / 2, card.y + 110, 12.5, DIM, 600, 'center');
    } else {
      text(ctx, `${s.diffs.length} changes · ${formatClock(s.time)}`, card.x + card.w / 2, card.y + 94, 14, DIM, 600, 'center');
    }
  });

  const total = SCENES.reduce((sum, s) => sum + s.diffs.length, 0);
  text(ctx, `6 tanks · ${total} changes to ring · click a tank card or press Enter`,
    640, 664, 17, DIM, 700, 'center');
  text(ctx, 'Mouse or arrows + Space · H hint · P pause · R restart · M mute',
    640, 694, 14.5, '#6fb6d4', 600, 'center');
}

// Final rank screen after all six tanks.
export function drawRank(ctx, campaign, view) {
  drawHall(ctx, view.t);
  const rank = rankFor(campaign);
  text(ctx, 'THE DOORS OPEN', 640, 64, 30, DIM, 800, 'center');
  text(ctx, 'Every tank is exactly as it should be.', 640, 104, 21, DIM, 600, 'center');
  drawOctopusMascot(ctx, 238, 348, 1.22, view.t, 'proud');
  text(ctx, 'Keeper rank', 760, 176, 19, DIM, 700, 'center');
  text(ctx, rank.title, 760, 216, 37, GOLD, 900, 'center');
  drawStars(ctx, 760, 272, Math.min(3, Math.round(rank.stars / 6)), 26);
  text(ctx, `${rank.stars} of 18 stars · total score ${campaign.totalScore}`,
    760, 318, 21, INK, 800, 'center');
  // Per-tank ledger.
  SCENES.forEach((s, i) => {
    const y = 366 + i * 40;
    const best = campaign.best[i];
    text(ctx, `${i + 1}. ${s.name}`, 520, y, 19, INK, 700);
    if (best) {
      drawStars(ctx, 820, y, best.stars, 12);
      text(ctx, `${best.score}`, 880, y, 19, DIM, 700);
    } else {
      text(ctx, 'not finished', 820, y, 17, '#5f8296', 600);
    }
  });
  const buttons = [
    { id: 'again', x: 500, y: 622, w: 230, h: 56, label: 'New morning round' },
    { id: 'menu', x: 750, y: 622, w: 190, h: 56, label: 'Cover' },
  ];
  for (const btn of buttons) drawButton(ctx, btn, view.hoverId === btn.id);
  view.overlayButtons = buttons;
}
