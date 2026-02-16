/**
 * @fileoverview Leaderboard panel — top 10 scores with terminal table styling
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

/** Short difficulty labels for compact display */
const DIFF_SHORT = {
  CIVILIAN: 'CIV',
  OPERATIVE: 'OPR',
  AGENT: 'AGT',
  SHADOW_PROTOCOL: 'SHD',
};

/** Difficulty colors */
const DIFF_COLOR = {
  CIVILIAN: CONFIG.COLORS.GREEN,
  OPERATIVE: CONFIG.COLORS.WHITE,
  AGENT: CONFIG.COLORS.AMBER,
  SHADOW_PROTOCOL: CONFIG.COLORS.RED,
};

/** Default lore-based leaderboard entries */
const DEFAULT_ENTRIES = [
  { name: 'KAE', score: 99999, time: 754, difficulty: 'OPERATIVE', completed: true },
  { name: 'MIR', score: 88888, time: 922, difficulty: 'OPERATIVE', completed: true },
  { name: 'DEK', score: 77777, time: 1125, difficulty: 'OPERATIVE', completed: true },
  { name: 'AXM', score: 66666, time: 5999, difficulty: 'OPERATIVE', completed: true },
];

const LB_KEY = 'neonrift_leaderboard';

export class LeaderboardPanel {
  constructor() {
    /** @type {Array<{name:string,score:number,time:number,difficulty?:string,completed?:boolean,levelReached?:number}>} */
    this._entries = [];
    /** @type {number} */
    this._frame = 0;
    /** @type {number|null} Player's best index for highlighting */
    this._playerBestIndex = null;
    this._load();
  }

  /**
   * Load leaderboard from localStorage, merging defaults.
   */
  _load() {
    try {
      const raw = localStorage.getItem(LB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Migrate old entries that lack new fields
        this._entries = parsed.map(e => ({
          name: e.name || '???',
          score: e.score || 0,
          time: e.time || 0,
          difficulty: e.difficulty || 'OPERATIVE',
          completed: e.completed !== undefined ? e.completed : true,
          levelReached: e.levelReached || null,
        }));
      } else {
        this._entries = DEFAULT_ENTRIES.map(e => ({ ...e }));
        this._save();
      }
    } catch (e) {
      this._entries = DEFAULT_ENTRIES.map(e => ({ ...e }));
    }
    // Ensure sorted
    this._entries.sort((a, b) => b.score - a.score);
    // Trim to 10
    this._entries = this._entries.slice(0, 10);
  }

  /**
   * Save leaderboard to localStorage.
   */
  _save() {
    try {
      localStorage.setItem(LB_KEY, JSON.stringify(this._entries));
    } catch (e) { /* ignore */ }
  }

  /**
   * Check if a score qualifies for the top 10.
   * @param {number} score
   * @returns {boolean}
   */
  qualifies(score) {
    if (this._entries.length < 10) return true;
    return score > this._entries[this._entries.length - 1].score;
  }

  /**
   * Insert a new entry with extended data.
   * @param {string} name 3-char initials
   * @param {number} score
   * @param {number} time Total play time in seconds
   * @param {string} [difficulty='OPERATIVE'] Difficulty ID
   * @param {number|null} [levelReached=null] 0-based level index (for DNF entries)
   * @param {boolean} [completed=true] Whether the run was completed
   * @returns {number} Rank (0-based index)
   */
  addEntry(name, score, time, difficulty = 'OPERATIVE', levelReached = null, completed = true) {
    this._entries.push({ name, score, time, difficulty, levelReached, completed });
    this._entries.sort((a, b) => b.score - a.score);
    this._entries = this._entries.slice(0, 10);
    this._save();
    return this._entries.findIndex(e => e.name === name && e.score === score);
  }

  /**
   * Open the panel (reset frame counter).
   * @param {number|null} [highlightScore] Score to highlight as player's best
   */
  open(highlightScore) {
    this._load(); // refresh
    this._frame = 0;
    this._playerBestIndex = null;
    if (highlightScore != null) {
      this._playerBestIndex = this._entries.findIndex(e => e.score === highlightScore);
    }
  }

  /**
   * Update panel.
   * @param {import('../core/Input.js').Input} input
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @returns {string|null} 'BACK' to close
   */
  update(input, audio) {
    this._frame++;
    if (input.escape || input.isKeyPressed('backspace') || input.enter) {
      audio.playMenuSelect();
      return 'BACK';
    }
    return null;
  }

  /**
   * Render leaderboard.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    ctx.fillStyle = 'rgba(0,0,0,0.92)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    const cx = CONFIG.WIDTH / 2;

    // Title
    BitmapFont.drawCentered(ctx, '// LEADERBOARD //', cx, 28, {
      color: CONFIG.COLORS.AMBER, size: 28, glow: true, glowBlur: 12,
    });

    // Decorative line
    ctx.fillStyle = 'rgba(255,170,0,0.3)';
    ctx.fillRect(60, 64, CONFIG.WIDTH - 120, 2);

    // Table header — columns: RANK | NAME | SCORE | DIFF | TIME
    const tableX = 80;
    const tableW = CONFIG.WIDTH - 160;
    const headerY = 80;
    const colRank = tableX;
    const colName = tableX + 60;
    const colScore = tableX + 220;
    const colDiff = tableX + 340;
    const colTime = tableX + tableW - 10;

    BitmapFont.draw(ctx, 'RANK', colRank, headerY, {
      color: '#666688', size: 12,
    });
    BitmapFont.draw(ctx, 'NAME', colName, headerY, {
      color: '#666688', size: 12,
    });
    BitmapFont.draw(ctx, 'SCORE', colScore, headerY, {
      color: '#666688', size: 12,
    });
    BitmapFont.draw(ctx, 'DIFF', colDiff, headerY, {
      color: '#666688', size: 12,
    });
    BitmapFont.draw(ctx, 'TIME', colTime, headerY, {
      color: '#666688', size: 12, align: 'right',
    });

    // Divider
    ctx.fillStyle = '#333355';
    ctx.fillRect(tableX, headerY + 20, tableW, 2);

    // Entries
    const rowH = 36;
    const startY = headerY + 28;

    for (let i = 0; i < 10; i++) {
      const iy = startY + i * rowH;
      const entry = this._entries[i];
      const isPlayerBest = i === this._playerBestIndex;

      if (!entry) {
        // Empty slot
        const dimColor = '#222244';
        BitmapFont.draw(ctx, `${i + 1}.`, colRank, iy, { color: dimColor, size: 14 });
        BitmapFont.draw(ctx, '---', colName, iy, { color: dimColor, size: 14 });
        BitmapFont.draw(ctx, '-----', colScore, iy, { color: dimColor, size: 14 });
        BitmapFont.draw(ctx, '---', colDiff, iy, { color: dimColor, size: 11 });
        BitmapFont.draw(ctx, '--:--', colTime, iy, { color: dimColor, size: 14, align: 'right' });
        continue;
      }

      // Highlight row for player's best
      if (isPlayerBest) {
        ctx.fillStyle = 'rgba(0,240,255,0.06)';
        ctx.fillRect(tableX - 8, iy - 4, tableW + 16, rowH - 4);
        ctx.fillStyle = CONFIG.COLORS.CYAN;
        ctx.fillRect(tableX - 8, iy - 4, 4, rowH - 4);
      }

      // Rank color
      const rankColors = [CONFIG.COLORS.AMBER, '#c0c0c0', '#cd7f32'];
      const baseColor = isPlayerBest ? CONFIG.COLORS.CYAN : CONFIG.COLORS.WHITE;
      const rankColor = i < 3 ? rankColors[i] : baseColor;

      // Rank
      BitmapFont.draw(ctx, `${i + 1}.`, colRank, iy, {
        color: rankColor, size: 14, glow: i < 3, glowBlur: 6,
      });

      // Name + DNF tag
      const nameColor = isPlayerBest ? CONFIG.COLORS.CYAN : CONFIG.COLORS.WHITE;
      BitmapFont.draw(ctx, entry.name, colName, iy, {
        color: nameColor, size: 14,
        glow: isPlayerBest, glowBlur: 6,
      });

      // DNF tag rendered after name
      if (entry.completed === false) {
        const nameWidth = entry.name.length * 9; // approximate char width at size 14
        BitmapFont.draw(ctx, '[DNF]', colName + nameWidth + 6, iy, {
          color: CONFIG.COLORS.RED, size: 11,
        });
        // Show level reached below name (small text)
        if (entry.levelReached != null) {
          const lvlStr = `L${entry.levelReached + 1}/${12}`;
          BitmapFont.draw(ctx, lvlStr, colName, iy + 16, {
            color: '#666688', size: 10,
          });
        }
      }

      // Score
      BitmapFont.draw(ctx, entry.score.toString(), colScore, iy, {
        color: isPlayerBest ? CONFIG.COLORS.CYAN : CONFIG.COLORS.AMBER, size: 14,
      });

      // Difficulty tag
      const diffId = entry.difficulty || 'OPERATIVE';
      const diffLabel = DIFF_SHORT[diffId] || 'OPR';
      const diffColor = DIFF_COLOR[diffId] || CONFIG.COLORS.WHITE;
      BitmapFont.draw(ctx, diffLabel, colDiff, iy, {
        color: diffColor, size: 11,
      });

      // Time
      const mins = Math.floor(entry.time / 60);
      const secs = Math.floor(entry.time % 60);
      BitmapFont.draw(ctx, `${mins}:${secs.toString().padStart(2, '0')}`, colTime, iy, {
        color: isPlayerBest ? CONFIG.COLORS.CYAN : '#888899', size: 14, align: 'right',
      });
    }

    // Terminal-style decorations
    const scanY = (this._frame * 4) % CONFIG.HEIGHT;
    ctx.globalAlpha = 0.03;
    ctx.fillStyle = CONFIG.COLORS.AMBER;
    ctx.fillRect(0, scanY, CONFIG.WIDTH, 4);
    ctx.globalAlpha = 1;

    // Footer
    BitmapFont.drawCentered(ctx, 'ESC / ENTER TO CLOSE', cx, CONFIG.HEIGHT - 28, {
      color: '#444466', size: 12,
    });
  }
}
