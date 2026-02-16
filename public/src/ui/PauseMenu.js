/**
 * @fileoverview Pause menu overlay
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

export class PauseMenu {
  constructor() {
    /** @type {string[]} */
    this.items = ['RESUME', 'SETTINGS', 'RESTART', 'QUIT TO MENU'];
    /** @type {number} */
    this.selected = 0;
    this.frame = 0;
  }

  /**
   * Reset selection.
   */
  reset() {
    this.selected = 0;
  }

  /**
   * Update pause menu.
   * @param {import('../core/Input.js').Input} input
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @returns {string|null} Selected action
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
    if (input.escape) {
      return 'RESUME';
    }

    return null;
  }

  /**
   * Render pause menu.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    // Dark overlay
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    const cx = CONFIG.WIDTH / 2;

    BitmapFont.drawCentered(ctx, '// PAUSED //', cx, 120, {
      color: CONFIG.COLORS.CYAN, size: 32, glow: true, glowBlur: 16,
    });

    const menuY = 220;
    for (let i = 0; i < this.items.length; i++) {
      const iy = menuY + i * 40;
      const isSelected = i === this.selected;

      if (isSelected) {
        ctx.fillStyle = 'rgba(0,240,255,0.06)';
        ctx.fillRect(cx - 120, iy - 4, 240, 32);
      }

      BitmapFont.drawCentered(ctx, this.items[i], cx, iy, {
        color: isSelected ? CONFIG.COLORS.CYAN : '#666688',
        size: 20,
        glow: isSelected,
        glowBlur: 8,
      });
    }
  }
}
