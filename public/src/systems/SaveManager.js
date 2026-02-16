/**
 * @fileoverview Save system using localStorage — game saves, speedrun, leaderboard
 */

export class SaveManager {
  constructor() {
    this.SAVE_KEY = 'neonrift_save';
    this.SPEEDRUN_KEY = 'neonrift_speedrun';
    this.SPLITS_KEY = 'neonrift_splits';
  }

  // ─── Game save ────────────────────────────────────

  /**
   * Save game state.
   * @param {Object} data
   * @param {number} data.level
   * @param {number} data.score
   * @param {number} data.health
   * @param {number} data.shardsCollected
   * @param {number[]} data.collectedShardIds
   * @param {number} data.checkpointX
   * @param {number} data.checkpointY
   */
  save(data) {
    try {
      localStorage.setItem(this.SAVE_KEY, JSON.stringify({
        ...data,
        timestamp: Date.now(),
      }));
    } catch (e) {
      console.warn('Save failed:', e);
    }
  }

  /**
   * Load saved game state.
   * @returns {Object|null}
   */
  load() {
    try {
      const raw = localStorage.getItem(this.SAVE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      console.warn('Load failed:', e);
      return null;
    }
  }

  /**
   * Check if a save exists.
   * @returns {boolean}
   */
  hasSave() {
    return localStorage.getItem(this.SAVE_KEY) !== null;
  }

  /**
   * Clear save data.
   */
  clearSave() {
    localStorage.removeItem(this.SAVE_KEY);
  }

  // ─── Speedrun best times ──────────────────────────

  /**
   * Get best speedrun total time (seconds).
   * @returns {number|null}
   */
  getSpeedrunBest() {
    try {
      const raw = localStorage.getItem(this.SPEEDRUN_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) { return null; }
  }

  /**
   * Save a new speedrun best time if it's better.
   * @param {number} totalTime Seconds
   * @returns {boolean} true if new record
   */
  saveSpeedrunBest(totalTime) {
    try {
      const current = this.getSpeedrunBest();
      if (current === null || totalTime < current) {
        localStorage.setItem(this.SPEEDRUN_KEY, JSON.stringify(totalTime));
        return true;
      }
      return false;
    } catch (e) { return false; }
  }

  /**
   * Get best split times per level.
   * @returns {Object<number, number>|null} levelIndex → seconds
   */
  getBestSplits() {
    try {
      const raw = localStorage.getItem(this.SPLITS_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) { return null; }
  }

  /**
   * Save a level split time if it's better.
   * @param {number} levelIndex
   * @param {number} splitTime Seconds
   * @returns {boolean} true if new record
   */
  saveSplit(levelIndex, splitTime) {
    try {
      const splits = this.getBestSplits() || {};
      if (splits[levelIndex] == null || splitTime < splits[levelIndex]) {
        splits[levelIndex] = splitTime;
        localStorage.setItem(this.SPLITS_KEY, JSON.stringify(splits));
        return true;
      }
      return false;
    } catch (e) { return false; }
  }
}
