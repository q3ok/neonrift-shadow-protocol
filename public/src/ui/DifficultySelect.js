/**
 * @fileoverview Difficulty selection screen — shown after NEW GAME
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

export class DifficultySelect {
  constructor() {
    /** @type {number} Selected index */
    this.selected = 1; // Default to OPERATIVE (Normal)
    /** @type {number} Frame counter */
    this.frame = 0;
    /** @type {{x:number,y:number,speed:number,length:number}[]} Rain particles (shared style with MainMenu) */
    this._rain = [];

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
   * Reset selection to default.
   */
  reset() {
    this.selected = 1; // Default to OPERATIVE
    this.frame = 0;
  }

  /**
   * Update difficulty select screen.
   * @param {import('../core/Input.js').Input} input
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @returns {string|null} Selected difficulty ID or 'BACK'
   */
  update(input, audio) {
    this.frame++;

    // Update rain
    for (const r of this._rain) {
      r.y += r.speed;
      if (r.y > CONFIG.HEIGHT) {
        r.y = -r.length;
        r.x = Math.random() * CONFIG.WIDTH;
      }
    }

    const order = CONFIG.DIFFICULTY_ORDER;

    // Navigation
    if (input.isKeyPressed('arrowup') || input.isKeyPressed('w')) {
      this.selected = (this.selected - 1 + order.length) % order.length;
      audio.playMenuMove();
    }
    if (input.isKeyPressed('arrowdown') || input.isKeyPressed('s')) {
      this.selected = (this.selected + 1) % order.length;
      audio.playMenuMove();
    }

    // Confirm
    if (input.enter) {
      audio.playMenuSelect();
      return order[this.selected];
    }

    // Back
    if (input.escape) {
      return 'BACK';
    }

    return null;
  }

  /**
   * Render difficulty selection screen.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const cx = CONFIG.WIDTH / 2;

    // Dark background
    ctx.fillStyle = CONFIG.COLORS.DARK_BG;
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    // City silhouette background (same as main menu)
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
    BitmapFont.drawCentered(ctx, '// SELECT DIFFICULTY //', cx, 60, {
      color: CONFIG.COLORS.AMBER, size: 28, glow: true, glowBlur: 12,
    });

    // Difficulty cards
    const order = CONFIG.DIFFICULTY_ORDER;
    const cardWidth = 520;
    const cardHeight = 48;
    const startY = 140;
    const spacing = 60;

    for (let i = 0; i < order.length; i++) {
      const diffId = order[i];
      const diff = CONFIG.DIFFICULTY[diffId];
      const iy = startY + i * spacing;
      const isSelected = i === this.selected;
      const isHardcore = diff.hardcore;

      // Selection background
      if (isSelected) {
        const bgColor = isHardcore ? 'rgba(255,51,51,0.08)' : 'rgba(0,240,255,0.08)';
        ctx.fillStyle = bgColor;
        ctx.fillRect(cx - cardWidth / 2, iy - 4, cardWidth, cardHeight);
      }

      // Selection chevron
      if (isSelected) {
        const pulse = Math.sin(this.frame * 0.1) * 4;
        const chevronColor = isHardcore ? CONFIG.COLORS.RED : CONFIG.COLORS.CYAN;
        BitmapFont.draw(ctx, '>', cx - cardWidth / 2 - 15 + pulse, iy, {
          color: chevronColor, size: 18, glow: true,
        });
      }

      // Name
      let nameColor;
      if (isSelected) {
        nameColor = isHardcore ? CONFIG.COLORS.RED : CONFIG.COLORS.CYAN;
      } else {
        nameColor = '#666688';
      }
      BitmapFont.draw(ctx, diff.label, cx - cardWidth / 2 + 5, iy, {
        color: nameColor, size: 18, glow: isSelected, glowBlur: 8,
        glowColor: isHardcore ? CONFIG.COLORS.RED : undefined,
      });

      // Description
      const descColor = isSelected
        ? (isHardcore ? '#cc6666' : '#aaaacc')
        : '#444466';
      BitmapFont.draw(ctx, diff.description, cx - cardWidth / 2 + 5, iy + 22, {
        color: descColor, size: 11,
      });

      // Hardcore warning icon
      if (isHardcore) {
        BitmapFont.draw(ctx, '!', cx + cardWidth / 2 - 20, iy, {
          color: CONFIG.COLORS.RED, size: 14, glow: isSelected,
        });
      }

      // Hardcore extra warning line (visible only when selected)
      if (isHardcore && isSelected) {
        BitmapFont.draw(ctx, 'NO SAVES. NO RETRIES. ONE LIFE.', cx - cardWidth / 2 + 5, iy + 36, {
          color: '#883333', size: 10,
        });
      }
    }

    // Footer
    BitmapFont.drawCentered(ctx, 'ENTER TO CONFIRM / ESC TO GO BACK', cx, CONFIG.HEIGHT - 36, {
      color: '#444466', size: 12,
    });
  }
}
