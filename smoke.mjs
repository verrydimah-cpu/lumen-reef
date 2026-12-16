// Headless logic test for Lumen Reef: plays whole campaigns through the
// exact rules in game/src/state.js — scene validity, finding every
// difference, wrong-ring penalties, hints, timer expiry, completion,
// unlocking, stars and rank. Run: node smoke.mjs (exit 0 = all passed).

import { SCENES, TOTAL_DIFFS, PANEL_W, PANEL_H, buildPanels } from './game/src/scenes.js';
import {
  RULES, createCampaign, startScene, ringAt, useHint, tickRun,
  remaining, rankFor, formatClock,
} from './game/src/state.js';

let checks = 0;
let failures = 0;
function check(name, cond, detail = '') {
  checks += 1;
  if (!cond) {
    failures += 1;
    console.error(`FAIL ${name} ${detail}`);
  }
}

// --- scene data validity ------------------------------------------------------
check('six scenes', SCENES.length === 6, `got ${SCENES.length}`);
check('44 differences total', TOTAL_DIFFS === 44, `got ${TOTAL_DIFFS}`);
const sceneIds = new Set();
for (const scene of SCENES) {
  check(`${scene.id} unique id`, !sceneIds.has(scene.id));
  sceneIds.add(scene.id);
  check(`${scene.id} has 7-8 diffs`, scene.diffs.length >= 7 && scene.diffs.length <= 8,
    `got ${scene.diffs.length}`);
  check(`${scene.id} time sane`, scene.time >= 120 && scene.time <= 200);
  const propIds = scene.props.map((p) => p.id);
  check(`${scene.id} prop ids unique`, new Set(propIds).size === propIds.length);
  const { a, b, diffs } = buildPanels(scene);
  check(`${scene.id} panels built`, a.length === scene.props.length && b.length > 0);
  // Panels must actually differ (B is not a copy of A).
  check(`${scene.id} panels differ`, JSON.stringify(a) !== JSON.stringify(b));
  diffs.forEach((d, i) => {
    check(`${scene.id} diff ${i} inside panel`,
      d.x > 20 && d.x < PANEL_W - 20 && d.y > 16 && d.y < PANEL_H - 10,
      `at ${d.x},${d.y}`);
    check(`${scene.id} diff ${i} radius fair`, d.r >= 38 && d.r <= 58, `r=${d.r}`);
    check(`${scene.id} diff ${i} labelled`, typeof d.label === 'string' && d.label.length > 8);
  });
  // Differences are distinct: no two centres within 70px (clicks stay fair).
  for (let i = 0; i < diffs.length; i++) {
    for (let j = i + 1; j < diffs.length; j++) {
      const dist = Math.hypot(diffs[i].x - diffs[j].x, diffs[i].y - diffs[j].y);
      check(`${scene.id} diffs ${i}/${j} distinct`, dist >= 70, `dist ${dist.toFixed(0)}`);
    }
  }
  // Every edit op targets a real prop (or adds one).
  for (const diff of scene.diffs) {
    const op = diff.op;
    const target = op.remove || (op.set && op.set[0]) || (op.move && op.move[0]);
    if (target) check(`${scene.id} op target ${target} exists`, propIds.includes(target));
    if (op.add) check(`${scene.id} added prop is new`, !propIds.includes(op.add.id));
  }
}

// --- full campaign playthrough --------------------------------------------------
const campaign = createCampaign();
check('campaign starts with 1 unlocked', campaign.unlocked === 1);
let totalFoundClicks = 0;
SCENES.forEach((scene, index) => {
  const run = startScene(campaign, index);
  check(`${scene.id} starts playing`, run.status === 'playing');
  check(`${scene.id} remaining = diffs`, remaining(run) === scene.diffs.length);
  // One wrong ring somewhere provably empty: far corner scan for a safe point.
  let safe = null;
  for (let y = 24; y < PANEL_H && !safe; y += 16) {
    for (let x = 24; x < PANEL_W; x += 16) {
      if (run.diffs.every((d) => Math.hypot(x - d.x, y - d.y) > d.r * RULES.graceRadius + 6)) {
        safe = { x, y };
        break;
      }
    }
  }
  check(`${scene.id} has an empty spot`, safe !== null);
  const scoreBefore = run.score;
  const timeBefore = run.timeLeft;
  const wrong = ringAt(run, safe.x, safe.y);
  check(`${scene.id} wrong ring detected`, wrong.type === 'wrong');
  check(`${scene.id} wrong costs time`, run.timeLeft === timeBefore - RULES.wrongSeconds);
  check(`${scene.id} wrong score floored`, run.score === Math.max(0, scoreBefore - RULES.wrongPoints));
  check(`${scene.id} wrong breaks streak`, run.streak === 0);
  // A hint points at an unfound difference and costs points.
  const hinted = useHint(run, () => 0);
  check(`${scene.id} hint targets unfound`, hinted !== null && !run.found[hinted]);
  check(`${scene.id} hints decrement`, run.hintsLeft === RULES.hintsPerScene - 1);
  // Find every difference by clicking its centre.
  run.diffs.forEach((d, i) => {
    const result = ringAt(run, d.x, d.y);
    totalFoundClicks += 1;
    check(`${scene.id} diff ${i} found`, result.type === 'found' && result.index === i);
    check(`${scene.id} diff ${i} points`, result.points >= RULES.findPoints);
  });
  check(`${scene.id} complete`, run.status === 'complete');
  check(`${scene.id} none remain`, remaining(run) === 0);
  check(`${scene.id} stars 1-3`, run.stars >= 1 && run.stars <= 3);
  check(`${scene.id} time bonus added`, run.timeBonus > 0);
  check(`${scene.id} best recorded`, campaign.best[index]?.score === run.score);
  check(`${scene.id} unlocks next`,
    campaign.unlocked === Math.min(SCENES.length, index + 2));
  // Clicking after completion is ignored.
  check(`${scene.id} post-complete click ignored`,
    ringAt(run, 100, 100).type === 'ignored');
});
check('all 44 diffs clicked', totalFoundClicks === 44);
check('campaign finished', campaign.finished === true);
check('campaign total found', campaign.totalFound === 44);
check('campaign total score positive', campaign.totalScore > 44 * RULES.findPoints);
const rank = rankFor(campaign);
check('rank awarded', rank.title.length > 4 && rank.stars >= 6, JSON.stringify(rank));

// --- already-ringed click is free ----------------------------------------------
{
  const run = startScene(createCampaign(), 0);
  const d = run.diffs[0];
  ringAt(run, d.x, d.y);
  const score = run.score;
  const again = ringAt(run, d.x, d.y);
  check('re-ring is already', again.type === 'already');
  check('re-ring costs nothing', run.score === score && run.wrong === 0);
}

// --- timer expiry ---------------------------------------------------------------
{
  const run = startScene(createCampaign(), 0);
  let event = null;
  for (let i = 0; i < 400 && !event; i++) event = tickRun(run, 0.5);
  check('timer expires', event === 'timeout' && run.status === 'timeout');
  check('time floored at 0', run.timeLeft === 0);
  check('click after timeout ignored', ringAt(run, run.diffs[0].x, run.diffs[0].y).type === 'ignored');
  check('hint after timeout null', useHint(run) === null);
}

// --- wrong rings can end the scene ----------------------------------------------
{
  const run = startScene(createCampaign(), 5);
  run.timeLeft = 2;
  const safe = { x: 24, y: 470 };
  check('safe corner really safe',
    run.diffs.every((d) => Math.hypot(safe.x - d.x, safe.y - d.y) > d.r * RULES.graceRadius));
  const result = ringAt(run, safe.x, safe.y);
  check('wrong ring at low time', result.type === 'wrong');
  check('wrong ring can time out', run.status === 'timeout' && run.timeLeft === 0);
}

// --- hints run out ----------------------------------------------------------------
{
  const run = startScene(createCampaign(), 1);
  for (let i = 0; i < RULES.hintsPerScene; i++) {
    check(`hint ${i + 1} granted`, useHint(run, () => 0.5) !== null);
  }
  check('fourth hint refused', useHint(run) === null && run.hintsLeft === 0);
}

// --- streak scoring + perfect-run stars -------------------------------------------
{
  const c = createCampaign();
  const run = startScene(c, 0);
  const points = run.diffs.map((d) => ringAt(run, d.x, d.y).points);
  check('streak points grow', points[1] > points[0] && points[2] > points[1],
    points.join(','));
  check('perfect run earns 3 stars', run.stars === 3, `stars ${run.stars}`);
}

// --- clock formatting ---------------------------------------------------------------
check('clock 0', formatClock(0) === '0:00');
check('clock 65', formatClock(65) === '1:05');
check('clock 170', formatClock(170) === '2:50');

if (failures > 0) {
  console.error(`\n${failures} of ${checks} checks FAILED`);
  process.exit(1);
}
console.log(`ALL PASSED — ${checks} checks, ${SCENES.length} scenes, ${TOTAL_DIFFS} differences, full campaign played.`);
