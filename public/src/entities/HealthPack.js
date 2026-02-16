/**
 * @fileoverview Health Pack collectible — restores 1 health segment
 */

import { CONFIG } from '../data/config.js';
import { Collision } from '../core/Collision.js';
import { SpriteRenderer } from '../rendering/SpriteRenderer.js';

export class HealthPack {
  /**
   * @param {number} x
   * @param {number} y
   */
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 16;
    this.height = 16;
    this.collected = false;
    this.frame = 0;
  }

  /**
   * Update animation.
   */
  update() {
    this.frame++;
  }

  /**
   * Check if player collects this health pack.
   * @param {import('./Player.js').Player} player
   * @returns {boolean}
   */
  checkCollect(player) {
    if (this.collected) return false;
    if (player.health >= player.maxHealth) return false;
    if (Collision.aabb(
      this.x, this.y, this.width, this.height,
      player.x, player.y, player.width, player.height
    )) {
      this.collected = true;
      player.heal(1);
      return true;
    }
    return false;
  }

  /**
   * Render health pack.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} camX
   * @param {number} camY
   */
  render(ctx, camX, camY) {
    if (this.collected) return;
    SpriteRenderer.drawHealthPack(
      ctx,
      Math.round(this.x - camX),
      Math.round(this.y - camY),
      this.frame
    );
  }
}
