/**
 * @fileoverview Camera system with follow, smoothing, bounds clamping, and shake
 */

import { CONFIG } from '../data/config.js';

export class Camera {
  constructor() {
    /** @type {number} Camera X position (top-left) */
    this.x = 0;
    /** @type {number} Camera Y position (top-left) */
    this.y = 0;
    /** @type {number} Smoothing factor (0-1, lower = smoother) */
    this.smoothing = 0.1;
    /** @type {number} Shake intensity */
    this._shakeIntensity = 0;
    /** @type {number} Shake duration remaining */
    this._shakeDuration = 0;
    /** @type {number} Shake offset X */
    this.shakeX = 0;
    /** @type {number} Shake offset Y */
    this.shakeY = 0;
    /** @type {{x:number,y:number,w:number,h:number}|null} Level bounds */
    this.bounds = null;
  }

  /**
   * Set the level bounds for camera clamping.
   * @param {number} w Level width in pixels
   * @param {number} h Level height in pixels
   */
  setBounds(w, h) {
    this.bounds = { x: 0, y: 0, w, h };
  }

  /**
   * Follow a target with lerp smoothing.
   * @param {number} targetX Target center X
   * @param {number} targetY Target center Y
   */
  follow(targetX, targetY) {
    const desiredX = targetX - CONFIG.WIDTH / 2;
    const desiredY = targetY - CONFIG.HEIGHT / 2;

    this.x += (desiredX - this.x) * this.smoothing;
    this.y += (desiredY - this.y) * this.smoothing;

    // Clamp to bounds
    if (this.bounds) {
      const maxX = Math.max(0, this.bounds.w - CONFIG.WIDTH);
      const maxY = Math.max(0, this.bounds.h - CONFIG.HEIGHT);
      this.x = Math.max(0, Math.min(this.x, maxX));
      this.y = Math.max(0, Math.min(this.y, maxY));
    }
  }

  /**
   * Trigger camera shake.
   * @param {number} intensity Shake intensity in pixels
   * @param {number} duration Duration in frames
   */
  shake(intensity, duration) {
    this._shakeIntensity = intensity;
    this._shakeDuration = duration;
  }

  /**
   * Update shake effect.
   */
  update() {
    if (this._shakeDuration > 0) {
      this._shakeDuration--;
      this.shakeX = (Math.random() - 0.5) * 2 * this._shakeIntensity;
      this.shakeY = (Math.random() - 0.5) * 2 * this._shakeIntensity;
      this._shakeIntensity *= 0.9;
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
    }
  }

  /**
   * Get the final X position including shake.
   * @returns {number}
   */
  get finalX() {
    return Math.round(this.x + this.shakeX);
  }

  /**
   * Get the final Y position including shake.
   * @returns {number}
   */
  get finalY() {
    return Math.round(this.y + this.shakeY);
  }
}
