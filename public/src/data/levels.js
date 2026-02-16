/**
 * @fileoverview Level data for NEONRIFT: SHADOW PROTOCOL — All 12 campaign levels
 *
 * Tile types:
 * 0 = empty, 1 = ground, 2 = wall, 3 = platform, 4 = hazard
 * 5 = ladder, 6 = ledge, 7 = decoration, 8 = checkpoint, 9 = exit
 *
 * Each level has: name, act, isBossLevel, bgTheme, width, height,
 * playerSpawn, enemies, traps, shards, healthPacks, tutorials, tiles
 */

// ──────────────────────────────────────────────────
// Helper: generate a row filled with a single value
// ──────────────────────────────────────────────────
function row(width, value) {
  return new Array(width).fill(value);
}

// Helper: generate a row with walls on edges, fill inside
function walled(width, fill = 0) {
  const r = new Array(width).fill(fill);
  r[0] = 2;
  r[width - 1] = 2;
  return r;
}

// Helper: set specific tiles in a row (non-destructive)
function setTiles(r, ...pairs) {
  for (let i = 0; i < pairs.length; i += 2) {
    r[pairs[i]] = pairs[i + 1];
  }
  return r;
}

// Helper: fill a range in a row
function fillRange(r, start, end, value) {
  for (let i = start; i <= end; i++) r[i] = value;
  return r;
}

// ──────────────────────────────────────────────────
// LEVEL 1: UNDERGRID SEWERS (existing)
// ──────────────────────────────────────────────────
const level1 = {
  name: 'UNDERGRID SEWERS',
  act: 1,
  isBossLevel: false,
  bgTheme: 'undergrid',
  width: 60,
  height: 17,
  playerSpawn: { x: 96, y: 416 },
  enemies: [
    { type: 'sentinel', x: 736, y: 416, patrolLeft: 640, patrolRight: 864 },
    { type: 'sentinel', x: 1440, y: 256, patrolLeft: 1376, patrolRight: 1568 },
  ],
  traps: [
    { type: 'laser', x1: 1056, y1: 384, x2: 1056, y2: 480, onTime: 60, offTime: 60 },
    { type: 'spike', x: 1248, y: 480, onTime: 45, offTime: 60 },
  ],
  shards: [
    { id: 1, x: 512, y: 400 },
    { id: 2, x: 1152, y: 304 },
    { id: 3, x: 1696, y: 240 },
  ],
  healthPacks: [
    { x: 960, y: 400 },
  ],
  lifeShards: [
    { id: 'ls_1_1', x: 1440, y: 128 },
  ],
  tutorials: [
    { text: 'ESC TO PAUSE', x: 128, y: 400, triggerAction: 'pause' },
    { text: '\u2190 \u2192 TO MOVE', x: 224, y: 400, triggerAction: 'move' },
    { text: 'SPACE TO JUMP', x: 352, y: 400, triggerAction: 'jump' },
    { text: 'Z TO ATTACK', x: 680, y: 400, triggerAction: 'attack' },
    { text: 'X FOR HEAVY ATTACK\n(30 STAMINA)', x: 800, y: 400, triggerAction: 'attack_heavy' },
    { text: 'HOLD C TO BLOCK\nTIME IT TO PARRY', x: 900, y: 400, triggerAction: 'block' },
    { text: 'C TO DODGE', x: 1000, y: 400, triggerAction: 'dodge' },
    { text: 'WATCH YOUR STAMINA\nATTACKS & DODGES\nUSE STAMINA', x: 1100, y: 400, triggerAction: 'stamina' },
    { text: '\u2191 AT LEDGE TO GRAB', x: 1320, y: 260, triggerAction: 'ledge' },
    { text: 'PRESS \u2191 ON LADDERS\nTO CLIMB', x: 704, y: 250, triggerAction: 'climb' },
  ],
  tiles: [
    [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,0,0,0,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,3,3,3,3,3,0,0,0,0,0,0,0,0,0,0,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,9,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,0,0,0,0,0,0,5,0,0,0,0,1,1,1,1,0,0,1,1,1,1,0,0,0,0,2,0,0,0,0,0,0,0,3,3,0,0,0,3,3,0,9,9,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,3,0,0,0,0,0,0,3,3,0,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0,0,8,8,0,0,0,0,2,2,2,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,2],
    [2,7,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
    [1,1,1,1,1,1,1,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,4,0,0,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  ],
};

// ──────────────────────────────────────────────────
// LEVEL 2: PIPELINE NEXUS
// 70 tiles × 17 tiles (2240×544 px)
// ──────────────────────────────────────────────────
const level2 = (() => {
  const W = 70, H = 17;
  const t = [];
  // Row 0: ceiling
  t.push(row(W, 2));
  // Rows 1-4: open interior
  for (let i = 0; i < 4; i++) t.push(walled(W));
  // Row 5: platform high up for exploration
  t.push(setTiles(walled(W), 38, 3, 39, 3, 40, 3, 41, 3));
  // Row 6-7: open
  t.push(walled(W));
  t.push(walled(W));
  // Row 8: elevated platforms
  t.push(setTiles(walled(W), 22, 1, 23, 1, 24, 1, 25, 1, 26, 1, 27, 1, 28, 1, 29, 1));
  // Row 9: ladder, upper path platforms
  t.push(setTiles(walled(W), 19, 5, 30, 3, 31, 3, 32, 3, 43, 3, 44, 3, 45, 3));
  // Row 10: ladder continues
  t.push(setTiles(walled(W), 19, 5));
  // Row 11: platforms in open area
  t.push(setTiles(walled(W), 19, 5, 35, 3, 36, 3, 37, 3, 55, 3, 56, 3, 57, 3));
  // Row 12: lower platforms, pipe section
  t.push(setTiles(walled(W), 12, 3, 13, 3, 14, 3, 19, 5, 62, 3, 63, 3));
  // Row 13: checkpoints, exit
  t.push(setTiles(walled(W), 19, 5, 21, 8, 22, 8, 53, 8, 54, 8, 67, 9, 68, 9));
  // Row 14: decorations
  t.push(setTiles(walled(W), 1, 7, 19, 5));
  // Row 15: ground with gaps
  {
    const r = row(W, 1);
    r[7] = 0; r[8] = 0;
    r[49] = 0; r[50] = 0; r[51] = 0;
    t.push(r);
  }
  // Row 16: bedrock
  t.push(row(W, 1));

  return {
    name: 'PIPELINE NEXUS',
    act: 1,
    isBossLevel: false,
    bgTheme: 'undergrid',
    width: W,
    height: H,
    playerSpawn: { x: 96, y: 416 },
    enemies: [
      { type: 'sentinel', x: 352, y: 416, patrolLeft: 288, patrolRight: 544 },
      { type: 'sentinel', x: 1120, y: 416, patrolLeft: 1024, patrolRight: 1344 },
      { type: 'sentinel', x: 1824, y: 416, patrolLeft: 1760, patrolRight: 2048 },
      { type: 'hover', x: 1240, y: 128, patrolLeft: 1088, patrolRight: 1472 },
    ],
    traps: [
      { type: 'laser', x1: 800, y1: 224, x2: 800, y2: 320, onTime: 60, offTime: 60 },
      { type: 'laser', x1: 896, y1: 224, x2: 896, y2: 320, onTime: 45, offTime: 75 },
      { type: 'spike', x: 1600, y: 480, onTime: 45, offTime: 60 },
    ],
    shards: [
      { id: 4, x: 416, y: 368 },
      { id: 5, x: 1248, y: 144 },
      { id: 6, x: 1984, y: 368 },
      { id: 7, x: 832, y: 240 },
    ],
    healthPacks: [
      { x: 1696, y: 440 },
    ],
    lifeShards: [
      { id: 'ls_2_1', x: 1824, y: 112 },
    ],
    tutorials: [
      { text: 'TOUCH CHECKPOINTS\nTO SAVE PROGRESS', x: 688, y: 380, triggerAction: 'checkpoint' },
    ],
    tiles: t,
  };
})();

// ──────────────────────────────────────────────────
// LEVEL 3: NEURAL CONDUIT
// 80 tiles × 20 tiles (2560×640 px)
// ──────────────────────────────────────────────────
const level3 = (() => {
  const W = 80, H = 20;
  const t = [];
  t.push(row(W, 2));
  for (let i = 0; i < 3; i++) t.push(walled(W));
  // Row 4: high ledge
  t.push(setTiles(walled(W), 50, 6));
  // Row 5: high platform
  t.push(setTiles(walled(W), 50, 2, 55, 3, 56, 3, 57, 3));
  // Row 6
  t.push(setTiles(walled(W), 50, 2, 60, 3, 61, 3, 62, 3));
  // Row 7: platforms
  t.push(setTiles(walled(W), 25, 3, 26, 3, 27, 3, 40, 3, 41, 3, 42, 3, 50, 2));
  // Row 8
  t.push(setTiles(walled(W), 50, 2, 65, 3, 66, 3, 67, 3));
  // Row 9: ladder
  t.push(setTiles(walled(W), 22, 5, 35, 3, 36, 3, 37, 3, 50, 2, 70, 3, 71, 3));
  // Row 10: ladder, platforms
  t.push(setTiles(walled(W), 22, 5, 30, 3, 31, 3, 32, 3, 50, 5));
  // Row 11: ladder
  t.push(setTiles(walled(W), 22, 5, 50, 5));
  // Row 12: platforms, ladder
  t.push(setTiles(walled(W), 10, 3, 11, 3, 12, 3, 22, 5, 44, 3, 45, 3, 46, 3, 50, 5));
  // Row 13: checkpoint
  t.push(setTiles(walled(W), 22, 5, 28, 8, 29, 8, 50, 5, 58, 8, 59, 8));
  // Row 14: ground section
  t.push(setTiles(walled(W), 22, 1, 23, 1, 24, 1, 50, 5));
  // Row 15: ground, platforms
  {
    const r = walled(W);
    fillRange(r, 15, 20, 3);
    r[50] = 5;
    fillRange(r, 73, 76, 3);
    t.push(r);
  }
  // Row 16: exit
  t.push(setTiles(walled(W), 1, 7, 50, 1, 51, 1, 76, 9, 77, 9));
  // Row 17: decoration
  t.push(setTiles(walled(W), 7, 7));
  // Row 18: main ground
  {
    const r = row(W, 1);
    r[7] = 0; r[8] = 0;
    r[25] = 0; r[26] = 0;
    r[47] = 0; r[48] = 0; r[49] = 0;
    t.push(r);
  }
  // Row 19: bedrock
  t.push(row(W, 1));

  return {
    name: 'NEURAL CONDUIT',
    act: 1,
    isBossLevel: false,
    bgTheme: 'undergrid',
    width: W,
    height: H,
    playerSpawn: { x: 96, y: 520 },
    enemies: [
      { type: 'sentinel', x: 400, y: 520, patrolLeft: 320, patrolRight: 640 },
      { type: 'sentinel', x: 960, y: 520, patrolLeft: 864, patrolRight: 1120 },
      { type: 'sentinel', x: 1400, y: 520, patrolLeft: 1280, patrolRight: 1568 },
      { type: 'sentinel', x: 1800, y: 400, patrolLeft: 1700, patrolRight: 1920 },
      { type: 'hover', x: 1000, y: 160, patrolLeft: 800, patrolRight: 1200 },
      { type: 'hover', x: 1700, y: 200, patrolLeft: 1560, patrolRight: 1920 },
    ],
    traps: [
      { type: 'laser', x1: 1088, y1: 320, x2: 1088, y2: 480, onTime: 50, offTime: 50 },
      { type: 'laser', x1: 1216, y1: 256, x2: 1216, y2: 416, onTime: 40, offTime: 60 },
      { type: 'laser', x1: 1440, y1: 320, x2: 1440, y2: 480, onTime: 60, offTime: 40 },
      { type: 'spike', x: 768, y: 576, onTime: 40, offTime: 50 },
      { type: 'spike', x: 1280, y: 576, onTime: 35, offTime: 55 },
    ],
    shards: [
      { id: 8, x: 352, y: 368 },
      { id: 9, x: 832, y: 208 },
      { id: 10, x: 1312, y: 208 },
      { id: 11, x: 1760, y: 144 },
      { id: 12, x: 2000, y: 240 },
    ],
    healthPacks: [
      { x: 1120, y: 400 },
    ],
    lifeShards: [
      { id: 'ls_3_1', x: 2112, y: 128 },
    ],
    tutorials: [
      { text: 'AVOID HAZARDS!\nSPIKES AND LASERS\nARE LETHAL', x: 750, y: 520, triggerAction: 'hazard' },
    ],
    tiles: t,
  };
})();

// ──────────────────────────────────────────────────
// LEVEL 4: THE IRON MAW (BOSS — Warden Frame)
// 30 tiles × 17 tiles (960×544 px)
// ──────────────────────────────────────────────────
const level4 = (() => {
  const W = 30, H = 17;
  const t = [];
  t.push(row(W, 2));
  t.push(walled(W));
  t.push(walled(W));
  // Row 3: high platform
  t.push(setTiles(walled(W), 12, 3, 13, 3, 14, 3, 15, 3, 16, 3, 17, 3));
  t.push(walled(W));
  t.push(walled(W));
  // Row 6: side platforms
  t.push(setTiles(walled(W), 3, 3, 4, 3, 5, 3, 24, 3, 25, 3, 26, 3));
  t.push(walled(W));
  t.push(walled(W));
  // Row 9: mid platforms
  t.push(setTiles(walled(W), 8, 3, 9, 3, 10, 3, 19, 3, 20, 3, 21, 3));
  t.push(walled(W));
  t.push(walled(W));
  // Row 12: low platforms
  t.push(setTiles(walled(W), 5, 3, 6, 3, 7, 3, 22, 3, 23, 3, 24, 3));
  // Row 13: checkpoint + exit
  t.push(setTiles(walled(W), 2, 8, 3, 8, 27, 9, 28, 9));
  t.push(walled(W));
  // Row 15: ground
  t.push(row(W, 1));
  // Row 16: bedrock
  t.push(row(W, 1));

  return {
    name: 'THE IRON MAW',
    act: 1,
    isBossLevel: true,
    bgTheme: 'undergrid',
    width: W,
    height: H,
    playerSpawn: { x: 64, y: 416 },
    enemies: [
      { type: 'wardan', x: 400, y: 384 },
    ],
    traps: [],
    shards: [],
    healthPacks: [],
    tutorials: [],
    tiles: t,
  };
})();

// ──────────────────────────────────────────────────
// LEVEL 5: NEON ALLEYWAYS
// 80 tiles × 17 tiles (2560×544 px)
// ──────────────────────────────────────────────────
const level5 = (() => {
  const W = 80, H = 17;
  const t = [];
  t.push(row(W, 2));
  for (let i = 0; i < 3; i++) t.push(walled(W));
  // Row 4: rooftop platforms
  t.push(setTiles(walled(W), 25, 3, 26, 3, 27, 3, 50, 3, 51, 3, 52, 3));
  t.push(walled(W));
  // Row 6: fire escape platforms
  t.push(setTiles(walled(W), 15, 3, 16, 3, 17, 3, 35, 3, 36, 3, 37, 3, 60, 3, 61, 3, 62, 3));
  t.push(walled(W));
  // Row 8: lower platforms
  t.push(setTiles(walled(W), 10, 3, 11, 3, 30, 3, 31, 3, 32, 3, 45, 3, 46, 3, 47, 3, 68, 3, 69, 3, 70, 3));
  // Row 9: ledge
  t.push(setTiles(walled(W), 20, 6));
  // Row 10: walls and platforms
  t.push(setTiles(walled(W), 20, 2, 40, 3, 41, 3, 42, 3, 55, 3, 56, 3));
  t.push(setTiles(walled(W), 20, 2));
  // Row 12: rooftop ground sections
  {
    const r = walled(W);
    fillRange(r, 5, 12, 1);
    fillRange(r, 22, 35, 1);
    fillRange(r, 45, 55, 1);
    fillRange(r, 65, 72, 1);
    t.push(r);
  }
  // Row 13: checkpoints, exit
  t.push(setTiles(walled(W), 25, 8, 26, 8, 58, 8, 59, 8, 76, 9, 77, 9));
  t.push(setTiles(walled(W), 1, 7, 40, 7));
  // Row 15: main ground with gaps
  {
    const r = row(W, 1);
    r[13] = 0; r[14] = 0; r[15] = 0;
    r[36] = 0; r[37] = 0; r[38] = 0;
    r[56] = 0; r[57] = 0; r[58] = 0;
    r[73] = 0; r[74] = 0;
    t.push(r);
  }
  t.push(row(W, 1));

  return {
    name: 'NEON ALLEYWAYS',
    act: 2,
    isBossLevel: false,
    bgTheme: 'midwire',
    width: W,
    height: H,
    playerSpawn: { x: 96, y: 416 },
    enemies: [
      { type: 'sentinel', x: 600, y: 320, patrolLeft: 512, patrolRight: 800 },
      { type: 'sentinel', x: 1200, y: 320, patrolLeft: 1088, patrolRight: 1400 },
      { type: 'sentinel', x: 1800, y: 320, patrolLeft: 1700, patrolRight: 2000 },
      { type: 'hover', x: 840, y: 96, patrolLeft: 700, patrolRight: 1100 },
      { type: 'hover', x: 1500, y: 128, patrolLeft: 1360, patrolRight: 1720 },
    ],
    traps: [
      { type: 'spike', x: 704, y: 480, onTime: 40, offTime: 50 },
      { type: 'spike', x: 1376, y: 480, onTime: 35, offTime: 55 },
      { type: 'laser', x1: 960, y1: 320, x2: 960, y2: 480, onTime: 50, offTime: 50 },
      { type: 'laser', x1: 1600, y1: 256, x2: 1600, y2: 416, onTime: 45, offTime: 55 },
    ],
    shards: [
      { id: 13, x: 512, y: 176 },
      { id: 14, x: 832, y: 112 },
      { id: 15, x: 1440, y: 176 },
      { id: 16, x: 1920, y: 240 },
      { id: 17, x: 2208, y: 240 },
    ],
    healthPacks: [
      { x: 1056, y: 320 },
      { x: 1760, y: 320 },
    ],
    lifeShards: [
      { id: 'ls_5_1', x: 1728, y: 112 },
    ],
    tutorials: [
      { text: 'COLLECT DATA SHARDS\nFOR SCORE', x: 480, y: 176, triggerAction: 'pickup' },
      { text: 'COLLECT \u2665 LIFE SHARDS\nFOR MORE MAX HP', x: 1700, y: 112, triggerAction: 'life_shard' },
    ],
    tiles: t,
  };
})();

// ──────────────────────────────────────────────────
// LEVEL 6: SKYBRIDGE DISTRICT
// 90 tiles × 20 tiles (2880×640 px)
// ──────────────────────────────────────────────────
const level6 = (() => {
  const W = 90, H = 20;
  const t = [];
  t.push(row(W, 2));
  for (let i = 0; i < 4; i++) t.push(walled(W));
  // Row 5: high platforms
  t.push(setTiles(walled(W), 30, 3, 31, 3, 32, 3, 55, 3, 56, 3, 57, 3, 80, 3, 81, 3));
  t.push(walled(W));
  // Row 7: mid platforms
  t.push(setTiles(walled(W), 20, 3, 21, 3, 22, 3, 42, 3, 43, 3, 44, 3, 65, 3, 66, 3, 67, 3));
  t.push(walled(W));
  // Row 9: bridge platforms
  t.push(setTiles(walled(W), 10, 3, 11, 3, 12, 3, 35, 3, 36, 3, 37, 3, 50, 3, 51, 3, 75, 3, 76, 3, 77, 3));
  // Row 10: ledges
  t.push(setTiles(walled(W), 25, 6, 60, 6));
  // Row 11: bridge sections
  {
    const r = walled(W);
    fillRange(r, 3, 14, 1);
    fillRange(r, 25, 26, 2);
    fillRange(r, 33, 45, 1);
    fillRange(r, 60, 61, 2);
    fillRange(r, 68, 80, 1);
    t.push(r);
  }
  t.push(setTiles(walled(W), 25, 2, 60, 2));
  // Row 13: checkpoints + exit
  t.push(setTiles(walled(W), 12, 8, 13, 8, 40, 8, 41, 8, 72, 8, 73, 8, 86, 9, 87, 9));
  t.push(walled(W));
  t.push(walled(W));
  t.push(walled(W));
  t.push(setTiles(walled(W), 1, 7));
  // Row 18: ground (sparse — chasms)
  {
    const r = row(W, 0);
    r[0] = 2; r[W-1] = 2;
    fillRange(r, 1, 5, 1);
    fillRange(r, 15, 24, 1);
    fillRange(r, 27, 32, 1);
    fillRange(r, 46, 59, 1);
    fillRange(r, 62, 67, 1);
    fillRange(r, 81, 88, 1);
    t.push(r);
  }
  t.push(row(W, 1));

  return {
    name: 'SKYBRIDGE DISTRICT',
    act: 2,
    isBossLevel: false,
    bgTheme: 'midwire',
    width: W,
    height: H,
    playerSpawn: { x: 64, y: 520 },
    enemies: [
      { type: 'hover', x: 400, y: 96, patrolLeft: 280, patrolRight: 640 },
      { type: 'hover', x: 1000, y: 128, patrolLeft: 840, patrolRight: 1200 },
      { type: 'hover', x: 1600, y: 96, patrolLeft: 1440, patrolRight: 1800 },
      { type: 'hover', x: 2200, y: 128, patrolLeft: 2040, patrolRight: 2400 },
      { type: 'sentinel', x: 640, y: 280, patrolLeft: 544, patrolRight: 800 },
      { type: 'sentinel', x: 1440, y: 280, patrolLeft: 1320, patrolRight: 1600 },
      { type: 'enforcer', x: 2100, y: 280, patrolLeft: 2000, patrolRight: 2400 },
    ],
    traps: [
      { type: 'laser', x1: 800, y1: 256, x2: 800, y2: 480, onTime: 50, offTime: 60 },
      { type: 'laser', x1: 1280, y1: 192, x2: 1280, y2: 384, onTime: 40, offTime: 50 },
      { type: 'laser', x1: 1920, y1: 256, x2: 1920, y2: 480, onTime: 55, offTime: 45 },
    ],
    shards: [
      { id: 18, x: 504, y: 144 },
      { id: 19, x: 960, y: 80 },
      { id: 20, x: 1380, y: 200 },
      { id: 21, x: 1800, y: 80 },
      { id: 22, x: 2240, y: 200 },
      { id: 23, x: 2600, y: 144 },
    ],
    healthPacks: [
      { x: 1200, y: 280 },
    ],
    lifeShards: [
      { id: 'ls_6_1', x: 2400, y: 128 },
    ],
    tutorials: [],
    tiles: t,
  };
})();

// ──────────────────────────────────────────────────
// LEVEL 7: NEXON TOWER LOBBY
// 70 tiles × 25 tiles (2240×800 px)
// ──────────────────────────────────────────────────
const level7 = (() => {
  const W = 70, H = 25;
  const t = [];
  t.push(row(W, 2));
  for (let i = 0; i < 3; i++) t.push(walled(W));
  // Row 4: exit platform
  t.push(setTiles(walled(W), 60, 3, 61, 3, 62, 3, 63, 3, 64, 9, 65, 9));
  // Row 5: high platform
  t.push(setTiles(walled(W), 55, 3, 56, 3, 57, 3));
  // Row 6
  t.push(setTiles(walled(W), 48, 3, 49, 3, 50, 3));
  // Row 7: elevator shaft
  t.push(setTiles(walled(W), 35, 5, 40, 3, 41, 3, 42, 3));
  t.push(setTiles(walled(W), 35, 5));
  // Row 9: floor 3
  {
    const r = walled(W);
    fillRange(r, 5, 15, 1);
    r[35] = 5;
    fillRange(r, 38, 50, 1);
    fillRange(r, 58, 65, 1);
    t.push(r);
  }
  t.push(setTiles(walled(W), 35, 5));
  // Row 11
  t.push(setTiles(walled(W), 20, 3, 21, 3, 22, 3, 35, 5, 55, 3, 56, 3));
  // Row 12: checkpoint
  t.push(setTiles(walled(W), 35, 5, 40, 8, 41, 8));
  // Row 13: floor 2
  {
    const r = walled(W);
    fillRange(r, 3, 18, 1);
    fillRange(r, 25, 34, 1);
    r[35] = 5;
    fillRange(r, 42, 55, 1);
    fillRange(r, 60, 68, 1);
    t.push(r);
  }
  t.push(setTiles(walled(W), 35, 5));
  // Row 15
  t.push(setTiles(walled(W), 10, 3, 11, 3, 12, 3, 35, 5, 50, 3, 51, 3, 52, 3));
  t.push(setTiles(walled(W), 35, 5));
  // Row 17: floor 1
  {
    const r = walled(W);
    fillRange(r, 3, 20, 1);
    fillRange(r, 28, 34, 1);
    r[35] = 5;
    fillRange(r, 40, 60, 1);
    t.push(r);
  }
  t.push(setTiles(walled(W), 35, 5));
  // Row 19: checkpoint
  t.push(setTiles(walled(W), 15, 8, 16, 8, 35, 5));
  t.push(setTiles(walled(W), 1, 7, 35, 5));
  t.push(setTiles(walled(W), 35, 5));
  t.push(setTiles(walled(W), 35, 5));
  // Row 23: ground floor
  t.push(row(W, 1));
  t.push(row(W, 1));

  return {
    name: 'NEXON TOWER LOBBY',
    act: 2,
    isBossLevel: false,
    bgTheme: 'midwire',
    width: W,
    height: H,
    playerSpawn: { x: 96, y: 680 },
    enemies: [
      { type: 'sentinel', x: 600, y: 480, patrolLeft: 480, patrolRight: 800 },
      { type: 'sentinel', x: 1200, y: 360, patrolLeft: 1056, patrolRight: 1400 },
      { type: 'sentinel', x: 300, y: 240, patrolLeft: 160, patrolRight: 480 },
      { type: 'hover', x: 800, y: 120, patrolLeft: 600, patrolRight: 1000 },
      { type: 'hover', x: 1400, y: 200, patrolLeft: 1200, patrolRight: 1600 },
      { type: 'hover', x: 1000, y: 320, patrolLeft: 840, patrolRight: 1200 },
      { type: 'enforcer', x: 1600, y: 240, patrolLeft: 1440, patrolRight: 1800 },
    ],
    traps: [
      { type: 'laser', x1: 640, y1: 384, x2: 640, y2: 576, onTime: 50, offTime: 50 },
      { type: 'laser', x1: 1120, y1: 256, x2: 1120, y2: 416, onTime: 45, offTime: 55 },
      { type: 'laser', x1: 1600, y1: 160, x2: 1600, y2: 320, onTime: 40, offTime: 60 },
    ],
    shards: [
      { id: 24, x: 600, y: 520 },
      { id: 25, x: 1200, y: 400 },
      { id: 26, x: 960, y: 200 },
      { id: 27, x: 1700, y: 120 },
      { id: 28, x: 2000, y: 80 },
    ],
    healthPacks: [
      { x: 800, y: 400 },
      { x: 1500, y: 240 },
    ],
    lifeShards: [
      { id: 'ls_7_1', x: 1344, y: 288 },
    ],
    tutorials: [],
    tiles: t,
  };
})();

// ──────────────────────────────────────────────────
// LEVEL 8: DATA SPIRE (vertical ascent)
// 40 tiles × 30 tiles (1280×960 px)
// ──────────────────────────────────────────────────
const level8 = (() => {
  const W = 40, H = 30;
  const t = [];
  t.push(row(W, 2));
  // Row 1: exit
  t.push(setTiles(walled(W), 35, 9, 36, 9));
  t.push(walled(W));
  // Row 3: top platform
  {
    const r = walled(W);
    fillRange(r, 25, 37, 1);
    t.push(r);
  }
  // Row 4: checkpoint 3
  t.push(setTiles(walled(W), 28, 8, 29, 8));
  t.push(setTiles(walled(W), 8, 3, 9, 3, 10, 3, 11, 3));
  // Row 6
  t.push(setTiles(walled(W), 15, 3, 16, 3, 17, 3, 30, 3, 31, 3));
  // Row 7
  t.push(setTiles(walled(W), 20, 5, 25, 3, 26, 3, 27, 3));
  // Row 8: floor section
  {
    const r = walled(W);
    fillRange(r, 3, 18, 1);
    r[20] = 5;
    fillRange(r, 32, 38, 1);
    t.push(r);
  }
  t.push(setTiles(walled(W), 20, 5));
  // Row 10
  t.push(setTiles(walled(W), 20, 5, 30, 3, 31, 3, 32, 3));
  // Row 11: checkpoint 2
  t.push(setTiles(walled(W), 20, 5, 34, 8, 35, 8));
  // Row 12: floor section
  {
    const r = walled(W);
    fillRange(r, 8, 19, 1);
    r[20] = 5;
    fillRange(r, 25, 38, 1);
    t.push(r);
  }
  t.push(setTiles(walled(W), 20, 5));
  // Row 14
  t.push(setTiles(walled(W), 5, 3, 6, 3, 7, 3, 20, 5));
  t.push(setTiles(walled(W), 12, 3, 13, 3, 14, 3, 20, 5));
  // Row 16: floor section
  {
    const r = walled(W);
    fillRange(r, 3, 10, 1);
    fillRange(r, 18, 19, 1);
    r[20] = 5;
    fillRange(r, 28, 38, 1);
    t.push(r);
  }
  t.push(setTiles(walled(W), 20, 5));
  // Row 18
  t.push(setTiles(walled(W), 20, 5, 25, 3, 26, 3));
  // Row 19: checkpoint 1
  t.push(setTiles(walled(W), 20, 5, 30, 8, 31, 8));
  // Row 20: floor section
  {
    const r = walled(W);
    fillRange(r, 5, 19, 1);
    r[20] = 5;
    fillRange(r, 22, 38, 1);
    t.push(r);
  }
  t.push(setTiles(walled(W), 20, 5));
  // Row 22
  t.push(setTiles(walled(W), 10, 3, 11, 3, 12, 3, 20, 5));
  t.push(setTiles(walled(W), 20, 5));
  t.push(setTiles(walled(W), 20, 5, 30, 3, 31, 3, 32, 3));
  t.push(setTiles(walled(W), 20, 5));
  t.push(setTiles(walled(W), 1, 7, 20, 5));
  t.push(setTiles(walled(W), 20, 5));
  // Row 28: ground
  t.push(row(W, 1));
  t.push(row(W, 1));

  return {
    name: 'DATA SPIRE',
    act: 2,
    isBossLevel: false,
    bgTheme: 'midwire',
    width: W,
    height: H,
    playerSpawn: { x: 96, y: 840 },
    enemies: [
      { type: 'sentinel', x: 320, y: 600, patrolLeft: 200, patrolRight: 560 },
      { type: 'sentinel', x: 800, y: 360, patrolLeft: 700, patrolRight: 1000 },
      { type: 'hover', x: 600, y: 400, patrolLeft: 400, patrolRight: 800 },
      { type: 'hover', x: 700, y: 200, patrolLeft: 500, patrolRight: 900 },
      { type: 'hover', x: 400, y: 120, patrolLeft: 200, patrolRight: 700 },
      { type: 'enforcer', x: 900, y: 320, patrolLeft: 800, patrolRight: 1160 },
    ],
    traps: [
      { type: 'spike', x: 480, y: 896, onTime: 40, offTime: 50 },
      { type: 'spike', x: 704, y: 640, onTime: 35, offTime: 55 },
      { type: 'laser', x1: 352, y1: 384, x2: 352, y2: 544, onTime: 45, offTime: 55 },
      { type: 'laser', x1: 960, y1: 192, x2: 960, y2: 352, onTime: 50, offTime: 50 },
    ],
    shards: [
      { id: 29, x: 400, y: 600 },
      { id: 30, x: 800, y: 400 },
      { id: 31, x: 300, y: 200 },
      { id: 32, x: 1000, y: 40 },
    ],
    healthPacks: [],
    tutorials: [],
    tiles: t,
  };
})();

// ──────────────────────────────────────────────────
// LEVEL 9: CHROMATIC DEPTHS
// 80 tiles × 20 tiles (2560×640 px)
// ──────────────────────────────────────────────────
const level9 = (() => {
  const W = 80, H = 20;
  const t = [];
  t.push(row(W, 2));
  t.push(walled(W));
  t.push(walled(W));
  // Row 3: high platforms
  t.push(setTiles(walled(W), 35, 3, 36, 3, 37, 3, 60, 3, 61, 3, 62, 3));
  t.push(walled(W));
  // Row 5
  t.push(setTiles(walled(W), 15, 3, 16, 3, 17, 3, 28, 3, 29, 3, 30, 3, 45, 3, 46, 3, 47, 3, 70, 3, 71, 3));
  t.push(walled(W));
  // Row 7: mid platforms + ledge
  t.push(setTiles(walled(W), 10, 3, 11, 3, 22, 6, 40, 3, 41, 3, 42, 3, 55, 3, 56, 3));
  t.push(setTiles(walled(W), 22, 2));
  // Row 9
  t.push(setTiles(walled(W), 22, 2, 65, 3, 66, 3, 67, 3));
  // Row 10: structure
  {
    const r = walled(W);
    fillRange(r, 20, 22, 2);
    fillRange(r, 35, 38, 1);
    t.push(r);
  }
  // Row 11
  t.push(setTiles(walled(W), 12, 3, 13, 3, 14, 3, 50, 3, 51, 3, 52, 3));
  // Row 12: ground sections
  {
    const r = walled(W);
    fillRange(r, 5, 10, 1);
    r[25] = 5;
    fillRange(r, 30, 40, 1);
    fillRange(r, 55, 65, 1);
    t.push(r);
  }
  // Row 13: checkpoints
  t.push(setTiles(walled(W), 8, 8, 9, 8, 25, 5, 38, 8, 39, 8, 62, 8, 63, 8));
  t.push(setTiles(walled(W), 25, 5));
  // Row 15
  t.push(setTiles(walled(W), 18, 3, 19, 3, 20, 3, 25, 5, 45, 3, 46, 3, 47, 3, 72, 3, 73, 3));
  // Row 16: exit
  t.push(setTiles(walled(W), 25, 5, 76, 9, 77, 9));
  t.push(setTiles(walled(W), 1, 7, 25, 5));
  // Row 18: ground with hazards
  {
    const r = row(W, 1);
    r[15] = 4; r[16] = 4;
    r[42] = 4; r[43] = 4; r[44] = 4;
    r[68] = 4; r[69] = 4;
    t.push(r);
  }
  t.push(row(W, 1));

  return {
    name: 'CHROMATIC DEPTHS',
    act: 3,
    isBossLevel: false,
    bgTheme: 'spire',
    width: W,
    height: H,
    playerSpawn: { x: 96, y: 520 },
    enemies: [
      { type: 'sentinel', x: 320, y: 320, patrolLeft: 160, patrolRight: 480 },
      { type: 'sentinel', x: 800, y: 320, patrolLeft: 700, patrolRight: 1000 },
      { type: 'sentinel', x: 1400, y: 320, patrolLeft: 1280, patrolRight: 1560 },
      { type: 'sentinel', x: 2000, y: 320, patrolLeft: 1880, patrolRight: 2200 },
      { type: 'hover', x: 600, y: 96, patrolLeft: 400, patrolRight: 900 },
      { type: 'hover', x: 1200, y: 128, patrolLeft: 1000, patrolRight: 1400 },
      { type: 'hover', x: 1900, y: 96, patrolLeft: 1720, patrolRight: 2120 },
      { type: 'enforcer', x: 1100, y: 320, patrolLeft: 960, patrolRight: 1280 },
      { type: 'enforcer', x: 2200, y: 320, patrolLeft: 2040, patrolRight: 2400 },
    ],
    traps: [
      { type: 'laser', x1: 544, y1: 256, x2: 544, y2: 448, onTime: 45, offTime: 55 },
      { type: 'laser', x1: 1056, y1: 192, x2: 1056, y2: 384, onTime: 40, offTime: 50 },
      { type: 'laser', x1: 1696, y1: 256, x2: 1696, y2: 448, onTime: 50, offTime: 40 },
      { type: 'spike', x: 640, y: 576, onTime: 35, offTime: 50 },
      { type: 'spike', x: 1472, y: 576, onTime: 40, offTime: 45 },
    ],
    shards: [
      { id: 33, x: 320, y: 144 },
      { id: 34, x: 800, y: 80 },
      { id: 35, x: 1152, y: 144 },
      { id: 36, x: 1600, y: 80 },
      { id: 37, x: 2080, y: 144 },
      { id: 38, x: 2336, y: 240 },
    ],
    healthPacks: [
      { x: 960, y: 320 },
      { x: 1800, y: 320 },
    ],
    lifeShards: [
      { id: 'ls_9_1', x: 1856, y: 160 },
    ],
    tutorials: [],
    tiles: t,
  };
})();

// ──────────────────────────────────────────────────
// LEVEL 10: THE FIREWALL
// 90 tiles × 17 tiles (2880×544 px)
// ──────────────────────────────────────────────────
const level10 = (() => {
  const W = 90, H = 17;
  const t = [];
  t.push(row(W, 2));
  for (let i = 0; i < 3; i++) t.push(walled(W));
  // Row 4: high platforms
  t.push(setTiles(walled(W), 20, 3, 21, 3, 22, 3, 45, 3, 46, 3, 47, 3, 70, 3, 71, 3, 72, 3));
  t.push(walled(W));
  // Row 6
  t.push(setTiles(walled(W), 12, 3, 13, 3, 14, 3, 30, 3, 31, 3, 32, 3, 55, 3, 56, 3, 57, 3, 80, 3, 81, 3));
  t.push(walled(W));
  // Row 8
  t.push(setTiles(walled(W), 8, 3, 9, 3, 25, 3, 26, 3, 27, 3, 40, 3, 41, 3, 42, 3, 60, 3, 61, 3, 62, 3));
  // Row 9: ledges
  t.push(setTiles(walled(W), 35, 6, 75, 6));
  // Row 10: structure
  {
    const r = walled(W);
    fillRange(r, 5, 15, 1);
    fillRange(r, 35, 36, 2);
    fillRange(r, 50, 60, 1);
    fillRange(r, 75, 76, 2);
    t.push(r);
  }
  t.push(setTiles(walled(W), 20, 3, 21, 3, 22, 3, 35, 2, 65, 3, 66, 3, 67, 3, 75, 2));
  // Row 12: ground sections
  {
    const r = walled(W);
    fillRange(r, 3, 25, 1);
    fillRange(r, 30, 34, 1);
    r[35] = 2;
    fillRange(r, 38, 55, 1);
    fillRange(r, 62, 74, 1);
    r[75] = 2;
    fillRange(r, 78, 88, 1);
    t.push(r);
  }
  // Row 13: checkpoints + exit
  t.push(setTiles(walled(W), 15, 8, 16, 8, 35, 2, 42, 8, 43, 8, 68, 8, 69, 8, 75, 2, 86, 9, 87, 9));
  t.push(setTiles(walled(W), 1, 7, 35, 2, 75, 2));
  // Row 15: ground with corruption zones
  {
    const r = row(W, 1);
    r[26] = 4; r[27] = 4; r[28] = 4;
    r[56] = 4; r[57] = 4; r[58] = 4;
    t.push(r);
  }
  t.push(row(W, 1));

  return {
    name: 'THE FIREWALL',
    act: 3,
    isBossLevel: false,
    bgTheme: 'spire',
    width: W,
    height: H,
    playerSpawn: { x: 96, y: 416 },
    enemies: [
      { type: 'hover', x: 400, y: 64, patrolLeft: 260, patrolRight: 680 },
      { type: 'hover', x: 1000, y: 96, patrolLeft: 800, patrolRight: 1240 },
      { type: 'hover', x: 1500, y: 64, patrolLeft: 1320, patrolRight: 1740 },
      { type: 'hover', x: 2000, y: 96, patrolLeft: 1800, patrolRight: 2240 },
      { type: 'hover', x: 2500, y: 64, patrolLeft: 2320, patrolRight: 2720 },
      { type: 'enforcer', x: 800, y: 320, patrolLeft: 640, patrolRight: 1040 },
      { type: 'enforcer', x: 1800, y: 320, patrolLeft: 1600, patrolRight: 2040 },
    ],
    traps: [
      { type: 'laser', x1: 576, y1: 256, x2: 576, y2: 448, onTime: 40, offTime: 50 },
      { type: 'laser', x1: 1152, y1: 256, x2: 1152, y2: 448, onTime: 45, offTime: 45 },
      { type: 'laser', x1: 1728, y1: 256, x2: 1728, y2: 448, onTime: 35, offTime: 55 },
      { type: 'laser', x1: 2304, y1: 256, x2: 2304, y2: 448, onTime: 50, offTime: 40 },
      { type: 'spike', x: 896, y: 480, onTime: 30, offTime: 45 },
      { type: 'spike', x: 1440, y: 480, onTime: 35, offTime: 40 },
      { type: 'spike', x: 2080, y: 480, onTime: 30, offTime: 50 },
    ],
    shards: [
      { id: 39, x: 480, y: 112 },
      { id: 40, x: 1000, y: 112 },
      { id: 41, x: 1520, y: 112 },
      { id: 42, x: 2100, y: 112 },
      { id: 43, x: 2600, y: 176 },
    ],
    healthPacks: [
      { x: 1280, y: 320 },
    ],
    lifeShards: [
      { id: 'ls_10_1', x: 2368, y: 128 },
    ],
    tutorials: [],
    tiles: t,
  };
})();

// ──────────────────────────────────────────────────
// LEVEL 11: AXIOM'S THRESHOLD
// 100 tiles × 20 tiles (3200×640 px)
// ──────────────────────────────────────────────────
const level11 = (() => {
  const W = 100, H = 20;
  const t = [];
  t.push(row(W, 2));
  t.push(walled(W));
  t.push(walled(W));
  // Row 3: high platforms
  t.push(setTiles(walled(W), 20, 3, 21, 3, 22, 3, 45, 3, 46, 3, 47, 3, 70, 3, 71, 3, 72, 3, 90, 3, 91, 3));
  t.push(walled(W));
  // Row 5
  t.push(setTiles(walled(W), 10, 3, 11, 3, 12, 3, 30, 3, 31, 3, 32, 3, 55, 3, 56, 3, 57, 3, 80, 3, 81, 3, 82, 3));
  // Row 6: ledges
  t.push(setTiles(walled(W), 25, 6, 50, 6, 75, 6));
  // Row 7
  t.push(setTiles(walled(W), 15, 3, 16, 3, 25, 2, 38, 3, 39, 3, 40, 3, 50, 2, 62, 3, 63, 3, 64, 3, 75, 2, 85, 3, 86, 3));
  t.push(setTiles(walled(W), 25, 2, 50, 2, 75, 2));
  // Row 9: corridor walls
  {
    const r = walled(W);
    fillRange(r, 5, 12, 1);
    fillRange(r, 24, 26, 2);
    fillRange(r, 33, 42, 1);
    fillRange(r, 49, 51, 2);
    fillRange(r, 58, 68, 1);
    fillRange(r, 74, 76, 2);
    fillRange(r, 83, 92, 1);
    t.push(r);
  }
  t.push(setTiles(walled(W), 25, 2, 50, 2, 75, 2));
  // Row 11
  t.push(setTiles(walled(W), 18, 3, 19, 3, 20, 3, 25, 2, 43, 3, 44, 3, 50, 2, 68, 3, 69, 3, 75, 2, 93, 3, 94, 3));
  t.push(setTiles(walled(W), 25, 5, 50, 5, 75, 5));
  // Row 13: checkpoints
  t.push(setTiles(walled(W), 10, 8, 11, 8, 25, 5, 35, 8, 36, 8, 50, 5, 60, 8, 61, 8, 75, 5, 85, 8, 86, 8));
  t.push(setTiles(walled(W), 25, 5, 50, 5, 75, 5));
  // Row 15
  {
    const r = walled(W);
    fillRange(r, 15, 18, 3);
    r[25] = 5;
    fillRange(r, 42, 45, 3);
    r[50] = 5;
    fillRange(r, 68, 71, 3);
    r[75] = 5;
    t.push(r);
  }
  // Row 16: exit
  t.push(setTiles(walled(W), 25, 5, 50, 5, 75, 5, 96, 9, 97, 9));
  t.push(setTiles(walled(W), 1, 7, 25, 5, 50, 5, 75, 5));
  // Row 18: ground with hazards
  {
    const r = row(W, 1);
    r[13] = 4; r[14] = 4;
    r[28] = 0; r[29] = 0;
    r[47] = 4; r[48] = 4;
    r[53] = 0; r[54] = 0;
    r[72] = 4; r[73] = 4;
    r[78] = 0; r[79] = 0;
    t.push(r);
  }
  t.push(row(W, 1));

  return {
    name: "AXIOM'S THRESHOLD",
    act: 3,
    isBossLevel: false,
    bgTheme: 'spire',
    width: W,
    height: H,
    playerSpawn: { x: 96, y: 520 },
    enemies: [
      { type: 'sentinel', x: 400, y: 240, patrolLeft: 300, patrolRight: 600 },
      { type: 'sentinel', x: 1200, y: 240, patrolLeft: 1060, patrolRight: 1400 },
      { type: 'sentinel', x: 2000, y: 240, patrolLeft: 1860, patrolRight: 2200 },
      { type: 'hover', x: 700, y: 64, patrolLeft: 520, patrolRight: 960 },
      { type: 'hover', x: 1500, y: 96, patrolLeft: 1320, patrolRight: 1720 },
      { type: 'hover', x: 2300, y: 64, patrolLeft: 2120, patrolRight: 2520 },
      { type: 'enforcer', x: 900, y: 240, patrolLeft: 760, patrolRight: 1120 },
      { type: 'enforcer', x: 1700, y: 240, patrolLeft: 1560, patrolRight: 1920 },
      { type: 'enforcer', x: 2600, y: 240, patrolLeft: 2460, patrolRight: 2800 },
    ],
    traps: [
      { type: 'laser', x1: 480, y1: 192, x2: 480, y2: 384, onTime: 40, offTime: 45 },
      { type: 'laser', x1: 960, y1: 192, x2: 960, y2: 384, onTime: 35, offTime: 50 },
      { type: 'laser', x1: 1440, y1: 192, x2: 1440, y2: 384, onTime: 45, offTime: 40 },
      { type: 'laser', x1: 1920, y1: 192, x2: 1920, y2: 384, onTime: 30, offTime: 55 },
      { type: 'laser', x1: 2400, y1: 192, x2: 2400, y2: 384, onTime: 40, offTime: 40 },
      { type: 'spike', x: 640, y: 576, onTime: 30, offTime: 40 },
      { type: 'spike', x: 1120, y: 576, onTime: 25, offTime: 45 },
      { type: 'spike', x: 1600, y: 576, onTime: 30, offTime: 35 },
      { type: 'spike', x: 2080, y: 576, onTime: 25, offTime: 40 },
      { type: 'spike', x: 2720, y: 576, onTime: 30, offTime: 30 },
    ],
    shards: [
      { id: 44, x: 360, y: 80 },
      { id: 45, x: 760, y: 144 },
      { id: 46, x: 1060, y: 80 },
      { id: 47, x: 1460, y: 144 },
      { id: 48, x: 1800, y: 80 },
      { id: 49, x: 2200, y: 144 },
      { id: 50, x: 2560, y: 80 },
      { id: 51, x: 2900, y: 144 },
    ],
    healthPacks: [
      { x: 700, y: 240 },
      { x: 1400, y: 240 },
      { x: 2300, y: 240 },
    ],
    lifeShards: [
      { id: 'ls_11_1', x: 2720, y: 192 },
    ],
    tutorials: [],
    tiles: t,
  };
})();

// ──────────────────────────────────────────────────
// LEVEL 12: PROTOCOL ZERO (FINAL BOSS — AXIOM Core)
// 40 tiles × 25 tiles (1280×800 px)
// ──────────────────────────────────────────────────
const level12 = (() => {
  const W = 40, H = 25;
  const t = [];
  t.push(row(W, 2));
  t.push(walled(W));
  t.push(walled(W));
  // Row 3: high platforms
  t.push(setTiles(walled(W), 5, 3, 6, 3, 7, 3, 32, 3, 33, 3, 34, 3));
  t.push(walled(W));
  // Row 5: floating platform
  t.push(setTiles(walled(W), 15, 3, 16, 3, 17, 3, 22, 3, 23, 3, 24, 3));
  t.push(walled(W));
  // Row 7: mid platforms
  t.push(setTiles(walled(W), 8, 3, 9, 3, 10, 3, 18, 3, 19, 3, 28, 3, 29, 3, 30, 3));
  t.push(walled(W));
  // Row 9: ledges
  t.push(setTiles(walled(W), 5, 6, 34, 6));
  // Row 10: wall sections
  t.push(setTiles(walled(W), 5, 2, 12, 3, 13, 3, 14, 3, 25, 3, 26, 3, 27, 3, 34, 2));
  t.push(setTiles(walled(W), 5, 2, 34, 2));
  // Row 12: central platform
  t.push(setTiles(walled(W), 5, 2, 17, 3, 18, 3, 19, 3, 20, 3, 21, 3, 22, 3, 34, 2));
  t.push(setTiles(walled(W), 5, 2, 34, 2));
  // Row 14: lower platforms
  t.push(setTiles(walled(W), 5, 2, 8, 3, 9, 3, 10, 3, 29, 3, 30, 3, 31, 3, 34, 2));
  t.push(setTiles(walled(W), 5, 2, 34, 2));
  // Row 16: arena floor sections
  {
    const r = walled(W);
    fillRange(r, 3, 5, 1);
    fillRange(r, 14, 16, 3);
    fillRange(r, 23, 25, 3);
    fillRange(r, 34, 37, 1);
    t.push(r);
  }
  t.push(setTiles(walled(W), 5, 2, 34, 2));
  // Row 18: checkpoint + exit
  t.push(setTiles(walled(W), 2, 8, 3, 8, 5, 2, 34, 2, 36, 9, 37, 9));
  t.push(setTiles(walled(W), 5, 2, 34, 2));
  t.push(setTiles(walled(W), 1, 7, 5, 2, 34, 2));
  t.push(setTiles(walled(W), 5, 2, 34, 2));
  t.push(setTiles(walled(W), 5, 2, 34, 2));
  // Row 23: ground
  t.push(row(W, 1));
  t.push(row(W, 1));

  return {
    name: 'PROTOCOL ZERO',
    act: 3,
    isBossLevel: true,
    bgTheme: 'spire',
    width: W,
    height: H,
    playerSpawn: { x: 64, y: 680 },
    enemies: [
      { type: 'axiom', x: 520, y: 160 },
    ],
    traps: [],
    shards: [],
    healthPacks: [],
    tutorials: [],
    tiles: t,
  };
})();

// ──────────────────────────────────────────────────
// EXPORT ALL LEVELS
// ──────────────────────────────────────────────────
export const LEVELS = [
  level1,
  level2,
  level3,
  level4,
  level5,
  level6,
  level7,
  level8,
  level9,
  level10,
  level11,
  level12,
];

// ──────────────────────────────────────────────────
// TRAINING LEVEL — Practice arena for learning controls
// 30 tiles × 12 tiles (960×384 px)
// ──────────────────────────────────────────────────
export const TRAINING_LEVEL = {
  name: 'TRAINING ARENA',
  act: 0,
  isBossLevel: false,
  bgTheme: 'undergrid',
  width: 30,
  height: 12,
  playerSpawn: { x: 64, y: 256 },
  enemies: [
    { type: 'sentinel', x: 480, y: 256, patrolLeft: 416, patrolRight: 576 },
  ],
  traps: [
    { type: 'spike', x: 672, y: 320, onTime: 50, offTime: 60 },
  ],
  shards: [
    { id: 9000, x: 320, y: 256 },
  ],
  healthPacks: [
    { x: 832, y: 256 },
  ],
  lifeShards: [
    { id: 'ls_train_1', x: 384, y: 160 },
  ],
  tutorials: [
    { text: '\u2190 \u2192 / WASD TO MOVE', x: 128, y: 240, triggerAction: 'move' },
    { text: 'SPACE TO JUMP', x: 256, y: 240, triggerAction: 'jump' },
    { text: 'Z LIGHT ATTACK\nX HEAVY ATTACK', x: 448, y: 240, triggerAction: 'attack' },
    { text: 'C TO DODGE (+ DIR)\nHOLD C TO BLOCK', x: 560, y: 240, triggerAction: 'dodge' },
    { text: 'TIME YOUR BLOCK\nFOR A PARRY', x: 560, y: 200, triggerAction: 'block' },
    { text: '\u2191 AT LEDGE TO GRAB', x: 768, y: 140, triggerAction: 'ledge' },
    { text: '\u2191 ON LADDER TO CLIMB', x: 224, y: 170, triggerAction: 'climb' },
    { text: 'ESC TO PAUSE', x: 96, y: 200, triggerAction: 'pause' },
  ],
  tiles: [
    [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
    [2,0,0,0,0,0,0,0,0,0,0,3,3,3,0,0,0,0,0,0,0,0,0,6,0,0,0,0,0,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,2],
    [2,0,0,0,0,0,3,3,0,0,0,0,0,0,0,0,0,3,3,3,0,0,0,2,0,0,3,3,0,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,2],
    [2,0,0,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,2],
    [2,0,0,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  ],
};
