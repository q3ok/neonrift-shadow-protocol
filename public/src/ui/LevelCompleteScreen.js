/**
 * @fileoverview Level Complete screen — "SECTOR CLEARED"
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

export class LevelCompleteScreen {
  constructor() {
    this.items = ['NEXT LEVEL', 'REPLAY', 'QUIT TO MENU'];
    this.selected = 0;
    this.frame = 0;
    this._stats = { score: 0, shards: 0, totalShards: 0, time: 0, rating: 'C' };
  }

  /**
   * Set completion stats.
   * @param {number} score
   * @param {number} shards
   * @param {number} totalShards
   * @param {number} time Time in seconds
   */
  setStats(score, shards, totalShards, time) {
    this._stats = { score, shards, totalShards, time, rating: 'C' };
    // Calculate rating
    const shardRatio = totalShards > 0 ? shards / totalShards : 0;
    if (shardRatio >= 1 && time < 60) this._stats.rating = 'S';
    else if (shardRatio >= 0.8 && time < 90) this._stats.rating = 'A';
    else if (shardRatio >= 0.5) this._stats.rating = 'B';
    else this._stats.rating = 'C';
    this.selected = 0;
    this.frame = 0;
  }

  /**
   * Update level complete screen.
   * @param {import('../core/Input.js').Input} input
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @returns {string|null}
   */
  update(input, audio) {
    this.frame++;

    if (input.isKeyPressed('arrowup') || input.isKeyPressed('w')) {
      this.selected = (this.selected - 1 + this.items.length) % this.items.length;
      audio.playMenuMove();
    }
    if (input.isKeyPressed('arrowdown') || input.isKeyPressed('s')) {
      this.selected = (this.selected + 1) % this.items.length;
      audio.playMenuMove();
    }
    if (input.enter) {
      audio.playMenuSelect();
      return this.items[this.selected];
    }

    return null;
  }

  /**
   * Render level complete screen.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    ctx.fillStyle = 'rgba(0,5,10,0.85)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    const cx = CONFIG.WIDTH / 2;

    BitmapFont.drawCentered(ctx, 'SECTOR CLEARED', cx, 70, {
      color: CONFIG.COLORS.CYAN, size: 36, glow: true, glowBlur: 20,
    });

    // Rating
    const ratingColor = {
      'S': CONFIG.COLORS.AMBER,
      'A': CONFIG.COLORS.GREEN,
      'B': CONFIG.COLORS.CYAN,
      'C': CONFIG.COLORS.WHITE,
    }[this._stats.rating] || CONFIG.COLORS.WHITE;

    BitmapFont.drawCentered(ctx, `RATING: ${this._stats.rating}`, cx, 120, {
      color: ratingColor, size: 28, glow: true, glowBlur: 12,
    });

    // Stats
    const sy = 170;
    BitmapFont.drawCentered(ctx, `SCORE: ${this._stats.score}`, cx, sy, {
      color: CONFIG.COLORS.AMBER, size: 16,
    });
    BitmapFont.drawCentered(ctx, `DATA SHARDS: ${this._stats.shards}/${this._stats.totalShards}`, cx, sy + 28, {
      color: CONFIG.COLORS.CYAN, size: 16,
    });
    const mins = Math.floor(this._stats.time / 60);
    const secs = Math.floor(this._stats.time % 60);
    BitmapFont.drawCentered(ctx, `TIME: ${mins}:${secs.toString().padStart(2, '0')}`, cx, sy + 56, {
      color: CONFIG.COLORS.WHITE, size: 16,
    });

    // Menu
    const menuY = 310;
    for (let i = 0; i < this.items.length; i++) {
      const iy = menuY + i * 40;
      const isSelected = i === this.selected;
      BitmapFont.drawCentered(ctx, this.items[i], cx, iy, {
        color: isSelected ? CONFIG.COLORS.CYAN : '#666688',
        size: 20, glow: isSelected, glowBlur: 8,
      });
    }
  }
}
