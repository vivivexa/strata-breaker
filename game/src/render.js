// World rendering: dusk sky, mesa silhouettes, canyon walls, strata
// bricks with damage cracks, and every live entity in draw order.

import { W, H, FIELD, HUD_H, PALETTE, BRICK_TYPES } from './config.js';
import { drawFault, drawQuakeMeter } from './fault.js';
import { drawPaddle } from './paddle.js';
import { drawBall } from './ball.js';
import { drawCharm } from './charms.js';
import { drawBoss, drawBoulder, drawBossBar } from './boss.js';
import { drawHud } from './hud.js';

function drawBackdrop(ctx, g) {
  const grad = ctx.createLinearGradient(0, HUD_H, 0, H);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(0.45, PALETTE.skyMid);
  grad.addColorStop(0.78, PALETTE.skyLow);
  grad.addColorStop(1, PALETTE.floor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, HUD_H, W, H - HUD_H);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(1060, 150, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.mesaFar;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(150, 470); ctx.lineTo(190, 420); ctx.lineTo(330, 420); ctx.lineTo(370, 470);
  ctx.lineTo(560, 470); ctx.lineTo(610, 405); ctx.lineTo(760, 405); ctx.lineTo(800, 470);
  ctx.lineTo(980, 470); ctx.lineTo(1030, 430); ctx.lineTo(1180, 430); ctx.lineTo(1220, 470);
  ctx.lineTo(W, 470); ctx.lineTo(W, H); ctx.lineTo(0, H);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.mesaNear;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(220, 560); ctx.lineTo(270, 515); ctx.lineTo(430, 515); ctx.lineTo(480, 560);
  ctx.lineTo(820, 560); ctx.lineTo(870, 520); ctx.lineTo(1040, 520); ctx.lineTo(1090, 560);
  ctx.lineTo(W, 560); ctx.lineTo(W, H); ctx.lineTo(0, H);
  ctx.closePath(); ctx.fill();
  // Ground strata bands, cactus silhouettes and drifting dust keep the
  // lower field alive instead of empty purple.
  ctx.fillStyle = 'rgba(232,163,61,0.16)';
  ctx.fillRect(0, 584, W, 7);
  ctx.fillStyle = 'rgba(255,217,160,0.12)';
  ctx.fillRect(0, 606, W, 5);
  ctx.fillStyle = 'rgba(20,10,22,0.55)';
  for (const cx of [120, 300, 980, 1140]) {
    ctx.fillRect(cx, 548, 12, 44);
    ctx.fillRect(cx - 14, 560, 10, 22);
    ctx.fillRect(cx + 16, 554, 10, 26);
  }
  ctx.fillStyle = 'rgba(255,243,214,0.5)';
  for (let i = 0; i < 26; i += 1) {
    const sx = (i * 173 + 60) % W;
    const sy = 110 + ((i * 97) % 300);
    ctx.fillRect(sx, sy, 3, 3);
  }
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, H - 26, W, 26);
  // Canyon rock walls frame the playfield with layered strata bands,
  // and a glowing fault crack runs along the floor.
  for (const sideX of [0, W - 26]) {
    const bands = ['#7e3c14', '#b84a32', '#d97b3f', '#8a5a24', '#57294a'];
    bands.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(sideX, HUD_H + i * 118, 26, 118);
    });
    ctx.fillStyle = 'rgba(20,8,18,0.35)';
    ctx.fillRect(sideX + (sideX === 0 ? 20 : 0), HUD_H, 6, H - HUD_H);
  }
  ctx.strokeStyle = 'rgba(255,200,69,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(60, H - 18);
  ctx.lineTo(300, H - 12); ctx.lineTo(520, H - 19); ctx.lineTo(760, H - 11);
  ctx.lineTo(980, H - 18); ctx.lineTo(1220, H - 13);
  ctx.stroke();
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 3;
  ctx.strokeRect(FIELD.x0 - 3, FIELD.y0 - 3, FIELD.x1 - FIELD.x0 + 6, FIELD.y1 - FIELD.y0 + 6);
  void g;
}

export function drawBrick(ctx, b) {
  const def = BRICK_TYPES[b.type];
  ctx.save();
  ctx.fillStyle = 'rgba(20,8,18,0.35)';
  ctx.fillRect(b.x + 3, b.y + 4, b.w, b.h);
  ctx.fillStyle = b.flash > 0 ? '#fff3d6' : def.fill;
  ctx.strokeStyle = def.edge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 5);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(b.x + 5, b.y + 4, b.w - 10, 5);
  // Sediment stripes: every brick reads as a slice of canyon strata.
  ctx.fillStyle = 'rgba(36,16,8,0.22)';
  ctx.fillRect(b.x + 5, b.y + b.h * 0.42, b.w - 10, 3);
  ctx.fillRect(b.x + 5, b.y + b.h * 0.68, b.w - 10, 3);
  if (b.type === 'g') {
    ctx.fillStyle = '#9a7410';
    ctx.font = '900 16px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('$', b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  if (b.type === 'd') {
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(b.x + b.w / 2 - 7, b.y + 8); ctx.lineTo(b.x + b.w / 2 + 7, b.y + b.h - 8);
    ctx.moveTo(b.x + b.w / 2 + 7, b.y + 8); ctx.lineTo(b.x + b.w / 2 - 7, b.y + b.h - 8);
    ctx.stroke();
  }
  if (b.type === 'x') {
    ctx.strokeStyle = 'rgba(255,243,214,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(b.x + 8, b.y + b.h - 8); ctx.lineTo(b.x + b.w - 8, b.y + 8);
    ctx.stroke();
  }
  const damage = b.maxHp === Infinity ? 0 : b.maxHp - b.hp;
  if (damage > 0) {
    ctx.strokeStyle = 'rgba(36,16,8,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(b.x + 12, b.y + 6);
    ctx.lineTo(b.x + b.w * 0.4, b.y + b.h * 0.55);
    ctx.lineTo(b.x + b.w * 0.62, b.y + b.h - 6);
    if (damage > 1) {
      ctx.moveTo(b.x + b.w * 0.62, b.y + b.h * 0.55);
      ctx.lineTo(b.x + b.w - 12, b.y + 9);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function render(ctx, g) {
  ctx.save();
  if (g.shake > 0) {
    const s = g.shake * 14;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawBackdrop(ctx, g);
  drawFault(ctx, g.fault);
  for (const b of g.bricks) if (b.alive) drawBrick(ctx, b);
  drawBoss(ctx, g.boss);
  for (const c of g.charms) drawCharm(ctx, c);
  for (const b of g.boulders) drawBoulder(ctx, b);
  drawPaddle(ctx, g.paddle, g.time);
  for (const ball of g.balls) drawBall(ctx, ball);
  g.particles.draw(ctx);
  ctx.restore();
  drawHud(ctx, g);
  drawBossBar(ctx, g.boss);
  if (g.state === 'playing' || g.state === 'serve' || g.state === 'clear') drawQuakeMeter(ctx, g.fault);
  if (g.state === 'serve') {
    ctx.save();
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(24,8,20,0.85)';
    ctx.strokeText('CLICK OR SPACE TO LAUNCH', 640, 560);
    ctx.fillStyle = '#fff6da';
    ctx.fillText('CLICK OR SPACE TO LAUNCH', 640, 560);
    ctx.restore();
  }
}
