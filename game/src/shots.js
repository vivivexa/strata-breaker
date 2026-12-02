// Screenshot staging: each scene is a real game state rendered by the
// game's own code — a dense cover moment, a boss fight, a game over with
// its final score, and the title screen.

import { BALL_SPEED, PADDLE_Y, CHARMS } from './config.js';

function parkBall(helpers, x, y, angle, speed) {
  const ball = helpers.makeBall(x, y, angle, speed);
  ball.stuck = false;
  ball.trail = [
    { x: x - Math.cos(angle) * 14, y: y - Math.sin(angle) * 14 },
    { x: x - Math.cos(angle) * 28, y: y - Math.sin(angle) * 28 },
    { x: x - Math.cos(angle) * 42, y: y - Math.sin(angle) * 42 },
  ];
  return ball;
}

export function stageShot(g, shot, helpers) {
  if (shot === 'title') {
    helpers.startCanyon(1);
    g.state = 'title';
    g.score = 0;
    g.best = 48200;
    g.time = 1.2;
    return;
  }
  if (shot === 'cover') {
    helpers.startCanyon(5);
    g.state = 'playing';
    g.score = 18450;
    g.best = 48200;
    g.lives = 3;
    g.combo = 5;
    g.fault.t = 2.2;
    g.fault.x = 640;
    g.fault.meter = 72;
    g.paddle.x = 560;
    g.paddle.shield = false;
    g.paddle.wideUntil = 99;
    g.paddle.w = 228;
    g.paddle.squash = 0.7;
    // A dynamite crater mid-blast: bricks already gone, shards flying.
    for (const b of g.bricks) {
      if (b.col >= 7 && b.col <= 9 && b.row >= 2 && b.row <= 3 && b.type !== 'x') b.alive = false;
    }
    g.balls = [
      parkBall(helpers, 612, 452, -0.7, BALL_SPEED + 60),
      parkBall(helpers, 758, 372, 2.4, BALL_SPEED),
    ];
    g.charms = [
      { def: CHARMS[1], x: 470, y: 500, vy: 168, r: 17, spin: 0, alive: true },
      { def: CHARMS[0], x: 860, y: 452, vy: 168, r: 17, spin: 0, alive: true },
      { def: CHARMS[2], x: 330, y: 430, vy: 168, r: 17, spin: 0, alive: true },
    ];
    g.particles.popup(612, 408, '+900', '#ffc845', true);
    g.particles.popup(720, 318, '+300', '#fff3d6', false);
    g.particles.popup(820, 230, '+2400', '#ff7a3d', true);
    g.particles.burst(820, 250, '#ff7a3d', 30, 380, 0.7, 12);
    g.particles.burst(660, 300, '#d97b3f', 12, 210, 0.5, 9);
    g.particles.burst(560, 620, '#2fd4c4', 10, 180, 0.4, 7);
    g.time = 12.4;
    return;
  }
  if (shot === 'boss') {
    helpers.startCanyon(6);
    g.state = 'playing';
    g.score = 32750;
    g.best = 48200;
    g.lives = 2;
    g.combo = 3;
    g.fault.x = 430;
    g.fault.meter = 38;
    g.paddle.x = 700;
    g.paddle.shield = true;
    if (g.boss) { g.boss.hp = 15; g.boss.x = 640; }
    g.balls = [parkBall(helpers, 585, 392, -1.9, BALL_SPEED + 80)];
    g.boulders = [
      { x: 560, y: 360, r: 16, vy: 240, spin: 0.6, alive: true },
      { x: 770, y: 480, r: 16, vy: 240, spin: 2.1, alive: true },
    ];
    g.particles.popup(640, 270, '+360', '#ffc845', true);
    g.time = 30.1;
    return;
  }
  if (shot === 'over') {
    helpers.startCanyon(6);
    g.state = 'gameover';
    g.score = 32750;
    g.best = 48200;
    g.lives = 0;
    g.cause = 'Buried by GEYSER — Canyon 6';
    g.stats = { canyons: 5, bricks: 214, bestCombo: 9, bosses: 1, quakes: 3 };
    g.paddle.x = 640;
    g.balls = [];
    g.time = 61.5;
    return;
  }
  helpers.startCanyon(1);
  g.state = 'title';
  void PADDLE_Y;
}
