/**
 * @fileoverview Laser trap — toggles on/off, damages player on contact
 */

import { Trap } from './Trap.js';
import { Collision } from '../core/Collision.js';
import { SpriteRenderer } from '../rendering/SpriteRenderer.js';

export class LaserTrap extends Trap {
  /**
   * @param {number} x1 Start X (pixels)
   * @param {number} y1 Start Y (pixels)
   * @param {number} x2 End X (pixels)
   * @param {number} y2 End Y (pixels)
   * @param {number} [onTime=60] Frames laser is on
   * @param {number} [offTime=60] Frames laser is off
   */
  constructor(x1, y1, x2, y2, onTime = 60, offTime = 60) {
    // Calculate bounding box
    const minX = Math.min(x1, x2);
    const minY = Math.min(y1, y2);
    const w = Math.max(Math.abs(x2 - x1), 2);
    const h = Math.max(Math.abs(y2 - y1), 2);
    super(minX, minY, w, h, 1);

    this.x1 = x1;
    this.y1 = y1;
    this.x2 = x2;
    this.y2 = y2;
    this.onTime = onTime;
    this.offTime = offTime;
    this._timer = 0;
    this._isOn = true;
    /** @type {number} Flicker frames remaining on toggle (0 = no flicker) */
    this._flickerTimer = 0;
    /** @type {number} Flicker alpha modulation (0-1) */
    this._flickerAlpha = 1.0;
    /** @type {number} Beam width pulse phase */
    this._beamPulse = 0;
  }

  /**
   * Update laser toggle.
   */
  update() {
    this.frame++;
    this._timer++;
    this._beamPulse = Math.sin(this.frame * 0.15) * 0.3;
    const period = this._isOn ? this.onTime : this.offTime;
    if (this._timer >= period) {
      this._isOn = !this._isOn;
      this._timer = 0;
      this._flickerTimer = 9; // 3-frame rapid flicker cycle (3 on/off pairs)
    }
    // Flicker animation on toggle
    if (this._flickerTimer > 0) {
      this._flickerTimer--;
      this._flickerAlpha = (this._flickerTimer % 3 < 2) ? 1.0 : 0.2;
    } else {
      this._flickerAlpha = 1.0;
    }
  }

  /**
   * Check if laser damages player.
   * @param {{x:number,y:number,width:number,height:number}} player
   * @returns {boolean}
   */
  damagesPlayer(player) {
    if (!this._isOn) return false;
    return Collision.aabb(
      this.x, this.y, this.width, this.height,
      player.x, player.y, player.width, player.height
    );
  }

  /**
   * Check if laser damages a generic entity (enemy).
   * @param {{x:number,y:number,width:number,height:number}} entity
   * @returns {boolean}
   */
  damagesEntity(entity) {
    if (!this._isOn) return false;
    return Collision.aabb(
      this.x, this.y, this.width, this.height,
      entity.x, entity.y, entity.width, entity.height
    );
  }

  /**
   * Render laser.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} camX
   * @param {number} camY
   */
  render(ctx, camX, camY) {
    SpriteRenderer.drawLaser(
      ctx,
      this.x1 - camX, this.y1 - camY,
      this.x2 - camX, this.y2 - camY,
      this._isOn, this.frame,
      this._flickerAlpha, this._beamPulse
    );
  }
}
