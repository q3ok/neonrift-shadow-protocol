/**
 * @fileoverview WardanFrame — Act 1 Boss, large mechanized frame
 * Boss of Level 4: THE IRON MAW
 * 3 Phases based on HP thresholds
 */

import { Enemy } from './Enemy.js';
import { CONFIG } from '../data/config.js';
import { Physics } from '../core/Physics.js';
import { Collision } from '../core/Collision.js';
import { SpriteRenderer } from '../rendering/SpriteRenderer.js';

export class WardanFrame extends Enemy {
  /**
   * @param {number} x
   * @param {number} y
   */
  constructor(x, y) {
    super(x, y, 64, 80, 20);
    this.damage = 2;
    this.scoreValue = 2000;
    this._phase = 1;
    this._action = 'IDLE';
    this._actionTimer = 0;
    this._chargeDir = 0;
    this._chargeSpeed = 0;
    this._slamTimer = 0;
    this._laserY = 0;
    this._laserActive = false;
    this._cooldownTimer = 90;
    /** @type {number} Telegraph wind-up before major attacks */
    this._telegraphTimer = 0;
    this._telegraphMax = 20;
    /** @type {Array<{x:number,y:number,vx:number,vy:number}>} */
    this.pendingProjectiles = [];
    /** @type {Array<Object>} */
    this.pendingEnemies = [];
    this._spawned = false;
    this._deathSequenceMax = 90;
    this.trapImmune = true;
    this.displayName = 'WARDAN FRAME';
    this._maxPhase = 3;
  }

  /** Current phase based on HP */
  get phase() {
    if (this.health > 13) return 1;
    if (this.health > 6) return 2;
    return 3;
  }

  /**
   * @param {import('../level/TileMap.js').TileMap} tileMap
   * @param {{x:number,y:number,width:number,height:number}} player
   */
  update(tileMap, player) {
    this.frame++;
    this.pendingProjectiles = [];
    this.pendingEnemies = [];

    if (this.state === 'HURT') {
      this._hurtTimer--;
      this.vy = Physics.applyGravity(this.vy);
      Collision.resolveWithTilemap(this, tileMap);
      if (this._hurtTimer <= 0) {
        this.state = 'PATROL';
        this._cooldownTimer = 30;
      }
      return;
    }

    if (this.state === 'DEAD') {
      this._deathTimer--;
      if (this._deathTimer <= 0) {
        this.active = false;
      }
      return;
    }

    // Phase transition
    const currentPhase = this.phase;
    if (currentPhase !== this._phase) {
      this._phase = currentPhase;
      this._action = 'IDLE';
      this._cooldownTimer = 60;
      if (currentPhase === 2 && !this._spawned) {
        this._spawned = true;
        this.pendingEnemies.push(
          { type: 'sentinel', x: this.x - 120, y: this.y, patrolLeft: this.x - 200, patrolRight: this.x - 40 },
          { type: 'sentinel', x: this.x + this.width + 60, y: this.y, patrolLeft: this.x + this.width, patrolRight: this.x + this.width + 160 }
        );
      }
    }

    // Action cooldown
    if (this._cooldownTimer > 0) {
      this._cooldownTimer--;
      this.vx = 0;
      this.vy = Physics.applyGravity(this.vy);
      Collision.resolveWithTilemap(this, tileMap);
      return;
    }

    const dx = player.x + player.width / 2 - (this.x + this.width / 2);
    const dist = Math.abs(dx);
    this.facing = dx > 0 ? 1 : -1;

    switch (this._action) {
      case 'IDLE': {
        const roll = Math.random();
        if (currentPhase >= 3 && roll < 0.3) {
          this._action = 'SLAM';
          this._slamTimer = 45;
          this._telegraphTimer = this._telegraphMax;
        } else if (currentPhase >= 2 && roll < 0.5) {
          this._action = 'LASER';
          this._laserY = player.y + player.height / 2;
          this._actionTimer = 60;
          this._laserActive = false;
        } else if (dist > 120) {
          this._action = 'CHARGE';
          this._chargeDir = this.facing;
          this._chargeSpeed = 0;
          this._actionTimer = 90;
          this._telegraphTimer = this._telegraphMax;
        } else {
          this._action = 'MELEE';
          this._actionTimer = 30;
          this._telegraphTimer = this._telegraphMax;
        }
        break;
      }

      case 'MELEE':
        // Decrement telegraph before attack begins
        if (this._telegraphTimer > 0) {
          this._telegraphTimer--;
          this.vx = 0;
          break;
        }
        this._actionTimer--;
        this.vx = 0;
        if (this._actionTimer <= 0) {
          this._action = 'IDLE';
          this._cooldownTimer = currentPhase >= 3 ? 30 : 60;
        }
        break;

      case 'CHARGE':
        // Decrement telegraph before charge begins
        if (this._telegraphTimer > 0) {
          this._telegraphTimer--;
          this.vx = 0;
          break;
        }
        this._actionTimer--;
        this._chargeSpeed = Math.min(this._chargeSpeed + 0.2, currentPhase >= 3 ? 8 : 6);
        this.vx = this._chargeDir * this._chargeSpeed;
        if (this._actionTimer <= 0) {
          this._action = 'IDLE';
          this._cooldownTimer = 40;
          this.vx = 0;
        }
        break;

      case 'LASER':
        this._actionTimer--;
        this.vx = 0;
        if (this._actionTimer < 40) {
          this._laserActive = true;
        }
        if (this._actionTimer <= 0) {
          this._laserActive = false;
          this._action = 'IDLE';
          this._cooldownTimer = 50;
        }
        break;

      case 'SLAM':
        // Decrement telegraph before slam begins
        if (this._telegraphTimer > 0) {
          this._telegraphTimer--;
          this.vx = 0;
          break;
        }
        this._slamTimer--;
        this.vx = 0;
        if (this._slamTimer <= 0) {
          this.pendingProjectiles.push(
            { x: this.x - 20, y: this.y + this.height - 16, vx: -6, vy: 0 },
            { x: this.x + this.width + 20, y: this.y + this.height - 16, vx: 6, vy: 0 }
          );
          this._action = 'IDLE';
          this._cooldownTimer = currentPhase >= 3 ? 30 : 60;
        }
        break;
    }

    this.vy = Physics.applyGravity(this.vy);
    Collision.resolveWithTilemap(this, tileMap);
  }

  /**
   * Check if boss's attack hits player.
   * @param {{x:number,y:number,width:number,height:number}} player
   * @returns {boolean}
   */
  isAttacking(player) {
    // Melee swipe
    if (this._action === 'MELEE' && this._actionTimer > 15 && this._actionTimer < 25) {
      const range = 60;
      const hitX = this.facing > 0 ? this.x + this.width : this.x - range;
      return Collision.aabb(
        hitX, this.y, range, this.height,
        player.x, player.y, player.width, player.height
      );
    }
    // Charge body
    if (this._action === 'CHARGE' && this._chargeSpeed > 1) {
      return Collision.aabb(
        this.x, this.y, this.width, this.height,
        player.x, player.y, player.width, player.height
      );
    }
    // Laser sweep
    if (this._action === 'LASER' && this._laserActive) {
      const laserH = 12;
      return Collision.aabb(
        0, this._laserY - laserH / 2, 9999, laserH,
        player.x, player.y, player.width, player.height
      );
    }
    return false;
  }

  /**
   * Override takeDamage for boss (less knockback).
   * @param {number} amount
   * @param {number} knockbackDir
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @param {import('../rendering/ParticleSystem.js').ParticleSystem} particles
   * @returns {boolean}
   */
  takeDamage(amount, knockbackDir, audio, particles) {
    if (this.state === 'DEAD' || this.state === 'HURT') return false;
    this.health -= amount;
    this.state = 'HURT';
    this._hurtTimer = 15;
    this.vx = knockbackDir * 2;
    this.vy = -2;

    audio.playHitEnemy();
    particles.neonSparks(this.x + this.width / 2, this.y + this.height / 2, CONFIG.COLORS.RED);

    if (this.health <= 0) {
      this.health = 0;
      this.state = 'DEAD';
      this._deathTimer = this._deathSequenceMax;
      particles.deathParticles(this.x + this.width / 2, this.y + this.height / 2);
      particles.burst(this.x + this.width / 2, this.y + this.height / 2, CONFIG.COLORS.MAGENTA, 20, 4, 40, 3, 0.05);
      return true;
    }
    return false;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} camX
   * @param {number} camY
   */
  render(ctx, camX, camY) {
    if (!this.active) return;
    const screenX = Math.round(this.x - camX);
    const screenY = Math.round(this.y - camY);
    if (this._isCorpse) {
      ctx.globalAlpha = this._deathAlpha;
    }
    SpriteRenderer.drawWardanFrame(
      ctx, screenX, screenY,
      this.facing, this.state, this.frame,
      this.phase, this._action, this._actionTimer,
      this._laserActive, this._laserY - camY,
      this.state === 'HURT', this._telegraphTimer
    );
    if (this._isCorpse) {
      ctx.globalAlpha = 1;
    }
  }
}
