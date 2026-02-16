/**
 * @fileoverview Bitmap font rendering — monospace canvas text with glow effects
 */

import { CONFIG } from '../data/config.js';

export class BitmapFont {
  /**
   * Draw text on canvas with optional glow.
   * @param {CanvasRenderingContext2D} ctx
   * @param {string} text
   * @param {number} x
   * @param {number} y
   * @param {Object} [options]
   * @param {string} [options.color='#e0e0e0']
   * @param {number} [options.size=12]
   * @param {string} [options.align='left']
   * @param {boolean} [options.glow=false]
   * @param {string} [options.glowColor]
   * @param {number} [options.glowBlur=6]
   */
  static draw(ctx, text, x, y, options = {}) {
    const {
      color = CONFIG.COLORS.WHITE,
      size = 12,
      align = 'left',
      glow = false,
      glowColor = null,
      glowBlur = 6,
    } = options;

    ctx.font = `${size}px "Courier New", monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = 'top';

    if (glow) {
      ctx.save();
      ctx.shadowColor = glowColor || color;
      ctx.shadowBlur = glowBlur;
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
      ctx.restore();
    }

    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  /**
   * Draw text centered in a box.
   * @param {CanvasRenderingContext2D} ctx
   * @param {string} text
   * @param {number} cx Center X
   * @param {number} y Top Y
   * @param {Object} [options]
   */
  static drawCentered(ctx, text, cx, y, options = {}) {
    BitmapFont.draw(ctx, text, cx, y, { ...options, align: 'center' });
  }

  /**
   * Measure text width.
   * @param {CanvasRenderingContext2D} ctx
   * @param {string} text
   * @param {number} size
   * @returns {number}
   */
  static measure(ctx, text, size = 12) {
    ctx.font = `${size}px "Courier New", monospace`;
    return ctx.measureText(text).width;
  }
}
