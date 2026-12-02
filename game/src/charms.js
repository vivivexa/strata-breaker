// Charms: lettered capsules that fall from broken bricks. Catch one with
// the paddle for its effect; miss it and the canyon keeps it.

import { CHARMS, FIELD } from './config.js';
import { pickWeighted } from './random.js';

export function maybeDropCharm(rng, x, y) {
  if (rng() > 0.17) return null;
  const def = pickWeighted(rng, CHARMS);
  return { def, x, y, vy: 168, r: 17, spin: 0, alive: true };
}

export function updateCharms(charms, paddle, dt, onCatch) {
  for (const c of charms) {
    if (!c.alive) continue;
    c.y += c.vy * dt;
    c.spin += dt * 2.4;
    if (c.y + c.r >= paddle.y && c.y - c.r <= paddle.y + paddle.h &&
        Math.abs(c.x - paddle.x) <= paddle.w / 2 + c.r) {
      c.alive = false;
      onCatch(c);
    } else if (c.y - c.r > FIELD.y1 + 10) {
      c.alive = false;
    }
  }
  return charms.filter((c) => c.alive);
}

export function drawCharm(ctx, c) {
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.fillStyle = 'rgba(20,8,18,0.35)';
  ctx.beginPath(); ctx.arc(2, 3, c.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = c.def.color;
  ctx.strokeStyle = '#241428';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#241428';
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(c.def.letter, 0, 1);
  ctx.restore();
}
