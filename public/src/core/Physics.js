/**
 * @fileoverview Physics system — gravity, velocity, friction, terminal velocity
 */

import { CONFIG } from '../data/config.js';

export class Physics {
  /**
   * Apply gravity to a velocity.
   * @param {number} vy Current vertical velocity
   * @returns {number} Updated vertical velocity
   */
  static applyGravity(vy) {
    return Math.min(vy + CONFIG.GRAVITY, CONFIG.TERMINAL_VELOCITY);
  }

  /**
   * Apply horizontal friction.
   * @param {number} vx Current horizontal velocity
   * @returns {number} Updated horizontal velocity
   */
  static applyFriction(vx) {
    const result = vx * CONFIG.FRICTION;
    return Math.abs(result) < 0.1 ? 0 : result;
  }

  /**
   * Move entity with velocity, return new position.
   * @param {number} x
   * @param {number} y
   * @param {number} vx
   * @param {number} vy
   * @returns {{x: number, y: number}}
   */
  static move(x, y, vx, vy) {
    return { x: x + vx, y: y + vy };
  }
}
