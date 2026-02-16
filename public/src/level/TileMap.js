/**
 * @fileoverview Tile map — load and render tile-based levels
 */

import { CONFIG } from '../data/config.js';

export class TileMap {
  /**
   * @param {Object} levelData Level data object from levels.js
   */
  constructor(levelData) {
    /** @type {number} Width in tiles */
    this.cols = levelData.width;
    /** @type {number} Height in tiles */
    this.rows = levelData.height;
    /** @type {number[][]} Tile data (row-major) */
    this.tiles = levelData.tiles;
    /** @type {string} Level name */
    this.name = levelData.name || 'UNKNOWN SECTOR';
    /** @type {number} Pixel width */
    this.pixelWidth = this.cols * CONFIG.TILE_SIZE;
    /** @type {number} Pixel height */
    this.pixelHeight = this.rows * CONFIG.TILE_SIZE;
  }

  /**
   * Get tile type at grid position.
   * @param {number} col
   * @param {number} row
   * @returns {number} Tile type, or GROUND if out of bounds
   */
  getTile(col, row) {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) {
      return CONFIG.TILES.GROUND; // Out of bounds = solid
    }
    return this.tiles[row][col];
  }

  /**
   * Render visible tiles.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} camX Camera X offset
   * @param {number} camY Camera Y offset
   * @param {number} frame Current frame for animations
   */
  render(ctx, camX, camY, frame) {
    const ts = CONFIG.TILE_SIZE;
    const startCol = Math.max(0, Math.floor(camX / ts));
    const endCol = Math.min(this.cols - 1, Math.ceil((camX + CONFIG.WIDTH) / ts));
    const startRow = Math.max(0, Math.floor(camY / ts));
    const endRow = Math.min(this.rows - 1, Math.ceil((camY + CONFIG.HEIGHT) / ts));

    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        const type = this.tiles[row][col];
        if (type === CONFIG.TILES.EMPTY) continue;

        const x = col * ts - camX;
        const y = row * ts - camY;
        this._drawTile(ctx, type, x, y, col, row, frame);
      }
    }
  }

  /**
   * Draw a single tile.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} type
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} col
   * @param {number} row
   * @param {number} frame
   */
  _drawTile(ctx, type, x, y, col, row, frame) {
    const ts = CONFIG.TILE_SIZE;

    switch (type) {
      case CONFIG.TILES.GROUND:
        ctx.fillStyle = CONFIG.COLORS.TILE_GROUND;
        ctx.fillRect(x, y, ts, ts);
        // Highlight on top edge
        ctx.fillStyle = CONFIG.COLORS.TILE_HIGHLIGHT;
        ctx.fillRect(x, y, ts, 2);
        // Subtle grid lines
        ctx.fillStyle = '#222240';
        ctx.fillRect(x + ts - 2, y, 2, ts);
        ctx.fillRect(x, y + ts - 2, ts, 2);
        break;

      case CONFIG.TILES.WALL:
        ctx.fillStyle = CONFIG.COLORS.TILE_WALL;
        ctx.fillRect(x, y, ts, ts);
        ctx.fillStyle = '#1e1e3a';
        ctx.fillRect(x + ts - 2, y, 2, ts);
        // Rivets
        ctx.fillStyle = '#333355';
        ctx.fillRect(x + 4, y + 4, 4, 4);
        ctx.fillRect(x + ts - 8, y + ts - 8, 4, 4);
        break;

      case CONFIG.TILES.PLATFORM:
        ctx.fillStyle = CONFIG.COLORS.TILE_PLATFORM;
        ctx.fillRect(x, y, ts, 6);
        // Dots underneath
        ctx.fillStyle = '#1a1a35';
        ctx.fillRect(x + 4, y + 6, 4, 2);
        ctx.fillRect(x + ts - 8, y + 6, 4, 2);
        break;

      case CONFIG.TILES.HAZARD:
        ctx.fillStyle = CONFIG.COLORS.TILE_HAZARD;
        ctx.fillRect(x, y, ts, ts);
        // Spikes
        ctx.fillStyle = CONFIG.COLORS.RED;
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(x + 2 + i * 8, y, 4, 8);
        }
        // Red glow
        ctx.fillStyle = `rgba(255,51,51,${0.1 + Math.sin(frame * 0.1) * 0.05})`;
        ctx.fillRect(x, y, ts, ts);
        break;

      case CONFIG.TILES.LADDER:
        ctx.fillStyle = CONFIG.COLORS.TILE_LADDER;
        // Rails
        ctx.fillRect(x + 4, y, 4, ts);
        ctx.fillRect(x + ts - 8, y, 4, ts);
        // Rungs
        ctx.fillRect(x + 4, y + 6, ts - 8, 2);
        ctx.fillRect(x + 4, y + 16, ts - 8, 2);
        ctx.fillRect(x + 4, y + 26, ts - 8, 2);
        break;

      case CONFIG.TILES.LEDGE:
        ctx.fillStyle = CONFIG.COLORS.TILE_LEDGE;
        ctx.fillRect(x, y, ts, ts);
        // Grab edge indicator (cyan line)
        ctx.fillStyle = CONFIG.COLORS.CYAN;
        ctx.fillRect(x, y, ts, 2);
        ctx.globalAlpha = 0.2;
        ctx.fillStyle = CONFIG.COLORS.CYAN;
        ctx.fillRect(x, y + 2, ts, 2);
        ctx.globalAlpha = 1;
        break;

      case CONFIG.TILES.DECORATION:
        // Pipes, cables, etc.
        ctx.fillStyle = CONFIG.COLORS.TILE_DECORATION;
        ctx.fillRect(x + 6, y, 4, ts);
        ctx.fillStyle = '#1a1a30';
        ctx.fillRect(x + ts - 10, y + 8, 4, ts - 8);
        break;

      case CONFIG.TILES.CHECKPOINT:
        ctx.fillStyle = CONFIG.COLORS.TILE_CHECKPOINT;
        ctx.fillRect(x, y, ts, ts);
        // Beacon
        const cpPulse = Math.sin(frame * 0.05) * 0.3 + 0.7;
        ctx.fillStyle = `rgba(0,240,255,${0.3 * cpPulse})`;
        ctx.fillRect(x + 10, y, 12, ts);
        ctx.fillStyle = CONFIG.COLORS.CYAN;
        ctx.fillRect(x + 14, y + 4, 4, ts - 8);
        break;

      case CONFIG.TILES.EXIT:
        ctx.fillStyle = CONFIG.COLORS.TILE_EXIT;
        ctx.fillRect(x, y, ts, ts);
        // Portal effect
        const exitPulse = Math.sin(frame * 0.08) * 0.2 + 0.6;
        ctx.fillStyle = `rgba(255,45,123,${0.3 * exitPulse})`;
        ctx.fillRect(x + 4, y + 4, ts - 8, ts - 8);
        ctx.fillStyle = CONFIG.COLORS.MAGENTA;
        ctx.fillRect(x + 8, y + 8, ts - 16, ts - 16);
        break;
    }
  }
}
