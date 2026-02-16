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
};
