/**
 * @fileoverview Procedural asset manager — all graphics drawn via Canvas 2D primitives
 */

export class AssetManager {
  constructor() {
    /** @type {Map<string, any>} Cached procedural data */
    this.cache = new Map();
  }

  /**
   * No external assets to load. All assets are procedural.
   * @returns {Promise<void>}
   */
  async loadAll() {
    // All graphics generated procedurally at render time
    return Promise.resolve();
  }

  /**
   * Store arbitrary data in cache.
   * @param {string} key
   * @param {*} value
   */
  set(key, value) {
    this.cache.set(key, value);
  }

  /**
   * Get cached data.
   * @param {string} key
   * @returns {*}
   */
  get(key) {
    return this.cache.get(key);
  }
}
