/**
 * @fileoverview Tutorial overlay — contextual prompts near relevant areas.
 * Supports multi-line text, auto-dismiss timers, and state-based triggers.
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

/** @type {number} Auto-dismiss timeout in frames (5 seconds at 60fps) */
const AUTO_DISMISS_FRAMES = 300;

/**
 * @typedef {Object} TutorialPrompt
 * @property {string} text
 * @property {number} x World X position
 * @property {number} y World Y position
 * @property {string} triggerAction The action that dismisses this prompt
 * @property {boolean} dismissed
 * @property {boolean} visible Whether the prompt is currently in proximity
 * @property {number} visibleTimer Frames the prompt has been visible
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
      visible: false,
      visibleTimer: 0,
    }));
  }

  /**
   * Dismiss prompts based on player actions and state.
   * @param {import('../core/Input.js').Input} input
   * @param {import('../entities/Player.js').Player} [player] Player reference for state-based triggers
   */
  update(input, player) {
    if (!this.enabled) return;

    for (const p of this.prompts) {
      if (p.dismissed) continue;

      // Auto-dismiss after 5 seconds of visibility
      if (p.visible) {
        p.visibleTimer++;
        if (p.visibleTimer >= AUTO_DISMISS_FRAMES) {
          p.dismissed = true;
          continue;
        }
      }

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
        case 'attack_heavy':
          if (input.attackHeavy) p.dismissed = true;
          break;
        case 'dodge':
          if (input.dodge) p.dismissed = true;
          break;
        case 'block':
          if (input.isKeyDown('c') && !input.left && !input.right) p.dismissed = true;
          break;
        case 'climb':
          if (input.up) p.dismissed = true;
          break;
        case 'ledge':
          if (input.up) p.dismissed = true;
          break;
        case 'pause':
          if (input.escape) p.dismissed = true;
          break;
        case 'stamina':
          // Auto-dismiss only (handled by visibleTimer above)
          break;
        case 'checkpoint':
          // Dismissed when player steps on checkpoint (auto-dismiss fallback)
          if (player && player.checkpointX > 0) p.dismissed = true;
          break;
        case 'hazard':
          // Auto-dismiss only
          break;
        case 'pickup':
          // Auto-dismiss only
          break;
        case 'life_shard':
          // Auto-dismiss only
          break;
      }
    }
  }

  /**
   * Render visible prompts near player. Supports multi-line text via \n.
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
      if (dx > 160 || dy > 120) {
        p.visible = false;
        continue;
      }

      p.visible = true;
      const sx = p.x - camX;
      const sy = p.y - camY;

      // Split text into lines for multi-line support
      const lines = p.text.split('\n');
      const lineH = 20;

      // Measure widest line
      let maxW = 0;
      for (const line of lines) {
        const w = BitmapFont.measure(ctx, line, 14);
        if (w > maxW) maxW = w;
      }

      // Bubble dimensions
      const tw = Math.min(maxW + 16, 280);
      const th = lines.length * lineH + 8;
      const bx = sx - tw / 2;
      const by = sy - th / 2;

      // Choose color & border based on triggerAction
      let bgColor = 'rgba(10,10,18,0.8)';
      let borderColor = CONFIG.COLORS.CYAN;
      let textColor = CONFIG.COLORS.CYAN;

      if (p.triggerAction === 'stamina') {
        bgColor = 'rgba(40,20,10,0.8)';
        borderColor = CONFIG.COLORS.AMBER;
        textColor = CONFIG.COLORS.AMBER;
      } else if (p.triggerAction === 'hazard') {
        bgColor = 'rgba(40,10,10,0.8)';
        borderColor = CONFIG.COLORS.RED;
        textColor = CONFIG.COLORS.RED;
      }

      ctx.fillStyle = bgColor;
      ctx.fillRect(bx, by, tw, th);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, tw, th);

      // Render each line
      for (let i = 0; i < lines.length; i++) {
        BitmapFont.drawCentered(ctx, lines[i], sx, by + 4 + i * lineH, {
          color: textColor, size: 14, glow: true, glowBlur: 4,
        });
      }
    }
  }
}
