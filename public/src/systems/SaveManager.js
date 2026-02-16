/**
 * @fileoverview Save system using localStorage — multi-slot saves, speedrun, leaderboard
 */

export class SaveManager {
  constructor() {
    /** @type {string} Key for 3-slot save array */
    this.SAVES_KEY = 'neonrift_saves';
    /** @type {string} Legacy single-save key (for migration) */
    this.LEGACY_SAVE_KEY = 'neonrift_save';
    this.SPEEDRUN_KEY = 'neonrift_speedrun';
    this.SPLITS_KEY = 'neonrift_splits';

    /** @type {number} Number of save slots */
    this.SLOT_COUNT = 3;

    // Migrate old save format on construction
    this._migrateOldSave();
  }

  // ─── Migration ────────────────────────────────────

  /**
   * Migrate old single-save format to slot 0.
   * Only runs if legacy key exists and no slot data exists.
   */
  _migrateOldSave() {
    try {
      const legacyRaw = localStorage.getItem(this.LEGACY_SAVE_KEY);
      if (!legacyRaw) return;

      const existingSlots = localStorage.getItem(this.SAVES_KEY);
      if (existingSlots) return; // Already migrated

      const legacyData = JSON.parse(legacyRaw);
      const slot0 = {
        level: legacyData.level || 0,
        score: legacyData.score || 0,
        health: legacyData.health || 5,
        maxHealth: legacyData.maxHealth || 5,
        shardsCollected: legacyData.shardsCollected || 0,
        collectedShardIds: legacyData.collectedShardIds || [],
        lifeShardsCollected: legacyData.lifeShardsCollected || 0,
        collectedLifeShardIds: legacyData.collectedLifeShardIds || [],
        checkpointX: legacyData.checkpointX || 0,
        checkpointY: legacyData.checkpointY || 0,
        difficulty: legacyData.difficulty || 'OPERATIVE',
        playTime: legacyData.playTime || 0,
        timestamp: legacyData.timestamp || Date.now(),
        isEmpty: false,
      };

      const slots = [slot0, { isEmpty: true }, { isEmpty: true }];
      localStorage.setItem(this.SAVES_KEY, JSON.stringify(slots));
      localStorage.removeItem(this.LEGACY_SAVE_KEY);
      console.warn('SaveManager: migrated legacy save to slot 0');
    } catch (e) {
      console.warn('SaveManager: migration failed:', e);
    }
  }

  // ─── Multi-slot game saves ────────────────────────

  /**
   * Get all 3 save slots.
   * @returns {Array<Object>} Array of 3 slot objects
   */
  getSlots() {
    try {
      const raw = localStorage.getItem(this.SAVES_KEY);
      if (!raw) {
        return [{ isEmpty: true }, { isEmpty: true }, { isEmpty: true }];
      }
      const slots = JSON.parse(raw);
      // Ensure we always have exactly 3 slots
      while (slots.length < this.SLOT_COUNT) {
        slots.push({ isEmpty: true });
      }
      return slots;
    } catch (e) {
      console.warn('SaveManager: getSlots failed:', e);
      return [{ isEmpty: true }, { isEmpty: true }, { isEmpty: true }];
    }
  }

  /**
   * Get a specific save slot.
   * @param {number} slotIndex 0-2
   * @returns {Object|null} Slot data or null if empty/invalid
   */
  getSlot(slotIndex) {
    if (slotIndex < 0 || slotIndex >= this.SLOT_COUNT) return null;
    const slots = this.getSlots();
    const slot = slots[slotIndex];
    if (!slot || slot.isEmpty) return null;
    return slot;
  }

  /**
   * Save game state to a specific slot.
   * @param {number} slotIndex 0-2
   * @param {Object} data Save data
   */
  save(slotIndex, data) {
    try {
      const slots = this.getSlots();
      slots[slotIndex] = {
        level: data.level || 0,
        score: data.score || 0,
        health: data.health || 5,
        maxHealth: data.maxHealth || 5,
        shardsCollected: data.shardsCollected || 0,
        collectedShardIds: data.collectedShardIds || [],
        lifeShardsCollected: data.lifeShardsCollected || 0,
        collectedLifeShardIds: data.collectedLifeShardIds || [],
        checkpointX: data.checkpointX || 0,
        checkpointY: data.checkpointY || 0,
        difficulty: data.difficulty || 'OPERATIVE',
        playTime: data.playTime || 0,
        timestamp: Date.now(),
        isEmpty: false,
      };
      localStorage.setItem(this.SAVES_KEY, JSON.stringify(slots));
    } catch (e) {
      console.warn('SaveManager: save failed:', e);
    }
  }

  /**
   * Load save data from a specific slot with schema validation.
   * @param {number} slotIndex 0-2
   * @returns {Object|null} Save data or null if empty/invalid
   */
  load(slotIndex) {
    const slot = this.getSlot(slotIndex);
    if (!slot) return null;
    if (!this._validateSlotData(slot)) {
      console.warn(`SaveManager: slot ${slotIndex} failed validation, returning null`);
      return null;
    }
    return slot;
  }

  /**
   * Validate save slot data schema.
   * @param {Object} data
   * @returns {boolean} true if valid
   */
  _validateSlotData(data) {
    if (data === null || typeof data !== 'object') return false;

    // Numeric fields: must be finite numbers, non-negative where appropriate
    const nonNegativeNumbers = ['level', 'score', 'health', 'maxHealth', 'shardsCollected', 'lifeShardsCollected', 'checkpointX', 'checkpointY', 'playTime', 'timestamp'];
    for (const key of nonNegativeNumbers) {
      if (key in data) {
        if (typeof data[key] !== 'number' || !Number.isFinite(data[key]) || data[key] < 0) {
          return false;
        }
      }
    }

    // Arrays must be arrays
    const arrayFields = ['collectedShardIds', 'collectedLifeShardIds'];
    for (const key of arrayFields) {
      if (key in data && !Array.isArray(data[key])) {
        return false;
      }
    }

    // Difficulty must be a valid string
    if ('difficulty' in data) {
      if (typeof data.difficulty !== 'string') return false;
      const validDifficulties = ['CIVILIAN', 'OPERATIVE', 'AGENT', 'SHADOW_PROTOCOL'];
      if (!validDifficulties.includes(data.difficulty)) return false;
    }

    return true;
  }

  /**
   * Check if any save exists across all slots.
   * @returns {boolean}
   */
  hasSave() {
    const slots = this.getSlots();
    return slots.some(s => !s.isEmpty);
  }

  /**
   * Check if a specific slot has a save.
   * @param {number} slotIndex 0-2
   * @returns {boolean}
   */
  hasSlotSave(slotIndex) {
    const slot = this.getSlot(slotIndex);
    return slot !== null;
  }

  /**
   * Delete a specific save slot.
   * @param {number} slotIndex 0-2
   */
  deleteSlot(slotIndex) {
    try {
      const slots = this.getSlots();
      slots[slotIndex] = { isEmpty: true };
      localStorage.setItem(this.SAVES_KEY, JSON.stringify(slots));
    } catch (e) {
      console.warn('SaveManager: deleteSlot failed:', e);
    }
  }

  /**
   * Clear all save data.
   */
  clearSave() {
    try {
      localStorage.removeItem(this.SAVES_KEY);
    } catch (e) {
      console.warn('SaveManager: clearSave failed:', e);
    }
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
