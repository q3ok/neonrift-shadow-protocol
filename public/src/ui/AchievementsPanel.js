/**
 * @fileoverview Achievements panel — full-screen UI accessible from main menu
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

export class AchievementsPanel {
  constructor() {
    /** @type {number} Scroll offset (index of top visible item) */
    this._scrollOffset = 0;
    /** @type {number} Selected item index */
    this._selected = 0;
    /** @type {number} Max visible items */
    this._visibleCount = 8;
    /** @type {number} Frame counter */
    this._frame = 0;
    /** @type {Array} Cached achievement data */
    this._achievements = [];
  }

  /**
   * Open the panel with achievement data.
   * @param {import('../systems/AchievementManager.js').AchievementManager} achievementManager
   */
  open(achievementManager) {
    this._achievements = achievementManager.getAll();
    this._selected = 0;
    this._scrollOffset = 0;
    this._frame = 0;
  }

  /**
   * Update panel input.
   * @param {import('../core/Input.js').Input} input
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @returns {string|null} 'BACK' to close
   */
  update(input, audio) {
    this._frame++;

    if (input.escape || input.isKeyPressed('backspace')) {
      audio.playMenuSelect();
      return 'BACK';
    }

    const total = this._achievements.length;
    if (total === 0) return null;

    if (input.isKeyPressed('arrowup') || input.isKeyPressed('w')) {
      this._selected = (this._selected - 1 + total) % total;
      audio.playMenuMove();
    }
    if (input.isKeyPressed('arrowdown') || input.isKeyPressed('s')) {
      this._selected = (this._selected + 1) % total;
      audio.playMenuMove();
    }

    // Adjust scroll to keep selected visible
    if (this._selected < this._scrollOffset) {
      this._scrollOffset = this._selected;
    }
    if (this._selected >= this._scrollOffset + this._visibleCount) {
      this._scrollOffset = this._selected - this._visibleCount + 1;
    }

    return null;
  }

  /**
   * Render the achievements panel.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    // Full screen dark overlay
    ctx.fillStyle = 'rgba(0,0,0,0.92)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    const cx = CONFIG.WIDTH / 2;

    // Title
    BitmapFont.drawCentered(ctx, '// ACHIEVEMENTS //', cx, 24, {
      color: CONFIG.COLORS.AMBER, size: 28, glow: true, glowBlur: 12,
    });

    // Divider line
    ctx.fillStyle = 'rgba(255,170,0,0.3)';
    ctx.fillRect(80, 60, CONFIG.WIDTH - 160, 2);

    // Stats summary
    const unlocked = this._achievements.filter(a => a.unlocked).length;
    const total = this._achievements.length;
    BitmapFont.drawCentered(ctx, `${unlocked}/${total} UNLOCKED`, cx, 68, {
      color: '#888899', size: 14,
    });

    // Achievement list
    const listY = 96;
    const itemH = 48;
    const listX = 48;
    const listW = CONFIG.WIDTH - 96;

    const visEnd = Math.min(this._scrollOffset + this._visibleCount, total);

    for (let i = this._scrollOffset; i < visEnd; i++) {
      const achievement = this._achievements[i];
      const iy = listY + (i - this._scrollOffset) * itemH;
      const isSelected = i === this._selected;

      // Selection highlight
      if (isSelected) {
        ctx.fillStyle = 'rgba(0,240,255,0.06)';
        ctx.fillRect(listX - 8, iy - 4, listW + 16, itemH - 4);
        // Left accent
        ctx.fillStyle = CONFIG.COLORS.CYAN;
        ctx.fillRect(listX - 8, iy - 4, 4, itemH - 4);
      }

      // Hidden achievement
      if (achievement.hidden && !achievement.unlocked) {
        // Icon
        BitmapFont.draw(ctx, '\u25C6', listX, iy, {
          color: '#333355', size: 18,
        });
        // Redacted text
        BitmapFont.draw(ctx, '\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588', listX + 32, iy, {
          color: '#333355', size: 16,
        });
        BitmapFont.draw(ctx, '\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588', listX + 32, iy + 20, {
          color: '#222244', size: 12,
        });
        continue;
      }

      // Icon
      const icon = achievement.unlocked ? '\u2605' : '\u25C6';
      const iconColor = achievement.unlocked ? CONFIG.COLORS.AMBER : '#333355';
      BitmapFont.draw(ctx, icon, listX, iy, {
        color: iconColor, size: 18, glow: achievement.unlocked, glowBlur: 6,
      });

      // Name
      const nameColor = achievement.unlocked
        ? CONFIG.COLORS.WHITE
        : '#555566';
      BitmapFont.draw(ctx, achievement.name, listX + 32, iy, {
        color: nameColor, size: 16,
      });

      // Description
      BitmapFont.draw(ctx, achievement.desc, listX + 32, iy + 20, {
        color: achievement.unlocked ? '#888899' : '#444455', size: 12,
      });

      // Unlock date (right-aligned)
      if (achievement.unlocked && achievement.unlockedAt) {
        const date = new Date(achievement.unlockedAt);
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        BitmapFont.draw(ctx, dateStr, listX + listW - 8, iy, {
          color: '#555566', size: 12, align: 'right',
        });
      }

      // Progress bar (for progressive achievements)
      if (!achievement.unlocked && achievement.maxProgress && achievement.progress != null) {
        const barX = listX + listW - 140;
        const barY2 = iy + 22;
        const barW = 120;
        const barH = 8;
        const pct = Math.min(achievement.progress / achievement.maxProgress, 1);

        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(barX, barY2, barW, barH);
        ctx.fillStyle = CONFIG.COLORS.AMBER;
        ctx.fillRect(barX, barY2, barW * pct, barH);
        ctx.strokeStyle = '#333355';
        ctx.strokeRect(barX, barY2, barW, barH);

        BitmapFont.draw(ctx, `${achievement.progress}/${achievement.maxProgress}`, barX + barW + 8, barY2 - 2, {
          color: '#666677', size: 10,
        });
      }
    }

    // Scroll indicators
    if (this._scrollOffset > 0) {
      BitmapFont.drawCentered(ctx, '\u25B2', cx, listY - 16, {
        color: '#555577', size: 14,
      });
    }
    if (visEnd < total) {
      BitmapFont.drawCentered(ctx, '\u25BC', cx, listY + this._visibleCount * itemH + 4, {
        color: '#555577', size: 14,
      });
    }

    // Footer
    BitmapFont.drawCentered(ctx, 'UP/DOWN TO BROWSE  |  ESC TO CLOSE', cx, CONFIG.HEIGHT - 28, {
      color: '#444466', size: 12,
    });
  }
}
