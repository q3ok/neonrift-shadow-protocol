/**
 * @fileoverview Sentinel Drone enemy — patrols, chases, melee attacks
 */

import { Enemy } from './Enemy.js';
import { CONFIG } from '../data/config.js';
import { Physics } from '../core/Physics.js';
import { Collision } from '../core/Collision.js';
import { SpriteRenderer } from '../rendering/SpriteRenderer.js';

export class SentinelDrone extends Enemy {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} patrolLeft Left bound of patrol (pixels)
   * @param {number} patrolRight Right bound of patrol (pixels)
   */
  constructor(x, y, patrolLeft, patrolRight) {
    super(x, y, 28, 40, 3);
    this.patrolLeft = patrolLeft;
    this.patrolRight = patrolRight;
    this.patrolSpeed = 1.2;
    this.chaseSpeed = 2.4;
    this.detectionRange = 160;
    this.attackRange = 40;
    this._attackCooldown = 0;
    this._attackDuration = 0;
    this.damage = 1;
    this.scoreValue = 150;
    /** @type {number} Telegraph wind-up before attack */
    this._telegraphTimer = 0;
    this._telegraphMax = 15;
  }

  /**
   * Update sentinel drone behavior.
   * @param {import('../level/TileMap.js').TileMap} tileMap
   * @param {{x:number,y:number,width:number,height:number}} player
   */
  update(tileMap, player) {
    this.frame++;

    // Handle hurt state
    if (this.state === 'HURT') {
      this._hurtTimer--;
      this.vy = Physics.applyGravity(this.vy);
      Collision.resolveWithTilemap(this, tileMap);
      if (this._hurtTimer <= 0) {
        this.state = 'PATROL';
      }
      return;
    }

    // Handle death state
    if (this.state === 'DEAD') {
      this._deathTimer--;
      if (this._deathTimer <= 0) {
        this.active = false;
      }
      return;
    }

    // Attack cooldown
    if (this._attackCooldown > 0) this._attackCooldown--;

    // Distance to player
    const dx = player.x + player.width / 2 - (this.x + this.width / 2);
    const dy = player.y + player.height / 2 - (this.y + this.height / 2);
    const dist = Math.sqrt(dx * dx + dy * dy);

    // State machine
    switch (this.state) {
      case 'PATROL':
        this.vx = this.facing * this.patrolSpeed;
        // Reverse at patrol bounds
        if (this.x <= this.patrolLeft) { this.facing = 1; this.vx = this.patrolSpeed; }
        if (this.x + this.width >= this.patrolRight) { this.facing = -1; this.vx = -this.patrolSpeed; }
        // Detect player
        if (dist < this.detectionRange && Math.abs(dy) < 80) {
          this.state = 'CHASE';
        }
        break;

      case 'CHASE':
        this.facing = dx > 0 ? 1 : -1;
        this.vx = this.facing * this.chaseSpeed;
        // Attack if close — start telegraph wind-up first
        if (dist < this.attackRange && this._attackCooldown <= 0 && this._telegraphTimer <= 0) {
          this._telegraphTimer = this._telegraphMax;
          this.vx = 0;
        }
        // Telegraph countdown → transition to attack
        if (this._telegraphTimer > 0) {
          this._telegraphTimer--;
          this.vx = 0;
          if (this._telegraphTimer <= 0) {
            this.state = 'ATTACK';
            this._attackDuration = 15;
            this._attackCooldown = 40;
          }
        }
        // Lose interest if far
        if (dist > this.detectionRange * 2) {
          this.state = 'PATROL';
        }
        break;

      case 'ATTACK':
        this._attackDuration--;
        this.vx = 0;
        if (this._attackDuration <= 0) {
          this.state = 'CHASE';
        }
        break;
    }

    // Apply gravity & collision
    this.vy = Physics.applyGravity(this.vy);
    const col = Collision.resolveWithTilemap(this, tileMap);

    // Don't walk off edges — reverse at ledges
    if (col.bottom && this.state === 'PATROL') {
      const ts = CONFIG.TILE_SIZE;
      const checkCol = this.facing > 0
        ? Math.floor((this.x + this.width + 2) / ts)
        : Math.floor((this.x - 2) / ts);
      const checkRow = Math.floor((this.y + this.height + 2) / ts);
      const tileBelow = tileMap.getTile(checkCol, checkRow);
      if (tileBelow === CONFIG.TILES.EMPTY) {
        this.facing *= -1;
        this.vx = this.facing * this.patrolSpeed;
      }
    }
  }

  /**
   * Check if this drone's attack hits the player.
   * @param {{x:number,y:number,width:number,height:number}} player
   * @returns {boolean}
   */
  isAttacking(player) {
    if (this.state !== 'ATTACK' || this._attackDuration < 5) return false;
    const hitX = this.facing > 0 ? this.x + this.width : this.x - this.attackRange;
    return Collision.aabb(
      hitX, this.y, this.attackRange, this.height,
      player.x, player.y, player.width, player.height
    );
  }

  /**
   * Render sentinel drone.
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
    SpriteRenderer.drawSentinelDrone(
      ctx, screenX, screenY,
      this.facing, this.state, this.frame,
      this.state === 'HURT', this._telegraphTimer
    );
    if (this._isCorpse) {
      ctx.globalAlpha = 1;
    } else {
      this.renderHealthBar(ctx, screenX, screenY);
    }
  }
}
