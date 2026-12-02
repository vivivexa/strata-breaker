// Balls: fixed-step motion with sub-stepped collision so a fast ball
// never tunnels through a brick, the paddle, a wall, or a boss.

import { FIELD, BALL_R, BALL_SPEED, BALL_SPEED_MAX } from './config.js';

export function makeBall(x, y, angle, speed) {
  return {
    x, y, r: BALL_R,
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    speed, stuck: false, trail: [],
  };
}

export function launchBall(ball, paddleX) {
  const angle = -Math.PI / 2 + (ball.x - paddleX) * 0.002;
  ball.stuck = false;
  ball.speed = BALL_SPEED;
  ball.vx = Math.cos(angle) * ball.speed;
  ball.vy = Math.sin(angle) * ball.speed;
}

export function speedUp(ball, amount) {
  const cur = Math.hypot(ball.vx, ball.vy) || ball.speed;
  const next = Math.min(BALL_SPEED_MAX, cur + amount);
  const k = next / cur;
  ball.vx *= k; ball.vy *= k; ball.speed = next;
}

export function scaleSpeed(ball, factor) {
  ball.vx *= factor; ball.vy *= factor;
  ball.speed = Math.hypot(ball.vx, ball.vy);
}

function clampAngle(ball) {
  // Keep the ball from settling into a flat horizontal loop.
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed === 0) return;
  const minVy = speed * 0.22;
  if (Math.abs(ball.vy) < minVy) {
    ball.vy = (ball.vy < 0 ? -minVy : minVy);
    const rest = Math.sqrt(Math.max(0, speed * speed - ball.vy * ball.vy));
    ball.vx = (ball.vx < 0 ? -rest : rest);
  }
}

export function stepBall(ball, dt, world) {
  const events = [];
  if (ball.stuck) return events;
  const dist = Math.hypot(ball.vx, ball.vy) * dt;
  const steps = Math.max(1, Math.ceil(dist / 6));
  const sdt = dt / steps;
  for (let s = 0; s < steps; s += 1) {
    ball.x += ball.vx * sdt;
    ball.y += ball.vy * sdt;
    if (ball.x - ball.r < FIELD.x0) { ball.x = FIELD.x0 + ball.r; ball.vx = Math.abs(ball.vx); events.push({ kind: 'wall' }); }
    if (ball.x + ball.r > FIELD.x1) { ball.x = FIELD.x1 - ball.r; ball.vx = -Math.abs(ball.vx); events.push({ kind: 'wall' }); }
    if (ball.y - ball.r < FIELD.y0) { ball.y = FIELD.y0 + ball.r; ball.vy = Math.abs(ball.vy); events.push({ kind: 'wall' }); }

    const p = world.paddle;
    if (ball.vy > 0 && ball.y + ball.r >= p.y && ball.y - ball.r <= p.y + p.h &&
        ball.x >= p.x - p.w / 2 - ball.r && ball.x <= p.x + p.w / 2 + ball.r) {
      const offset = Math.max(-1, Math.min(1, (ball.x - p.x) / (p.w / 2)));
      const angle = -Math.PI / 2 + offset * 1.05;
      const speed = Math.hypot(ball.vx, ball.vy);
      ball.vx = Math.cos(angle) * speed;
      ball.vy = Math.sin(angle) * speed;
      ball.y = p.y - ball.r - 0.5;
      events.push({ kind: 'paddle', offset });
    }

    if (world.shieldY !== null && ball.vy > 0 && ball.y + ball.r >= world.shieldY && ball.y < world.shieldY + 16) {
      ball.vy = -Math.abs(ball.vy);
      ball.y = world.shieldY - ball.r - 0.5;
      events.push({ kind: 'shield' });
    }

    for (const b of world.bricks) {
      if (!b.alive) continue;
      if (ball.x + ball.r < b.x || ball.x - ball.r > b.x + b.w || ball.y + ball.r < b.y || ball.y - ball.r > b.y + b.h) continue;
      const overlapX = Math.min(ball.x + ball.r - b.x, b.x + b.w - (ball.x - ball.r));
      const overlapY = Math.min(ball.y + ball.r - b.y, b.y + b.h - (ball.y - ball.r));
      if (overlapX < overlapY) ball.vx = ball.x < b.x + b.w / 2 ? -Math.abs(ball.vx) : Math.abs(ball.vx);
      else ball.vy = ball.y < b.y + b.h / 2 ? -Math.abs(ball.vy) : Math.abs(ball.vy);
      clampAngle(ball);
      events.push({ kind: 'brick', brick: b });
      break;
    }

    const boss = world.boss;
    if (boss && boss.alive) {
      const bx = boss.x - boss.w / 2;
      if (ball.x + ball.r >= bx && ball.x - ball.r <= bx + boss.w && ball.y + ball.r >= boss.y && ball.y - ball.r <= boss.y + boss.h) {
        const overlapX = Math.min(ball.x + ball.r - bx, bx + boss.w - (ball.x - ball.r));
        const overlapY = Math.min(ball.y + ball.r - boss.y, boss.y + boss.h - (ball.y - ball.r));
        if (overlapX < overlapY) ball.vx = ball.x < boss.x ? -Math.abs(ball.vx) : Math.abs(ball.vx);
        else ball.vy = ball.y < boss.y + boss.h / 2 ? -Math.abs(ball.vy) : Math.abs(ball.vy);
        clampAngle(ball);
        events.push({ kind: 'boss' });
      }
    }

    if (ball.y - ball.r > FIELD.y1 + 30) { events.push({ kind: 'lost' }); break; }
  }
  ball.trail.unshift({ x: ball.x, y: ball.y });
  if (ball.trail.length > 13) ball.trail.pop();
  return events;
}

export function drawBall(ctx, ball) {
  ctx.save();
  ball.trail.forEach((t, i) => {
    ctx.globalAlpha = 0.22 * (1 - i / ball.trail.length);
    ctx.fillStyle = '#ffc845';
    ctx.beginPath();
    ctx.arc(t.x, t.y, ball.r * (1 - i / (ball.trail.length + 2)), 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#ffc845';
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r + 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff6da';
  ctx.strokeStyle = '#8a5a24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.arc(ball.x - 4, ball.y - 4, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
