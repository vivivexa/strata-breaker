// The paddle: a teal raft with brass ends. It tracks the mouse with a
// fast ease, answers the keys, widens on a charm, and can carry a shield.

import { FIELD, PADDLE_Y, PADDLE_H, PADDLE_BASE_W, PADDLE_WIDE_W, W } from './config.js';

export function makePaddle() {
  return {
    x: W / 2, y: PADDLE_Y, w: PADDLE_BASE_W, h: PADDLE_H,
    wideUntil: 0, shield: false, stunUntil: 0, flash: 0, squash: 0,
  };
}

export function updatePaddle(p, input, dt, now) {
  const stunned = now < p.stunUntil;
  p.w = now < p.wideUntil ? PADDLE_WIDE_W : PADDLE_BASE_W;
  if (!stunned) {
    if (input.mouseX !== null) {
      const target = Math.max(FIELD.x0 + p.w / 2, Math.min(FIELD.x1 - p.w / 2, input.mouseX));
      const ease = 1 - Math.pow(0.0001, dt);
      p.x += (target - p.x) * Math.min(1, ease + dt * 6);
    }
    const keySpeed = 760;
    if (input.left) p.x -= keySpeed * dt;
    if (input.right) p.x += keySpeed * dt;
  }
  p.x = Math.max(FIELD.x0 + p.w / 2, Math.min(FIELD.x1 - p.w / 2, p.x));
  if (p.flash > 0) p.flash -= dt;
}

export function drawPaddle(ctx, p, now) {
  const squash = Math.max(0, p.squash || 0);
  const drawW = p.w * (1 + squash * 0.08);
  const drawH = p.h * (1 - squash * 0.3);
  const x = p.x - drawW / 2;
  const stunned = now < p.stunUntil;
  ctx.save();
  ctx.fillStyle = 'rgba(20,8,18,0.35)';
  ctx.fillRect(x + 3, p.y + 5, drawW, drawH);
  ctx.fillStyle = stunned ? '#8a8a96' : (p.flash > 0 ? '#a8fff4' : '#2fd4c4');
  ctx.strokeStyle = '#0c4a44';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, p.y + (p.h - drawH), drawW, drawH, 8);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8a33d';
  ctx.fillRect(x + 2, p.y + 3, 14, drawH - 6);
  ctx.fillRect(x + drawW - 16, p.y + 3, 14, drawH - 6);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillRect(x + 22, p.y + 3, drawW - 44, 4);
  ctx.restore();
  if (p.shield) {
    ctx.save();
    ctx.strokeStyle = '#7ec8ff';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 8]);
    ctx.beginPath();
    ctx.moveTo(FIELD.x0, p.y + 34);
    ctx.lineTo(FIELD.x1, p.y + 34);
    ctx.stroke();
    ctx.restore();
  }
}
