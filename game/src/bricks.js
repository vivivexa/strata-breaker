// Canyon layouts: twelve hand-shaped strata walls. Letters name the rock:
// s sandstone, o ochre, r rust, g gold seam, d dynamite, x obsidian,
// and a dot is open air. Obsidian never breaks and never blocks a clear.

import { BRICK_COLS, BRICK_ROWS, BRICK_W, BRICK_H, BRICK_GAP, BRICK_TOP, BRICK_LEFT, BRICK_TYPES } from './config.js';

const LAYOUTS = [
  [ // 1 First Light
    'ssssssssssss',
    'soooooooooss',
    'ssgggggggsss',
    'ssssssssssss',
    '....ssss....',
    '............',
    '............',
    '............',
  ],
  [ // 2 Twin Mesas
    'sss......sss',
    'soos....soos',
    'sooo....ooos',
    'sssg....gsss',
    'sss......sss',
    '....ssss....',
    '...sdddds...',
    '............',
  ],
  [ // 3 Boulder's Gate (boss)
    'rrrrrrrrrrrr',
    'rooooooooogr',
    'r..ssssss..r',
    'r..sdddds..r',
    'r..ssssss..r',
    'ro........or',
    'rr........rr',
    '............',
  ],
  [ // 4 The Staircase
    's...........',
    'ss..........',
    'sss.........',
    'sooo........',
    'soooo.......',
    'soooogg.....',
    'soooooooo...',
    'ssssssssss..',
  ],
  [ // 5 Gold Vein
    'gg..gggg..gg',
    'ggoooooooogg',
    'ggossssssogg',
    'ggosddddsogg',
    'ggossssssogg',
    'ggoooooooogg',
    'gg..gggg..gg',
    '............',
  ],
  [ // 6 Geyser Basin (boss)
    'x..oooooo..x',
    'x.oooooooo.x',
    '..orrrrrro..',
    '..r..gg..r..',
    '..r.ssss.r..',
    '..r.sdds.r..',
    '....ssss....',
    '............',
  ],
  [ // 7 Checker Cliffs
    's.s.s.s.s.s.',
    '.o.o.o.o.o.o',
    's.s.s.s.s.s.',
    '.r.r.r.r.r.r',
    's.s.s.s.s.s.',
    '.o.o.g.o.o.o',
    's.s.s.s.s.s.',
    '............',
  ],
  [ // 8 The Amphitheater
    '....rrrr....',
    '..rroooorr..',
    '.roossssoor.',
    'roosddddsoor',
    'roossssssoor',
    '.roossssoor.',
    '..rroooorr..',
    '....rrrr....',
  ],
  [ // 9 Warden's Wall (boss)
    'rxrxrxrxrxrx',
    'oooooooooooo',
    'xrrxrrxrrxrr',
    'sssgggggsss.',
    'ssddddddddss',
    'ssssssssssss',
    '.s.s.s.s.s..',
    '............',
  ],
  [ // 10 Falling Towers
    'rr..rr..rr..',
    'oo..oo..oo..',
    'ss..ss..ss..',
    'ss..gg..ss..',
    'dd..ss..dd..',
    'ss..ss..ss..',
    'oo..oo..oo..',
    'rr..rr..rr..',
  ],
  [ // 11 The Spiral
    'rrrrrrrrrrrr',
    'r..........r',
    'r.oooooooo.r',
    'r.o......o.r',
    'r.o.gggg.o.r',
    'r.o....d.o.r',
    'r..oooooo..r',
    'rrrrrrrrrrrr',
  ],
  [ // 12 Canyon Heart (boss)
    'xrrrrrrrrrrx',
    'rogggggggogr',
    'rogssssssgor',
    'rogsddddsgor',
    'rogsrrrrsgor',
    'rogssssssgor',
    'rogggggggogr',
    'xrrrrrrrrrrx',
  ],
];

export function canyonName(n) {
  const names = ['FIRST LIGHT', 'TWIN MESAS', "BOULDER'S GATE", 'THE STAIRCASE', 'GOLD VEIN',
    'GEYSER BASIN', 'CHECKER CLIFFS', 'THE AMPHITHEATER', "WARDEN'S WALL", 'FALLING TOWERS',
    'THE SPIRAL', 'CANYON HEART'];
  return names[(n - 1) % names.length];
}

export function buildCanyon(n, topOffset = 0) {
  const layout = LAYOUTS[(n - 1) % LAYOUTS.length];
  const bricks = [];
  for (let row = 0; row < BRICK_ROWS; row += 1) {
    const line = layout[row] || '';
    for (let col = 0; col < BRICK_COLS; col += 1) {
      const ch = line[col] || '.';
      if (ch === '.' || !BRICK_TYPES[ch]) continue;
      const def = BRICK_TYPES[ch];
      bricks.push({
        col, row, type: ch, hp: def.hp, maxHp: def.hp,
        x: BRICK_LEFT + col * (BRICK_W + BRICK_GAP),
        y: BRICK_TOP + topOffset + row * (BRICK_H + BRICK_GAP),
        w: BRICK_W, h: BRICK_H,
        alive: true, flash: 0,
      });
    }
  }
  return bricks;
}

export function breakableLeft(bricks) {
  return bricks.filter((b) => b.alive && b.type !== 'x').length;
}

export function brickAt(bricks, col, row) {
  return bricks.find((b) => b.alive && b.col === col && b.row === row) || null;
}
