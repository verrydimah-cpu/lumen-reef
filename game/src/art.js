// Procedural canvas art for Lumen Reef: every creature, plant and prop is
// drawn from paths and gradients — no images, no fonts beyond the system
// stack, nothing loaded. Each painter draws one prop centred on its own
// origin at scale 1 (roughly 90px across); the renderer translates, flips
// and scales. `t` is seconds for gentle idle motion (frozen in screenshots).

import { rngKit } from './rng.js';
import { PANEL_W, PANEL_H, FLOOR_Y } from './scenes.js';

function circ(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function eye(ctx, x, y, r = 3.4) {
  circ(ctx, x, y, r, '#10222e');
  circ(ctx, x + r * 0.35, y - r * 0.35, r * 0.38, '#ffffff');
}

// --- backdrop ---------------------------------------------------------------

// Water, god rays, distant silhouettes, sandy floor and seeded decor.
// Identical for both tanks (same seed), so decor never fakes a difference.
export function drawWater(ctx, palette, seed, t) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, palette.top);
  g.addColorStop(0.55, palette.mid);
  g.addColorStop(1, palette.deep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Slanted god rays from the surface.
  ctx.save();
  ctx.fillStyle = palette.ray;
  const rngRays = rngKit(seed * 7 + 1);
  for (let i = 0; i < 5; i++) {
    const x = rngRays.range(-40, PANEL_W - 60);
    const w = rngRays.range(34, 84);
    const sway = Math.sin(t * 0.4 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(x + sway, 0);
    ctx.lineTo(x + w + sway, 0);
    ctx.lineTo(x + w + 130, PANEL_H * 0.82);
    ctx.lineTo(x + 130, PANEL_H * 0.82);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Far silhouettes: soft reef humps and kelp ghosts.
  const rngFar = rngKit(seed * 13 + 2);
  ctx.fillStyle = palette.far;
  for (let i = 0; i < 6; i++) {
    const x = rngFar.range(0, PANEL_W);
    const w = rngFar.range(90, 190);
    const h = rngFar.range(50, 130);
    ctx.beginPath();
    ctx.ellipse(x, FLOOR_Y + 26, w / 2, h / 2, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 7; i++) {
    const x = rngFar.range(10, PANEL_W - 10);
    const h = rngFar.range(120, 250);
    ctx.beginPath();
    ctx.moveTo(x - 7, FLOOR_Y + 10);
    ctx.quadraticCurveTo(x + 16, FLOOR_Y - h * 0.6, x + Math.sin(t + i) * 8, FLOOR_Y - h);
    ctx.quadraticCurveTo(x - 14, FLOOR_Y - h * 0.5, x + 7, FLOOR_Y + 10);
    ctx.closePath();
    ctx.fill();
  }

  // Sandy floor with a wavy lip.
  const sg = ctx.createLinearGradient(0, FLOOR_Y, 0, PANEL_H);
  sg.addColorStop(0, palette.sand);
  sg.addColorStop(1, palette.sandDark);
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(0, PANEL_H);
  ctx.lineTo(0, FLOOR_Y + 14);
  const rngSand = rngKit(seed * 17 + 3);
  for (let x = 0; x <= PANEL_W; x += 48) {
    ctx.quadraticCurveTo(x + 24, FLOOR_Y + rngSand.range(-4, 16), x + 48, FLOOR_Y + 12);
  }
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.closePath();
  ctx.fill();

  // Pebbles and plankton motes.
  const rngDeco = rngKit(seed * 19 + 4);
  for (let i = 0; i < 34; i++) {
    const x = rngDeco.range(6, PANEL_W - 6);
    const y = rngDeco.range(FLOOR_Y + 18, PANEL_H - 8);
    ell(ctx, x, y, rngDeco.range(3, 9), rngDeco.range(2, 4.5),
      rngDeco.chance(0.5) ? 'rgba(90,70,50,0.35)' : 'rgba(255,255,255,0.35)');
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 42; i++) {
    const x = rngDeco.range(4, PANEL_W - 4);
    const y = (rngDeco.range(0, PANEL_H) + t * rngDeco.range(2, 7)) % PANEL_H;
    circ(ctx, x, y, rngDeco.range(0.8, 2.1), 'rgba(255,255,255,0.45)');
  }

  // Surface shimmer line.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let x = 0; x < PANEL_W; x += 26) {
    ell(ctx, x + 13 + Math.sin(t * 1.3 + x) * 3, 7, 11, 2.6, 'rgba(255,255,255,0.30)');
  }
}

// --- creatures --------------------------------------------------------------

function drawFish(ctx, p, t) {
  const wag = Math.sin(t * 5 + p.x * 0.05) * 0.16;
  // Tail.
  ctx.save();
  ctx.translate(-34, 0);
  ctx.rotate(wag);
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.lineTo(-24, -19);
  ctx.quadraticCurveTo(-16, 0, -24, 19);
  ctx.closePath();
  ctx.fillStyle = p.c2;
  ctx.fill();
  ctx.restore();
  // Body.
  const g = ctx.createLinearGradient(0, -24, 0, 24);
  g.addColorStop(0, p.c1);
  g.addColorStop(1, p.c2);
  ell(ctx, 0, 0, 42, 23, g);
  ell(ctx, 8, 8, 30, 13, 'rgba(255,255,255,0.35)');
  if (p.striped) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 23, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = p.c2;
    const n = p.n || 3;
    for (let i = 0; i < n; i++) {
      const x = -26 + i * (52 / Math.max(1, n - 1 || 1));
      ctx.save();
      ctx.translate(x, 0);
      ctx.rotate(0.18);
      ctx.fillRect(-3, -26, 6, 52);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  // Dorsal + pectoral fins.
  ctx.beginPath();
  ctx.moveTo(-8, -19);
  ctx.quadraticCurveTo(8, -34, 24, -18);
  ctx.quadraticCurveTo(8, -12, -8, -19);
  ctx.fillStyle = p.c2;
  ctx.fill();
  ell(ctx, 4, 10, 13, 6, p.c2, 0.7);
  eye(ctx, 27, -5, 4);
  ctx.beginPath();
  ctx.arc(38, 3, 5, 0.4, 2.2);
  ctx.strokeStyle = 'rgba(16,34,46,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawAngelfish(ctx, p, t) {
  const wag = Math.sin(t * 4 + p.y * 0.04) * 0.12;
  ctx.save();
  ctx.translate(-30, 0);
  ctx.rotate(wag);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-30, -26);
  ctx.quadraticCurveTo(-20, 0, -30, 26);
  ctx.closePath();
  ctx.fillStyle = p.c2;
  ctx.fill();
  ctx.restore();
  // Tall disc body.
  const g = ctx.createLinearGradient(0, -40, 0, 40);
  g.addColorStop(0, p.c1);
  g.addColorStop(1, p.c2);
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.quadraticCurveTo(10, -42, -22, -30);
  ctx.quadraticCurveTo(-34, 0, -22, 30);
  ctx.quadraticCurveTo(10, 42, 34, 0);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = p.c2;
  for (let i = 0; i < (p.n || 3); i++) ctx.fillRect(-18 + i * 17, -44, 6, 88);
  ctx.globalAlpha = 1;
  ell(ctx, 6, 14, 24, 15, 'rgba(255,255,255,0.30)');
  ctx.restore();
  // Long trailing fins.
  ctx.strokeStyle = p.c2;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 30);
  ctx.quadraticCurveTo(-14, 52, -26, 62);
  ctx.moveTo(10, 32);
  ctx.quadraticCurveTo(4, 54, -6, 64);
  ctx.stroke();
  eye(ctx, 22, -8, 4.2);
}

function drawTurtle(ctx, p, t) {
  const paddle = Math.sin(t * 2.6 + p.x * 0.03) * 0.35;
  // Flippers.
  for (const [fx, fy, ph] of [[-26, 16, 0], [24, 18, 2.4], [-30, -14, 3.4], [26, -16, 1.2]]) {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate((fy > 0 ? 0.7 : -0.7) + Math.sin(t * 2.6 + ph) * 0.3);
    ell(ctx, 0, 0, 17, 7.5, p.c1);
    ctx.restore();
  }
  void paddle;
  // Shell dome with scute spots (count is a possible difference).
  const g = ctx.createRadialGradient(-8, -14, 6, 0, 0, 46);
  g.addColorStop(0, p.c1);
  g.addColorStop(1, p.c2);
  ell(ctx, 0, 0, 44, 30, g);
  ell(ctx, 0, 4, 34, 21, 'rgba(255,255,255,0.14)');
  const rng = rngKit(991);
  ctx.fillStyle = 'rgba(10,40,26,0.45)';
  for (let i = 0; i < (p.n || 5); i++) {
    const a = (i / Math.max(1, p.n || 5)) * Math.PI * 2;
    ell(ctx, Math.cos(a) * 22, Math.sin(a) * 13, 8.5, 6, 'rgba(10,40,26,0.4)');
  }
  void rng;
  ell(ctx, 0, -2, 11, 8, 'rgba(10,40,26,0.4)');
  // Head.
  circ(ctx, 50, -4, 12.5, p.c1);
  ell(ctx, 56, 2, 8, 5.5, 'rgba(255,255,255,0.35)');
  eye(ctx, 54, -8, 3.2);
  circ(ctx, 48, 1, 3.4, 'rgba(255,150,150,0.55)');
}

function drawSeahorse(ctx, p, t) {
  const sway = Math.sin(t * 2 + p.y * 0.05) * 0.05;
  ctx.save();
  ctx.rotate(sway);
  const g = ctx.createLinearGradient(0, -44, 0, 44);
  g.addColorStop(0, p.c1);
  g.addColorStop(1, p.c2);
  ctx.fillStyle = g;
  // Curled body: a tapered S with a spiral tail.
  ctx.beginPath();
  ctx.moveTo(6, -40);
  ctx.quadraticCurveTo(26, -34, 24, -14);
  ctx.quadraticCurveTo(22, 6, 6, 16);
  ctx.quadraticCurveTo(-8, 26, -2, 40);
  ctx.quadraticCurveTo(4, 52, 16, 48);
  ctx.quadraticCurveTo(24, 44, 18, 36);
  ctx.lineTo(10, 40);
  ctx.quadraticCurveTo(4, 36, 8, 28);
  ctx.quadraticCurveTo(18, 12, 8, -6);
  ctx.quadraticCurveTo(0, -24, -6, -34);
  ctx.closePath();
  ctx.fill();
  // Belly rings.
  ctx.strokeStyle = 'rgba(90,45,0,0.35)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(8, -18 + i * 11, 13 - i * 0.7, -0.7, 1.15);
    ctx.stroke();
  }
  // Snout + coronet.
  rr(ctx, 16, -44, 24, 9, 4.5, p.c1);
  circ(ctx, 40, -39.5, 4.6, p.c2);
  for (let i = 0; i < 3; i++) circ(ctx, -2 + i * 7, -46 - (i === 1 ? 5 : 0), 4.4, p.c2);
  // Fluttering dorsal fin.
  ell(ctx, -14, -2, 13, 7, 'rgba(255,255,255,0.55)', -0.6 + Math.sin(t * 9) * 0.25);
  eye(ctx, 10, -36, 3.6);
  circ(ctx, 16, -28, 4, 'rgba(255,130,130,0.5)');
  ctx.restore();
}

function drawCrab(ctx, p, t) {
  const snap = Math.sin(t * 3 + p.x) * 0.14;
  // Legs.
  ctx.strokeStyle = p.c1;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(side * 24, 6 + i * 4);
      ctx.quadraticCurveTo(side * 44, 2 + i * 7, side * 50, 18 + i * 5);
      ctx.stroke();
    }
    // Claw arm + pincer.
    ctx.beginPath();
    ctx.moveTo(side * 20, -8);
    ctx.quadraticCurveTo(side * 40, -20, side * 44, -32);
    ctx.stroke();
    ctx.save();
    ctx.translate(side * 46, -36);
    ctx.rotate(side * (0.5 + snap));
    ell(ctx, 0, -8, 10, 15, p.c1, side * 0.35);
    ell(ctx, side * 8, -4, 7, 11, p.c2, side * -0.5);
    ctx.restore();
  }
  // Shell.
  const g = ctx.createRadialGradient(-8, -12, 6, 0, 0, 40);
  g.addColorStop(0, p.c2);
  g.addColorStop(1, p.c1);
  ell(ctx, 0, 0, 36, 24, g);
  ctx.strokeStyle = 'rgba(90,10,20,0.35)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -4, 24, 0.25, Math.PI - 0.25);
  ctx.stroke();
  // Eye stalks.
  ctx.strokeStyle = p.c1;
  ctx.lineWidth = 4;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 10, -18);
    ctx.lineTo(side * 13, -32);
    ctx.stroke();
    circ(ctx, side * 13, -34, 6, '#ffffff');
    eye(ctx, side * 13, -34, 3.2);
  }
  ctx.beginPath();
  ctx.arc(0, 6, 9, 0.25, Math.PI - 0.25);
  ctx.strokeStyle = 'rgba(90,10,20,0.6)';
  ctx.lineWidth = 2.6;
  ctx.stroke();
}

function drawJelly(ctx, p, t) {
  const pulse = 1 + Math.sin(t * 2.2 + p.x * 0.04) * 0.06;
  ctx.save();
  ctx.scale(pulse, 2 - pulse > 1.06 ? 1 : 1 / pulse);
  // Tentacles.
  ctx.strokeStyle = p.c2;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.8;
  for (let i = -3; i <= 3; i++) {
    const x = i * 9;
    ctx.beginPath();
    ctx.moveTo(x, 8);
    ctx.bezierCurveTo(x + Math.sin(t * 2 + i) * 8, 30, x - Math.sin(t * 2 + i) * 8, 48, x + Math.sin(t * 1.6 + i * 2) * 10, 66);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Bell.
  const g = ctx.createRadialGradient(-10, -22, 6, 0, 0, 46);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.35, p.c1);
  g.addColorStop(1, p.c2);
  ctx.beginPath();
  ctx.moveTo(-38, 10);
  ctx.quadraticCurveTo(-40, -34, 0, -38);
  ctx.quadraticCurveTo(40, -34, 38, 10);
  for (let i = 0; i < 6; i++) {
    ctx.quadraticCurveTo(38 - (i * 76) / 6 - 6, 20, 38 - ((i + 1) * 76) / 6, 10);
  }
  ctx.closePath();
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = g;
  ctx.fill();
  ctx.globalAlpha = 1;
  ell(ctx, -14, -20, 13, 7, 'rgba(255,255,255,0.65)', -0.5);
  circ(ctx, -11, -4, 4.6, 'rgba(255,130,170,0.6)');
  circ(ctx, 13, -4, 4.6, 'rgba(255,130,170,0.6)');
  eye(ctx, -7, -10, 3);
  eye(ctx, 9, -10, 3);
  ctx.restore();
}

function drawEel(ctx, p, t) {
  ctx.lineCap = 'round';
  // Sinuous body in two passes (dark edge, bright core).
  for (const [w, col] of [[21, p.c2], [15, p.c1]]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(-52, 22);
    ctx.bezierCurveTo(-30, -16 + Math.sin(t * 2.4) * 5, 2, 26, 26, -6);
    ctx.quadraticCurveTo(40, -24, 54, -18);
    ctx.stroke();
  }
  // Spots along the back.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 6; i++) circ(ctx, -40 + i * 15, 8 - Math.sin(i * 1.2) * 12, 3.4, 'rgba(255,255,255,0.5)');
  ell(ctx, 56, -18, 13, 9, p.c1, -0.25);
  eye(ctx, 60, -22, 3.2);
  ctx.beginPath();
  ctx.arc(64, -13, 4.6, 0.3, 2.4);
  ctx.strokeStyle = 'rgba(10,40,30,0.6)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
}

function drawRay(ctx, p, t) {
  const flap = Math.sin(t * 2.8 + p.x * 0.03) * 10;
  // Whip tail.
  ctx.strokeStyle = p.c1;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-46, 6);
  ctx.quadraticCurveTo(-84, 16 + flap, -112, 2 + flap * 1.6);
  ctx.stroke();
  // Diamond wings.
  const g = ctx.createLinearGradient(0, -34, 0, 34);
  g.addColorStop(0, p.c1);
  g.addColorStop(1, p.c2);
  ctx.beginPath();
  ctx.moveTo(56, 0);
  ctx.quadraticCurveTo(14, -54 - flap, -52, -14);
  ctx.quadraticCurveTo(-24, 6, -52, 18);
  ctx.quadraticCurveTo(10, 50 + flap, 56, 0);
  ctx.fillStyle = g;
  ctx.fill();
  ell(ctx, 8, 0, 30, 15, 'rgba(255,255,255,0.35)');
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (const [x, y] of [[-16, -12], [6, -18], [22, -6], [-4, 10], [16, 12], [-26, 2]]) {
    circ(ctx, x, y, 4.2, 'rgba(255,255,255,0.55)');
  }
  eye(ctx, 40, -7, 3.4);
  eye(ctx, 40, 7, 3.4);
}

function drawAngler(ctx, p, t) {
  // Tail + fins.
  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.lineTo(-62, -22);
  ctx.quadraticCurveTo(-52, 0, -62, 22);
  ctx.closePath();
  ctx.fillStyle = p.c1;
  ctx.fill();
  ell(ctx, -4, 30, 16, 7, p.c1, 0.6);
  // Bulbous body.
  const g = ctx.createRadialGradient(6, -16, 8, 0, 0, 52);
  g.addColorStop(0, '#6c63c9');
  g.addColorStop(1, p.c1);
  ell(ctx, 0, 0, 46, 36, g);
  // Jagged grin.
  ctx.beginPath();
  ctx.moveTo(8, 8);
  ctx.quadraticCurveTo(34, 20, 46, 2);
  ctx.quadraticCurveTo(30, 30, 8, 22);
  ctx.closePath();
  ctx.fillStyle = '#140f2e';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 5; i++) {
    const x = 14 + i * 7;
    ctx.beginPath();
    ctx.moveTo(x, 13 + Math.sin(i) * 3);
    ctx.lineTo(x + 3.4, 13 + Math.sin(i) * 3);
    ctx.lineTo(x + 1.7, 21 + Math.sin(i) * 3);
    ctx.closePath();
    ctx.fill();
  }
  eye(ctx, 26, -14, 4.6);
  // Lure stalk + bulb (lit is a difference).
  ctx.strokeStyle = p.c1;
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, -30);
  ctx.quadraticCurveTo(30, -58, 52, -54);
  ctx.stroke();
  if (p.lit) {
    const glow = ctx.createRadialGradient(56, -52, 2, 56, -52, 34);
    glow.addColorStop(0, 'rgba(255,240,170,0.95)');
    glow.addColorStop(0.4, 'rgba(255,210,90,0.45)');
    glow.addColorStop(1, 'rgba(255,210,90,0)');
    circ(ctx, 56, -52, 34, glow);
    circ(ctx, 56, -52, 8.5, '#fff3b0');
    circ(ctx, 53, -55, 3, '#ffffff');
  } else {
    circ(ctx, 56, -52, 8.5, '#4a4a63');
    circ(ctx, 53, -55, 2.6, 'rgba(255,255,255,0.4)');
  }
  void t;
}

function drawOctoMini(ctx, p, t) {
  const bob = Math.sin(t * 2 + p.x) * 2.5;
  ctx.save();
  ctx.translate(0, bob);
  // Tentacles.
  ctx.strokeStyle = p.c1;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 9, 22);
    ctx.quadraticCurveTo(i * 13, 40, i * 13 + Math.sin(t * 3 + i * 1.4) * 6, 50);
    ctx.stroke();
  }
  const g = ctx.createRadialGradient(-12, -24, 8, 0, 0, 48);
  g.addColorStop(0, p.c2);
  g.addColorStop(1, p.c1);
  ctx.beginPath();
  ctx.moveTo(-36, 26);
  ctx.quadraticCurveTo(-40, -34, 0, -40);
  ctx.quadraticCurveTo(40, -34, 36, 26);
  ctx.quadraticCurveTo(0, 38, -36, 26);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (const [x, y, r] of [[-18, -22, 5], [8, -30, 4], [20, -12, 5.5], [-4, -12, 3.6]]) {
    circ(ctx, x, y, r, 'rgba(255,255,255,0.35)');
  }
  if (p.eyes === 'shut') {
    ctx.strokeStyle = '#2b1050';
    ctx.lineWidth = 3.4;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(side * 13, -2, 7, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    // A sleepy "z".
    ctx.fillStyle = '#cdb4ff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('z', 30, -34);
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('z', 44, -48);
  } else {
    circ(ctx, -13, -4, 8, '#ffffff');
    circ(ctx, 13, -4, 8, '#ffffff');
    eye(ctx, -11, -4, 4.4);
    eye(ctx, 15, -4, 4.4);
  }
  circ(ctx, -24, 8, 5.5, 'rgba(255,140,190,0.65)');
  circ(ctx, 24, 8, 5.5, 'rgba(255,140,190,0.65)');
  ctx.beginPath();
  ctx.arc(0, 6, 8, 0.2, Math.PI - 0.2);
  ctx.strokeStyle = '#2b1050';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function drawFrog(ctx, p, t) {
  const blink = Math.sin(t * 0.9 + p.x) > 0.97;
  ell(ctx, -26, 16, 18, 9, p.c1, 0.5);
  ell(ctx, 26, 16, 18, 9, p.c1, -0.5);
  const g = ctx.createRadialGradient(-8, -16, 6, 0, 0, 40);
  g.addColorStop(0, '#8fe388');
  g.addColorStop(1, p.c1);
  ell(ctx, 0, 2, 34, 27, g);
  ell(ctx, 0, 12, 22, 15, p.c2);
  for (const side of [-1, 1]) {
    circ(ctx, side * 17, -24, 11, p.c1);
    circ(ctx, side * 17, -25, 8.4, '#ffffff');
    if (blink) {
      ctx.strokeStyle = '#1d4023';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(side * 17 - 7, -25);
      ctx.lineTo(side * 17 + 7, -25);
      ctx.stroke();
    } else eye(ctx, side * 17, -25, 4.4);
  }
  circ(ctx, -20, 2, 5.5, 'rgba(255,150,150,0.6)');
  circ(ctx, 20, 2, 5.5, 'rgba(255,150,150,0.6)');
  ctx.beginPath();
  ctx.arc(0, -2, 15, 0.3, Math.PI - 0.3);
  ctx.strokeStyle = '#1d4023';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawPenguin(ctx, p, t) {
  const waddle = Math.sin(t * 3 + p.x) * 0.04;
  ctx.save();
  ctx.rotate(waddle);
  ell(ctx, -12, 44, 13, 5.5, '#fb8500');
  ell(ctx, 13, 44, 13, 5.5, '#fb8500');
  // Flippers.
  ell(ctx, -30, 2, 9, 24, '#22303c', 0.35);
  ell(ctx, 30, 2, 9, 24, '#22303c', -0.35);
  const g = ctx.createLinearGradient(0, -46, 0, 46);
  g.addColorStop(0, '#3c5468');
  g.addColorStop(1, '#22303c');
  ell(ctx, 0, 0, 31, 45, g);
  ell(ctx, 0, 12, 21, 31, '#ffffff');
  circ(ctx, -11, -26, 7.5, '#ffffff');
  circ(ctx, 11, -26, 7.5, '#ffffff');
  eye(ctx, -11, -26, 3.8);
  eye(ctx, 11, -26, 3.8);
  ctx.beginPath();
  ctx.moveTo(-6, -17);
  ctx.lineTo(6, -17);
  ctx.lineTo(0, -8);
  ctx.closePath();
  ctx.fillStyle = '#fb8500';
  ctx.fill();
  circ(ctx, -19, -14, 5, 'rgba(255,150,170,0.55)');
  circ(ctx, 19, -14, 5, 'rgba(255,150,170,0.55)');
  // Scarf (colour is a difference).
  rr(ctx, -24, -6, 48, 13, 6.5, p.scarf || '#e63946');
  rr(ctx, 12, 4, 13, 30, 5, p.scarf || '#e63946');
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 3; i++) ctx.fillRect(13.5, 26 + i * 3.4, 10, 1.8);
  ctx.restore();
}

function drawSeal(ctx, p, t) {
  const wag = Math.sin(t * 3.4 + p.x) * 0.2;
  ctx.save();
  ctx.translate(-44, 6);
  ctx.rotate(wag);
  ell(ctx, -12, -8, 17, 7, p.c1, -0.6);
  ell(ctx, -12, 10, 17, 7, p.c1, 0.6);
  ctx.restore();
  const g = ctx.createLinearGradient(0, -26, 0, 26);
  g.addColorStop(0, p.c1);
  g.addColorStop(1, p.c2);
  ell(ctx, 0, 0, 50, 25, g);
  ell(ctx, 6, 10, 36, 13, 'rgba(255,255,255,0.5)');
  ell(ctx, -2, 22, 16, 7, p.c1, 0.4);
  circ(ctx, 48, -12, 17, p.c1);
  ell(ctx, 58, -6, 10, 7.5, p.c2);
  circ(ctx, 64, -10, 3.6, '#22303c');
  eye(ctx, 50, -17, 3.8);
  ctx.strokeStyle = 'rgba(34,48,60,0.6)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(58, -4 + i * 3);
    ctx.lineTo(76, -8 + i * 5);
    ctx.stroke();
  }
  circ(ctx, 42, -4, 4.6, 'rgba(255,150,170,0.5)');
}

function drawNarwhal(ctx, p, t) {
  const wag = Math.sin(t * 3 + p.x * 0.04) * 0.14;
  ctx.save();
  ctx.translate(-46, 0);
  ctx.rotate(wag);
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(-26, -18);
  ctx.quadraticCurveTo(-16, 0, -26, 18);
  ctx.closePath();
  ctx.fillStyle = p.c1;
  ctx.fill();
  ctx.restore();
  const g = ctx.createLinearGradient(0, -26, 0, 26);
  g.addColorStop(0, p.c1);
  g.addColorStop(1, p.c2);
  ell(ctx, 0, 0, 54, 25, g);
  ell(ctx, 10, 10, 38, 13, 'rgba(255,255,255,0.55)');
  ctx.fillStyle = 'rgba(90,120,150,0.5)';
  for (const [x, y] of [[-30, -10], [-8, -16], [16, -12], [-18, 2]]) {
    circ(ctx, x, y, 4.6, 'rgba(90,120,150,0.45)');
  }
  ell(ctx, 2, 20, 15, 6.5, p.c1, 0.55);
  // Spiral horn (length is a difference).
  const hornLen = 52 * (p.horn || 1);
  ctx.save();
  ctx.translate(50, -6);
  ctx.rotate(-0.1);
  ctx.beginPath();
  ctx.moveTo(0, -5);
  ctx.lineTo(hornLen, 0);
  ctx.lineTo(0, 5);
  ctx.closePath();
  ctx.fillStyle = '#f7ead1';
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,120,70,0.7)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    const x = (hornLen / 6) * i;
    ctx.beginPath();
    ctx.moveTo(x, -5 + i * 0.7);
    ctx.lineTo(x + 5, 5 - i * 0.7);
    ctx.stroke();
  }
  ctx.restore();
  eye(ctx, 38, -6, 4);
  circ(ctx, 44, 4, 4.6, 'rgba(255,150,170,0.5)');
}

// --- plants & scenery -------------------------------------------------------

function drawCoral(ctx, p, t) {
  ctx.lineCap = 'round';
  const branch = (x, y, ang, len, w, depth) => {
    if (depth === 0 || len < 7) {
      circ(ctx, x, y, w * 0.85, p.c2);
      return;
    }
    const sway = Math.sin(t * 1.4 + x * 0.05 + depth) * 0.03;
    const nx = x + Math.sin(ang + sway) * len;
    const ny = y - Math.cos(ang + sway) * len;
    ctx.strokeStyle = p.c1;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.sin(ang) * len * 0.5, y - Math.cos(ang) * len * 0.55, nx, ny);
    ctx.stroke();
    branch(nx, ny, ang - 0.42, len * 0.74, w * 0.72, depth - 1);
    branch(nx, ny, ang + 0.38, len * 0.78, w * 0.72, depth - 1);
    if (depth > 2) branch(nx, ny, ang + 0.05, len * 0.7, w * 0.66, depth - 1);
  };
  ell(ctx, 0, 4, 30, 9, 'rgba(0,0,0,0.18)');
  branch(0, 2, -0.12, 34, 13, 4);
  branch(-16, 4, -0.5, 24, 10, 3);
  branch(17, 4, 0.48, 25, 10, 3);
}

function drawAnemone(ctx, p, t) {
  ell(ctx, 0, 6, 30, 10, 'rgba(0,0,0,0.16)');
  // Base mound.
  const g = ctx.createRadialGradient(0, -8, 6, 0, 0, 34);
  g.addColorStop(0, p.c2);
  g.addColorStop(1, p.c1);
  ell(ctx, 0, 0, 32, 17, g);
  // Tentacles with glowing tips.
  ctx.lineCap = 'round';
  for (let i = 0; i < 17; i++) {
    const a = (i / 16 - 0.5) * 2.1;
    const len = 40 - Math.abs(i - 8) * 1.9;
    const sway = Math.sin(t * 2.2 + i * 0.9) * 5;
    const x0 = Math.sin(a) * 22;
    const y0 = -8 - Math.cos(a) * 4;
    ctx.strokeStyle = p.c1;
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x0 + Math.sin(a) * len * 0.6 + sway, y0 - len * 0.7,
      x0 + Math.sin(a) * len + sway * 1.6, y0 - len);
    ctx.stroke();
    circ(ctx, x0 + Math.sin(a) * len + sway * 1.6, y0 - len, 4.4, p.c2);
  }
}

function drawKelp(ctx, p, t) {
  const h = 150;
  for (let strand = -1; strand <= 1; strand++) {
    const baseX = strand * 15;
    const sway = Math.sin(t * 1.1 + strand * 1.8 + p.x * 0.02) * 12;
    ctx.beginPath();
    ctx.moveTo(baseX - 7, 0);
    ctx.bezierCurveTo(baseX - 16, -h * 0.35, baseX + sway - 8, -h * 0.7, baseX + sway, -h);
    ctx.bezierCurveTo(baseX + sway + 12, -h * 0.68, baseX + 14, -h * 0.32, baseX + 7, 0);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, 0, -h);
    g.addColorStop(0, p.c1);
    g.addColorStop(1, '#57cc7a');
    ctx.globalAlpha = strand === 0 ? 1 : 0.82;
    ctx.fillStyle = g;
    ctx.fill();
    ctx.globalAlpha = 1;
    // Leaf bulbs.
    for (let i = 1; i <= 4; i++) {
      const y = -h * (i / 5);
      const x = baseX + sway * (i / 5) + (i % 2 ? 11 : -11);
      ell(ctx, x, y, 10, 5.5, '#57cc7a', i % 2 ? 0.6 : -0.6);
    }
  }
}

function drawRock(ctx, p) {
  const g = ctx.createLinearGradient(0, -34, 0, 22);
  g.addColorStop(0, p.c1);
  g.addColorStop(1, 'rgba(40,45,55,0.9)');
  ctx.beginPath();
  ctx.moveTo(-46, 20);
  ctx.quadraticCurveTo(-50, -14, -22, -28);
  ctx.quadraticCurveTo(2, -42, 26, -26);
  ctx.quadraticCurveTo(50, -10, 46, 20);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.moveTo(-30, -16);
  ctx.quadraticCurveTo(-6, -34, 18, -24);
  ctx.quadraticCurveTo(-4, -14, -30, -16);
  ctx.fill();
  circ(ctx, -14, 2, 4, 'rgba(0,0,0,0.18)');
  circ(ctx, 18, 8, 5, 'rgba(0,0,0,0.15)');
}

function drawArch(ctx, p) {
  // A stone reef arch the fish swim through.
  const g = ctx.createLinearGradient(0, -150, 0, 150);
  g.addColorStop(0, p.c1);
  g.addColorStop(1, p.c2);
  ctx.beginPath();
  ctx.moveTo(-118, 150);
  ctx.quadraticCurveTo(-128, -60, -60, -122);
  ctx.quadraticCurveTo(0, -158, 62, -120);
  ctx.quadraticCurveTo(128, -58, 116, 150);
  ctx.lineTo(64, 150);
  ctx.quadraticCurveTo(72, -30, 30, -76);
  ctx.quadraticCurveTo(0, -96, -32, -74);
  ctx.quadraticCurveTo(-74, -28, -62, 150);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  // Stone seams + mossy highlights.
  ctx.strokeStyle = 'rgba(40,25,35,0.4)';
  ctx.lineWidth = 3;
  for (const [x, y, a] of [[-92, 60, 0.4], [92, 40, -0.4], [-70, -60, 0.9], [70, -66, -0.9], [0, -128, 0]]) {
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(a) * 22, y - Math.sin(a) * 22);
    ctx.lineTo(x + Math.cos(a) * 22, y + Math.sin(a) * 22);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(120,220,170,0.35)';
  for (const [x, y, r] of [[-96, -30, 15], [88, -44, 13], [-30, -118, 16], [44, -104, 12], [100, 90, 14]]) {
    ell(ctx, x, y, r, r * 0.55, 'rgba(120,220,170,0.32)');
  }
}

function drawRoots(ctx, p) {
  ctx.lineCap = 'round';
  // Trunk tops.
  for (const tx of [-150, -52, 60, 158]) {
    ctx.strokeStyle = p.c2;
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.moveTo(tx, -235);
    ctx.quadraticCurveTo(tx + 10, -150, tx - 4, -92);
    ctx.stroke();
  }
  // Arcing prop roots into the mud.
  const root = (x0, x1, lift) => {
    ctx.strokeStyle = p.c1;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(x0, -96);
    ctx.quadraticCurveTo((x0 + x1) / 2, -96 + lift, x1, 6);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,180,0.25)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x0 - 3, -96);
    ctx.quadraticCurveTo((x0 + x1) / 2 - 3, -96 + lift, x1 - 3, 2);
    ctx.stroke();
  };
  root(-150, -196, 60); root(-150, -104, 96); root(-52, -96, 70);
  root(-52, 6, 100); root(60, 8, 72); root(60, 118, 98);
  root(158, 112, 66); root(158, 202, 92);
  // Waterline ripple.
  ctx.strokeStyle = 'rgba(255,240,210,0.4)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(-150 + i * 76, -88, 26, 4.6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawLeaves(ctx, p, t) {
  const rng = rngKit(4242);
  for (let i = 0; i < 26; i++) {
    const x = rng.range(-150, 150);
    const y = rng.range(-26, 30) - Math.abs(x) * 0.08;
    const sway = Math.sin(t * 1.3 + i * 1.7) * 3;
    ell(ctx, x + sway, y, rng.range(16, 30), rng.range(8, 13),
      i % 3 === 0 ? p.c2 : p.c1, rng.range(-0.9, 0.9));
  }
}

function drawIceberg(ctx, p) {
  const g = ctx.createLinearGradient(0, -110, 0, 110);
  g.addColorStop(0, p.c1);
  g.addColorStop(0.55, p.c2);
  g.addColorStop(1, '#4a90c4');
  ctx.beginPath();
  ctx.moveTo(-96, 96);
  ctx.lineTo(-78, 6);
  ctx.lineTo(-52, -52);
  ctx.lineTo(-18, -104);
  ctx.lineTo(22, -78);
  ctx.lineTo(58, -96);
  ctx.lineTo(88, -30);
  ctx.lineTo(96, 96);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  // Facets.
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.moveTo(-18, -104);
  ctx.lineTo(22, -78);
  ctx.lineTo(2, 20);
  ctx.lineTo(-40, -20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(70,140,190,0.35)';
  ctx.beginPath();
  ctx.moveTo(58, -96);
  ctx.lineTo(88, -30);
  ctx.lineTo(70, 60);
  ctx.lineTo(34, 0);
  ctx.closePath();
  ctx.fill();
  // Cracks (count is a difference).
  ctx.strokeStyle = 'rgba(30,90,140,0.75)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  const rng = rngKit(777);
  for (let i = 0; i < (p.n || 3); i++) {
    let x = rng.range(-60, 66);
    let y = rng.range(-84, -30);
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j < 3; j++) {
      x += rng.range(-10, 10);
      y += rng.range(11, 19);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Waterline foam.
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 7; i++) ell(ctx, -84 + i * 28, 92, 17, 5.5, 'rgba(255,255,255,0.75)');
}

function drawCrystal(ctx, p, t) {
  const shard = (x, h, w, lean, col) => {
    ctx.beginPath();
    ctx.moveTo(x - w, 10);
    ctx.lineTo(x + lean - w * 0.32, -h);
    ctx.lineTo(x + lean + w * 0.4, -h * 0.72);
    ctx.lineTo(x + w, 10);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.4, 6);
    ctx.lineTo(x + lean - w * 0.32, -h);
    ctx.lineTo(x + lean, -h * 0.4);
    ctx.closePath();
    ctx.fill();
  };
  const glow = ctx.createRadialGradient(0, -20, 4, 0, -20, 62);
  glow.addColorStop(0, 'rgba(160,240,255,0.4)');
  glow.addColorStop(1, 'rgba(160,240,255,0)');
  circ(ctx, 0, -20, 62, glow);
  shard(-24, 44, 15, -9, p.c2);
  shard(22, 52, 16, 10, p.c2);
  shard(0, 76 + Math.sin(t * 2) * 1.5, 19, 2, p.c1);
  ell(ctx, 0, 12, 42, 9, 'rgba(0,0,0,0.3)');
}

function drawVent(ctx, p, t) {
  // Black-smoker chimney with a bubble plume (count is a difference).
  const g = ctx.createLinearGradient(-30, 0, 30, 0);
  g.addColorStop(0, '#17182b');
  g.addColorStop(0.5, p.c1);
  g.addColorStop(1, '#17182b');
  ctx.beginPath();
  ctx.moveTo(-34, 12);
  ctx.quadraticCurveTo(-24, -52, -12, -78);
  ctx.lineTo(14, -78);
  ctx.quadraticCurveTo(26, -48, 34, 12);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ell(ctx, 1, -78, 15, 6, '#0c0d1d');
  ctx.fillStyle = 'rgba(255,140,60,0.85)';
  circ(ctx, -8, -34, 3.4, 'rgba(255,140,60,0.9)');
  circ(ctx, 10, -52, 2.8, 'rgba(255,170,80,0.9)');
  circ(ctx, 2, -16, 3, 'rgba(255,120,50,0.85)');
  const n = p.n || 5;
  for (let i = 0; i < n; i++) {
    const frac = ((t * 0.14 + i / n) % 1);
    const y = -84 - frac * 120;
    const x = Math.sin(frac * 9 + i * 2.2) * 10 * frac;
    const r = 3 + frac * 8;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(200,230,255,0.28)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,245,255,0.75)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    circ(ctx, x - r * 0.35, y - r * 0.35, r * 0.28, 'rgba(255,255,255,0.85)');
  }
}

// --- props ------------------------------------------------------------------

function drawSign(ctx, p) {
  // Hanging plaque on two short chains.
  ctx.strokeStyle = 'rgba(20,30,40,0.65)';
  ctx.lineWidth = 3;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 62, -46);
    ctx.lineTo(side * 62, -24);
    ctx.stroke();
    circ(ctx, side * 62, -24, 4, 'rgba(20,30,40,0.8)');
  }
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;
  rr(ctx, -88, -24, 176, 48, 12, p.c1);
  ctx.restore();
  ctx.strokeStyle = p.c2;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-80, -17, 160, 34, 8);
  ctx.stroke();
  ctx.fillStyle = p.c2;
  ctx.font = '700 21px system-ui, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(p.txt || '', 0, 1.5);
  ctx.textAlign = 'left';
}

function drawGauge(ctx, p) {
  rr(ctx, -7, -52, 14, 22, 5, '#3d4a57');
  circ(ctx, 0, 0, 31, '#22303c');
  circ(ctx, 0, 0, 26.5, '#f7f3e3');
  // Coloured arc + ticks.
  ctx.strokeStyle = '#2a9d5c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 20, Math.PI * 0.78, Math.PI * 1.5);
  ctx.stroke();
  ctx.strokeStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(0, 0, 20, Math.PI * 1.72, Math.PI * 2.22);
  ctx.stroke();
  ctx.strokeStyle = '#44566b';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * 0.75 + (i / 8) * Math.PI * 1.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 16.5, Math.sin(a) * 16.5);
    ctx.lineTo(Math.cos(a) * 21, Math.sin(a) * 21);
    ctx.stroke();
  }
  // Needle (angle is a difference).
  const a = -Math.PI / 2 + (p.ang || 0);
  ctx.strokeStyle = '#c1121f';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-Math.cos(a) * 7, -Math.sin(a) * 7);
  ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
  ctx.stroke();
  circ(ctx, 0, 0, 4.6, '#22303c');
  ctx.fillStyle = '#44566b';
  ctx.font = '700 10.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(p.txt || '', 0, 17);
  ctx.textAlign = 'left';
}

function drawLantern(ctx, p, t) {
  ctx.strokeStyle = 'rgba(20,30,40,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.lineTo(0, -34);
  ctx.stroke();
  if (p.lit) {
    const flicker = 0.9 + Math.sin(t * 7 + p.x) * 0.1;
    const glow = ctx.createRadialGradient(0, 2, 4, 0, 2, 58 * flicker);
    glow.addColorStop(0, 'rgba(255,226,150,0.85)');
    glow.addColorStop(0.45, 'rgba(255,190,90,0.35)');
    glow.addColorStop(1, 'rgba(255,190,90,0)');
    circ(ctx, 0, 2, 58 * flicker, glow);
  }
  // Cap, glass, base.
  ctx.beginPath();
  ctx.moveTo(-20, -22);
  ctx.lineTo(0, -38);
  ctx.lineTo(20, -22);
  ctx.closePath();
  ctx.fillStyle = p.c1;
  ctx.fill();
  rr(ctx, -17, -22, 34, 46, 7, p.lit ? '#ffe9a8' : '#8fa3b0');
  if (p.lit) {
    ell(ctx, 0, 4, 8, 14, '#ffb703');
    ell(ctx, 0, 8, 4.4, 8, '#fff3b0');
  } else {
    ell(ctx, 0, 10, 5, 8, 'rgba(60,75,90,0.55)');
  }
  ctx.strokeStyle = p.c1;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(-17, -22, 34, 46, 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(0, 24);
  ctx.stroke();
  rr(ctx, -20, 24, 40, 9, 4, p.c1);
}

function drawChest(ctx, p, t) {
  ell(ctx, 0, 30, 52, 9, 'rgba(0,0,0,0.2)');
  if (p.open) {
    // Lid swung back, gold heaped inside.
    ctx.save();
    ctx.translate(-44, -12);
    ctx.rotate(-1.85);
    rr(ctx, 0, -26, 88, 30, 13, p.c1);
    ctx.fillStyle = '#6e451d';
    ctx.fillRect(38, -26, 12, 30);
    ctx.restore();
    const glow = ctx.createRadialGradient(0, -16, 4, 0, -16, 56);
    glow.addColorStop(0, 'rgba(255,220,110,0.75)');
    glow.addColorStop(1, 'rgba(255,220,110,0)');
    circ(ctx, 0, -16, 56, glow);
    for (let i = 0; i < 9; i++) {
      const x = -34 + i * 8.5;
      circ(ctx, x, -18 - Math.sin(i * 1.3) * 6, 8, '#ffd23f');
      circ(ctx, x - 2, -21 - Math.sin(i * 1.3) * 6, 2.6, '#fff3b0');
    }
    circ(ctx, -12, -29, 5.5, '#ef476f');
    circ(ctx, 16, -31, 5, '#06d6a0');
    if (Math.sin(t * 3) > 0.4) circ(ctx, 4, -34, 2.6, '#ffffff');
  }
  // Box body + bands + lock.
  rr(ctx, -46, -12, 92, 42, 7, p.c1);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 3; i++) ctx.fillRect(-46, -2 + i * 12, 92, 2.6);
  ctx.fillStyle = '#5d3d1a';
  ctx.fillRect(-46, -12, 11, 42);
  ctx.fillRect(35, -12, 11, 42);
  ctx.fillRect(-6, -12, 12, 42);
  if (!p.open) {
    ctx.beginPath();
    ctx.moveTo(-46, -12);
    ctx.quadraticCurveTo(0, -46, 46, -12);
    ctx.closePath();
    ctx.fillStyle = p.c1;
    ctx.fill();
    ctx.fillStyle = '#5d3d1a';
    ctx.fillRect(-6, -40, 12, 28);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-46, -12);
    ctx.quadraticCurveTo(0, -46, 46, -12);
    ctx.stroke();
  }
  rr(ctx, -10, -16, 20, 24, 5, p.c2);
  circ(ctx, 0, -6, 4.4, '#7a5a12');
  ctx.fillRect(-1.8, -6, 3.6, 8);
}

function drawAnchor(ctx, p) {
  ctx.strokeStyle = p.c1;
  ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  circ(ctx, 0, -44, 11, 'rgba(0,0,0,0)');
  ctx.beginPath();
  ctx.arc(0, -44, 11, 0, Math.PI * 2);
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(0, 34);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-30, -22);
  ctx.lineTo(30, -22);
  ctx.stroke();
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-42, 6);
  ctx.quadraticCurveTo(-40, 40, 0, 40);
  ctx.quadraticCurveTo(40, 40, 42, 6);
  ctx.stroke();
  // Flukes.
  ctx.fillStyle = p.c1;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 42, -8);
    ctx.lineTo(side * 58, 12);
    ctx.lineTo(side * 30, 14);
    ctx.closePath();
    ctx.fill();
  }
  // Rope + barnacles.
  ctx.strokeStyle = 'rgba(210,180,130,0.9)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.quadraticCurveTo(26, -70, 44, -58);
  ctx.stroke();
  circ(ctx, -8, 18, 4.4, '#e9e4d8');
  circ(ctx, 14, 30, 3.8, '#e9e4d8');
  circ(ctx, 4, -8, 3.4, '#d8cfba');
}

function drawOyster(ctx, p) {
  ell(ctx, 0, 22, 48, 9, 'rgba(0,0,0,0.18)');
  // Top shell lifted open.
  ctx.save();
  ctx.translate(-34, 6);
  ctx.rotate(-0.62);
  const g = ctx.createLinearGradient(0, -26, 0, 16);
  g.addColorStop(0, p.c1);
  g.addColorStop(1, p.c2);
  ell(ctx, 34, 0, 44, 21, g);
  ctx.strokeStyle = 'rgba(70,45,90,0.45)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(34, 0, 14 + i * 10, 6 + i * 4.6, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
  }
  ctx.restore();
  // Bottom shell + cushion.
  const g2 = ctx.createLinearGradient(0, -8, 0, 26);
  g2.addColorStop(0, p.c2);
  g2.addColorStop(1, p.c1);
  ell(ctx, 0, 12, 46, 20, g2);
  ell(ctx, 0, 4, 34, 13, '#ffeef7');
  if (p.pearl) {
    const pg = ctx.createRadialGradient(-4, -8, 2, 2, -2, 15);
    pg.addColorStop(0, '#ffffff');
    pg.addColorStop(0.6, '#ffe3f1');
    pg.addColorStop(1, '#d9a7c7');
    circ(ctx, 2, -2, 13.5, pg);
    circ(ctx, -3, -8, 4, '#ffffff');
  }
}

function drawStarfish(ctx, p) {
  ell(ctx, 2, 8, 34, 8, 'rgba(0,0,0,0.16)');
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const r = i % 2 === 0 ? 36 : 16;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r * 0.88;
    if (i === 0) ctx.moveTo(x, y);
    else {
      const pa = -Math.PI / 2 + ((i - 0.5) / 10) * Math.PI * 2;
      ctx.quadraticCurveTo(Math.cos(pa) * r * 1.04, Math.sin(pa) * r * 0.92, x, y);
    }
  }
  ctx.closePath();
  const g = ctx.createRadialGradient(0, -6, 4, 0, 0, 38);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.25, p.c1);
  g.addColorStop(1, p.c1);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let arm = 0; arm < 5; arm++) {
    const a = -Math.PI / 2 + (arm / 5) * Math.PI * 2;
    for (let j = 1; j <= 3; j++) {
      circ(ctx, Math.cos(a) * j * 10, Math.sin(a) * j * 8.8, 2.7, 'rgba(255,255,255,0.8)');
    }
  }
  circ(ctx, -5, -3, 3, '#10222e');
  circ(ctx, 6, -3, 3, '#10222e');
  ctx.beginPath();
  ctx.arc(0.5, 2, 5.5, 0.25, Math.PI - 0.25);
  ctx.strokeStyle = 'rgba(90,30,50,0.7)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
}

function drawShell(ctx, p) {
  ell(ctx, 2, 16, 30, 7, 'rgba(0,0,0,0.16)');
  const g = ctx.createRadialGradient(-8, -10, 4, 0, 0, 34);
  g.addColorStop(0, p.c1);
  g.addColorStop(1, p.c2);
  ctx.beginPath();
  ctx.arc(0, 0, 27, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  // Spiral whorls.
  ctx.strokeStyle = p.c2;
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let a = 0; a <= Math.PI * 5.2; a += 0.22) {
    const r = 2.5 + a * 1.42;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (a === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ell(ctx, 20, 12, 13, 9, p.c1, 0.5);
  ell(ctx, 20, 12, 8, 5.5, 'rgba(120,60,80,0.45)', 0.5);
}

function drawUrchin(ctx, p) {
  ctx.strokeStyle = p.c1;
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const len = 30 + (i % 3) * 5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 10);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len * 0.92);
    ctx.stroke();
  }
  circ(ctx, 0, 0, 17, p.c1);
  circ(ctx, -5, -5, 6, 'rgba(255,255,255,0.35)');
  eye(ctx, -5, -1, 2.8);
  eye(ctx, 6, -1, 2.8);
}

function drawBubbles(ctx, p, t) {
  const n = p.n || 4;
  for (let i = 0; i < n; i++) {
    const frac = (t * 0.11 + i / n) % 1;
    const y = -frac * 118;
    const x = Math.sin(frac * 7 + i * 2.4) * 11 * (0.4 + frac);
    const r = 4.5 + frac * 7.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(210,240,255,0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(235,250,255,0.85)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    circ(ctx, x - r * 0.36, y - r * 0.36, r * 0.3, 'rgba(255,255,255,0.9)');
  }
}

function drawFireflies(ctx, p, t) {
  const rng = rngKit(31337);
  const n = p.n || 7;
  for (let i = 0; i < 16; i++) {
    const bx = rng.range(-190, 190);
    const by = rng.range(-90, 90);
    if (i >= n) continue;
    const x = bx + Math.sin(t * 0.9 + i * 2.1) * 14;
    const y = by + Math.cos(t * 1.2 + i * 1.6) * 10;
    const glow = ctx.createRadialGradient(x, y, 1, x, y, 17);
    glow.addColorStop(0, 'rgba(255,240,160,0.95)');
    glow.addColorStop(1, 'rgba(255,240,160,0)');
    circ(ctx, x, y, 17, glow);
    circ(ctx, x, y, 3.1, '#fff7c4');
  }
}

const PAINTERS = {
  fish: drawFish, angelfish: drawAngelfish, turtle: drawTurtle,
  seahorse: drawSeahorse, crab: drawCrab, jelly: drawJelly, eel: drawEel,
  ray: drawRay, angler: drawAngler, octoMini: drawOctoMini, frog: drawFrog,
  penguin: drawPenguin, seal: drawSeal, narwhal: drawNarwhal,
  coral: drawCoral, anemone: drawAnemone, kelp: drawKelp, rock: drawRock,
  arch: drawArch, roots: drawRoots, leaves: drawLeaves, iceberg: drawIceberg,
  crystal: drawCrystal, vent: drawVent, sign: drawSign, gauge: drawGauge,
  lantern: drawLantern, chest: drawChest, anchor: drawAnchor, oyster: drawOyster,
  starfish: drawStarfish, shell: drawShell, urchin: drawUrchin,
  bubbles: drawBubbles, fireflies: drawFireflies,
};

// Draw one prop at its panel-space position. Gentle bob for swimmers is
// phase-locked to position, so twin panels move in perfect sync and motion
// never hints at a difference.
const SWIMMERS = new Set(['fish', 'angelfish', 'turtle', 'seahorse', 'jelly', 'ray', 'angler', 'narwhal', 'eel']);
export function drawProp(ctx, prop, t) {
  const painter = PAINTERS[prop.kind];
  if (!painter) return;
  const bob = SWIMMERS.has(prop.kind) ? Math.sin(t * 1.6 + prop.x * 0.045 + prop.y * 0.03) * 4 : 0;
  ctx.save();
  ctx.translate(prop.x, prop.y + bob);
  ctx.scale(prop.flip ? -prop.s : prop.s, prop.s);
  painter(ctx, prop, t);
  ctx.restore();
}

// The culprit herself, large, for the cover and rank screens: a violet
// octopus with a keeper's cap, a bubble wand, and zero remorse.
export function drawOctopusMascot(ctx, x, y, s, t, mood = 'grin') {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.8) * 5 * s);
  ctx.scale(s, s);
  // Tentacles with suckers.
  ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    const wave = Math.sin(t * 2.6 + i * 1.3) * 9;
    ctx.strokeStyle = '#8e44c9';
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(i * 17, 44);
    ctx.bezierCurveTo(i * 24, 78, i * 26 + wave, 96, i * 26 + wave * 1.7, 118);
    ctx.stroke();
    ctx.fillStyle = '#e8c8ff';
    for (let j = 0; j < 3; j++) {
      circ(ctx, i * 24 + wave * (0.4 + j * 0.4), 76 + j * 17, 3.6, '#e8c8ff');
    }
  }
  // Raised arm holding the bubble wand.
  ctx.strokeStyle = '#8e44c9';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(52, 18);
  ctx.quadraticCurveTo(96, -6, 104, -52);
  ctx.stroke();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(104, -52);
  ctx.lineTo(118, -92);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(122, -104, 17, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 5.5;
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const bx = 128 + i * 22 + Math.sin(t * 2 + i * 2) * 5;
    const by = -118 - i * 17 + Math.cos(t * 1.7 + i) * 5;
    ctx.beginPath();
    ctx.arc(bx, by, 7 + i * 2.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(200,240,255,0.25)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    circ(ctx, bx - 3, by - 3, 2.4, 'rgba(255,255,255,0.95)');
  }
  // Head dome.
  const g = ctx.createRadialGradient(-26, -52, 14, 0, 0, 96);
  g.addColorStop(0, '#d8a7ff');
  g.addColorStop(0.55, '#a55eea');
  g.addColorStop(1, '#7d3cbd');
  ctx.beginPath();
  ctx.moveTo(-68, 48);
  ctx.quadraticCurveTo(-76, -62, 0, -76);
  ctx.quadraticCurveTo(76, -62, 68, 48);
  ctx.quadraticCurveTo(0, 66, -68, 48);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  for (const [sx, sy, r] of [[-38, -44, 9], [16, -58, 7], [42, -26, 10], [-8, -30, 6], [-52, -8, 6.5]]) {
    circ(ctx, sx, sy, r, 'rgba(255,255,255,0.38)');
  }
  ell(ctx, -30, -52, 24, 11, 'rgba(255,255,255,0.5)', -0.55);
  // Keeper's cap, worn at a guilty angle.
  ctx.save();
  ctx.translate(-16, -72);
  ctx.rotate(-0.22);
  ctx.beginPath();
  ctx.moveTo(-44, 6);
  ctx.quadraticCurveTo(0, -34, 44, 6);
  ctx.closePath();
  ctx.fillStyle = '#0d5c6e';
  ctx.fill();
  rr(ctx, -52, 2, 104, 13, 6.5, '#0a4554');
  circ(ctx, 0, -16, 10, '#ffd23f');
  ctx.fillStyle = '#0a4554';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LR', 0, -12);
  ctx.textAlign = 'left';
  ctx.restore();
  // Face.
  if (mood === 'sleepy') {
    ctx.strokeStyle = '#2b1050';
    ctx.lineWidth = 5;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(side * 26, -6, 12, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  } else {
    circ(ctx, -26, -10, 15, '#ffffff');
    circ(ctx, 26, -10, 15, '#ffffff');
    // Sideways guilty glance.
    eye(ctx, -20, -10, 7.5);
    eye(ctx, 32, -10, 7.5);
  }
  circ(ctx, -46, 14, 10, 'rgba(255,140,190,0.7)');
  circ(ctx, 46, 14, 10, 'rgba(255,140,190,0.7)');
  ctx.beginPath();
  if (mood === 'proud') ctx.arc(0, 8, 17, 0.15, Math.PI - 0.15);
  else ctx.arc(6, 10, 13, 0.35, Math.PI - 0.7);
  ctx.strokeStyle = '#2b1050';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();
}
