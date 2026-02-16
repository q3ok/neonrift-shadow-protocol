/**
 * @fileoverview Main renderer — clear, layers, camera transform, parallax
 */

import { CONFIG } from '../data/config.js';

export class Renderer {
  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  constructor(ctx) {
    /** @type {CanvasRenderingContext2D} */
    this.ctx = ctx;
    /** @type {string} Current background theme */
    this.bgTheme = 'undergrid';
  }

  /**
   * Set background theme.
   * @param {string} theme 'undergrid', 'midwire', or 'spire'
   */
  setTheme(theme) {
    this.bgTheme = theme || 'undergrid';
  }

  /**
   * Clear the canvas.
   */
  clear() {
    this.ctx.fillStyle = CONFIG.COLORS.DARK_BG;
    this.ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
  }

  /**
   * Draw parallax background layers based on current theme.
   * @param {number} camX Camera X
   * @param {number} camY Camera Y
   * @param {number} levelWidth Level width in pixels
   */
  drawParallax(camX, camY, levelWidth) {
    switch (this.bgTheme) {
      case 'midwire':
        this._drawMidwireParallax(camX, camY);
        break;
      case 'spire':
        this._drawSpireParallax(camX, camY);
        break;
      default:
        this._drawUndergridParallax(camX, camY);
        break;
    }
  }

  /**
   * Act 1: Dark industrial, pipes, rust.
   * @param {number} camX
   * @param {number} camY
   */
  _drawUndergridParallax(camX, camY) {
    const ctx = this.ctx;

    // Layer 1: distant city silhouette
    const px1 = camX * 0.1;
    ctx.fillStyle = '#08080f';
    const buildings1 = [
      { x: 40, w: 60, h: 160 }, { x: 140, w: 40, h: 200 }, { x: 220, w: 80, h: 140 },
      { x: 340, w: 50, h: 220 }, { x: 440, w: 70, h: 130 }, { x: 560, w: 56, h: 180 },
      { x: 660, w: 90, h: 150 }, { x: 800, w: 44, h: 190 }, { x: 900, w: 76, h: 120 },
      { x: 1020, w: 60, h: 170 },
    ];
    for (const b of buildings1) {
      ctx.fillRect(b.x - px1, CONFIG.HEIGHT - b.h, b.w, b.h);
    }

    // Layer 2: mid-ground structures
    const px2 = camX * 0.3;
    ctx.fillStyle = '#0c0c18';
    const buildings2 = [
      { x: 0, w: 100, h: 100 }, { x: 160, w: 60, h: 140 }, { x: 280, w: 120, h: 80 },
      { x: 460, w: 70, h: 120 }, { x: 600, w: 90, h: 90 }, { x: 740, w: 50, h: 110 },
      { x: 840, w: 110, h: 70 }, { x: 1000, w: 80, h: 100 },
    ];
    for (const b of buildings2) {
      ctx.fillRect(b.x - px2, CONFIG.HEIGHT - b.h, b.w, b.h);
    }

    // Neon accents
    ctx.fillStyle = 'rgba(0,240,255,0.1)';
    ctx.fillRect(170 - px2, CONFIG.HEIGHT - 130, 40, 2);
    ctx.fillRect(290 - px2, CONFIG.HEIGHT - 70, 60, 2);
    ctx.fillStyle = 'rgba(255,45,123,0.1)';
    ctx.fillRect(470 - px2, CONFIG.HEIGHT - 110, 30, 2);

    // Layer 3: pipes/girders
    const px3 = camX * 0.5;
    ctx.fillStyle = '#10101c';
    ctx.fillRect(0 - px3, 60, 400, 4);
    ctx.fillRect(500 - px3, 100, 360, 4);
    ctx.fillRect(920 - px3, 50, 300, 4);
    ctx.fillRect(100 - px3, 60, 4, 80);
    ctx.fillRect(600 - px3, 100, 4, 100);
  }

  /**
   * Act 2: Neon cityscape, rain, skyscrapers.
   * @param {number} camX
   * @param {number} camY
   */
  _drawMidwireParallax(camX, camY) {
    const ctx = this.ctx;

    // Distant skyline (slow parallax)
    const px1 = camX * 0.08;
    ctx.fillStyle = '#0a0816';
    const skyline = [
      { x: 0, w: 80, h: 240 }, { x: 100, w: 50, h: 320 }, { x: 180, w: 100, h: 180 },
      { x: 320, w: 60, h: 360 }, { x: 420, w: 90, h: 200 }, { x: 560, w: 40, h: 280 },
      { x: 640, w: 110, h: 220 }, { x: 800, w: 70, h: 310 }, { x: 920, w: 80, h: 170 },
      { x: 1040, w: 60, h: 260 },
    ];
    for (const b of skyline) {
      ctx.fillRect(b.x - px1, CONFIG.HEIGHT - b.h, b.w, b.h);
    }

    // Neon signs on distant buildings
    const px2 = camX * 0.15;
    ctx.fillStyle = 'rgba(255,45,123,0.15)';
    ctx.fillRect(110 - px2, CONFIG.HEIGHT - 280, 30, 6);
    ctx.fillRect(330 - px2, CONFIG.HEIGHT - 320, 40, 4);
    ctx.fillStyle = 'rgba(0,240,255,0.15)';
    ctx.fillRect(430 - px2, CONFIG.HEIGHT - 170, 50, 4);
    ctx.fillRect(810 - px2, CONFIG.HEIGHT - 260, 36, 6);
    ctx.fillStyle = 'rgba(255,170,0,0.1)';
    ctx.fillRect(650 - px2, CONFIG.HEIGHT - 180, 60, 4);

    // Mid-ground buildings
    const px3 = camX * 0.3;
    ctx.fillStyle = '#0e0a1a';
    const midBuildings = [
      { x: 20, w: 120, h: 120 }, { x: 200, w: 70, h: 160 }, { x: 360, w: 140, h: 90 },
      { x: 560, w: 80, h: 140 }, { x: 720, w: 110, h: 110 }, { x: 900, w: 90, h: 130 },
    ];
    for (const b of midBuildings) {
      ctx.fillRect(b.x - px3, CONFIG.HEIGHT - b.h, b.w, b.h);
    }

    // Window highlights
    ctx.fillStyle = 'rgba(255,255,200,0.05)';
    for (const b of midBuildings) {
      for (let wy = 16; wy < b.h - 8; wy += 20) {
        for (let wx = 8; wx < b.w - 8; wx += 16) {
          ctx.fillRect(b.x + wx - px3, CONFIG.HEIGHT - b.h + wy, 6, 8);
        }
      }
    }

    // Rain effect (foreground, fast parallax)
    ctx.fillStyle = 'rgba(100,120,200,0.08)';
    const px4 = camX * 0.6;
    for (let i = 0; i < 15; i++) {
      const rx = ((i * 37 + px4 * 0.5) % 1000) - 10;
      ctx.fillRect(rx, 0, 2, CONFIG.HEIGHT);
    }
  }

  /**
   * Act 3: Digital void, geometric patterns, energy streams.
   * @param {number} camX
   * @param {number} camY
   */
  _drawSpireParallax(camX, camY) {
    const ctx = this.ctx;

    // Deep void color base
    ctx.fillStyle = '#050510';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    // Geometric grid (slow drift)
    const px1 = camX * 0.05;
    ctx.strokeStyle = 'rgba(0,240,255,0.04)';
    ctx.lineWidth = 1;
    for (let gx = -px1 % 80; gx < CONFIG.WIDTH; gx += 80) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, CONFIG.HEIGHT);
      ctx.stroke();
    }
    for (let gy = 0; gy < CONFIG.HEIGHT; gy += 80) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(CONFIG.WIDTH, gy);
      ctx.stroke();
    }

    // Floating data particles
    const px2 = camX * 0.15;
    ctx.fillStyle = 'rgba(0,240,255,0.08)';
    for (let i = 0; i < 20; i++) {
      const dx = ((i * 53 + px2) % 1040) - 20;
      const dy = ((i * 37 + i * i) % CONFIG.HEIGHT);
      ctx.fillRect(dx, dy, 4, 4);
    }
    ctx.fillStyle = 'rgba(255,45,123,0.06)';
    for (let i = 0; i < 12; i++) {
      const dx = ((i * 71 + px2 * 0.7) % 1040) - 20;
      const dy = ((i * 43 + i * 17) % CONFIG.HEIGHT);
      ctx.fillRect(dx, dy, 4, 4);
    }

    // Energy streams (vertical)
    const px3 = camX * 0.2;
    ctx.fillStyle = 'rgba(255,45,123,0.03)';
    ctx.fillRect(160 - px3, 0, 6, CONFIG.HEIGHT);
    ctx.fillRect(500 - px3, 0, 6, CONFIG.HEIGHT);
    ctx.fillRect(840 - px3, 0, 6, CONFIG.HEIGHT);
    ctx.fillStyle = 'rgba(0,240,255,0.03)';
    ctx.fillRect(320 - px3, 0, 6, CONFIG.HEIGHT);
    ctx.fillRect(680 - px3, 0, 6, CONFIG.HEIGHT);
  }
}
