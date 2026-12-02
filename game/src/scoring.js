// Scoring and brick breaking: combo chains, the fault band's triple
// score, dynamite chain reactions, quake meter releases, and the
// canyon-clear bonus. Kept apart from the loop so each system reads
// as one file with one job.

import { BRICK_TYPES, QUAKE_MAX } from './config.js';
import { breakableLeft, brickAt } from './bricks.js';
import { maybeDropCharm } from './charms.js';
import { inFault } from './fault.js';

export function makeScoring(g, audio, saveBest) {
  function addScore(base, x, y, inBand) {
    const points = base * (inBand ? 3 : 1) + g.combo * 10;
    g.score += points;
    saveBest();
    g.particles.popup(x, y, `+${points}`, inBand ? '#ffc845' : '#fff3d6', inBand);
    return points;
  }

  function breakBrick(b, byQuake) {
    if (!b.alive || b.type === 'x') return;
    b.alive = false;
    g.stats.bricks += 1;
    const def = BRICK_TYPES[b.type];
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const band = inFault(g.fault, cx);
    addScore(def.score, cx, cy, band);
    g.particles.burst(cx, cy, def.fill, 14, 250, 0.55, 10);
    g.particles.burst(cx, cy, '#fff3d6', 5, 150, 0.35, 6);
    if (band && !byQuake) g.fault.meter = Math.min(QUAKE_MAX, g.fault.meter + 11);
    const charm = maybeDropCharm(g.rng, cx, cy);
    if (charm) g.charms.push(charm);
    if (b.type === 'd') {
      audio.dynamite();
      g.shake = Math.max(g.shake, 0.5);
      g.particles.burst(cx, cy, '#ff7a3d', 30, 390, 0.7, 12);
      for (let dc = -1; dc <= 1; dc += 1) {
        for (let dr = -1; dr <= 1; dr += 1) {
          if (dc === 0 && dr === 0) continue;
          const nb = brickAt(g.bricks, b.col + dc, b.row + dr);
          if (nb && nb.type !== 'x') breakBrick(nb, byQuake);
        }
      }
    }
  }

  function maybeQuake() {
    if (g.fault.meter < QUAKE_MAX) return;
    g.fault.meter = 0;
    g.stats.quakes += 1;
    audio.quake();
    g.shake = 1;
    g.score += 500;
    saveBest();
    g.particles.popup(640, 430, 'QUAKE +500', '#ffc845', true);
    let lowest = -1;
    for (const b of g.bricks) if (b.alive && b.type !== 'x') lowest = Math.max(lowest, b.row);
    if (lowest >= 0) {
      for (const b of g.bricks) {
        if (b.alive && b.row === lowest && b.type !== 'x') breakBrick(b, true);
      }
    }
  }

  function checkClear() {
    if (g.state !== 'playing' && g.state !== 'serve') return;
    if (breakableLeft(g.bricks) > 0) return;
    if (g.boss && g.boss.alive) return;
    g.state = 'clear';
    g.clearTimer = 1.8;
    g.stats.canyons += 1;
    const bonus = 400 + g.lives * 100;
    g.score += bonus;
    saveBest();
    audio.clear();
    g.particles.popup(640, 360, `CANYON BONUS +${bonus}`, '#8dff6e', true);
  }

  function hitBrick(b) {
    if (b.type === 'x') { audio.crack(); b.flash = 0.08; return; }
    b.hp -= 1;
    b.flash = 0.09;
    g.combo += 1;
    g.stats.bestCombo = Math.max(g.stats.bestCombo, g.combo);
    if (b.hp <= 0) {
      audio.brick(g.combo);
      breakBrick(b, false);
    } else {
      audio.crack();
      g.particles.burst(b.x + b.w / 2, b.y + b.h / 2, '#fff3d6', 5, 140, 0.3, 6);
    }
    maybeQuake();
    checkClear();
  }

  return { addScore, breakBrick, hitBrick, maybeQuake, checkClear };
}
