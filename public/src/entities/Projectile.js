/**
 * @fileoverview Projectile — energy bolt fired by enemies
 */

import { CONFIG } from '../data/config.js';
import { Collision } from '../core/Collision.js';
import { SpriteRenderer } from '../rendering/SpriteRenderer.js';

export class Projectile {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} vx Velocity X
   * @param {number} vy Velocity Y
   * @param {number} [damage=1]
   */
  constructor(x, y, vx, vy, damage = 1) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.width = 12;
    this.height = 8;
    this.damage = damage;
    this.active = true;
    this.frame = 0;
    this._lifetime = 120;
  }

  /**
   * Update projectile position and lifetime.
   * @param {import('../level/TileMap.js').TileMap} tileMap
   */
  update(tileMap) {
    this.frame++;
    this.x += this.vx;
    this.y += this.vy;
    this._lifetime--;

    if (this._lifetime <= 0) {
      this.active = false;
      return;
    }

    // Wall collision
    const ts = CONFIG.TILE_SIZE;
    const col = Math.floor((this.x + this.width / 2) / ts);
    const row = Math.floor((this.y + this.height / 2) / ts);
    const tile = tileMap.getTile(col, row);
    if (tile === CONFIG.TILES.GROUND || tile === CONFIG.TILES.WALL) {
      this.active = false;
    }
  }

  /**
   * Check if projectile hits the player.
   * @param {{x:number,y:number,width:number,height:number}} player
   * @returns {boolean}
   */
  hitsPlayer(player) {
    if (!this.active) return false;
    return Collision.aabb(
      this.x, this.y, this.width, this.height,
      player.x, player.y, player.width, player.height
    );
  }

  /**
   * Render projectile.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} camX
   * @param {number} camY
   */
  render(ctx, camX, camY) {
    if (!this.active) return;
    SpriteRenderer.drawProjectile(
      ctx,
      Math.round(this.x - camX),
      Math.round(this.y - camY),
      this.vx,
      this.frame
    );
  }
}
