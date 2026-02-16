/**
 * @fileoverview Game Over screen — "SYSTEM FAILURE"
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

export class GameOverScreen {
  constructor() {
    /** @type {string[]} Menu items (rebuilt by setHardcore) */
    this.items = ['RETRY', 'END GAME', 'QUIT TO MENU'];
    this.selected = 0;
    this.frame = 0;
    this._stats = { score: 0, shards: 0, time: 0 };
    /** @type {boolean} Hardcore mode flag */
    this._hardcore = false;
    /** @type {string|null} Difficulty ID */
    this._difficultyId = null;
    /** @type {string} Level name where player died */
    this._levelName = '';
    /** @type {number} Act number where player died */
    this._act = 0;
    /** @type {number} Level index (0-based) */
    this._levelIndex = 0;
    /** @type {number} Total levels */
    this._totalLevels = 12;
    /** @type {number} Score multiplier from difficulty */
    this._scoreMult = 1.0;
    /** @type {number} Raw score before multiplier */
    this._rawScore = 0;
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
   * Toggle hardcore mode (removes RETRY option).
   * @param {boolean} isHardcore
   */
  setHardcore(isHardcore) {
    this._hardcore = isHardcore;
    if (isHardcore) {
      this.items = ['END GAME', 'QUIT TO MENU'];
    } else {
      this.items = ['RETRY', 'END GAME', 'QUIT TO MENU'];
    }
    this.selected = 0;
  }

  /**
   * Set the difficulty ID for badge display.
   * @param {string} difficultyId
   */
  setDifficulty(difficultyId) {
    this._difficultyId = difficultyId;
    const preset = CONFIG.DIFFICULTY[difficultyId];
    this._scoreMult = preset ? preset.scoreMult : 1.0;
  }

  /**
   * Set info about the level where the player died.
   * @param {string} levelName
   * @param {number} act
   * @param {number} levelIndex 0-based
   * @param {number} totalLevels
   */
  setLevelInfo(levelName, act, levelIndex, totalLevels) {
    this._levelName = levelName;
    this._act = act;
    this._levelIndex = levelIndex;
    this._totalLevels = totalLevels;
  }

  /**
   * Set the raw score for multiplier display.
   * @param {number} rawScore Score before difficulty multiplier
   */
  setRawScore(rawScore) {
    this._rawScore = rawScore;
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

    // Difficulty badge below title
    if (this._difficultyId) {
      const preset = CONFIG.DIFFICULTY[this._difficultyId];
      if (preset) {
        const badgeColor = preset.hardcore ? CONFIG.COLORS.RED : CONFIG.COLORS.AMBER;
        const badgeName = preset.id === 'SHADOW_PROTOCOL' ? 'SHADOW PROTOCOL' : preset.id;
        BitmapFont.drawCentered(ctx, `[ ${badgeName} ]`, cx, 140, {
          color: badgeColor, size: 14, glow: true, glowBlur: 6,
        });
      }
    }

    // Red scanlines
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = CONFIG.COLORS.RED;
    for (let y = 0; y < CONFIG.HEIGHT; y += 6) {
      ctx.fillRect(0, y, CONFIG.WIDTH, 1);
    }
    ctx.globalAlpha = 1;

    // Stats
    const sy = 166;
    BitmapFont.drawCentered(ctx, `SCORE: ${this._stats.score}`, cx, sy, {
      color: CONFIG.COLORS.AMBER, size: 16,
    });

    // Score multiplier hint (if multiplier != 1.0)
    if (this._scoreMult !== 1.0 && this._rawScore > 0) {
      const multStr = `${this._rawScore} x ${this._scoreMult} = ${this._stats.score}`;
      BitmapFont.drawCentered(ctx, multStr, cx, sy + 18, {
        color: '#888899', size: 11,
      });
    }

    const shardY = this._scoreMult !== 1.0 && this._rawScore > 0 ? sy + 36 : sy + 28;
    BitmapFont.drawCentered(ctx, `DATA SHARDS: ${this._stats.shards}`, cx, shardY, {
      color: CONFIG.COLORS.CYAN, size: 16,
    });
    const mins = Math.floor(this._stats.time / 60);
    const secs = Math.floor(this._stats.time % 60);
    BitmapFont.drawCentered(ctx, `TIME: ${mins}:${secs.toString().padStart(2, '0')}`, cx, shardY + 28, {
      color: CONFIG.COLORS.WHITE, size: 16,
    });

    // Level reached info
    if (this._levelName) {
      const lvlStr = `TERMINATED AT: ACT ${this._act} — ${this._levelName}`;
      BitmapFont.drawCentered(ctx, lvlStr, cx, shardY + 56, {
        color: CONFIG.COLORS.CYAN, size: 14,
      });
    }

    // Hardcore countdown
    if (this._hardcore && this.frame < 120) {
      const secondsLeft = Math.ceil((120 - this.frame) / 60);
      BitmapFont.drawCentered(ctx, `LEADERBOARD IN ${secondsLeft}...`, cx, shardY + 82, {
        color: CONFIG.COLORS.RED, size: 14, glow: true, glowBlur: 6,
      });
    }

    // Menu
    const menuY = this._levelName ? 365 : 330;
    for (let i = 0; i < this.items.length; i++) {
      const iy = menuY + i * 36;
      const isSelected = i === this.selected;
      let label = this.items[i];
      let color = isSelected ? CONFIG.COLORS.RED : '#666688';

      // END GAME styling: amber when selected, append [DNF] cue
      if (label === 'END GAME') {
        color = isSelected ? CONFIG.COLORS.AMBER : '#666688';
        label = 'END GAME [DNF]';
      }

      BitmapFont.drawCentered(ctx, label, cx, iy, {
        color, size: 20, glow: isSelected, glowBlur: 8,
      });
    }
  }
}
