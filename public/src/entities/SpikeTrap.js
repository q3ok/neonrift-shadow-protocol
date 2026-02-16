/**
 * @fileoverview Spike trap — periodic spikes from floor
 */

import { Trap } from './Trap.js';
import { Collision } from '../core/Collision.js';
import { SpriteRenderer } from '../rendering/SpriteRenderer.js';
import { CONFIG } from '../data/config.js';

export class SpikeTrap extends Trap {
  /**
   * @param {number} x Tile X in pixels
   * @param {number} y Tile Y in pixels
   * @param {number} [onTime=45] Frames spikes are extended
   * @param {number} [offTime=60] Frames spikes are retracted
   */
  constructor(x, y, onTime = 45, offTime = 60) {
    super(x, y, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE, 1);
    this.onTime = onTime;
    this.offTime = offTime;
    this._timer = 0;
    this._extended = false;
  }

  /**
   * Update spike timer.
   */
  update() {
    this.frame++;
    this._timer++;
    const period = this._extended ? this.onTime : this.offTime;
    if (this._timer >= period) {
      this._extended = !this._extended;
      this._timer = 0;
    }
  }

  /**
   * Check if spikes damage player.
   * @param {{x:number,y:number,width:number,height:number}} player
   * @returns {boolean}
   */
  damagesPlayer(player) {
    if (!this._extended) return false;
    return Collision.aabb(
      this.x, this.y + 2, this.width, this.height - 4,
      player.x, player.y, player.width, player.height
    );
  }

  /**
   * Render spike trap.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} camX
   * @param {number} camY
   */
  render(ctx, camX, camY) {
    SpriteRenderer.drawSpikes(
      ctx,
      Math.round(this.x - camX),
      Math.round(this.y - camY),
      this._extended, this.frame
    );
  }
}
