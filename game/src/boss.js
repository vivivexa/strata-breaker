// Bosses guard canyons 3, 6, 9 and 12: a wide strata block that slides
// across the top, drops boulders the paddle must dodge, and takes ball
// hits until its HP bar empties. A boulder hit stuns the paddle briefly
// and breaks the combo; a shield floor absorbs one hit instead.

import { BOSS_DEFS, FIELD, HUD_H, W } from './config.js';

export function bossForCanyon(n) {
  const def = BOSS_DEFS.find((b) => b.canyon === n);
  if (!def) return null;
  return {
    def, name: def.name, hp: def.hp, maxHp: def.hp,
    x: W / 2, y: HUD_H + 28, w: 300, h: 54,
    dir: 1, dropTimer: 1.2, alive: true, flash: 0, wobble: 0,
  };
}

export function updateBoss(boss, dt, rng, boulders) {
  if (!boss || !boss.alive) return;
  boss.x += boss.dir * boss.def.speed * dt;
  const half = boss.w / 2;
  if (boss.x - half < FIELD.x0 + 8) { boss.x = FIELD.x0 + 8 + half; boss.dir = 1; }
  if (boss.x + half > FIELD.x1 - 8) { boss.x = FIELD.x1 - 8 - half; boss.dir = -1; }
  boss.wobble += dt * 3;
  if (boss.flash > 0) boss.flash -= dt;
  boss.dropTimer -= dt;
  if (boss.dropTimer <= 0) {
    boss.dropTimer = boss.def.dropEvery * (0.8 + rng() * 0.5);
    boulders.push({
      x: boss.x + (rng() - 0.5) * boss.w * 0.7,
      y: boss.y + boss.h + 14, r: 16, vy: 240, spin: 0, alive: true,
    });
  }
}

export function updateBoulders(boulders, paddle, dt, now, onHit) {
  for (const b of boulders) {
    if (!b.alive) continue;
    b.y += b.vy * dt;
    b.spin += dt * 4;
    if (b.y + b.r >= paddle.y && b.y - b.r <= paddle.y + paddle.h &&
        Math.abs(b.x - paddle.x) <= paddle.w / 2 + b.r * 0.6) {
      b.alive = false;
      onHit(b);
    } else if (b.y - b.r > FIELD.y1 + 16) {
      b.alive = false;
    }
  }
  return boulders.filter((b) => b.alive);
}

export function drawBoss(ctx, boss) {
  if (!boss || !boss.alive) return;
  const x = boss.x - boss.w / 2;
  const bob = Math.sin(boss.wobble) * 3;
  ctx.save();
  ctx.fillStyle = 'rgba(20,8,18,0.4)';
  ctx.fillRect(x + 4, boss.y + bob + 6, boss.w, boss.h);
  ctx.fillStyle = boss.flash > 0 ? '#fff3d6' : boss.def.color;
  ctx.strokeStyle = boss.def.edge;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, boss.y + bob, boss.w, boss.h, 10);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(x + 8, boss.y + bob + 6, boss.w - 16, 7);
  ctx.strokeStyle = boss.def.edge;
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + (boss.w / 5) * i, boss.y + bob + 4);
    ctx.lineTo(x + (boss.w / 5) * i, boss.y + bob + boss.h - 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff3d6';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(boss.name, boss.x, boss.y + bob + boss.h / 2 + 1);
  ctx.restore();
}

export function drawBoulder(ctx, b) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.spin);
  ctx.fillStyle = '#6e4a2e';
  ctx.strokeStyle = '#2e1a0c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, b.r, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(46,26,12,0.7)';
  ctx.beginPath();
  ctx.moveTo(-b.r * 0.6, -2); ctx.lineTo(0, 3); ctx.lineTo(b.r * 0.55, -4);
  ctx.stroke();
  ctx.restore();
}

export function drawBossBar(ctx, boss) {
  if (!boss || !boss.alive) return;
  const w = 520;
  const x = 640 - w / 2;
  const y = 70;
  ctx.save();
  ctx.fillStyle = 'rgba(20,8,18,0.75)';
  ctx.fillRect(x - 4, y - 4, w + 8, 22);
  ctx.fillStyle = '#3d2b4d';
  ctx.fillRect(x, y, w, 14);
  ctx.fillStyle = '#e33e2b';
  ctx.fillRect(x, y, (w * Math.max(0, boss.hp)) / boss.maxHp, 14);
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText(`${boss.name}  ${Math.max(0, boss.hp)}/${boss.maxHp}`, 640, y + 11);
  ctx.restore();
}
