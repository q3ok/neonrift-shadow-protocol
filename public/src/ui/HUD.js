/**
 * @fileoverview HUD — health bar, stamina bar, score, level name, shard counter, speedrun timer
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

export class HUD {
  constructor() {
    /** @type {number} Level name display timer */
    this._levelNameTimer = 0;
    /** @type {string} Level name text */
    this._levelName = '';
    /** @type {number} Level name alpha */
    this._levelNameAlpha = 0;

    // ─── Speedrun state ──────────────────────────────
    /** @type {boolean} Speedrun mode active */
    this.speedrunMode = false;
    /** @type {number} Speedrun total elapsed time in seconds */
    this.speedrunTime = 0;
    /** @type {number} Current level split time in seconds */
    this.speedrunSplitTime = 0;
    /** @type {number|null} Best split for current level (seconds) */
    this.speedrunBestSplit = null;
  }

  /**
   * Show level name briefly.
   * @param {string} name
   */
  showLevelName(name) {
    this._levelName = name;
    this._levelNameTimer = 180; // 3 seconds at 60fps
    this._levelNameAlpha = 1;
  }

  /**
   * Update HUD state.
   */
  update() {
    if (this._levelNameTimer > 0) {
      this._levelNameTimer--;
      if (this._levelNameTimer < 30) {
        this._levelNameAlpha = this._levelNameTimer / 30;
      }
    }
  }

  /**
   * Render the HUD overlay.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../entities/Player.js').Player} player
   */
  render(ctx, player) {
    // === Health bar ===
    const hbX = 16;
    const hbY = 16;
    const segW = 32;
    const segH = 12;
    const segGap = 4;

    // Health label
    BitmapFont.draw(ctx, 'HP', hbX, hbY - 2, {
      color: CONFIG.COLORS.WHITE, size: 12, glow: false,
    });

    const lowHealth = player.health <= 2;
    const pulse = lowHealth ? Math.sin(Date.now() * 0.01) * 0.3 + 0.7 : 1;

    for (let i = 0; i < player.maxHealth; i++) {
      const sx = hbX + 28 + i * (segW + segGap);
      // Background
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(sx, hbY, segW, segH);

      if (i < player.health) {
        // Filled segment with glow
        ctx.globalAlpha = pulse;
        ctx.fillStyle = CONFIG.COLORS.CYAN;
        ctx.fillRect(sx + 2, hbY + 2, segW - 4, segH - 4);
        // Glow
        ctx.fillStyle = 'rgba(0,240,255,0.3)';
        ctx.fillRect(sx, hbY - 2, segW, segH + 4);
        ctx.globalAlpha = 1;
      }

      // Border
      ctx.strokeStyle = '#333355';
      ctx.strokeRect(sx, hbY, segW, segH);
    }

    // === Stamina bar ===
    const stX = hbX + 28;
    const stY = hbY + segH + 8;
    const stW = 160;
    const stH = 6;

    BitmapFont.draw(ctx, 'ST', hbX, stY - 2, {
      color: CONFIG.COLORS.WHITE, size: 12, glow: false,
    });

    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(stX, stY, stW, stH);

    const stFill = (player.stamina / player.maxStamina) * stW;
    ctx.fillStyle = CONFIG.COLORS.AMBER;
    ctx.fillRect(stX, stY, stFill, stH);

    ctx.strokeStyle = '#333355';
    ctx.strokeRect(stX, stY, stW, stH);

    // === Score ===
    BitmapFont.draw(ctx, `SCORE: ${player.score}`, CONFIG.WIDTH - 16, 16, {
      color: CONFIG.COLORS.AMBER, size: 16, align: 'right', glow: true, glowBlur: 6,
    });

    // === Speedrun timer (below score) ===
    if (this.speedrunMode) {
      this._renderSpeedrunTimer(ctx);
    }

    // === Data shards ===
    BitmapFont.draw(ctx, `SHARDS: ${player.shardsCollected}`, 16, CONFIG.HEIGHT - 28, {
      color: CONFIG.COLORS.CYAN, size: 14, glow: true, glowBlur: 4,
    });

    // === Level name ===
    if (this._levelNameTimer > 0 && this._levelNameAlpha > 0) {
      ctx.globalAlpha = this._levelNameAlpha;
      BitmapFont.drawCentered(ctx, this._levelName, CONFIG.WIDTH / 2, 60, {
        color: CONFIG.COLORS.CYAN, size: 24, glow: true, glowBlur: 16,
      });
      ctx.globalAlpha = 1;
    }
  }

  /**
   * Render speedrun timer display.
   * @param {CanvasRenderingContext2D} ctx
   */
  _renderSpeedrunTimer(ctx) {
    const rightX = CONFIG.WIDTH - 16;
    let y = 40;

    // Total timer MM:SS.mmm
    const totalStr = this._formatTime(this.speedrunTime);
    BitmapFont.draw(ctx, totalStr, rightX, y, {
      color: CONFIG.COLORS.CYAN, size: 16, align: 'right', glow: true, glowBlur: 8,
    });

    y += 24;

    // Level split time
    const splitStr = `SPLIT ${this._formatTimeSec(this.speedrunSplitTime)}`;
    BitmapFont.draw(ctx, splitStr, rightX, y, {
      color: CONFIG.COLORS.WHITE, size: 12, align: 'right',
    });

    // Best split comparison
    if (this.speedrunBestSplit != null) {
      y += 18;
      const diff = this.speedrunSplitTime - this.speedrunBestSplit;
      const sign = diff >= 0 ? '+' : '';
      const diffColor = diff <= 0 ? CONFIG.COLORS.GREEN : CONFIG.COLORS.RED;
      BitmapFont.draw(ctx, `${sign}${diff.toFixed(1)}s`, rightX, y, {
        color: diffColor, size: 12, align: 'right',
      });
    }

    // Speedrun label
    BitmapFont.draw(ctx, 'SPEEDRUN', rightX, CONFIG.HEIGHT - 28, {
      color: CONFIG.COLORS.MAGENTA, size: 12, align: 'right', glow: true, glowBlur: 4,
    });
  }

  /**
   * Format time as MM:SS.mmm.
   * @param {number} seconds
   * @returns {string}
   */
  _formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
  }

  /**
   * Format time as M:SS.
   * @param {number} seconds
   * @returns {string}
   */
  _formatTimeSec(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
}
