/**
 * @fileoverview Main menu — title screen with animated background
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

export class MainMenu {
  constructor() {
    /** @type {string[]} Menu items */
    this.items = ['NEW GAME', 'CONTINUE', 'SPEEDRUN', 'TRAINING', 'ACHIEVEMENTS', 'LEADERBOARD', 'SETTINGS'];
    /** @type {number} Selected index */
    this.selected = 0;
    /** @type {number} Frame counter */
    this.frame = 0;
    /** @type {number} Glitch timer */
    this._glitchTimer = 0;
    /** @type {boolean} Glitch active */
    this._glitching = false;
    /** @type {{x:number,y:number,speed:number,length:number}[]} Rain particles */
    this._rain = [];
    /** @type {boolean} Whether a save exists (for CONTINUE greying) */
    this._hasSave = false;

    // Initialize rain
    for (let i = 0; i < 60; i++) {
      this._rain.push({
        x: Math.random() * CONFIG.WIDTH,
        y: Math.random() * CONFIG.HEIGHT,
        speed: 2 + Math.random() * 6,
        length: 6 + Math.random() * 12,
      });
    }
  }

  /**
   * Set whether a save exists (enables/disables CONTINUE).
   * @param {boolean} has
   */
  setHasSave(has) {
    this._hasSave = has;
  }

  /**
   * Update menu.
   * @param {import('../core/Input.js').Input} input
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @returns {string|null} Action to perform
   */
  update(input, audio) {
    this.frame++;

    // Glitch effect timer
    this._glitchTimer++;
    if (this._glitchTimer >= 300) { // every 5 seconds
      this._glitching = true;
      this._glitchTimer = 0;
    }
    if (this._glitching && this._glitchTimer > 10) {
      this._glitching = false;
    }

    // Update rain
    for (const r of this._rain) {
      r.y += r.speed;
      if (r.y > CONFIG.HEIGHT) {
        r.y = -r.length;
        r.x = Math.random() * CONFIG.WIDTH;
      }
    }

    // Navigation
    if (input.isKeyPressed('arrowup') || input.isKeyPressed('w')) {
      this.selected = (this.selected - 1 + this.items.length) % this.items.length;
      audio.playMenuMove();
    }
    if (input.isKeyPressed('arrowdown') || input.isKeyPressed('s')) {
      this.selected = (this.selected + 1) % this.items.length;
      audio.playMenuMove();
    }

    // Select
    if (input.enter) {
      const item = this.items[this.selected];
      // Block CONTINUE if no save
      if (item === 'CONTINUE' && !this._hasSave) {
        return null;
      }
      audio.playMenuSelect();
      return item;
    }

    return null;
  }

  /**
   * Render main menu.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    // Dark background
    ctx.fillStyle = CONFIG.COLORS.DARK_BG;
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    // City silhouette background
    ctx.fillStyle = '#08080f';
    const buildings = [
      { x: 20, w: 80, h: 180 }, { x: 120, w: 60, h: 240 },
      { x: 200, w: 100, h: 160 }, { x: 320, w: 50, h: 280 },
      { x: 400, w: 90, h: 140 }, { x: 520, w: 70, h: 200 },
      { x: 620, w: 60, h: 260 }, { x: 700, w: 100, h: 170 },
      { x: 820, w: 80, h: 220 }, { x: 920, w: 40, h: 190 },
    ];
    for (const b of buildings) {
      ctx.fillRect(b.x, CONFIG.HEIGHT - b.h, b.w, b.h);
      // Lit window
      if (Math.sin(this.frame * 0.02 + b.x) > 0.5) {
        ctx.fillStyle = 'rgba(0,240,255,0.15)';
        ctx.fillRect(b.x + 10, CONFIG.HEIGHT - b.h + 20, 8, 6);
        ctx.fillStyle = '#08080f';
      }
    }

    // Neon rain
    ctx.strokeStyle = 'rgba(0,240,255,0.15)';
    ctx.lineWidth = 1;
    for (const r of this._rain) {
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x, r.y + r.length);
      ctx.stroke();
    }

    // Title
    const titleY = 80;
    const cx = CONFIG.WIDTH / 2;

    // Glitch offset
    const gx = this._glitching ? (Math.random() - 0.5) * 12 : 0;
    const gy = this._glitching ? (Math.random() - 0.5) * 6 : 0;

    // Glitch color split
    if (this._glitching) {
      ctx.globalAlpha = 0.5;
      BitmapFont.drawCentered(ctx, 'NEONRIFT', cx + 4 + gx, titleY + gy, {
        color: CONFIG.COLORS.MAGENTA, size: 48, glow: true, glowBlur: 20,
      });
      ctx.globalAlpha = 1;
    }

    BitmapFont.drawCentered(ctx, 'NEONRIFT', cx + gx, titleY + gy, {
      color: CONFIG.COLORS.CYAN, size: 48, glow: true, glowBlur: 24,
    });

    BitmapFont.drawCentered(ctx, 'SHADOW PROTOCOL', cx + gx, titleY + 56 + gy, {
      color: CONFIG.COLORS.MAGENTA, size: 20, glow: true, glowBlur: 12,
    });

    // Menu items
    const menuStartY = 220;
    const itemSpacing = 36;

    for (let i = 0; i < this.items.length; i++) {
      const iy = menuStartY + i * itemSpacing;
      const isSelected = i === this.selected;
      const item = this.items[i];

      // Grey out CONTINUE if no save
      const isDisabled = item === 'CONTINUE' && !this._hasSave;
      const color = isDisabled ? '#333344' : (isSelected ? CONFIG.COLORS.CYAN : '#666688');
      const glow = isSelected && !isDisabled;

      // Selection indicator
      if (isSelected) {
        const pulse = Math.sin(this.frame * 0.1) * 4;
        ctx.fillStyle = isDisabled ? 'rgba(50,50,70,0.05)' : 'rgba(0,240,255,0.08)';
        ctx.fillRect(cx - 140, iy - 4, 280, 28);
        BitmapFont.draw(ctx, '>', cx - 130 + pulse, iy, {
          color: isDisabled ? '#333344' : CONFIG.COLORS.CYAN, size: 20, glow: !isDisabled,
        });
      }

      BitmapFont.drawCentered(ctx, item, cx, iy, {
        color, size: 20, glow, glowBlur: 8,
      });
    }

    // Footer
    BitmapFont.drawCentered(ctx, 'ARROWS TO NAVIGATE / ENTER TO SELECT', cx, CONFIG.HEIGHT - 36, {
      color: '#444466', size: 12,
    });

    // Version
    BitmapFont.draw(ctx, 'v0.2', CONFIG.WIDTH - 60, CONFIG.HEIGHT - 24, {
      color: '#333355', size: 12,
    });
  }
}
