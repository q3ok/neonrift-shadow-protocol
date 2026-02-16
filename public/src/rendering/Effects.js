/**
 * @fileoverview Visual effects — screen shake, flash, scanlines, CRT curve
 */

import { CONFIG } from '../data/config.js';

export class Effects {
  constructor() {
    /** @type {number} Flash alpha (0-1) */
    this._flashAlpha = 0;
    /** @type {string} Flash color */
    this._flashColor = '#ffffff';
    /** @type {boolean} Scanlines enabled */
    this.scanlinesEnabled = true;
    /** @type {boolean} CRT curve enabled */
    this.crtEnabled = false;
  }

  /**
   * Trigger a screen flash.
   * @param {string} color
   * @param {number} alpha Starting alpha
   */
  flash(color = '#ffffff', alpha = 0.5) {
    this._flashColor = color;
    this._flashAlpha = alpha;
  }

  /**
   * Update effects.
   */
  update() {
    if (this._flashAlpha > 0) {
      this._flashAlpha -= 0.05;
      if (this._flashAlpha < 0) this._flashAlpha = 0;
    }
  }

  /**
   * Render post-process effects on top of the frame.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    // Flash overlay
    if (this._flashAlpha > 0) {
      ctx.globalAlpha = this._flashAlpha;
      ctx.fillStyle = this._flashColor;
      ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
      ctx.globalAlpha = 1;
    }

    // Scanlines
    if (this.scanlinesEnabled) {
      ctx.globalAlpha = 0.04;
      ctx.fillStyle = '#000000';
      for (let y = 0; y < CONFIG.HEIGHT; y += 4) {
        ctx.fillRect(0, y, CONFIG.WIDTH, 1);
      }
      ctx.globalAlpha = 1;
    }
  }

  /**
   * Toggle scanlines.
   */
  toggleScanlines() {
    this.scanlinesEnabled = !this.scanlinesEnabled;
  }
}
