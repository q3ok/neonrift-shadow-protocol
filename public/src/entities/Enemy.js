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

    // Handle death
    if (this.state === 'DEAD') {
      this._deathTimer--;
      if (this._deathTimer <= 0) {
        this.active = false;
      }
      return;
    }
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
