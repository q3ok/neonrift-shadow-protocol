/**
 * @fileoverview Level manager — load levels, track current, transitions, themes
 */

import { TileMap } from './TileMap.js';
import { LEVELS } from '../data/levels.js';

export class LevelManager {
  constructor() {
    /** @type {number} Current level index */
    this.currentLevelIndex = 0;
    /** @type {TileMap|null} Current tilemap */
    this.tileMap = null;
    /** @type {Object|null} Current level data */
    this.levelData = null;
  }

  /**
   * Load a level by index.
   * @param {number} index
   * @returns {Object} Level data with parsed tilemap
   */
  loadLevel(index) {
    if (index < 0 || index >= LEVELS.length) {
      index = 0;
    }
    this.currentLevelIndex = index;
    this.levelData = LEVELS[index];
    this.tileMap = new TileMap(this.levelData);
    return this.levelData;
  }

  /**
   * Go to the next level.
   * @returns {Object|null} Level data, or null if no more levels
   */
  nextLevel() {
    if (this.currentLevelIndex + 1 < LEVELS.length) {
      return this.loadLevel(this.currentLevelIndex + 1);
    }
    return null;
  }

  /**
   * Get the total number of levels.
   * @returns {number}
   */
  get totalLevels() {
    return LEVELS.length;
  }

  /**
   * Check if the current level is a boss level.
   * @returns {boolean}
   */
  get isBossLevel() {
    return !!(this.levelData && this.levelData.isBossLevel);
  }

  /**
   * Get the background theme for the current level.
   * @returns {string} 'undergrid', 'midwire', or 'spire'
   */
  get bgTheme() {
    if (!this.levelData) return 'undergrid';
    return this.levelData.bgTheme || 'undergrid';
  }

  /**
   * Get the act number for the current level.
   * @returns {number} 1, 2, or 3
   */
  get act() {
    if (!this.levelData) return 1;
    return this.levelData.act || 1;
  }

  /**
   * Get total number of data shards across all levels.
   * @returns {number}
   */
  get totalShardsInGame() {
    return LEVELS.reduce((sum, level) => sum + (level.shards ? level.shards.length : 0), 0);
  }
}
