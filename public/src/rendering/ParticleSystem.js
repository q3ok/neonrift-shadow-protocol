/**
 * @fileoverview Particle system with object pooling for neon sparks, dust, dash trail, death particles
 */

import { CONFIG } from '../data/config.js';

/**
 * @typedef {Object} Particle
 * @property {number} x
 * @property {number} y
 * @property {number} vx
 * @property {number} vy
 * @property {number} life
 * @property {number} maxLife
 * @property {string} color
 * @property {number} size
 * @property {boolean} active
 * @property {number} gravity
 */

export class ParticleSystem {
  /**
   * @param {number} [maxParticles=300]
   */
  constructor(maxParticles = 300) {
    /** @type {Particle[]} */
    this.particles = [];
    this.maxParticles = maxParticles;

    // Pre-allocate particle pool
    for (let i = 0; i < maxParticles; i++) {
      this.particles.push({
        x: 0, y: 0, vx: 0, vy: 0,
        life: 0, maxLife: 0,
        color: '#ffffff', size: 1,
        active: false, gravity: 0,
      });
    }
  }

  /**
   * Get an inactive particle from the pool.
   * @returns {Particle|null}
   */
  _getParticle() {
    for (const p of this.particles) {
      if (!p.active) return p;
    }
    return null;
  }

  /**
   * Spawn a single particle.
   * @param {number} x
   * @param {number} y
   * @param {number} vx
   * @param {number} vy
   * @param {string} color
   * @param {number} life
   * @param {number} [size=1]
   * @param {number} [gravity=0]
   */
  spawn(x, y, vx, vy, color, life, size = 1, gravity = 0) {
    const p = this._getParticle();
    if (!p) return;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.color = color;
    p.life = life;
    p.maxLife = life;
    p.size = size;
    p.active = true;
    p.gravity = gravity;
  }

  /**
   * Emit a burst of particles.
   * @param {number} x
   * @param {number} y
   * @param {string} color
   * @param {number} count
   * @param {number} [speed=2]
   * @param {number} [life=20]
   * @param {number} [size=1]
   * @param {number} [gravity=0]
   */
  burst(x, y, color, count, speed = 2, life = 20, size = 1, gravity = 0) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = Math.random() * speed;
      this.spawn(
        x, y,
        Math.cos(angle) * spd,
        Math.sin(angle) * spd,
        color, life + Math.random() * life * 0.5,
        size, gravity
      );
    }
  }

  /**
   * Spawn landing dust.
   * @param {number} x
   * @param {number} y
   */
  landingDust(x, y) {
    for (let i = 0; i < 6; i++) {
      this.spawn(
        x + (Math.random() - 0.5) * 20, y,
        (Math.random() - 0.5) * 3.0, -Math.random() * 1.6,
        '#888899', 15 + Math.random() * 10,
        2, 0.04
      );
    }
  }

  /**
   * Spawn dash trail particles.
   * @param {number} x
   * @param {number} y
   * @param {number} dir -1 or 1
   */
  dashTrail(x, y, dir) {
    for (let i = 0; i < 3; i++) {
      this.spawn(
        x + (Math.random() - 0.5) * 16,
        y + Math.random() * 40,
        -dir * (1.0 + Math.random() * 2),
        (Math.random() - 0.5) * 1.0,
        CONFIG.COLORS.CYAN, 10 + Math.random() * 5,
        2, 0
      );
    }
  }

  /**
   * Spawn neon sparks.
   * @param {number} x
   * @param {number} y
   * @param {string} color
   */
  neonSparks(x, y, color) {
    this.burst(x, y, color, 8, 6, 15, 2, 0.1);
  }

  /**
   * Spawn death particles.
   * @param {number} x
   * @param {number} y
   */
  deathParticles(x, y) {
    this.burst(x, y, CONFIG.COLORS.MAGENTA, 15, 6, 30, 4, 0.06);
    this.burst(x, y, CONFIG.COLORS.CYAN, 10, 4, 25, 2, 0.06);
  }

  /**
   * Spawn hazard sparks (trap → enemy damage visual).
   * @param {number} x
   * @param {number} y
   */
  hazardSparks(x, y) {
    this.burst(x, y, CONFIG.COLORS.RED, 6, 4, 12, 2, 0.08);
    this.burst(x, y, '#888899', 4, 3, 10, 1, 0.06);
  }

  /**
   * Spawn telegraph glow — expanding ring of particles for attack telegraph.
   * @param {number} x
   * @param {number} y
   * @param {string} color
   */
  telegraphGlow(x, y, color) {
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const r = 16;
      this.spawn(
        x + Math.cos(angle) * r, y + Math.sin(angle) * r,
        Math.cos(angle) * 1.5, Math.sin(angle) * 1.5,
        color, 15, 2, 0
      );
    }
  }

  /**
   * Spawn friction sparks for wall slide.
   * @param {number} x
   * @param {number} y
   * @param {number} dir -1 or 1
   */
  frictionSparks(x, y, dir) {
    for (let i = 0; i < 4; i++) {
      this.spawn(
        x + (Math.random() - 0.5) * 6, y + Math.random() * 8,
        dir * (0.5 + Math.random() * 1.5),
        -(1.0 + Math.random() * 2.0),
        '#ffaa44', 8 + Math.random() * 6, 1, 0.1
      );
    }
  }

  /**
   * Spawn stomp/heavy landing dust.
   * @param {number} x
   * @param {number} y
   * @param {number} width Spread width
   */
  stompDust(x, y, width) {
    for (let i = 0; i < 10; i++) {
      this.spawn(
        x + (Math.random() - 0.5) * width, y,
        (Math.random() - 0.5) * 4.0, -Math.random() * 2.5,
        '#888899', 20 + Math.random() * 10, 3, 0.06
      );
    }
  }

  /**
   * Update all active particles.
   */
  update() {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.life--;
      if (p.life <= 0) {
        p.active = false;
      }
    }
  }

  /**
   * Render all active particles.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} camX Camera offset X
   * @param {number} camY Camera offset Y
   */
  render(ctx, camX, camY) {
    for (const p of this.particles) {
      if (!p.active) continue;
      const alpha = p.life / p.maxLife;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(
        Math.round(p.x - camX),
        Math.round(p.y - camY),
        p.size, p.size
      );
    }
    ctx.globalAlpha = 1;
  }
}
