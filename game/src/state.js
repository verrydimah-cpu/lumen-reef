// Pure game logic for Lumen Reef — no DOM, no canvas, no audio — so the
// headless smoke test can play whole campaigns through exactly the rules
// the browser game uses. The renderer only reads this state.

import { SCENES, buildPanels, PANEL_W, PANEL_H } from './scenes.js';

export const RULES = {
  findPoints: 150,
  streakBonus: 25,      // extra per consecutive find without a mistake
  wrongPoints: 40,      // score penalty for a wrong ring
  wrongSeconds: 3,      // time penalty for a wrong ring
  hintPoints: 75,
  hintsPerScene: 3,
  timeBonusPerSecond: 5,
  graceRadius: 1.18,    // click tolerance multiplier on each diff radius
};

// A fresh campaign: unlock progress, per-scene bests, totals.
export function createCampaign() {
  return {
    unlocked: 1,                       // scenes 0..unlocked-1 are playable
    best: SCENES.map(() => null),      // {score, stars} per scene
    totalScore: 0,
    totalFound: 0,
    finished: false,
  };
}

// Start (or restart) one scene. Returns the run object the UI mutates
// only through the functions below.
export function startScene(campaign, sceneIndex) {
  const scene = SCENES[sceneIndex];
  const { a, b, diffs } = buildPanels(scene);
  return {
    campaign,
    sceneIndex,
    scene,
    propsA: a,
    propsB: b,
    diffs,
    found: diffs.map(() => false),
    foundCount: 0,
    score: 0,
    streak: 0,
    wrong: 0,
    hintsLeft: RULES.hintsPerScene,
    hintsUsed: 0,
    hintTarget: -1,          // diff index currently pulsing, or -1
    hintUntil: 0,            // run-clock seconds when the pulse ends
    timeLeft: scene.time,
    timeTotal: scene.time,
    clock: 0,                // seconds since scene start
    status: 'playing',       // playing | complete | timeout
    lastFindAt: -10,
    stars: 0,
    timeBonus: 0,
  };
}

export function remaining(run) {
  return run.diffs.length - run.foundCount;
}

// Advance the scene clock. Returns 'timeout' on the tick time runs out.
export function tickRun(run, dt) {
  if (run.status !== 'playing') return null;
  run.clock += dt;
  run.timeLeft -= dt;
  if (run.timeLeft <= 0) {
    run.timeLeft = 0;
    run.status = 'timeout';
    run.streak = 0;
    return 'timeout';
  }
  return null;
}

// Ring a point in panel space (either tank — coordinates are shared).
// Returns {type:'found', index, points, label} | {type:'wrong'} |
// {type:'already'} | {type:'ignored'}.
export function ringAt(run, x, y) {
  if (run.status !== 'playing') return { type: 'ignored' };
  if (x < 0 || y < 0 || x > PANEL_W || y > PANEL_H) return { type: 'ignored' };
  // Nearest unfound difference within its grace radius wins.
  let best = -1;
  let bestDist = Infinity;
  run.diffs.forEach((d, i) => {
    if (run.found[i]) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r * RULES.graceRadius && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  if (best >= 0) {
    run.found[best] = true;
    run.foundCount += 1;
    const points = RULES.findPoints + run.streak * RULES.streakBonus;
    run.score += points;
    run.streak += 1;
    run.lastFindAt = run.clock;
    if (run.hintTarget === best) run.hintTarget = -1;
    if (remaining(run) === 0) completeScene(run);
    return { type: 'found', index: best, points, label: run.diffs[best].label };
  }
  // Clicking an already-ringed difference is free.
  const already = run.diffs.some((d, i) =>
    run.found[i] && Math.hypot(x - d.x, y - d.y) <= d.r * RULES.graceRadius);
  if (already) return { type: 'already' };
  run.wrong += 1;
  run.streak = 0;
  run.score = Math.max(0, run.score - RULES.wrongPoints);
  run.timeLeft = Math.max(0, run.timeLeft - RULES.wrongSeconds);
  if (run.timeLeft <= 0) {
    run.status = 'timeout';
  }
  return { type: 'wrong' };
}

// Spend a hint: pulses near a random unfound difference for a few seconds.
export function useHint(run, rng = Math.random) {
  if (run.status !== 'playing' || run.hintsLeft <= 0) return null;
  const open = run.diffs.map((d, i) => i).filter((i) => !run.found[i]);
  if (open.length === 0) return null;
  const index = open[Math.floor(rng() * open.length) % open.length];
  run.hintsLeft -= 1;
  run.hintsUsed += 1;
  run.score = Math.max(0, run.score - RULES.hintPoints);
  run.hintTarget = index;
  run.hintUntil = run.clock + 3.2;
  return index;
}

// Stars: 3 for a clean, quick sweep; 2 for a solid one; 1 for finishing.
export function starsFor(run) {
  const timeFrac = run.timeLeft / run.timeTotal;
  if (run.hintsUsed === 0 && run.wrong <= 2 && timeFrac >= 0.32) return 3;
  if (run.hintsUsed <= 1 && run.wrong <= 5 && timeFrac >= 0.14) return 2;
  return 1;
}

function completeScene(run) {
  run.status = 'complete';
  run.timeBonus = Math.round(run.timeLeft) * RULES.timeBonusPerSecond;
  run.score += run.timeBonus;
  run.stars = starsFor(run);
  const campaign = run.campaign;
  const prev = campaign.best[run.sceneIndex];
  if (!prev || run.score > prev.score) {
    campaign.best[run.sceneIndex] = { score: run.score, stars: run.stars };
  }
  campaign.unlocked = Math.max(
    campaign.unlocked,
    Math.min(SCENES.length, run.sceneIndex + 2),
  );
  campaign.totalScore = campaign.best.reduce((s, b) => s + (b ? b.score : 0), 0);
  campaign.totalFound = campaign.best.reduce(
    (s, b, i) => s + (b ? SCENES[i].diffs.length : 0), 0);
  campaign.finished = campaign.best.every(Boolean);
}

// Keeper rank from total stars across the campaign (max 18).
export function rankFor(campaign) {
  const stars = campaign.best.reduce((s, b) => s + (b ? b.stars : 0), 0);
  if (stars >= 17) return { title: 'Head Keeper of Lumen Reef', stars };
  if (stars >= 14) return { title: 'Senior Bubble Warden', stars };
  if (stars >= 11) return { title: 'Tank Inspector, First Class', stars };
  if (stars >= 8) return { title: 'Assistant Octopus Negotiator', stars };
  if (stars >= 5) return { title: 'Junior Glass Polisher', stars };
  return { title: 'Honorary Plankton', stars };
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
