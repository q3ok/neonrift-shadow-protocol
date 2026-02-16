/**
 * @fileoverview Initials input — 3-character name entry for leaderboard
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export class InitialsInput {
  constructor() {
    /** @type {number[]} Indices into CHARS for each position */
    this._charIndices = [0, 0, 0]; // A, A, A
    /** @type {number} Current cursor position (0-2) */
    this._cursorPos = 0;
    /** @type {number} Frame counter */
    this._frame = 0;
    /** @type {boolean} Input confirmed */
    this._confirmed = false;
    /** @type {number} Score to display */
    this._score = 0;
    /** @type {number} Time to display */
    this._time = 0;

    // ─── Extended metadata for leaderboard entry ─────
    /** @type {string} Difficulty ID */
    this._difficulty = 'OPERATIVE';
    /** @type {boolean} Whether the run was completed */
    this._completed = true;
    /** @type {number|null} Level index reached (for DNF) */
    this._levelReached = null;
  }

  /**
   * Open the initials input with context.
   * @param {number} score
   * @param {number} time Total play time in seconds
   */
  open(score, time) {
    this._charIndices = [0, 0, 0];
    this._cursorPos = 0;
    this._frame = 0;
    this._confirmed = false;
    this._score = score;
    this._time = time;
  }

  /**
   * Set extended metadata for leaderboard entry.
   * @param {string} difficulty Difficulty ID
   * @param {boolean} completed Whether run was completed
   * @param {number|null} levelReached 0-based level index (for DNF entries)
   */
  setMetadata(difficulty, completed, levelReached) {
    this._difficulty = difficulty || 'OPERATIVE';
    this._completed = completed;
    this._levelReached = levelReached;
  }

  /**
   * Get the entered initials string.
   * @returns {string}
   */
  getInitials() {
    return this._charIndices.map(i => CHARS[i]).join('');
  }

  /**
   * Update input.
   * @param {import('../core/Input.js').Input} input
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @returns {string|null} 'CONFIRM' when done, 'CANCEL' on Escape, null otherwise
   */
  update(input, audio) {
    this._frame++;

    // Cancel with Escape → return to previous screen
    if (input.escape) {
      audio.playMenuSelect();
      return 'CANCEL';
    }

    // Navigate cursor left/right
    if (input.isKeyPressed('arrowleft') || input.isKeyPressed('a')) {
      this._cursorPos = Math.max(0, this._cursorPos - 1);
      audio.playMenuMove();
    }
    if (input.isKeyPressed('arrowright') || input.isKeyPressed('d')) {
      this._cursorPos = Math.min(2, this._cursorPos + 1);
      audio.playMenuMove();
    }

    // Change character at cursor
    if (input.isKeyPressed('arrowup') || input.isKeyPressed('w')) {
      this._charIndices[this._cursorPos] =
        (this._charIndices[this._cursorPos] - 1 + CHARS.length) % CHARS.length;
      audio.playMenuMove();
    }
    if (input.isKeyPressed('arrowdown') || input.isKeyPressed('s')) {
      this._charIndices[this._cursorPos] =
        (this._charIndices[this._cursorPos] + 1) % CHARS.length;
      audio.playMenuMove();
    }

    // Confirm
    if (input.enter) {
      this._confirmed = true;
      audio.playMenuSelect();
      return 'CONFIRM';
    }

    return null;
  }

  /**
   * Render the initials input screen.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    // Overlay
    ctx.fillStyle = 'rgba(0,5,10,0.92)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    const cx = CONFIG.WIDTH / 2;

    // Title — changes based on completion status
    const titleText = this._completed ? 'NEW HIGH SCORE!' : 'RECORD YOUR RUN';
    BitmapFont.drawCentered(ctx, titleText, cx, 80, {
      color: CONFIG.COLORS.AMBER, size: 32, glow: true, glowBlur: 20,
    });

    // DNF badge if incomplete
    if (!this._completed) {
      BitmapFont.drawCentered(ctx, '[DNF]', cx, 114, {
        color: CONFIG.COLORS.RED, size: 16, glow: true, glowBlur: 8,
      });
    }

    // Score display
    BitmapFont.drawCentered(ctx, `SCORE: ${this._score}`, cx, 130, {
      color: CONFIG.COLORS.CYAN, size: 20, glow: true, glowBlur: 8,
    });

    // Prompt
    BitmapFont.drawCentered(ctx, 'ENTER YOUR INITIALS', cx, 180, {
      color: CONFIG.COLORS.WHITE, size: 16,
    });

    // Character slots
    const slotW = 56;
    const slotH = 64;
    const gap = 16;
    const totalW = slotW * 3 + gap * 2;
    const startX = cx - totalW / 2;
    const slotY = 220;

    for (let i = 0; i < 3; i++) {
      const sx = startX + i * (slotW + gap);
      const isCurrent = i === this._cursorPos;
      const char = CHARS[this._charIndices[i]];

      // Slot background
      ctx.fillStyle = isCurrent ? 'rgba(0,240,255,0.1)' : 'rgba(20,20,40,0.8)';
      ctx.fillRect(sx, slotY, slotW, slotH);

      // Slot border
      ctx.strokeStyle = isCurrent ? CONFIG.COLORS.CYAN : '#333355';
      ctx.lineWidth = isCurrent ? 4 : 1;
      ctx.strokeRect(sx, slotY, slotW, slotH);
      ctx.lineWidth = 1;

      // Up arrow
      if (isCurrent) {
        BitmapFont.drawCentered(ctx, '\u25B2', sx + slotW / 2, slotY - 24, {
          color: CONFIG.COLORS.CYAN, size: 16, glow: true, glowBlur: 4,
        });
      }

      // Character
      const charAlpha = isCurrent && Math.sin(this._frame * 0.15) > 0.3 ? 1 : (isCurrent ? 0.7 : 1);
      ctx.globalAlpha = charAlpha;
      BitmapFont.drawCentered(ctx, char, sx + slotW / 2, slotY + 16, {
        color: isCurrent ? CONFIG.COLORS.CYAN : CONFIG.COLORS.WHITE,
        size: 36,
        glow: isCurrent,
        glowBlur: 12,
      });
      ctx.globalAlpha = 1;

      // Down arrow
      if (isCurrent) {
        BitmapFont.drawCentered(ctx, '\u25BC', sx + slotW / 2, slotY + slotH + 8, {
          color: CONFIG.COLORS.CYAN, size: 16, glow: true, glowBlur: 4,
        });
      }
    }

    // Instructions
    BitmapFont.drawCentered(ctx, 'UP/DOWN: CHANGE  LEFT/RIGHT: MOVE  ENTER: CONFIRM', cx, 340, {
      color: '#444466', size: 12,
    });
    BitmapFont.drawCentered(ctx, 'ESC: CANCEL', cx, 358, {
      color: '#444466', size: 12,
    });

    // Decorative scanline
    const scanY = (this._frame * 2) % CONFIG.HEIGHT;
    ctx.globalAlpha = 0.03;
    ctx.fillStyle = CONFIG.COLORS.CYAN;
    ctx.fillRect(0, scanY, CONFIG.WIDTH, 4);
    ctx.globalAlpha = 1;
  }
}
