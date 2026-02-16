/**
 * @fileoverview Game Over screen — "SYSTEM FAILURE"
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

export class GameOverScreen {
  constructor() {
    this.items = ['RETRY', 'QUIT TO MENU'];
    this.selected = 0;
    this.frame = 0;
    this._stats = { score: 0, shards: 0, time: 0 };
  }

  /**
   * Set stats to display.
   * @param {number} score
   * @param {number} shards
   * @param {number} time Time in seconds
   */
  setStats(score, shards, time) {
    this._stats = { score, shards, time };
    this.selected = 0;
    this.frame = 0;
  }

  /**
   * Update game over screen.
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
   * Render game over screen.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    ctx.fillStyle = 'rgba(10,0,0,0.85)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    const cx = CONFIG.WIDTH / 2;

    // Glitch effect on title
    const gx = this.frame % 30 < 3 ? (Math.random() - 0.5) * 8 : 0;

    BitmapFont.drawCentered(ctx, 'SYSTEM FAILURE', cx + gx, 100, {
      color: CONFIG.COLORS.RED, size: 36, glow: true, glowBlur: 20,
    });

    // Red scanlines
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = CONFIG.COLORS.RED;
    for (let y = 0; y < CONFIG.HEIGHT; y += 6) {
      ctx.fillRect(0, y, CONFIG.WIDTH, 1);
    }
    ctx.globalAlpha = 1;

    // Stats
    const sy = 180;
    BitmapFont.drawCentered(ctx, `SCORE: ${this._stats.score}`, cx, sy, {
      color: CONFIG.COLORS.AMBER, size: 16,
    });
    BitmapFont.drawCentered(ctx, `DATA SHARDS: ${this._stats.shards}`, cx, sy + 28, {
      color: CONFIG.COLORS.CYAN, size: 16,
    });
    const mins = Math.floor(this._stats.time / 60);
    const secs = Math.floor(this._stats.time % 60);
    BitmapFont.drawCentered(ctx, `TIME: ${mins}:${secs.toString().padStart(2, '0')}`, cx, sy + 56, {
      color: CONFIG.COLORS.WHITE, size: 16,
    });

    // Menu
    const menuY = 320;
    for (let i = 0; i < this.items.length; i++) {
      const iy = menuY + i * 40;
      const isSelected = i === this.selected;
      BitmapFont.drawCentered(ctx, this.items[i], cx, iy, {
        color: isSelected ? CONFIG.COLORS.RED : '#666688',
        size: 20, glow: isSelected, glowBlur: 8,
      });
    }
  }
}
