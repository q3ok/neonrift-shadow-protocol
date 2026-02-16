/**
 * @fileoverview Data Shard collectible — glowing cyan diamond
 */

import { CONFIG } from '../data/config.js';
import { Collision } from '../core/Collision.js';
import { SpriteRenderer } from '../rendering/SpriteRenderer.js';

export class DataShard {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} [id=0]
   */
  constructor(x, y, id = 0) {
    this.x = x;
    this.y = y;
    this.width = 16;
    this.height = 16;
    this.id = id;
    this.collected = false;
    this.frame = 0;
    this.scoreValue = 50;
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
   * Render shard.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} camX
   * @param {number} camY
   */
  render(ctx, camX, camY) {
    if (this.collected) return;
    SpriteRenderer.drawDataShard(
      ctx,
      Math.round(this.x - camX),
      Math.round(this.y - camY),
      this.frame
    );
  }
}
