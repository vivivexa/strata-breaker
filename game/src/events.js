// Run events: boss hits and boss-down bonuses, losing a ball, charm
// effects, and boulder impacts on the paddle. The loop in main.js
// calls these; the consequences live here.

import { MAX_BALLS, BALL_SPEED } from './config.js';
import { canyonName } from './bricks.js';
import { makeBall, scaleSpeed } from './ball.js';
import { inFault } from './fault.js';

export function makeEvents(g, audio, scoring, flow) {
  function hitBoss() {
    if (!g.boss || !g.boss.alive) return;
    g.boss.hp -= 1;
    g.boss.flash = 0.1;
    g.combo += 1;
    g.stats.bestCombo = Math.max(g.stats.bestCombo, g.combo);
    audio.bossHit();
    scoring.addScore(120, g.boss.x, g.boss.y + g.boss.h + 18, inFault(g.fault, g.boss.x));
    g.particles.burst(g.boss.x, g.boss.y + g.boss.h / 2, '#fff3d6', 9, 210, 0.4, 8);
    if (g.boss.hp <= 0) {
      g.boss.alive = false;
      g.stats.bosses += 1;
      g.score += 1500;
      flow.saveBest();
      audio.bossDown();
      g.shake = Math.max(g.shake, 0.7);
      g.particles.burst(g.boss.x, g.boss.y + 27, '#ffc845', 46, 400, 0.9, 12);
      g.particles.popup(g.boss.x, g.boss.y + 90, `${g.boss.name} DOWN +1500`, '#ffc845', true);
      scoring.checkClear();
    }
  }

  function loseBall(ball) {
    g.balls = g.balls.filter((b) => b !== ball);
    if (g.balls.length > 0) return;
    g.lives -= 1;
    g.combo = 0;
    audio.lose();
    if (g.lives <= 0) {
      g.cause = g.boss && g.boss.alive
        ? `Buried by ${g.boss.name} — Canyon ${g.canyon}`
        : `Last ball lost — Canyon ${g.canyon} ${canyonName(g.canyon)}`;
      g.state = 'gameover';
      audio.stopMusic();
      audio.over();
      flow.saveBest();
    } else {
      flow.serveBall();
    }
  }

  function applyCharm(c) {
    audio.charm();
    g.particles.popup(c.x, c.y - 24, c.def.label, c.def.color, true);
    g.particles.burst(c.x, c.y, c.def.color, 16, 240, 0.5, 8);
    if (c.def.id === 'wide') g.paddle.wideUntil = g.time + 14;
    if (c.def.id === 'shield') g.paddle.shield = true;
    if (c.def.id === 'life') g.lives += 1;
    if (c.def.id === 'quake') { g.fault.meter = Math.min(100, g.fault.meter + 50); scoring.maybeQuake(); }
    if (c.def.id === 'slow') {
      g.slowUntil = g.time + 8;
      for (const b of g.balls) if (!b.stuck) scaleSpeed(b, 0.68);
    }
    if (c.def.id === 'multi') {
      const src = g.balls.find((b) => !b.stuck) || g.balls[0];
      if (src) {
        for (const da of [-0.5, 0.5]) {
          if (g.balls.length >= MAX_BALLS) break;
          const speed = Math.hypot(src.vx, src.vy) || BALL_SPEED;
          const ang = Math.atan2(src.vy, src.vx) + da;
          const nb = makeBall(src.x, src.y, ang, speed);
          nb.stuck = src.stuck;
          g.balls.push(nb);
        }
      }
    }
  }

  function onBoulderHit() {
    if (g.paddle.shield) {
      g.paddle.shield = false;
      g.particles.popup(g.paddle.x, g.paddle.y - 30, 'SHIELD SAVES YOU', '#7ec8ff', true);
      audio.charm();
      return;
    }
    g.paddle.stunUntil = g.time + 0.9;
    g.paddle.flash = 0.2;
    g.combo = 0;
    g.shake = Math.max(g.shake, 0.45);
    audio.dynamite();
    g.particles.popup(g.paddle.x, g.paddle.y - 30, 'STUNNED!', '#ff7a5c', true);
  }

  return { hitBoss, loseBall, applyCharm, onBoulderHit };
}
