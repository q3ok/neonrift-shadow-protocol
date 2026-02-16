/**
 * @fileoverview Base enemy class with state machine, health, hurt/death
 */

import { CONFIG } from '../data/config.js';
import { Physics } from '../core/Physics.js';
import { Collision } from '../core/Collision.js';

export class Enemy {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} width
   * @param {number} height
   * @param {number} health
   */
  constructor(x, y, width, height, health) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.vx = 0;
    this.vy = 0;
    this.health = health;
    this.maxHealth = health;
    this.facing = 1;
    this.state = 'PATROL';
    this.frame = 0;
    this.active = true;
    this._hurtTimer = 0;
    this._deathTimer = 0;
    /** @type {number} Points awarded on death */
    this.scoreValue = 100;
    /** @type {Array<{x:number,y:number,vx:number,vy:number}>} Projectiles to spawn */
    this.pendingProjectiles = [];
    /** @type {Array<Object>} Enemies to spawn (boss adds) */
    this.pendingEnemies = [];
    /** @type {boolean} Whether this enemy is immune to trap damage */
    this.trapImmune = false;
    /** @type {string|null} Display name for boss HP bar (null = standard enemy) */
    this.displayName = null;
    /** @type {boolean} Whether this enemy is a corpse (dead but still rendered) */
    this._isCorpse = false;
    /** @type {number} Frames since becoming a corpse */
    this._corpseTimer = 0;
    /** @type {number} Alpha for corpse fade-out (1.0 → 0.0) */
    this._deathAlpha = 1.0;
    /** @type {number} Telegraph timer for attack wind-up visual (0 = no telegraph) */
    this._telegraphTimer = 0;
    /** @type {number} Max telegraph duration for calculating visual progress */
    this._telegraphMax = 0;
    /** @type {number} Total number of phases (0 = non-boss) */
    this._maxPhase = 0;
  }

  /**
   * Take damage from player.
   * @param {number} amount
   * @param {number} knockbackDir
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @param {import('../rendering/ParticleSystem.js').ParticleSystem} particles
   * @returns {boolean} true if enemy died
   */
  takeDamage(amount, knockbackDir, audio, particles) {
    if (this.state === 'DEAD' || this.state === 'HURT') return false;
    this.health -= amount;
    this.state = 'HURT';
    this._hurtTimer = 10;
    this.vx = knockbackDir * 4;
    this.vy = -4;

    audio.playHitEnemy();
    particles.neonSparks(this.x + this.width / 2, this.y + this.height / 2, CONFIG.COLORS.RED);

    if (this.health <= 0) {
      this.health = 0;
      this.state = 'DEAD';
      this._deathTimer = 30;
      particles.deathParticles(this.x + this.width / 2, this.y + this.height / 2);
      return true;
    }
    return false;
  }

  /**
   * Base update — override in subclasses.
   * @param {import('../level/TileMap.js').TileMap} tileMap
   * @param {{x:number,y:number,width:number,height:number}} player
   */
  update(tileMap, player) {
    this.frame++;

    // Handle hurt
    if (this.state === 'HURT') {
      this._hurtTimer--;
      this.vy = Physics.applyGravity(this.vy);
      Collision.resolveWithTilemap(this, tileMap);
      if (this._hurtTimer <= 0) {
        this.state = 'PATROL';
      }
      return;
    }

    // Handle death — transition to corpse instead of deactivating
    if (this.state === 'DEAD') {
      this._deathTimer--;
      if (this._deathTimer <= 0 && !this._isCorpse) {
        // Become a corpse instead of immediately deactivating
        this._isCorpse = true;
        this._corpseTimer = 0;
        this._deathAlpha = 0.3;
      }
      return;
    }
  }

  /**
   * Update corpse state (called separately from main update).
   * @returns {boolean} true if corpse should be removed
   */
  updateCorpse() {
    this._corpseTimer++;
    // After 300 frames (5 seconds), start fading over 60 frames
    if (this._corpseTimer > 300) {
      this._deathAlpha -= (0.3 / 60);
      if (this._deathAlpha <= 0) {
        this._deathAlpha = 0;
        this.active = false;
        return true;
      }
    }
    return false;
  }

  /**
   * Render enemy HP bar above sprite. Only shows when damaged.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} screenX Enemy screen X
   * @param {number} screenY Enemy screen Y
   */
  renderHealthBar(ctx, screenX, screenY) {
    if (this.health >= this.maxHealth) return;
    if (this.state === 'DEAD' || this._isCorpse) return;

    const barWidth = Math.max(this.width - 4, 20);
    const barHeight = this.width >= 36 ? 4 : 3;
    const barX = screenX + (this.width - barWidth) / 2;
    const barY = screenY - 6 - barHeight;

    // Don't render if off-screen
    if (barX + barWidth < 0 || barX > 960 || barY < 0 || barY > 540) return;

    const hpRatio = this.health / this.maxHealth;

    // Background track
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(barX, barY, barWidth, barHeight);

    // Fill bar — color based on HP %
    let fillColor;
    if (hpRatio > 0.6) {
      fillColor = '#00f0ff'; // Cyan
    } else if (hpRatio > 0.3) {
      fillColor = '#ffaa00'; // Amber
    } else {
      // Red with pulse
      const pulse = 0.7 + Math.sin(this.frame * 0.15) * 0.3;
      ctx.globalAlpha = pulse;
      fillColor = '#ff3333';
    }

    ctx.fillStyle = fillColor;
    ctx.fillRect(barX, barY, barWidth * hpRatio, barHeight);
    ctx.globalAlpha = 1;

    // Low HP glow
    if (hpRatio <= 0.3) {
      ctx.fillStyle = 'rgba(255,51,51,0.2)';
      ctx.fillRect(barX - 2, barY - 2, barWidth + 4, barHeight + 4);
    }

    // Border
    ctx.strokeStyle = '#333355';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barWidth, barHeight);
  }

  /**
   * AABB overlap check with another entity.
   * @param {{x:number,y:number,width:number,height:number}} other
   * @returns {boolean}
   */
  overlaps(other) {
    return Collision.aabb(
      this.x, this.y, this.width, this.height,
      other.x, other.y, other.width, other.height
    );
  }

  /**
   * Check if attack hitbox overlaps this enemy.
   * @param {{x:number,y:number,w:number,h:number}} hitbox
   * @returns {boolean}
   */
  overlapsHitbox(hitbox) {
    return Collision.aabb(
      this.x, this.y, this.width, this.height,
      hitbox.x, hitbox.y, hitbox.w, hitbox.h
    );
  }

  /**
   * Check if this enemy's attack hits the player.
   * Override in subclasses with attack mechanics.
   * @param {{x:number,y:number,width:number,height:number}} player
   * @returns {boolean}
   */
  isAttacking(player) {
    return false;
  }
}
