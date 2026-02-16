/**
 * @fileoverview HUD — health bar, stamina bar, score, level name, shard counter, speedrun timer,
 *               level progress indicator, difficulty badge
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

/** Short difficulty letters for mini badge */
const DIFF_BADGE = {
  CIVILIAN: 'E',
  OPERATIVE: 'N',
  AGENT: 'H',
  SHADOW_PROTOCOL: '!',
};

/** Difficulty badge border/text colors */
const DIFF_BADGE_COLOR = {
  CIVILIAN: CONFIG.COLORS.GREEN,
  OPERATIVE: CONFIG.COLORS.WHITE,
  AGENT: CONFIG.COLORS.AMBER,
  SHADOW_PROTOCOL: CONFIG.COLORS.RED,
};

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

    // ─── Training state ──────────────────────────────
    /** @type {boolean} Training mode active */
    this.trainingMode = false;

    // ─── Level progress state ────────────────────────
    /** @type {number} Current act (1-3) */
    this._act = 1;
    /** @type {number} Level within act (1-based) */
    this._levelInAct = 1;
    /** @type {number} Total levels in current act */
    this._totalInAct = 4;
    /** @type {boolean} Whether current level is a boss level */
    this._isBossLevel = false;
    /** @type {number} Total shards in current level */
    this._totalShardsInLevel = 0;

    // ─── Difficulty state ────────────────────────────
    /** @type {string|null} Current difficulty ID */
    this._difficultyId = null;

    // ─── Ghost state ─────────────────────────────────
    /** @type {boolean} Ghost loaded and available */
    this.ghostAvailable = false;
    /** @type {boolean} Ghost currently enabled */
    this.ghostEnabled = false;
    /** @type {number|null} Delta time vs ghost (negative = ahead, positive = behind) */
    this.ghostDelta = null;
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
   * Set level progress info for display.
   * @param {number} act Act number (1-3)
   * @param {number} levelInAct 1-based level within act
   * @param {number} totalInAct Total levels in this act
   * @param {boolean} isBossLevel Whether this is a boss level
   * @param {number} totalShardsInLevel Total data shards in current level
   */
  setLevelProgress(act, levelInAct, totalInAct, isBossLevel, totalShardsInLevel) {
    this._act = act;
    this._levelInAct = levelInAct;
    this._totalInAct = totalInAct;
    this._isBossLevel = isBossLevel;
    this._totalShardsInLevel = totalShardsInLevel;
  }

  /**
   * Set difficulty ID for badge display.
   * @param {string} difficultyId
   */
  setDifficulty(difficultyId) {
    this._difficultyId = difficultyId;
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

    // === Difficulty badge (mini, below stamina) ===
    if (this._difficultyId) {
      this._renderDifficultyBadge(ctx, hbX, stY + stH + 8);
    }

    // === Score ===
    BitmapFont.draw(ctx, `SCORE: ${player.score}`, CONFIG.WIDTH - 16, 16, {
      color: CONFIG.COLORS.AMBER, size: 16, align: 'right', glow: true, glowBlur: 6,
    });

    // === Level progress indicator (below score) ===
    if (!this.speedrunMode) {
      this._renderLevelProgress(ctx);
    }

    // === Speedrun timer (below score) ===
    if (this.speedrunMode) {
      this._renderSpeedrunTimer(ctx);
    }

    // === Data shards (with total) ===
    const shardText = this._totalShardsInLevel > 0
      ? `SHARDS: ${player.shardsCollected}/${this._totalShardsInLevel}`
      : `SHARDS: ${player.shardsCollected}`;
    BitmapFont.draw(ctx, shardText, 16, CONFIG.HEIGHT - 28, {
      color: CONFIG.COLORS.CYAN, size: 14, glow: true, glowBlur: 4,
    });

    // === Life shard progress ===
    const lsCollected = player.lifeShardsCollected || 0;
    const lsRequired = CONFIG.LIFE_SHARD ? CONFIG.LIFE_SHARD.REQUIRED_FOR_UPGRADE : 5;
    const lsProgress = lsCollected % lsRequired;
    BitmapFont.draw(ctx, `\u2665 ${lsProgress}/${lsRequired}`, 16, CONFIG.HEIGHT - 12, {
      color: CONFIG.COLORS.MAGENTA, size: 12, glow: true, glowBlur: 4,
    });

    // === Training mode banner ===
    if (this.trainingMode) {
      const bannerText = '// TRAINING MODE //';
      const bannerW = 200;
      const bannerH = 20;
      const bannerX = CONFIG.WIDTH / 2 - bannerW / 2;
      const bannerY = 4;
      ctx.fillStyle = 'rgba(10,10,18,0.6)';
      ctx.fillRect(bannerX, bannerY, bannerW, bannerH);
      BitmapFont.drawCentered(ctx, bannerText, CONFIG.WIDTH / 2, bannerY + 3, {
        color: '#666688', size: 14, glow: false,
      });
    }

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
   * Render the level progress indicator (top-right, below score).
   * @param {CanvasRenderingContext2D} ctx
   */
  _renderLevelProgress(ctx) {
    const rightX = CONFIG.WIDTH - 16;
    const y = 36;

    if (this.trainingMode) {
      BitmapFont.draw(ctx, 'TRAINING', rightX, y, {
        color: '#666688', size: 12, align: 'right',
      });
      return;
    }

    // "ACT 1 // 2/4"
    let progressText = `ACT ${this._act} // ${this._levelInAct}/${this._totalInAct}`;

    if (this._isBossLevel) {
      // Draw main text + boss tag separately for color
      BitmapFont.draw(ctx, progressText, rightX - 50, y, {
        color: '#888899', size: 12, align: 'right',
      });
      BitmapFont.draw(ctx, '[BOSS]', rightX, y, {
        color: CONFIG.COLORS.RED, size: 12, align: 'right',
      });
    } else {
      BitmapFont.draw(ctx, progressText, rightX, y, {
        color: '#888899', size: 12, align: 'right',
      });
    }
  }

  /**
   * Render the difficulty mini badge.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x
   * @param {number} y
   */
  _renderDifficultyBadge(ctx, x, y) {
    const letter = DIFF_BADGE[this._difficultyId] || 'N';
    const color = DIFF_BADGE_COLOR[this._difficultyId] || CONFIG.COLORS.WHITE;
    const isHardcore = this._difficultyId === 'SHADOW_PROTOCOL';
    const boxSize = 16;

    // Background
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(x, y, boxSize, boxSize);

    // Border
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, boxSize, boxSize);

    // Letter
    BitmapFont.drawCentered(ctx, letter, x + boxSize / 2, y + 3, {
      color: color, size: 10, glow: isHardcore, glowBlur: isHardcore ? 4 : 0,
    });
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

    // Ghost delta time (cumulative vs ghost run)
    if (this.ghostDelta != null) {
      y += 18;
      const gSign = this.ghostDelta >= 0 ? '+' : '';
      const gColor = this.ghostDelta <= 0 ? CONFIG.COLORS.GREEN : CONFIG.COLORS.RED;
      BitmapFont.draw(ctx, `GHOST: ${gSign}${this.ghostDelta.toFixed(1)}s`, rightX, y, {
        color: gColor, size: 12, align: 'right',
      });
    }

    // Ghost toggle indicator
    if (this.ghostAvailable) {
      const ghostLabel = `GHOST: ${this.ghostEnabled ? 'ON' : 'OFF'}`;
      const ghostColor = this.ghostEnabled ? CONFIG.COLORS.CYAN : '#444466';
      BitmapFont.draw(ctx, ghostLabel, rightX, CONFIG.HEIGHT - 12, {
        color: ghostColor, size: 10, align: 'right',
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
