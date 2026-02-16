/**
 * @fileoverview Tutorial overlay — contextual prompts near relevant areas
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

/**
 * @typedef {Object} TutorialPrompt
 * @property {string} text
 * @property {number} x World X position
 * @property {number} y World Y position
 * @property {string} triggerAction The action that dismisses this prompt
 * @property {boolean} dismissed
 */

export class Tutorial {
  constructor() {
    /** @type {TutorialPrompt[]} */
    this.prompts = [];
    /** @type {boolean} Tutorial enabled */
    this.enabled = true;
  }

  /**
   * Setup tutorial prompts for a level.
   * @param {Object[]} promptsData Array of {text, x, y, triggerAction}
   */
  setup(promptsData) {
    this.prompts = promptsData.map(p => ({
      text: p.text,
      x: p.x,
      y: p.y,
      triggerAction: p.triggerAction,
      dismissed: false,
    }));
  }

  /**
   * Dismiss prompts based on player actions.
   * @param {import('../core/Input.js').Input} input
   */
  update(input) {
    if (!this.enabled) return;

    for (const p of this.prompts) {
      if (p.dismissed) continue;
      switch (p.triggerAction) {
        case 'move':
          if (input.left || input.right) p.dismissed = true;
          break;
        case 'jump':
          if (input.jumpPressed) p.dismissed = true;
          break;
        case 'attack':
          if (input.attackLight || input.attackHeavy) p.dismissed = true;
          break;
        case 'dodge':
          if (input.dodge) p.dismissed = true;
          break;
        case 'climb':
          if (input.up) p.dismissed = true;
          break;
        case 'ledge':
          if (input.up) p.dismissed = true;
          break;
      }
    }
  }

  /**
   * Render visible prompts near player.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} camX
   * @param {number} camY
   * @param {number} playerX
   * @param {number} playerY
   */
  render(ctx, camX, camY, playerX, playerY) {
    if (!this.enabled) return;

    for (const p of this.prompts) {
      if (p.dismissed) continue;

      // Only show if player is near
      const dx = Math.abs(playerX - p.x);
      const dy = Math.abs(playerY - p.y);
      if (dx > 160 || dy > 120) continue;

      const sx = p.x - camX;
      const sy = p.y - camY;

      // Semi-transparent bubble
      const tw = BitmapFont.measure(ctx, p.text, 14) + 16;
      const th = 28;
      const bx = sx - tw / 2;
      const by = sy - th / 2;

      ctx.fillStyle = 'rgba(10,10,18,0.8)';
      ctx.fillRect(bx, by, tw, th);
      ctx.strokeStyle = CONFIG.COLORS.CYAN;
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, tw, th);

      BitmapFont.drawCentered(ctx, p.text, sx, by + 6, {
        color: CONFIG.COLORS.CYAN, size: 14, glow: true, glowBlur: 4,
      });
    }
  }
}
