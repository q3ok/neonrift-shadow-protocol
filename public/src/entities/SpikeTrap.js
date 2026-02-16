/**
 * @fileoverview Spike trap — periodic spikes from floor
 * Supports locking open when a corpse falls on them,
 * damage-once-per-extension-cycle, and directional damage rules.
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
    /** @type {boolean} Locked open by a corpse */
    this._permanentlyOpen = false;
    /** @type {boolean} True for 2 frames after extending (rising damage window) */
    this._justExtended = false;
    /** @type {number} Counter for _justExtended frames */
    this._justExtendedTimer = 0;
    /** @type {Set<Object>} Entities already damaged in this extension cycle */
    this._damagedEntities = new Set();
    /** @type {boolean} Whether spikes were extended last frame */
    this._wasExtended = false;
    /** @type {number} Smooth extension progress 0.0 (retracted) to 1.0 (fully extended) */
    this._extensionProgress = 0;
  }

  /**
   * Update spike timer.
   */
  update() {
    this.frame++;
    this._wasExtended = this._extended;

    // If permanently open, stay extended, skip cycling
    if (this._permanentlyOpen) {
      this._extended = true;
      this._justExtended = false;
      this._justExtendedTimer = 0;
      return;
    }

    this._timer++;
    const period = this._extended ? this.onTime : this.offTime;
    if (this._timer >= period) {
      const wasExtendedBefore = this._extended;
      this._extended = !this._extended;
      this._timer = 0;

      // Just extended — rising spikes window
      if (this._extended && !wasExtendedBefore) {
        this._justExtended = true;
        this._justExtendedTimer = 2;
      }
      // Just retracted — clear damaged set
      if (!this._extended && wasExtendedBefore) {
        this._damagedEntities = new Set();
      }
    }

    // Decrement justExtended timer
    if (this._justExtendedTimer > 0) {
      this._justExtendedTimer--;
      if (this._justExtendedTimer <= 0) {
        this._justExtended = false;
      }
    }

    // Smooth extension animation (5 frames to fully extend/retract)
    const targetProgress = this._extended ? 1.0 : 0.0;
    if (this._extensionProgress < targetProgress) {
      this._extensionProgress = Math.min(targetProgress, this._extensionProgress + 0.2);
    } else if (this._extensionProgress > targetProgress) {
      this._extensionProgress = Math.max(targetProgress, this._extensionProgress - 0.2);
    }
  }

  /**
   * Lock spikes permanently open (corpse on spikes).
   */
  lockOpen() {
    this._permanentlyOpen = true;
    this._extended = true;
  }

  /**
   * AABB overlap check with an entity rect, slightly inset.
   * @param {{x:number,y:number,width:number,height:number}} entity
   * @returns {boolean}
   */
  _overlapsEntity(entity) {
    return Collision.aabb(
      this.x, this.y + 2, this.width, this.height - 4,
      entity.x, entity.y, entity.width, entity.height
    );
  }

  /**
   * Determine whether spike damage should apply based on directional rules:
   *  a) Entity is falling/landing onto extended spikes (vy > 0)
   *  b) Spikes extend while entity is standing on them (_justExtended)
   * Walking through already-extended spikes does NOT damage.
   * @param {{x:number,y:number,width:number,height:number,vy?:number}} entity
   * @returns {boolean}
   */
  _shouldDamage(entity) {
    // Case b: spikes just extended while entity overlapping
    if (this._justExtended) return true;
    // Case a: entity is falling onto spikes (vy > 0)
    if (entity.vy != null && entity.vy > 0) return true;
    return false;
  }

  /**
   * Check if spikes damage player.
   * @param {{x:number,y:number,width:number,height:number,vy?:number}} player
   * @returns {boolean}
   */
  damagesPlayer(player) {
    if (!this._extended) return false;
    if (!this._overlapsEntity(player)) return false;
    if (this._damagedEntities.has(player)) return false;
    if (!this._shouldDamage(player)) return false;
    this._damagedEntities.add(player);
    return true;
  }

  /**
   * Check if spikes damage a generic entity (enemy).
   * @param {{x:number,y:number,width:number,height:number,vy?:number}} entity
   * @returns {boolean}
   */
  damagesEntity(entity) {
    if (!this._extended) return false;
    if (!this._overlapsEntity(entity)) return false;
    if (this._damagedEntities.has(entity)) return false;
    if (!this._shouldDamage(entity)) return false;
    this._damagedEntities.add(entity);
    return true;
  }

  /**
   * Check if an entity overlaps the spike without damage rules (for corpse lock).
   * @param {{x:number,y:number,width:number,height:number}} entity
   * @returns {boolean}
   */
  overlapsExtended(entity) {
    if (!this._extended) return false;
    return this._overlapsEntity(entity);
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
      this._extended, this.frame,
      this._permanentlyOpen,
      this._extensionProgress
    );
  }
}
