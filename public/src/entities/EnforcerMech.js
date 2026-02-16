/**
 * @fileoverview EnforcerMech — heavy armored enemy with slam attack
 */

import { Enemy } from './Enemy.js';
import { CONFIG } from '../data/config.js';
import { Physics } from '../core/Physics.js';
import { Collision } from '../core/Collision.js';
import { SpriteRenderer } from '../rendering/SpriteRenderer.js';

export class EnforcerMech extends Enemy {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} patrolLeft
   * @param {number} patrolRight
   */
  constructor(x, y, patrolLeft, patrolRight) {
    super(x, y, 40, 56, 8);
    this.patrolLeft = patrolLeft;
    this.patrolRight = patrolRight;
    this.patrolSpeed = 0.6;
    this.chaseSpeed = 1.0;
    this.detectionRange = 180;
    this.attackRange = 60;
    this.damage = 2;
    /** @type {number} Armor hits remaining */
    this.armor = 3;
    this._armorHits = 0;
    this._windupTimer = 0;
    this._attackTimer = 0;
    this._recoverTimer = 0;
    this.scoreValue = 400;
  }

  /**
   * Override takeDamage for armor mechanic.
   * @param {number} amount
   * @param {number} knockbackDir
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @param {import('../rendering/ParticleSystem.js').ParticleSystem} particles
   * @returns {boolean}
   */
  takeDamage(amount, knockbackDir, audio, particles) {
    if (this.state === 'DEAD' || this.state === 'HURT') return false;

    if (this._armorHits < this.armor) {
      this._armorHits++;
      audio.playHitEnemy();
      particles.neonSparks(this.x + this.width / 2, this.y + this.height / 2, '#888899');
      this.vx = knockbackDir * 1.0;
      return false;
    }

    return super.takeDamage(amount, knockbackDir, audio, particles);
  }

  /**
   * Update enforcer mech behavior.
   * @param {import('../level/TileMap.js').TileMap} tileMap
   * @param {{x:number,y:number,width:number,height:number}} player
   */
  update(tileMap, player) {
    this.frame++;

    if (this.state === 'HURT') {
      this._hurtTimer--;
      this.vy = Physics.applyGravity(this.vy);
      Collision.resolveWithTilemap(this, tileMap);
      if (this._hurtTimer <= 0) {
        this.state = 'PATROL';
      }
      return;
    }

    if (this.state === 'DEAD') {
      this._deathTimer--;
      this.vy = Physics.applyGravity(this.vy);
      Collision.resolveWithTilemap(this, tileMap);
      if (this._deathTimer <= 0) {
        this.active = false;
      }
      return;
    }

    const dx = player.x + player.width / 2 - (this.x + this.width / 2);
    const dy = player.y + player.height / 2 - (this.y + this.height / 2);
    const dist = Math.sqrt(dx * dx + dy * dy);

    switch (this.state) {
      case 'PATROL':
        this.vx = this.facing * this.patrolSpeed;
        if (this.x <= this.patrolLeft) this.facing = 1;
        if (this.x + this.width >= this.patrolRight) this.facing = -1;
        if (dist < this.detectionRange && Math.abs(dy) < 80) {
          this.state = 'CHASE';
        }
        break;

      case 'CHASE':
        this.facing = dx > 0 ? 1 : -1;
        this.vx = this.facing * this.chaseSpeed;
        if (dist < this.attackRange) {
          this.state = 'WINDUP';
          this._windupTimer = 45;
          this.vx = 0;
        }
        if (dist > this.detectionRange * 2.5) {
          this.state = 'PATROL';
        }
        break;

      case 'WINDUP':
        this._windupTimer--;
        this.vx = 0;
        if (this._windupTimer <= 0) {
          this.state = 'ATTACK';
          this._attackTimer = 15;
        }
        break;

      case 'ATTACK':
        this._attackTimer--;
        this.vx = 0;
        if (this._attackTimer <= 0) {
          this.state = 'RECOVER';
          this._recoverTimer = 30;
        }
        break;

      case 'RECOVER':
        this._recoverTimer--;
        this.vx = 0;
        if (this._recoverTimer <= 0) {
          this.state = 'CHASE';
        }
        break;
    }

    this.vy = Physics.applyGravity(this.vy);
    const col = Collision.resolveWithTilemap(this, tileMap);

    // Edge detection for patrol
    if (col.bottom && this.state === 'PATROL') {
      const ts = CONFIG.TILE_SIZE;
      const checkCol = this.facing > 0
        ? Math.floor((this.x + this.width + 2) / ts)
        : Math.floor((this.x - 2) / ts);
      const checkRow = Math.floor((this.y + this.height + 2) / ts);
      const tileBelow = tileMap.getTile(checkCol, checkRow);
      if (tileBelow === CONFIG.TILES.EMPTY) {
        this.facing *= -1;
      }
    }
  }

  /**
   * Check if mech's attack hits the player.
   * @param {{x:number,y:number,width:number,height:number}} player
   * @returns {boolean}
   */
  isAttacking(player) {
    if (this.state !== 'ATTACK' || this._attackTimer < 5) return false;
    const hitX = this.facing > 0 ? this.x + this.width : this.x - this.attackRange;
    return Collision.aabb(
      hitX, this.y - 4, this.attackRange, this.height + 8,
      player.x, player.y, player.width, player.height
    );
  }

  /**
   * Render enforcer mech.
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
    SpriteRenderer.drawEnforcerMech(
      ctx, screenX, screenY,
      this.facing, this.state, this.frame,
      this.state === 'HURT',
      this._armorHits >= this.armor,
      this._windupTimer
    );
    if (this._isCorpse) {
      ctx.globalAlpha = 1;
    } else {
      this.renderHealthBar(ctx, screenX, screenY);
    }
  }
}
