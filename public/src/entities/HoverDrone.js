/**
 * @fileoverview HoverDrone — flying ranged enemy, fires energy bolts
 */

import { Enemy } from './Enemy.js';
import { CONFIG } from '../data/config.js';
import { SpriteRenderer } from '../rendering/SpriteRenderer.js';

export class HoverDrone extends Enemy {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} patrolLeft
   * @param {number} patrolRight
   */
  constructor(x, y, patrolLeft, patrolRight) {
    super(x, y, 24, 20, 2);
    this.patrolLeft = patrolLeft;
    this.patrolRight = patrolRight;
    this.patrolSpeed = 1.0;
    this.detectionRange = 240;
    this._fireCooldown = 0;
    this._fireRate = 90;
    this._stunTimer = 0;
    this.damage = 1;
    this.scoreValue = 200;
    /** @type {number} Telegraph charge glow before firing */
    this._telegraphTimer = 0;
    this._telegraphMax = 10;
    /** @type {Array<{x:number,y:number,vx:number,vy:number}>} */
    this.pendingProjectiles = [];
    this._hoverY = y;
  }

  /**
   * Update hover drone behavior.
   * @param {import('../level/TileMap.js').TileMap} tileMap
   * @param {{x:number,y:number,width:number,height:number}} player
   */
  update(tileMap, player) {
    this.frame++;
    this.pendingProjectiles = [];

    // Hurt — stunned, dips slightly
    if (this.state === 'HURT') {
      this._hurtTimer--;
      this._stunTimer = 30;
      this.vy = Math.min(this.vy + 0.2, 2);
      this.y += this.vy;
      this.x += this.vx;
      this.vx *= 0.9;
      if (this._hurtTimer <= 0) {
        this.state = 'PATROL';
        this.vy = 0;
      }
      return;
    }

    // Death — falls down
    if (this.state === 'DEAD') {
      this._deathTimer--;
      this.vy = Math.min(this.vy + 0.6, 8);
      this.y += this.vy;
      if (this._deathTimer <= 0) {
        this.active = false;
      }
      return;
    }

    // Stun recovery
    if (this._stunTimer > 0) {
      this._stunTimer--;
      this.y += (this._hoverY - this.y) * 0.05;
      return;
    }

    if (this._fireCooldown > 0) this._fireCooldown--;

    // Distance to player
    const dx = player.x + player.width / 2 - (this.x + this.width / 2);
    const dy = player.y + player.height / 2 - (this.y + this.height / 2);
    const dist = Math.sqrt(dx * dx + dy * dy);

    // Hover bob
    this.y = this._hoverY + Math.sin(this.frame * 0.05) * 4;

    switch (this.state) {
      case 'PATROL':
        this.vx = this.facing * this.patrolSpeed;
        this.x += this.vx;
        if (this.x <= this.patrolLeft) { this.facing = 1; }
        if (this.x + this.width >= this.patrolRight) { this.facing = -1; }
        if (dist < this.detectionRange) {
          this.state = 'ALERT';
        }
        break;

      case 'ALERT':
        this.facing = dx > 0 ? 1 : -1;
        this.vx = 0;
        // Start telegraph before firing
        if (dist < this.detectionRange && this._fireCooldown <= 0 && this._telegraphTimer <= 0) {
          this._telegraphTimer = this._telegraphMax;
        }
        if (this._telegraphTimer > 0) {
          this._telegraphTimer--;
          if (this._telegraphTimer <= 0) {
            this.state = 'ATTACK';
            this._fireCooldown = this._fireRate;
            const angle = Math.atan2(dy, dx);
            this.pendingProjectiles.push({
              x: this.x + this.width / 2,
              y: this.y + this.height,
              vx: Math.cos(angle) * 4,
              vy: Math.sin(angle) * 4,
            });
          }
        }
        if (dist > this.detectionRange * 2) {
          this.state = 'PATROL';
        }
        break;

      case 'ATTACK':
        this.state = 'ALERT';
        break;
    }
  }

  /**
   * Render hover drone.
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
    SpriteRenderer.drawHoverDrone(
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
