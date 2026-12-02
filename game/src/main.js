// Strata Breaker — state, flow, and the fixed-step loop. The systems
// live in their own files (scoring, events, fault, boss, charms); this
// file wires them together and owns title/serve/clear/game-over flow.

import { STEP, PADDLE_Y, BALL_SPEED } from './config.js';
import { makeRng } from './random.js';
import { makeInput } from './input.js';
import { makeAudio } from './audio.js';
import { makeParticles } from './particles.js';
import { buildCanyon, breakableLeft, canyonName } from './bricks.js';
import { makePaddle, updatePaddle } from './paddle.js';
import { makeBall, launchBall, stepBall, speedUp, scaleSpeed } from './ball.js';
import { updateCharms } from './charms.js';
import { makeFault, updateFault } from './fault.js';
import { bossForCanyon, updateBoss, updateBoulders } from './boss.js';
import { makeScoring } from './scoring.js';
import { makeEvents } from './events.js';
import { render } from './render.js';
import { drawTitle, drawGameOver, drawPaused, drawBanner } from './hud.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('canyon');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');

const input = makeInput(canvas);
const audio = makeAudio();

const g = {
  state: 'title',
  prevState: 'playing',
  resumeState: 'playing',
  time: 0,
  score: 0,
  best: 0,
  lives: 3,
  canyon: 1,
  combo: 0,
  cause: '',
  shake: 0,
  clearTimer: 0,
  slowUntil: 0,
  rng: makeRng(seed),
  paddle: makePaddle(),
  balls: [],
  bricks: [],
  charms: [],
  boulders: [],
  boss: null,
  fault: makeFault(),
  particles: makeParticles(),
  stats: { canyons: 0, bricks: 0, bestCombo: 0, bosses: 0, quakes: 0 },
};

try { g.best = Number(localStorage.getItem('strata-breaker-best') || 0) || 0; } catch { g.best = 0; }

function saveBest() {
  if (g.score > g.best) {
    g.best = g.score;
    try { localStorage.setItem('strata-breaker-best', String(g.best)); } catch { /* offline play still works */ }
  }
}

function serveBall() {
  const ball = makeBall(g.paddle.x, PADDLE_Y - 18, -Math.PI / 2, BALL_SPEED);
  ball.stuck = true;
  g.balls = [ball];
  g.state = 'serve';
}

function startCanyon(n) {
  g.canyon = n;
  g.boss = bossForCanyon(n);
  g.bricks = buildCanyon(n, g.boss ? 62 : 0);
  g.charms = [];
  g.boulders = [];
  g.combo = 0;
  g.paddle.shield = false;
  serveBall();
}

function startRun() {
  g.score = 0;
  g.lives = 3;
  g.fault.meter = 0;
  g.stats = { canyons: 0, bricks: 0, bestCombo: 0, bosses: 0, quakes: 0 };
  g.rng = makeRng(seed);
  startCanyon(1);
}

const scoring = makeScoring(g, audio, saveBest);
const events = makeEvents(g, audio, scoring, { saveBest, serveBall });

function update(dt) {
  g.time += dt;
  if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 1.8);
  for (const b of g.bricks) if (b.flash > 0) b.flash -= dt;
  if (g.paddle.squash > 0) g.paddle.squash -= dt * 6;
  g.particles.update(dt);
  if (input.take('muteQueued')) audio.setMuted(!audio.isMuted());

  if (g.state === 'title') {
    updateFault(g.fault, dt);
    if (input.take('startQueued') || input.take('launchQueued')) {
      audio.unlock(); audio.startMusic();
      input.dropStale();
      startRun();
    }
    return;
  }
  if (g.state === 'gameover') {
    if (input.take('restartQueued')) {
      audio.unlock(); audio.startMusic();
      input.dropStale();
      startRun();
    }
    return;
  }
  if (input.take('pauseQueued')) {
    if (g.state === 'paused') { g.state = g.resumeState; audio.startMusic(); }
    else { g.resumeState = g.state; g.state = 'paused'; audio.stopMusic(); }
    return;
  }
  if (g.state === 'paused') return;

  updatePaddle(g.paddle, input, dt, g.time);
  updateFault(g.fault, dt);

  if (g.state === 'clear') {
    g.clearTimer -= dt;
    if (g.clearTimer <= 0) {
      if (g.canyon >= 12) {
        g.cause = 'All twelve canyons cleared — the strata sing';
        g.state = 'gameover';
        audio.stopMusic(); audio.clear();
      } else {
        startCanyon(g.canyon + 1);
      }
    }
    return;
  }

  for (const ball of g.balls) {
    if (ball.stuck) { ball.x = g.paddle.x; ball.y = PADDLE_Y - 18; }
  }
  if (g.state === 'serve' && (input.take('launchQueued') || input.take('startQueued'))) {
    audio.unlock(); audio.startMusic(); audio.launch();
    input.dropStale();
    for (const ball of g.balls) launchBall(ball, g.paddle.x);
    g.state = 'playing';
  }
  if (g.state !== 'playing') return;

  if (g.slowUntil && g.time >= g.slowUntil) {
    g.slowUntil = 0;
    for (const b of g.balls) if (!b.stuck) scaleSpeed(b, 1.3);
  }

  updateBoss(g.boss, dt, g.rng, g.boulders);
  g.boulders = updateBoulders(g.boulders, g.paddle, dt, g.time, events.onBoulderHit);
  g.charms = updateCharms(g.charms, g.paddle, dt, events.applyCharm);

  const world = {
    paddle: g.paddle,
    bricks: g.bricks,
    boss: g.boss,
    shieldY: g.paddle.shield ? g.paddle.y + 34 : null,
  };
  for (const ball of [...g.balls]) {
    const evs = stepBall(ball, dt, world);
    for (const ev of evs) {
      if (ev.kind === 'paddle') {
        g.combo = 0; g.paddle.flash = 0.08; g.paddle.squash = 1;
        audio.paddle(); speedUp(ball, 4);
        g.particles.burst(ball.x, ball.y + 8, '#2fd4c4', 5, 130, 0.3, 6);
      }
      if (ev.kind === 'wall') audio.wall();
      if (ev.kind === 'shield') { g.paddle.shield = false; g.particles.popup(ball.x, ball.y - 26, 'SHIELD SAVE', '#7ec8ff', true); audio.charm(); }
      if (ev.kind === 'brick') scoring.hitBrick(ev.brick);
      if (ev.kind === 'boss') events.hitBoss();
      if (ev.kind === 'lost') events.loseBall(ball);
    }
  }
}

function draw() {
  render(ctx, g);
  if (g.state === 'title') drawTitle(ctx, g);
  if (g.state === 'gameover') drawGameOver(ctx, g);
  if (g.state === 'paused') drawPaused(ctx);
  if (g.state === 'clear') drawBanner(ctx, `CANYON ${g.canyon} CLEAR`, `NEXT: ${canyonName(g.canyon + 1)}`, '#8dff6e');
}

function publishState() {
  const ball = g.balls[0];
  window.__breakerState = {
    state: g.state,
    score: g.score,
    lives: g.lives,
    canyon: g.canyon,
    combo: g.combo,
    bricksLeft: breakableLeft(g.bricks),
    bossHp: g.boss && g.boss.alive ? g.boss.hp : null,
    ball: ball ? { x: Math.round(ball.x), y: Math.round(ball.y) } : null,
    paddleX: Math.round(g.paddle.x),
  };
}

let last = performance.now();
let acc = 0;
function frame(now) {
  acc += Math.min(0.12, (now - last) / 1000);
  last = now;
  while (acc >= STEP) { update(STEP); acc -= STEP; }
  draw();
  publishState();
  requestAnimationFrame(frame);
}

if (shot) {
  stageShot(g, shot, { startCanyon, serveBall, makeBall, breakBrick: scoring.breakBrick });
  draw();
  publishState();
  window.__shotState = window.__breakerState;
  window.__shotReady = true;
} else {
  startCanyon(1);
  g.state = 'title';
  requestAnimationFrame(frame);
}
