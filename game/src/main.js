// Lumen Reef — The Octopus Did It. Entry point: canvas setup, screen flow
// (cover → tanks → rank), mouse + keyboard input, the magnifier lens, and
// deterministic ?shot= modes for screenshots. Rules live in state.js,
// drawing in render.js/art.js, sound in audio.js.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import {
  createCampaign, startScene, ringAt, useHint, tickRun, remaining,
} from './state.js';
import {
  STAGE_W, STAGE_H, PANEL_A, PANEL_B, HUD_BUTTONS, COVER_CARDS,
  drawCover, drawPlay, drawSceneComplete, drawTimeout, drawRank, drawTank,
} from './render.js';
import { sfx, startAmbient, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = STAGE_W * dpr;
  canvas.height = STAGE_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

// --- campaign persistence ---------------------------------------------------
const SAVE_KEY = 'lumen-reef-v1';
function loadCampaign() {
  const campaign = createCampaign();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.best) && saved.best.length === SCENES.length) {
        campaign.best = saved.best;
        campaign.unlocked = Math.max(1, Math.min(SCENES.length, saved.unlocked || 1));
        campaign.totalScore = campaign.best.reduce((s, b) => s + (b ? b.score : 0), 0);
        campaign.finished = campaign.best.every(Boolean);
      }
    }
  } catch { /* private mode: play without saving */ }
  return campaign;
}
function saveCampaign() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      best: campaign.best, unlocked: campaign.unlocked,
    }));
  } catch { /* ignore */ }
}

// --- game state ---------------------------------------------------------------
const campaign = loadCampaign();
let screen = 'cover';            // cover | play | complete | timeout | rank
let run = null;
let paused = false;
let message = '';
let messageKind = 'info';
let ripples = [];                // {x, y, at} in panel space, drawn on both tanks
let crosshair = null;            // {x, y} panel space, keyboard aiming
let justFound = -1;
let justFoundAt = -10;
let hoverId = null;
let mouse = { x: -100, y: -100, shift: false };
let lastWholeSecond = -1;
let rankAt = 0;                  // clock time to switch complete → rank
const view = {
  t: 0, ripples, crosshair: null, justFound: -1,
  message: '', messageKind: 'info', paused: false, muted: false,
  hoverId: null, overlayButtons: [],
};

function say(text, kind = 'info') {
  message = text;
  messageKind = kind;
  if (statusEl) statusEl.textContent = text;
}

function beginScene(index) {
  run = startScene(campaign, index);
  screen = 'play';
  paused = false;
  ripples = [];
  crosshair = null;
  justFound = -1;
  lastWholeSecond = -1;
  say(`${run.scene.name}: she changed ${run.diffs.length} things. Ring them all!`);
  sfx.start();
  startAmbient();
}

function nextUnfinished() {
  const i = campaign.best.findIndex((b) => !b);
  return i === -1 ? 0 : Math.min(i, campaign.unlocked - 1);
}

// --- actions ------------------------------------------------------------------
function doRing(panelX, panelY) {
  if (screen !== 'play' || paused || !run) return;
  const result = ringAt(run, panelX, panelY);
  if (result.type === 'found') {
    justFound = result.index;
    justFoundAt = view.t;
    sfx.found(run.streak - 1);
    const left = remaining(run);
    say(left === 0
      ? `That was the last one — ${result.label.toLowerCase()}!`
      : `✓ ${result.label} (+${result.points}). ${left} remain.`, 'good');
    if (run.status === 'complete') {
      screen = 'complete';
      saveCampaign();
      sfx.fanfare();
      if (campaign.finished && run.sceneIndex === SCENES.length - 1) {
        rankAt = view.t + 2.4;
      }
    }
  } else if (result.type === 'wrong') {
    ripples.push({ x: panelX, y: panelY, at: view.t });
    sfx.wrong();
    say(`No change there — the glass squeaks. (−40, −3s) ${remaining(run)} remain.`, 'bad');
    if (run.status === 'timeout') {
      screen = 'timeout';
      sfx.timeout();
    }
  } else if (result.type === 'already') {
    say('Already ringed. She only changed it once.', 'info');
  }
}

function doHint() {
  if (screen !== 'play' || paused || !run) return;
  const index = useHint(run);
  if (index === null) {
    say(run.hintsLeft <= 0 ? 'No hints left — trust your eyes.' : 'Nothing left to hint at.', 'bad');
    return;
  }
  sfx.hint();
  say(`A bubble sonar pings near a change… (${run.hintsLeft} hints left)`, 'info');
}

function togglePause() {
  if (screen !== 'play') return;
  paused = !paused;
  sfx.click();
}

function toggleMute() {
  setMuted(!isMuted());
  view.muted = isMuted();
  if (!view.muted) sfx.click();
}

function handleButton(id) {
  if (id === 'hint') doHint();
  else if (id === 'pause') togglePause();
  else if (id === 'mute') toggleMute();
  else if (id === 'resume') { paused = false; sfx.click(); }
  else if (id === 'menu') { screen = 'cover'; paused = false; sfx.click(); }
  else if (id === 'next') beginScene(Math.min(SCENES.length - 1, run.sceneIndex + 1));
  else if (id === 'replay') beginScene(run.sceneIndex);
  else if (id === 'again') {
    Object.assign(campaign, createCampaign());
    saveCampaign();
    beginScene(0);
  } else if (id.startsWith('scene-')) {
    const index = Number(id.slice(6));
    if (index < campaign.unlocked) beginScene(index);
  }
}

// --- pointer input --------------------------------------------------------------
function stagePos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
  };
}

function hit(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function panelAt(x, y) {
  for (const origin of [PANEL_A, PANEL_B]) {
    const px = x - origin.x;
    const py = y - origin.y;
    if (px >= 0 && py >= 0 && px <= PANEL_W && py <= PANEL_H) return { x: px, y: py };
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  const pos = stagePos(event);
  mouse = { ...pos, shift: event.shiftKey };
  hoverId = null;
  const candidates = screen === 'cover'
    ? COVER_CARDS
    : [...HUD_BUTTONS, ...(view.overlayButtons || [])];
  for (const rect of candidates) {
    if (hit(rect, pos.x, pos.y)) { hoverId = rect.id; break; }
  }
  canvas.style.cursor = hoverId || panelAt(pos.x, pos.y) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const pos = stagePos(event);
  startAmbient();
  if (screen === 'cover') {
    for (const card of COVER_CARDS) {
      if (hit(card, pos.x, pos.y)) { handleButton(card.id); return; }
    }
    return;
  }
  for (const rect of view.overlayButtons || []) {
    if ((screen !== 'play' || paused) && hit(rect, pos.x, pos.y)) {
      handleButton(rect.id);
      return;
    }
  }
  for (const btn of HUD_BUTTONS) {
    if (hit(btn, pos.x, pos.y)) { handleButton(btn.id); return; }
  }
  const panel = panelAt(pos.x, pos.y);
  if (panel) {
    crosshair = null;
    doRing(panel.x, panel.y);
  }
});

// --- keyboard input -------------------------------------------------------------
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
    event.preventDefault();
  }
  startAmbient();
  if (key === 'm') { toggleMute(); return; }
  if (screen === 'cover') {
    if (key === 'enter' || key === ' ') beginScene(nextUnfinished());
    else if (/^[1-6]$/.test(key)) handleButton(`scene-${Number(key) - 1}`);
    return;
  }
  if (screen === 'rank') {
    if (key === 'enter' || key === ' ') handleButton('again');
    if (key === 'escape') handleButton('menu');
    return;
  }
  if (screen === 'complete' || screen === 'timeout') {
    if (key === 'enter' || key === ' ') {
      handleButton(screen === 'complete' && run.sceneIndex < SCENES.length - 1 ? 'next' : 'replay');
    } else if (key === 'r') handleButton('replay');
    else if (key === 'escape') handleButton('menu');
    return;
  }
  // Playing.
  if (key === 'p' || key === 'escape') { togglePause(); return; }
  if (paused) return;
  if (key === 'h') { doHint(); return; }
  if (key === 'r') { beginScene(run.sceneIndex); return; }
  if (/^[1-6]$/.test(key)) {
    const index = Number(key) - 1;
    if (index < campaign.unlocked) beginScene(index);
    return;
  }
  const step = event.shiftKey ? 4 : 17;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0],
    arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step],
    arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    if (!crosshair) crosshair = { x: PANEL_W / 2, y: PANEL_H / 2 };
    crosshair.x = Math.max(8, Math.min(PANEL_W - 8, crosshair.x + moves[key][0]));
    crosshair.y = Math.max(8, Math.min(PANEL_H - 8, crosshair.y + moves[key][1]));
    return;
  }
  if ((key === ' ' || key === 'enter') && crosshair) {
    doRing(crosshair.x, crosshair.y);
  }
});
window.addEventListener('keyup', (event) => {
  if (event.key === 'Shift') mouse.shift = false;
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Shift') mouse.shift = true;
});

// --- magnifier lens (hold Shift over a tank) ------------------------------------
function drawMagnifier() {
  if (screen !== 'play' || paused || !mouse.shift || !run) return;
  const panel = panelAt(mouse.x, mouse.y);
  if (!panel) return;
  const origin = mouse.x < STAGE_W / 2 ? PANEL_A : PANEL_B;
  const props = origin === PANEL_A ? run.propsA : run.propsB;
  const R = 118;
  const zoom = 1.85;
  ctx.save();
  ctx.beginPath();
  ctx.arc(mouse.x, mouse.y, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(mouse.x, mouse.y);
  ctx.scale(zoom, zoom);
  ctx.translate(-mouse.x, -mouse.y);
  drawTank(ctx, origin, run.scene, props, run.diffs, {
    t: view.t, found: run.found, hintTarget: -1, hintUntil: 0,
    ripples: [], crosshair: null, justFound: -1,
  }, '', '');
  ctx.restore();
  ctx.beginPath();
  ctx.arc(mouse.x, mouse.y, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mouse.x, mouse.y, R + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(8,48,73,0.9)';
  ctx.lineWidth = 3;
  ctx.stroke();
}

// --- deterministic screenshot modes ---------------------------------------------
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let frozen = false;
if (shot) {
  frozen = true;
  view.t = 2.4;
  if (shot === 'cover') {
    campaign.unlocked = 4;
    campaign.best[0] = { score: 1645, stars: 3 };
    campaign.best[1] = { score: 1310, stars: 2 };
    campaign.best[2] = { score: 1185, stars: 2 };
    screen = 'cover';
  } else if (shot === 'play' || shot === 'scene') {
    // &scene=N previews any tank in the same frozen mid-hunt state.
    const override = Number(params.get('scene'));
    const index = Number.isInteger(override) && override >= 0 && override < SCENES.length
      ? override
      : shot === 'play' ? 0 : 4;
    run = startScene(campaign, index);
    screen = 'play';
    const picks = shot === 'play' ? [0, 1, 3] : [0, 4, 5];
    for (const i of picks) {
      run.found[i] = true;
      run.foundCount += 1;
    }
    run.score = shot === 'play' ? 475 : 500;
    run.streak = 3;
    run.timeLeft = shot === 'play' ? 121 : 96;
    run.clock = run.timeTotal - run.timeLeft;
    justFound = picks[picks.length - 1];
    say(shot === 'play'
      ? '✓ The treasure chest is open (+175). 4 remain.'
      : '✓ The depth sign changed (+175). 5 remain.', 'good');
  } else if (shot === 'complete') {
    campaign.best = [
      { score: 1645, stars: 3 }, { score: 1310, stars: 2 },
      { score: 1185, stars: 2 }, { score: 1420, stars: 3 },
      { score: 1090, stars: 2 }, { score: 1275, stars: 3 },
    ];
    campaign.unlocked = 6;
    campaign.totalScore = campaign.best.reduce((s, b) => s + b.score, 0);
    campaign.finished = true;
    screen = 'rank';
  }
}

// --- main loop ------------------------------------------------------------------
let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  if (!frozen) {
    view.t += dt;
    if (screen === 'play' && run && !paused) {
      const event = tickRun(run, dt);
      const whole = Math.ceil(run.timeLeft);
      if (whole !== lastWholeSecond) {
        lastWholeSecond = whole;
        if (whole <= 10 && whole > 0) sfx.tick();
      }
      if (event === 'timeout') {
        screen = 'timeout';
        sfx.timeout();
        say('The doors are open — time ran out.', 'bad');
      }
    }
    if (screen === 'complete' && rankAt && view.t >= rankAt) {
      screen = 'rank';
      rankAt = 0;
      sfx.triumph();
    }
    ripples = ripples.filter((r) => view.t - r.at < 0.75);
  }
  view.ripples = ripples;
  view.crosshair = crosshair;
  view.justFound = view.t - justFoundAt < 0.55 ? justFound : -1;
  view.message = message;
  view.messageKind = messageKind;
  view.paused = paused;
  view.hoverId = hoverId;
  if (screen === 'cover') drawCover(ctx, campaign, view);
  else if (screen === 'play') drawPlay(ctx, run, view);
  else if (screen === 'complete') drawSceneComplete(ctx, run, view);
  else if (screen === 'timeout') drawTimeout(ctx, run, view);
  else if (screen === 'rank') drawRank(ctx, campaign, view);
  drawMagnifier();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
