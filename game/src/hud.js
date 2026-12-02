// HUD and screens: score across the top, ball lives in the left corner,
// canyon number on the right, plus title, pause, canyon-clear and
// game-over screens that always show the final score and the cause.

import { W, H, HUD_H, PALETTE, pad6 } from './config.js';
import { canyonName } from './bricks.js';

function text(ctx, str, x, y, size, color, align = 'center') {
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 7);
  ctx.strokeStyle = 'rgba(24,8,20,0.85)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, g) {
  ctx.save();
  ctx.fillStyle = PALETTE.hudBar;
  ctx.fillRect(0, 0, W, HUD_H);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, HUD_H - 3, W, 3);
  text(ctx, g.combo >= 2 ? `SCORE · COMBO x${g.combo}` : 'SCORE', 640, 15, 14, g.combo >= 2 ? PALETTE.gold : '#ffb3a0');
  text(ctx, pad6(g.score), 640, 41, 32, PALETTE.cream);
  text(ctx, 'BALLS', 84, 15, 14, '#ffb3a0', 'left');
  for (let i = 0; i < Math.min(g.lives, 6); i += 1) {
    ctx.fillStyle = '#fff6da';
    ctx.strokeStyle = '#8a5a24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(42 + i * 30, 41, 10, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }
  if (g.lives > 6) text(ctx, `x${g.lives}`, 42 + 6 * 30, 41, 18, PALETTE.cream, 'left');
  text(ctx, `CANYON ${g.canyon} / 12`, W - 34, 22, 22, PALETTE.cream, 'right');
  text(ctx, canyonName(g.canyon), W - 34, 46, 14, '#ffb3a0', 'right');
  text(ctx, `BEST ${pad6(g.best)}`, 300, 41, 16, '#c9a7d8');
  ctx.restore();
}

export function drawBanner(ctx, title, sub, color = PALETTE.cream) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,8,20,0.55)';
  ctx.fillRect(0, H / 2 - 92, W, 184);
  text(ctx, title, 640, H / 2 - 26, 54, color);
  if (sub) text(ctx, sub, 640, H / 2 + 34, 24, '#ffb3a0');
  ctx.restore();
}

export function drawTitle(ctx, g) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,8,20,0.62)';
  ctx.fillRect(90, 120, W - 180, 520);
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 3;
  ctx.strokeRect(90, 120, W - 180, 520);
  text(ctx, 'STRATA BREAKER', 640, 196, 76, PALETTE.gold);
  text(ctx, 'A SINGLE-SCREEN CANYON BRICK-BREAKER ARCADE', 640, 248, 22, PALETTE.cream);
  text(ctx, '12 CANYONS  ·  4 BOSSES  ·  6 CHARMS', 640, 288, 26, PALETTE.teal);
  text(ctx, 'BREAK BRICKS IN THE GOLDEN FAULT BAND = TRIPLE SCORE', 640, 336, 24, '#ffc845');
  text(ctx, 'MOUSE OR A/D — MOVE PADDLE      CLICK OR SPACE — LAUNCH', 640, 392, 20, PALETTE.cream);
  text(ctx, 'CATCH CHARMS  ·  DODGE BOULDERS  ·  FILL THE QUAKE METER', 640, 428, 20, PALETTE.cream);
  text(ctx, 'P — PAUSE      M — SOUND', 640, 462, 18, '#ffb3a0');
  const pulse = 0.72 + Math.sin(g.time * 3.4) * 0.28;
  ctx.globalAlpha = pulse;
  text(ctx, 'CLICK OR PRESS SPACE TO START', 640, 540, 30, '#fff6da');
  ctx.globalAlpha = 1;
  text(ctx, `BEST ${pad6(g.best)}`, 640, 596, 18, '#c9a7d8');
  ctx.restore();
}

export function drawGameOver(ctx, g) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,8,20,0.72)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'GAME OVER', 640, 208, 72, '#ff7a5c');
  text(ctx, g.cause || 'The canyon keeps the last ball', 640, 262, 24, PALETTE.cream);
  text(ctx, 'FINAL SCORE', 640, 322, 18, '#ffb3a0');
  text(ctx, pad6(g.score), 640, 362, 52, PALETTE.gold);
  text(ctx, `CANYONS CLEARED ${g.stats.canyons}   ·   BRICKS BROKEN ${g.stats.bricks}   ·   BEST COMBO x${g.stats.bestCombo}`, 640, 430, 21, PALETTE.cream);
  text(ctx, `BOSSES DOWN ${g.stats.bosses}   ·   QUAKES ${g.stats.quakes}   ·   BEST ${pad6(g.best)}`, 640, 464, 21, PALETTE.cream);
  const pulse = 0.72 + Math.sin(g.time * 3.4) * 0.28;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS R OR CLICK TO BREAK AGAIN', 640, 548, 28, '#fff6da');
  ctx.restore();
}

export function drawPaused(ctx) {
  drawBanner(ctx, 'PAUSED', 'PRESS P TO RESUME');
}
