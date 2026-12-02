// The fault band: a golden seam that drifts across the canyon. Bricks
// broken while the ball is inside it score triple and charge the quake
// meter; a full meter shakes the lowest strata row loose.

import { FIELD, FAULT_W, QUAKE_MAX, BRICK_TOP, BRICK_H, BRICK_GAP, BRICK_ROWS } from './config.js';

export function makeFault() {
  return { x: 640, t: 0, meter: 0 };
}

export function updateFault(f, dt) {
  f.t += dt;
  const mid = (FIELD.x0 + FIELD.x1) / 2;
  const span = (FIELD.x1 - FIELD.x0) / 2 - FAULT_W / 2 - 30;
  f.x = mid + Math.sin(f.t * 0.42) * span;
}

export function inFault(f, x) {
  return Math.abs(x - f.x) <= FAULT_W / 2;
}

export function drawFault(ctx, f) {
  const x0 = f.x - FAULT_W / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(255,200,69,0.13)';
  ctx.fillRect(x0, FIELD.y0, FAULT_W, FIELD.y1 - FIELD.y0);
  ctx.strokeStyle = 'rgba(255,200,69,0.85)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 9]);
  ctx.beginPath();
  ctx.moveTo(x0, FIELD.y0); ctx.lineTo(x0, FIELD.y1);
  ctx.moveTo(x0 + FAULT_W, FIELD.y0); ctx.lineTo(x0 + FAULT_W, FIELD.y1);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(28,10,24,0.8)';
  const labelY = BRICK_TOP + BRICK_ROWS * (BRICK_H + BRICK_GAP) + 26;
  ctx.strokeText('FAULT x3', f.x, labelY);
  ctx.fillStyle = '#ffc845';
  ctx.fillText('FAULT x3', f.x, labelY);
  ctx.restore();
}

export function drawQuakeMeter(ctx, f) {
  const w = 300;
  const x = 640 - w / 2;
  const y = 636;
  ctx.save();
  ctx.fillStyle = 'rgba(20,8,18,0.7)';
  ctx.fillRect(x - 4, y - 4, w + 8, 18);
  ctx.fillStyle = '#3d2b4d';
  ctx.fillRect(x, y, w, 10);
  ctx.fillStyle = f.meter >= QUAKE_MAX ? '#fff3d6' : '#ffc845';
  ctx.fillRect(x, y, (w * Math.min(f.meter, QUAKE_MAX)) / QUAKE_MAX, 10);
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('QUAKE', 640, y - 8);
  ctx.restore();
}
