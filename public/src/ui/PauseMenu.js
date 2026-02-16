/**
 * @fileoverview Pause menu overlay
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

export class PauseMenu {
  constructor() {
    /** @type {string[]} Default items */
    this._defaultItems = ['RESUME', 'SAVE GAME', 'SETTINGS', 'RESTART', 'QUIT TO MENU'];
    /** @type {string[]} Training mode items */
    this._trainingItems = ['RESUME', 'QUIT TRAINING'];
    /** @type {string[]} Active menu items */
    this.items = this._defaultItems;
    /** @type {number} */
    this.selected = 0;
    this.frame = 0;
    /** @type {boolean} Whether SAVE GAME is disabled (hardcore/speedrun) */
    this._saveDisabled = false;
    /** @type {boolean} Whether training mode is active */
    this._trainingMode = false;
  }

  /**
   * Reset selection.
   */
  reset() {
    this.selected = 0;
  }

  /**
   * Set whether saving is disabled (for hardcore/speedrun modes).
   * @param {boolean} disabled
   */
  setSaveDisabled(disabled) {
    this._saveDisabled = disabled;
  }

  /**
   * Set training mode (limits menu items to RESUME and QUIT TRAINING).
   * @param {boolean} enabled
   */
  setTrainingMode(enabled) {
    this._trainingMode = enabled;
    this.items = enabled ? this._trainingItems : this._defaultItems;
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
      const item = this.items[this.selected];
      // Block disabled SAVE GAME
      if (item === 'SAVE GAME' && this._saveDisabled) {
        return null;
      }
      audio.playMenuSelect();
      return item;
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

    const menuY = 200;
    for (let i = 0; i < this.items.length; i++) {
      const iy = menuY + i * 40;
      const isSelected = i === this.selected;
      const item = this.items[i];
      const isDisabled = item === 'SAVE GAME' && this._saveDisabled;

      if (isSelected) {
        ctx.fillStyle = isDisabled ? 'rgba(50,50,70,0.03)' : 'rgba(0,240,255,0.06)';
        ctx.fillRect(cx - 120, iy - 4, 240, 32);
      }

      const color = isDisabled ? '#333344' : (isSelected ? CONFIG.COLORS.CYAN : '#666688');
      BitmapFont.drawCentered(ctx, item, cx, iy, {
        color,
        size: 20,
        glow: isSelected && !isDisabled,
        glowBlur: 8,
      });
    }
  }
}
