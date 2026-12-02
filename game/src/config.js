// Strata Breaker — shared constants and palette.
// One canyon screen: warm desert dusk, strata bricks with thick outlines,
// a teal paddle for contrast, and a golden fault band as the risk lever.

export const W = 1280;
export const H = 720;
export const HUD_H = 64;
export const WALL = 26;
export const FIELD = { x0: WALL, x1: W - WALL, y0: HUD_H + 10, y1: H - 14 };
export const STEP = 1 / 60;

export const BRICK_COLS = 12;
export const BRICK_ROWS = 8;
export const BRICK_W = 96;
export const BRICK_H = 34;
export const BRICK_GAP = 6;
export const BRICK_TOP = HUD_H + 34;
export const BRICK_LEFT = Math.round((W - (BRICK_COLS * BRICK_W + (BRICK_COLS - 1) * BRICK_GAP)) / 2);

export const PADDLE_Y = H - 56;
export const PADDLE_H = 18;
export const PADDLE_BASE_W = 152;
export const PADDLE_WIDE_W = 228;
export const BALL_R = 13;
export const BALL_SPEED = 430;
export const BALL_SPEED_MAX = 760;
export const MAX_BALLS = 4;

export const FAULT_W = 178;
export const QUAKE_MAX = 100;

export const PALETTE = {
  skyTop: '#2a1836',
  skyMid: '#57294a',
  skyLow: '#a04a3e',
  mesaFar: '#6e3350',
  mesaNear: '#4a2440',
  floor: '#331a2e',
  hudBar: '#1c0f22',
  cream: '#fff3d6',
  gold: '#ffc845',
  teal: '#2fd4c4',
  tealDark: '#148f84',
  brass: '#e8a33d',
  ink: '#241428',
};

export const BRICK_TYPES = {
  s: { name: 'sandstone', hp: 1, score: 50, fill: '#e8b06a', edge: '#8a5a24' },
  o: { name: 'ochre', hp: 2, score: 100, fill: '#d97b3f', edge: '#7e3c14' },
  r: { name: 'rust', hp: 3, score: 150, fill: '#b84a32', edge: '#5e1f12' },
  g: { name: 'gold seam', hp: 1, score: 300, fill: '#ffd94d', edge: '#9a7410' },
  d: { name: 'dynamite', hp: 1, score: 80, fill: '#e33e2b', edge: '#6e130a' },
  x: { name: 'obsidian', hp: Infinity, score: 0, fill: '#3d2b4d', edge: '#17102a' },
};

export const CHARMS = [
  { id: 'wide', letter: 'W', label: 'WIDE PADDLE', color: '#2fd4c4', weight: 30 },
  { id: 'multi', letter: 'M', label: 'MULTIBALL', color: '#ff7ab0', weight: 24 },
  { id: 'shield', letter: 'S', label: 'SHIELD FLOOR', color: '#7ec8ff', weight: 18 },
  { id: 'slow', letter: 'T', label: 'SLOW TIME', color: '#b8a7ff', weight: 14 },
  { id: 'quake', letter: 'Q', label: 'QUAKE CHARGE', color: '#ffc845', weight: 9 },
  { id: 'life', letter: '+', label: 'EXTRA BALL', color: '#8dff6e', weight: 5 },
];

export const BOSS_DEFS = [
  { canyon: 3, name: 'BOULDER', hp: 18, color: '#8a6a4a', edge: '#3d2a16', dropEvery: 2.6, speed: 70 },
  { canyon: 6, name: 'GEYSER', hp: 26, color: '#4a7a8a', edge: '#16323d', dropEvery: 2.1, speed: 95 },
  { canyon: 9, name: 'FAULT WARDEN', hp: 36, color: '#7a3d6e', edge: '#33102a', dropEvery: 1.7, speed: 120 },
  { canyon: 12, name: 'CANYON HEART', hp: 50, color: '#b83a2e', edge: '#4d0f08', dropEvery: 1.35, speed: 145 },
];

export function pad6(n) {
  return String(Math.max(0, Math.floor(n))).padStart(6, '0');
}
