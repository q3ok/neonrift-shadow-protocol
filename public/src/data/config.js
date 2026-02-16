/**
 * @fileoverview Game configuration constants for NEONRIFT: SHADOW PROTOCOL
 */

export const CONFIG = {
  /** Native canvas resolution */
  WIDTH: 960,
  HEIGHT: 540,

  /** Tile dimensions */
  TILE_SIZE: 32,

  /** Physics */
  GRAVITY: 1.0,
  TERMINAL_VELOCITY: 16,
  FRICTION: 0.85,

  /** Player */
  PLAYER: {
    WIDTH: 32,
    HEIGHT: 48,
    SPEED: 5.0,
    JUMP_FORCE: -15.0,
    WALL_SLIDE_SPEED: 2.0,
    COYOTE_TIME: 6,
    JUMP_BUFFER: 6,
    MAX_HEALTH: 5,
    MAX_STAMINA: 100,
    STAMINA_REGEN: 1,
    LIGHT_ATTACK_COST: 15,
    HEAVY_ATTACK_COST: 30,
    DODGE_COST: 25,
    INVINCIBILITY_FRAMES: 30,
    DODGE_SPEED: 10,
    DODGE_DURATION: 10,
    ATTACK_LIGHT_DURATION: 12,
    ATTACK_HEAVY_DURATION: 20,
    ATTACK_LIGHT_RANGE: 44,
    ATTACK_HEAVY_RANGE: 56,
    ATTACK_LIGHT_DAMAGE: 1,
    ATTACK_HEAVY_DAMAGE: 2,
  },

  /** Colors */
  COLORS: {
    DARK_BG: '#0a0a12',
    PANEL_BG: '#12121f',
    CYAN: '#00f0ff',
    MAGENTA: '#ff2d7b',
    AMBER: '#ffaa00',
    WHITE: '#e0e0e0',
    RED: '#ff3333',
    GREEN: '#33ff66',
    TILE_GROUND: '#1a1a2e',
    TILE_HIGHLIGHT: '#2a2a4e',
    TILE_WALL: '#161630',
    TILE_PLATFORM: '#252545',
    TILE_HAZARD: '#3a0a0a',
    TILE_LADDER: '#3a3a1a',
    TILE_LEDGE: '#2a2a3e',
    TILE_DECORATION: '#0e0e1e',
    TILE_CHECKPOINT: '#0a2a2a',
    TILE_EXIT: '#1a0a2a',
  },

  /** Game states */
  STATES: {
    MENU: 'MENU',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    GAME_OVER: 'GAME_OVER',
    LEVEL_COMPLETE: 'LEVEL_COMPLETE',
    CUTSCENE: 'CUTSCENE',
    SETTINGS: 'SETTINGS',
    ACHIEVEMENTS: 'ACHIEVEMENTS',
    LEADERBOARD: 'LEADERBOARD',
    INITIALS_INPUT: 'INITIALS_INPUT',
    DIFFICULTY_SELECT: 'DIFFICULTY_SELECT',
    SAVE_SLOTS: 'SAVE_SLOTS',
  },

  /** Tile types */
  TILES: {
    EMPTY: 0,
    GROUND: 1,
    WALL: 2,
    PLATFORM: 3,
    HAZARD: 4,
    LADDER: 5,
    LEDGE: 6,
    DECORATION: 7,
    CHECKPOINT: 8,
    EXIT: 9,
  },

  /** Target FPS */
  FPS: 60,
  FRAME_TIME: 1000 / 60,

  /** Difficulty presets */
  DIFFICULTY: {
    CIVILIAN: {
      id: 'CIVILIAN',
      label: 'CIVILIAN (EASY)',
      description: 'Reduced damage, forgiving timings',
      playerDamageMult: 0.5,
      enemyHpMult: 0.75,
      enemyDamageMult: 0.75,
      staminaDrainMult: 0.75,
      fallDamageEnabled: false,
      hardcore: false,
      permadeath: false,
      scoreMult: 0.75,
    },
    OPERATIVE: {
      id: 'OPERATIVE',
      label: 'OPERATIVE (NORMAL)',
      description: 'Standard experience, as intended',
      playerDamageMult: 1.0,
      enemyHpMult: 1.0,
      enemyDamageMult: 1.0,
      staminaDrainMult: 1.0,
      fallDamageEnabled: true,
      hardcore: false,
      permadeath: false,
      scoreMult: 1.0,
    },
    AGENT: {
      id: 'AGENT',
      label: 'AGENT (HARD)',
      description: 'Enhanced enemies, fall damage active',
      playerDamageMult: 1.0,
      enemyHpMult: 1.5,
      enemyDamageMult: 1.5,
      staminaDrainMult: 1.25,
      fallDamageEnabled: true,
      hardcore: false,
      permadeath: false,
      scoreMult: 1.25,
    },
    SHADOW_PROTOCOL: {
      id: 'SHADOW_PROTOCOL',
      label: 'SHADOW PROTOCOL (HARDCORE)',
      description: 'Permadeath. One life. Leaderboard glory.',
      playerDamageMult: 1.0,
      enemyHpMult: 1.5,
      enemyDamageMult: 1.5,
      staminaDrainMult: 1.25,
      fallDamageEnabled: true,
      hardcore: true,
      permadeath: true,
      scoreMult: 1.5,
    },
  },

  /** Difficulty level IDs (ordered) */
  DIFFICULTY_ORDER: ['CIVILIAN', 'OPERATIVE', 'AGENT', 'SHADOW_PROTOCOL'],

  /** Default difficulty */
  DEFAULT_DIFFICULTY: 'OPERATIVE',

  /** Fall damage */
  FALL_DAMAGE: {
    VELOCITY_THRESHOLD: 14,
    DAMAGE: 1,
  },

  /** Life Shard collectible */
  LIFE_SHARD: {
    REQUIRED_FOR_UPGRADE: 5,
    SCORE_VALUE: 200,
  },
};
