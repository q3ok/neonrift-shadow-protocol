/**
 * @fileoverview Life Shard collectible — magenta diamond with heart center
 * Collecting 5 Life Shards increases the player's maximum health by 1.
 */

import { CONFIG } from '../data/config.js';
import { Collision } from '../core/Collision.js';
import { SpriteRenderer } from '../rendering/SpriteRenderer.js';

export class LifeShard {
  /**
   * @param {number} x
   * @param {number} y
   * @param {string} id Globally unique ID (e.g., 'ls_2_1')
   */
  constructor(x, y, id) {
    this.x = x;
    this.y = y;
    this.width = 16;
    this.height = 16;
    this.id = id;
    this.collected = false;
    this.frame = 0;
    this.scoreValue = CONFIG.LIFE_SHARD.SCORE_VALUE;
  }

  /**
   * Update shard animation.
   */
  update() {
    this.frame++;
  }

  /**
   * Check if player collects this shard.
   * @param {{x:number,y:number,width:number,height:number}} player
   * @returns {boolean}
   */
  checkCollect(player) {
    if (this.collected) return false;
    if (Collision.aabb(
      this.x, this.y, this.width, this.height,
      player.x, player.y, player.width, player.height
    )) {
      this.collected = true;
      return true;
    }
    return false;
  }

  /**
   * Render life shard.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} camX
   * @param {number} camY
   */
  render(ctx, camX, camY) {
    if (this.collected) return;
    SpriteRenderer.drawLifeShard(
      ctx,
      Math.round(this.x - camX),
      Math.round(this.y - camY),
      this.frame
    );
  }
}
