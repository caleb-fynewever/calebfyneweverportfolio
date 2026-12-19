import { randomFor, shuffle } from '../dailyPuzzles';

export const VIEW_W = 320;
export const VIEW_H = 180;
export const TILE = 10;
export const ROWS = 18;
export const GROUND_ROW = 13;

export const GRAVITY_UP = 760;
export const GRAVITY_DOWN = 1060;
export const JUMP_VEL = -252;
export const SPRING_VEL = -320;
export const MOVE_ACCEL = 1050;
export const AIR_ACCEL = 820;
export const MAX_VX = 132;
export const WALL_SLIDE_VY = 38;
export const WALL_CLIMB_VX = 82;
export const WALL_CLIMB_VY = -246;
export const WALL_KICK_VX = 142;
export const WALL_KICK_VY = -248;
export const WALL_COYOTE_TIME = 0.11;
export const WALL_DETECT_PAD = 3;
export const PLAYER_W = 8;
export const PLAYER_H = 10;

// Each chunk is 14 columns x 18 rows, entering and exiting cleanly on GROUND_ROW (row 13).
// Legend: '#' solid snow-capped block, '=' crumbling ice, '^' icicle hazard, 'S' brass spring, '.' air.
const CHUNK_BLUEPRINTS = [
  // 1. Twin Gaps (fast jump rhythm + optional upper perch)
  [
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '......##......',
    '..............',
    '..............',
    '..............',
    '###...##...###',
    '###...##...###',
    '###...##...###',
    '###...##...###',
    '###...##...###',
  ],
  // 2. Spring Canopy (high rooftop skip vs low cautious steps)
  [
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '.....####.....',
    '..............',
    '..............',
    '..............',
    '..............',
    '..S...........',
    '###..^##^..###',
    '###..####..###',
    '###..####..###',
    '###..####..###',
    '###..####..###',
  ],
  // 3. Crumble Crossing (keep moving across melting ice bridges)
  [
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '##.===..===.##',
    '##..........##',
    '##..........##',
    '##..........##',
    '##..........##',
  ],
  // 4. Timber Wall-Kick Chimney (wall-jump climb or bounce spring)
  [
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '......##......',
    '......##......',
    '......##..##..',
    '..##..##......',
    '.S....##......',
    '###...##...###',
    '###...##...###',
    '###...##...###',
    '###...##...###',
    '###...##...###',
  ],
  // 5. Stepping Pillars (crisp precision hops over snow trench)
  [
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '.......##.....',
    '....#.........',
    '..............',
    '##..#..##..###',
    '##..#..##..###',
    '##..#..##..###',
    '##..#..##..###',
    '##..#..##..###',
  ],
  // 6. Double Spring Canyon (chain two brass springs across wide chasm)
  [
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '.......S......',
    '......###.....',
    '..............',
    '..S...........',
    '###........###',
    '###........###',
    '###........###',
    '###........###',
    '###........###',
  ],
  // 7. Split Ridge (risky fast high crumble vs low icicle weave)
  [
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '....======....',
    '..............',
    '..#........#..',
    '..............',
    '......^^......',
    '####..##..####',
    '####..##..####',
    '####..##..####',
    '####..##..####',
    '####..##..####',
  ],
  // 8. Express Hurdles (high-speed sprint over low icicle hazards)
  [
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '....^....^....',
    '##############',
    '##############',
    '##############',
    '##############',
    '##############',
  ],
  // 9. Wall-Kick Gap (rebound off center timber tower)
  [
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '......##......',
    '......##......',
    '......##......',
    '..==..##..==..',
    '..............',
    '##....##....##',
    '##....##....##',
    '##....##....##',
    '##....##....##',
    '##....##....##',
  ],
  // 10. Frost Staircase (rising crumbling steps to exit drop)
  [
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '.........==...',
    '..............',
    '......==......',
    '..............',
    '...==.........',
    '##..........##',
    '##..........##',
    '##..........##',
    '##..........##',
    '##..........##',
  ],
  // 11. Zigzag Bounce (spring up, crumble bridge, clear spikes)
  [
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '.....====.....',
    '..............',
    '..............',
    '..............',
    '..S....^......',
    '###...###..###',
    '###...###..###',
    '###...###..###',
    '###...###..###',
    '###...###..###',
  ],
  // 12. Alpine Bridge (alternating solid & ice rhythm)
  [
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '.....#==#.....',
    '..=........=..',
    '##..........##',
    '##..........##',
    '##..........##',
    '##..........##',
    '##..........##',
  ],
];

const START_CHUNK = [
  '........',
  '........',
  '........',
  '........',
  '........',
  '........',
  '........',
  '........',
  '........',
  '........',
  '........',
  '........',
  '........',
  '########',
  '########',
  '########',
  '########',
  '########',
];

const CHECKPOINT_CHUNK = [
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '..L...',
  '######',
  '######',
  '######',
  '######',
  '######',
];

const FINISH_CHUNK = [
  '..........',
  '..........',
  '..........',
  '..........',
  '..........',
  '..........',
  '..........',
  '..........',
  '..........',
  '..........',
  '..........',
  '..........',
  '....F.....',
  '##########',
  '##########',
  '##########',
  '##########',
  '##########',
];

export function formatCentis(centis) {
  const total = Math.max(0, Math.round(centis));
  const mins = Math.floor(total / 6000);
  const secs = Math.floor((total % 6000) / 100);
  const cs = total % 100;
  return `${mins}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

export function generateRidgeCourse(day) {
  const rng = randomFor((day ^ 0x52494447) >>> 0);
  const chosen = shuffle(CHUNK_BLUEPRINTS.map((rows, idx) => ({ rows, idx })), rng).slice(0, 7);

  // Assemble: Start (8) -> 2 chunks -> Lantern (6) -> 3 chunks -> Lantern (6) -> 2 chunks -> Finish (10)
  // Total width = 8 + 14*7 + 6 + 6 + 10 = 128 tiles (1280 px) — snappy ~12–22s speedrun!
  const segments = [
    { kind: 'start', rows: START_CHUNK },
    { kind: 'chunk', rows: chosen[0].rows, idx: chosen[0].idx },
    { kind: 'chunk', rows: chosen[1].rows, idx: chosen[1].idx },
    { kind: 'checkpoint', rows: CHECKPOINT_CHUNK },
    { kind: 'chunk', rows: chosen[2].rows, idx: chosen[2].idx },
    { kind: 'chunk', rows: chosen[3].rows, idx: chosen[3].idx },
    { kind: 'chunk', rows: chosen[4].rows, idx: chosen[4].idx },
    { kind: 'checkpoint', rows: CHECKPOINT_CHUNK },
    { kind: 'chunk', rows: chosen[5].rows, idx: chosen[5].idx },
    { kind: 'chunk', rows: chosen[6].rows, idx: chosen[6].idx },
    { kind: 'finish', rows: FINISH_CHUNK },
  ];

  const grid = Array.from({ length: ROWS }, () => []);
  const checkpoints = [];
  let finishX = 1200;

  let colOffset = 0;
  for (const seg of segments) {
    const w = seg.rows[0].length;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < w; c++) {
        const ch = seg.rows[r][c];
        grid[r].push(ch);
        if (ch === 'L') {
          checkpoints.push({ col: colOffset + c, row: r, x: (colOffset + c) * TILE + 1, y: (r + 1) * TILE - PLAYER_H });
        } else if (ch === 'F') {
          finishX = (colOffset + c) * TILE + 2;
        }
      }
    }
    colOffset += w;
  }

  return {
    day,
    cols: colOffset,
    rows: ROWS,
    width: colOffset * TILE,
    height: ROWS * TILE,
    grid,
    start: { x: 2 * TILE, y: GROUND_ROW * TILE - PLAYER_H },
    checkpoints,
    finishX,
    chunkIds: chosen.map(c => c.idx),
  };
}

export function createInitialRunner(course) {
  return {
    x: course.start.x,
    y: course.start.y,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: false,
    wallDir: 0,
    lastWallDir: 0,
    wallCoyote: 0,
    coyote: 0,
    jumpBuffer: 0,
    wallKickLock: 0,
    respawnX: course.start.x,
    respawnY: course.start.y,
    litCheckpoints: {},
    crumbleTimers: {}, // key "r,c" -> { state: 'shaking'|'gone', timer }
    springPop: {}, // key "r,c" -> timer
    falls: 0,
    stunTimer: 0,
    animClock: 0,
    finished: false,
  };
}

function isSolidTile(course, r, c, crumbleTimers) {
  if (c < 0 || c >= course.cols) return true;
  if (r < 0) return false;
  if (r >= course.rows) return false;
  const ch = course.grid[r][c];
  if (ch === '#') return true;
  if (ch === '=') {
    const entry = crumbleTimers[`${r},${c}`];
    return !entry || entry.state !== 'gone';
  }
  return false;
}

function overlapsSolid(course, x, y, w, h, crumbleTimers) {
  const c0 = Math.floor(x / TILE);
  const c1 = Math.floor((x + w - 0.01) / TILE);
  const r0 = Math.floor(y / TILE);
  const r1 = Math.floor((y + h - 0.01) / TILE);
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      if (isSolidTile(course, r, c, crumbleTimers)) return true;
    }
  }
  return false;
}

export function stepRidgeRun(runner, input, course, dt) {
  if (runner.finished) return { runner, events: [] };

  const events = [];
  const next = {
    ...runner,
    litCheckpoints: { ...runner.litCheckpoints },
    crumbleTimers: { ...runner.crumbleTimers },
    springPop: { ...runner.springPop },
  };
  next.animClock += dt;

  // Update crumbling ice and spring animations.
  for (const [key, entry] of Object.entries(next.crumbleTimers)) {
    const updated = { ...entry, timer: entry.timer - dt };
    if (updated.state === 'shaking' && updated.timer <= 0) {
      next.crumbleTimers[key] = { state: 'gone', timer: 1.65 };
      events.push({ type: 'crumble', key });
    } else if (updated.state === 'gone' && updated.timer <= 0) {
      delete next.crumbleTimers[key];
    } else {
      next.crumbleTimers[key] = updated;
    }
  }
  for (const [key, t] of Object.entries(next.springPop)) {
    if (t - dt <= 0) delete next.springPop[key];
    else next.springPop[key] = t - dt;
  }

  if (next.stunTimer > 0) {
    next.stunTimer = Math.max(0, next.stunTimer - dt);
    return { runner: next, events };
  }

  // Jump buffer, ground coyote, wall coyote, and kick-lock timers.
  if (input.jumpPressed) next.jumpBuffer = 0.12;
  else next.jumpBuffer = Math.max(0, next.jumpBuffer - dt);

  if (next.grounded) next.coyote = 0.1;
  else next.coyote = Math.max(0, next.coyote - dt);

  if (next.wallCoyote > 0) next.wallCoyote = Math.max(0, next.wallCoyote - dt);
  if (next.wallKickLock > 0) next.wallKickLock = Math.max(0, next.wallKickLock - dt);

  // Horizontal movement.
  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (moveDir !== 0 && next.wallKickLock <= 0) {
    next.facing = moveDir;
  }
  const accel = next.grounded ? MOVE_ACCEL : AIR_ACCEL;
  if (next.wallKickLock <= 0) {
    if (moveDir !== 0) {
      next.vx += moveDir * accel * dt;
      if (Math.abs(next.vx) > MAX_VX) next.vx = Math.sign(next.vx) * MAX_VX;
    } else {
      const decel = (next.grounded ? 1150 : 380) * dt;
      if (Math.abs(next.vx) <= decel) next.vx = 0;
      else next.vx -= Math.sign(next.vx) * decel;
    }
  }

  // Trigger ground/coyote jump, or Celeste-style wall climb / wall kick.
  if (next.jumpBuffer > 0) {
    if (next.coyote > 0) {
      next.vy = JUMP_VEL;
      next.grounded = false;
      next.coyote = 0;
      next.jumpBuffer = 0;
      events.push({ type: 'jump', x: next.x + PLAYER_W / 2, y: next.y + PLAYER_H });
    } else if (next.wallCoyote > 0 && next.lastWallDir !== 0) {
      const climbingIntoWall = moveDir === next.lastWallDir;
      if (climbingIntoWall) {
        next.vy = WALL_CLIMB_VY;
        next.vx = -next.lastWallDir * WALL_CLIMB_VX;
        next.facing = next.lastWallDir;
        next.wallKickLock = 0.075;
      } else {
        next.vy = WALL_KICK_VY;
        next.vx = -next.lastWallDir * WALL_KICK_VX;
        next.facing = -next.lastWallDir;
        next.wallKickLock = 0.09;
      }
      next.jumpBuffer = 0;
      next.wallCoyote = 0;
      next.lastWallDir = 0;
      events.push({ type: 'walljump', x: next.x + PLAYER_W / 2, y: next.y + PLAYER_H / 2 });
    }
  }

  // Variable jump height (short hop when jump released early).
  if (next.vy < -65 && !input.jumpHeld) {
    next.vy += GRAVITY_DOWN * 1.35 * dt;
  } else {
    next.vy += (next.vy < 0 ? GRAVITY_UP : GRAVITY_DOWN) * dt;
  }

  // Wall slide cap (cushions descent unless actively steering away from the wall).
  if (!next.grounded && next.wallDir !== 0 && next.vy > WALL_SLIDE_VY && moveDir !== -next.wallDir) {
    next.vy = WALL_SLIDE_VY;
  } else if (next.vy > 360) {
    next.vy = 360;
  }

  // Horizontal integration & tile collision.
  next.x += next.vx * dt;
  if (next.x < 0) {
    next.x = 0;
    next.vx = 0;
  } else if (next.x > course.width - PLAYER_W) {
    next.x = course.width - PLAYER_W;
    next.vx = 0;
  }

  if (overlapsSolid(course, next.x, next.y, PLAYER_W, PLAYER_H, next.crumbleTimers)) {
    const stepDir = Math.sign(next.vx) || 1;
    if (stepDir > 0) {
      const col = Math.floor((next.x + PLAYER_W - 0.01) / TILE);
      next.x = col * TILE - PLAYER_W;
    } else {
      const col = Math.floor(next.x / TILE);
      next.x = (col + 1) * TILE;
    }
    next.vx = 0;
  }

  // Vertical integration & tile collision.
  const wasGrounded = next.grounded;
  next.grounded = false;
  next.y += next.vy * dt;

  if (overlapsSolid(course, next.x, next.y, PLAYER_W, PLAYER_H, next.crumbleTimers)) {
    if (next.vy >= 0) {
      const row = Math.floor((next.y + PLAYER_H - 0.01) / TILE);
      next.y = row * TILE - PLAYER_H;
      if (!wasGrounded && next.vy > 120) {
        events.push({ type: 'land', x: next.x + PLAYER_W / 2, y: next.y + PLAYER_H });
      }
      next.vy = 0;
      next.grounded = true;
    } else {
      const row = Math.floor(next.y / TILE);
      next.y = (row + 1) * TILE;
      next.vy = 0;
    }
  } else {
    // Check 1px beneath feet for grounded state when walking flat.
    if (next.vy >= 0 && overlapsSolid(course, next.x, next.y + 0.5, PLAYER_W, PLAYER_H, next.crumbleTimers)) {
      next.grounded = true;
    }
  }

  // Trigger crumbling ice blocks underfoot.
  if (next.grounded) {
    const footRow = Math.floor((next.y + PLAYER_H + 1) / TILE);
    const c0 = Math.floor(next.x / TILE);
    const c1 = Math.floor((next.x + PLAYER_W - 0.01) / TILE);
    for (let c = c0; c <= c1; c++) {
      if (footRow >= 0 && footRow < course.rows && course.grid[footRow][c] === '=') {
        const key = `${footRow},${c}`;
        if (!next.crumbleTimers[key]) {
          next.crumbleTimers[key] = { state: 'shaking', timer: 0.42 };
        }
      }
    }
  }

  // Detect flush wall contact (slide/visual) and padded proximity (wall-jump coyote).
  next.wallDir = 0;
  if (!next.grounded) {
    if (overlapsSolid(course, next.x + 1, next.y + 2, PLAYER_W, PLAYER_H - 4, next.crumbleTimers)) {
      next.wallDir = 1;
    } else if (overlapsSolid(course, next.x - 1, next.y + 2, PLAYER_W, PLAYER_H - 4, next.crumbleTimers)) {
      next.wallDir = -1;
    }

    if (next.wallDir !== 0) {
      next.lastWallDir = next.wallDir;
      next.wallCoyote = WALL_COYOTE_TIME;
    } else if (overlapsSolid(course, next.x + WALL_DETECT_PAD, next.y + 2, PLAYER_W, PLAYER_H - 4, next.crumbleTimers)) {
      next.lastWallDir = 1;
      next.wallCoyote = WALL_COYOTE_TIME;
    } else if (overlapsSolid(course, next.x - WALL_DETECT_PAD, next.y + 2, PLAYER_W, PLAYER_H - 4, next.crumbleTimers)) {
      next.lastWallDir = -1;
      next.wallCoyote = WALL_COYOTE_TIME;
    }
  } else {
    next.wallCoyote = 0;
    next.lastWallDir = 0;
  }

  // Checkpoints trigger cleanly as soon as the runner passes their column at any jump height.
  for (const cp of course.checkpoints) {
    const key = `${cp.row},${cp.col}`;
    if (!next.litCheckpoints[key] && next.x + PLAYER_W >= cp.x) {
      next.litCheckpoints[key] = true;
      next.respawnX = cp.x;
      next.respawnY = cp.y;
      events.push({ type: 'checkpoint', x: cp.col * TILE + 5, y: cp.row * TILE + 4 });
    }
  }

  // Finish tape triggers at any height when crossing finishX.
  if (next.x + PLAYER_W >= course.finishX) {
    next.finished = true;
    events.push({ type: 'finish' });
    return { runner: next, events };
  }

  // Check interactive tiles (Springs & Spikes).
  const c0 = Math.max(0, Math.floor((next.x + 1) / TILE));
  const c1 = Math.min(course.cols - 1, Math.floor((next.x + PLAYER_W - 1) / TILE));
  const r0 = Math.max(0, Math.floor((next.y + 1) / TILE));
  const r1 = Math.min(course.rows - 1, Math.floor((next.y + PLAYER_H - 1) / TILE));

  let hazardHit = next.y > course.height + 8;
  for (let r = r0; r <= r1 && !hazardHit; r++) {
    for (let c = c0; c <= c1; c++) {
      const ch = course.grid[r][c];
      if (ch === '^') {
        // Forgiving inner hitbox for spikes.
        const sx = c * TILE + 2;
        const sy = r * TILE + 4;
        if (next.x + PLAYER_W > sx && next.x < sx + 6 && next.y + PLAYER_H > sy && next.y < r * TILE + TILE) {
          hazardHit = true;
          break;
        }
      } else if (ch === 'S') {
        const key = `${r},${c}`;
        next.vy = input.jumpHeld ? SPRING_VEL - 24 : SPRING_VEL;
        next.grounded = false;
        next.coyote = 0;
        next.springPop[key] = 0.25;
        events.push({ type: 'spring', x: c * TILE + 5, y: r * TILE + 5 });
      }
    }
  }

  if (hazardHit) {
    next.falls += 1;
    next.x = next.respawnX;
    next.y = next.respawnY;
    next.vx = 0;
    next.vy = 0;
    next.grounded = true;
    next.wallDir = 0;
    next.lastWallDir = 0;
    next.wallCoyote = 0;
    next.wallKickLock = 0;
    next.coyote = 0;
    next.jumpBuffer = 0;
    next.crumbleTimers = {};
    next.springPop = {};
    next.stunTimer = 0;
    events.push({ type: 'fall', x: next.respawnX + PLAYER_W / 2, y: next.respawnY + PLAYER_H / 2 });
  }

  return { runner: next, events };
}
