/**
 * @fileoverview Replay recording, ghost playback, and replay export/import with security validation.
 * Records player positions per level during speedrun for ghost overlay rendering.
 * Supports secure export/import via clipboard with HMAC-SHA256 checksums.
 */

/** @type {string} Replay format identifier */
const REPLAY_FORMAT = 'neonrift-replay-v1';

/** @type {number} Maximum size for imported replay JSON string (2 MB) */
const MAX_IMPORT_SIZE = 2 * 1024 * 1024;

/** @type {number} Maximum position entries per level */
const MAX_POSITIONS_PER_LEVEL = 50000;

/** @type {number} Maximum number of levels in a replay */
const MAX_LEVELS = 12;

/** @type {number} Record position every N frames */
const SAMPLE_INTERVAL = 3;

/** @type {string} HMAC salt (integrity check, not secret) */
const HMAC_SALT = 'neonrift-shadow-protocol-2026';

/**
 * State character mapping for compact ghost data.
 * @type {Object<string, string>}
 */
const STATE_CHAR = {
  IDLE: 'I',
  RUN: 'R',
  JUMP: 'J',
  FALL: 'F',
  WALL_SLIDE: 'W',
  CLIMB: 'C',
  LEDGE_GRAB: 'L',
  ATTACK_LIGHT: 'a',
  ATTACK_HEAVY: 'A',
  BLOCK: 'B',
  PARRY: 'P',
  DODGE: 'D',
  HURT: 'H',
  DEAD: 'X',
};

/**
 * Reverse mapping: char → state name (for rendering).
 * @type {Object<string, string>}
 */
const CHAR_STATE = {};
for (const [k, v] of Object.entries(STATE_CHAR)) {
  CHAR_STATE[v] = k;
}

/**
 * Valid state characters for validation.
 * @type {Set<string>}
 */
const VALID_STATE_CHARS = new Set(Object.values(STATE_CHAR));

export class ReplayManager {
  constructor() {
    // ─── Recording state ─────────────────────────────
    /** @type {boolean} Whether currently recording */
    this._recording = false;
    /** @type {number} Current recording level index */
    this._recordingLevel = -1;
    /** @type {number} Frame counter within current level recording */
    this._recordingFrame = 0;
    /** @type {Array<{f:number, x:number, y:number, s:string, d:number}>} Position samples for current level */
    this._currentPositions = [];
    /** @type {number} Level start time (performance.now) */
    this._levelStartTime = 0;

    // ─── Full run recording ──────────────────────────
    /** @type {Array<{index:number, positions:Array, duration:number}>} Completed level replays */
    this._levelReplays = [];
    /** @type {number} Total run start time */
    this._runStartTime = 0;

    // ─── Ghost playback state ────────────────────────
    /** @type {Object|null} Loaded ghost data (full replay) */
    this._ghostData = null;
    /** @type {boolean} Ghost display enabled */
    this._ghostEnabled = true;
    /** @type {number} Current ghost frame counter for current level */
    this._ghostFrame = 0;
    /** @type {Array|null} Ghost positions for current level */
    this._ghostLevelPositions = null;

    // ─── Best run ghost (from localStorage) ──────────
    /** @type {Object|null} Best run ghost data */
    this._bestGhostData = null;

    // ─── Export feedback ─────────────────────────────
    /** @type {string|null} Feedback message for UI */
    this.feedbackMessage = null;
    /** @type {string} Feedback color */
    this.feedbackColor = '#33ff66';
    /** @type {number} Feedback timer (frames) */
    this.feedbackTimer = 0;
  }

  // ═══════════════════════════════════════════════════
  // RECORDING
  // ═══════════════════════════════════════════════════

  /**
   * Begin recording for a new speedrun.
   */
  startRun() {
    this._levelReplays = [];
    this._runStartTime = performance.now();
  }

  /**
   * Begin recording for a level.
   * @param {number} levelIndex
   */
  startRecording(levelIndex) {
    this._recording = true;
    this._recordingLevel = levelIndex;
    this._recordingFrame = 0;
    this._currentPositions = [];
    this._levelStartTime = performance.now();
  }

  /**
   * Record a frame of player data. Call every update tick during speedrun.
   * Only stores position every SAMPLE_INTERVAL frames for compactness.
   * @param {import('../entities/Player.js').Player} player
   */
  recordFrame(player) {
    if (!this._recording) return;

    if (this._recordingFrame % SAMPLE_INTERVAL === 0) {
      const stateChar = STATE_CHAR[player.state] || 'I';
      this._currentPositions.push({
        f: this._recordingFrame,
        x: Math.round(player.x),
        y: Math.round(player.y),
        s: stateChar,
        d: player.facing >= 0 ? 1 : 0,
      });
    }

    this._recordingFrame++;
  }

  /**
   * Finalize recording for the current level.
   * @returns {Object} Level replay data
   */
  endRecording() {
    if (!this._recording) return null;

    const duration = (performance.now() - this._levelStartTime) / 1000;
    const levelReplay = {
      index: this._recordingLevel,
      positions: this._currentPositions,
      duration,
    };

    this._levelReplays.push(levelReplay);
    this._recording = false;
    this._currentPositions = [];
    return levelReplay;
  }

  /**
   * Get the full run replay data.
   * @returns {Object}
   */
  getFullReplay() {
    const totalTime = (performance.now() - this._runStartTime) / 1000;
    return {
      format: REPLAY_FORMAT,
      version: 1,
      timestamp: new Date().toISOString(),
      totalTime,
      levels: this._levelReplays.map(lr => ({
        index: lr.index,
        positions: lr.positions,
        duration: lr.duration,
      })),
    };
  }

  // ═══════════════════════════════════════════════════
  // GHOST PLAYBACK
  // ═══════════════════════════════════════════════════

  /**
   * Load ghost data for playback (from best run or imported replay).
   * @param {Object} replayData Validated replay data
   */
  loadGhost(replayData) {
    this._ghostData = replayData;
  }

  /**
   * Set the best ghost data (loaded from localStorage).
   * @param {Object|null} data
   */
  setBestGhost(data) {
    this._bestGhostData = data;
    if (!this._ghostData) {
      this._ghostData = data;
    }
  }

  /**
   * Start ghost playback for a specific level.
   * @param {number} levelIndex
   */
  startGhostForLevel(levelIndex) {
    this._ghostFrame = 0;
    this._ghostLevelPositions = null;

    if (!this._ghostData || !this._ghostData.levels) return;

    const levelData = this._ghostData.levels.find(l => l.index === levelIndex);
    if (levelData && levelData.positions) {
      this._ghostLevelPositions = levelData.positions;
    }
  }

  /**
   * Advance ghost by one frame. Call every update tick.
   */
  advanceGhost() {
    this._ghostFrame++;
  }

  /**
   * Get interpolated ghost position for current frame.
   * @returns {{x:number, y:number, state:string, facingRight:boolean}|null}
   */
  getGhostPosition() {
    if (!this._ghostEnabled || !this._ghostLevelPositions || this._ghostLevelPositions.length === 0) {
      return null;
    }

    const positions = this._ghostLevelPositions;
    const frame = this._ghostFrame;

    // Find surrounding sample points
    let lo = 0;
    let hi = positions.length - 1;

    // Binary search for closest frame
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (positions[mid].f <= frame) {
        lo = mid;
      } else {
        hi = mid;
      }
    }

    const a = positions[lo];
    const b = positions[hi];

    // Past the end of ghost data
    if (frame >= b.f && hi === positions.length - 1) {
      return {
        x: b.x,
        y: b.y,
        state: CHAR_STATE[b.s] || 'IDLE',
        facingRight: b.d === 1,
      };
    }

    // Before start
    if (frame <= a.f) {
      return {
        x: a.x,
        y: a.y,
        state: CHAR_STATE[a.s] || 'IDLE',
        facingRight: a.d === 1,
      };
    }

    // Interpolate between a and b
    const range = b.f - a.f;
    const t = range > 0 ? (frame - a.f) / range : 0;
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      state: CHAR_STATE[a.s] || 'IDLE',
      facingRight: a.d === 1,
    };
  }

  /**
   * Get ghost level duration for delta time calculations.
   * @param {number} levelIndex
   * @returns {number|null} Duration in seconds, or null if no ghost data
   */
  getGhostLevelDuration(levelIndex) {
    if (!this._ghostData || !this._ghostData.levels) return null;
    const level = this._ghostData.levels.find(l => l.index === levelIndex);
    return level ? level.duration : null;
  }

  /**
   * Get total ghost time up to (and including) a given level index.
   * @param {number} upToLevel
   * @returns {number|null}
   */
  getGhostTotalTime(upToLevel) {
    if (!this._ghostData || !this._ghostData.levels) return null;
    let total = 0;
    for (const lv of this._ghostData.levels) {
      if (lv.index <= upToLevel) {
        total += lv.duration;
      }
    }
    return total > 0 ? total : null;
  }

  /**
   * Check if ghost data is available.
   * @returns {boolean}
   */
  hasGhost() {
    return this._ghostData !== null && this._ghostData.levels && this._ghostData.levels.length > 0;
  }

  /**
   * Toggle ghost visibility.
   */
  toggleGhost() {
    this._ghostEnabled = !this._ghostEnabled;
  }

  /**
   * @returns {boolean} Whether ghost is enabled
   */
  get ghostEnabled() {
    return this._ghostEnabled;
  }

  // ═══════════════════════════════════════════════════
  // EXPORT / IMPORT (with security)
  // ═══════════════════════════════════════════════════

  /**
   * Export current run replay as JSON string (with checksum).
   * @returns {Promise<string>} JSON string
   */
  async exportReplay() {
    const replay = this.getFullReplay();
    const checksum = await this._computeChecksum(replay.levels);
    replay.checksum = checksum;
    return JSON.stringify(replay);
  }

  /**
   * Export replay to clipboard.
   * Sets feedbackMessage for UI display.
   */
  async exportToClipboard() {
    try {
      const json = await this.exportReplay();
      if (json.length > MAX_IMPORT_SIZE) {
        this._setFeedback('REPLAY TOO LARGE', '#ff3333');
        return;
      }
      await navigator.clipboard.writeText(json);
      this._setFeedback('REPLAY COPIED TO CLIPBOARD!', '#33ff66');
    } catch (e) {
      console.warn('ReplayManager: clipboard export failed:', e);
      this._setFeedback('CLIPBOARD ACCESS DENIED', '#ff3333');
    }
  }

  /**
   * Import replay from clipboard. Validates and loads as ghost.
   * Sets feedbackMessage for UI display.
   * @returns {Promise<boolean>} true if successfully imported
   */
  async importFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      return await this.importReplay(text);
    } catch (e) {
      console.warn('ReplayManager: clipboard import failed:', e);
      this._setFeedback('CLIPBOARD ACCESS DENIED', '#ff3333');
      return false;
    }
  }

  /**
   * Import and validate a replay JSON string.
   * @param {string} jsonString
   * @returns {Promise<boolean>} true if valid and loaded
   */
  async importReplay(jsonString) {
    // ── Size check ──
    if (typeof jsonString !== 'string' || jsonString.length > MAX_IMPORT_SIZE) {
      this._setFeedback('INVALID REPLAY DATA', '#ff3333');
      return false;
    }

    // ── Parse ──
    let raw;
    try {
      raw = JSON.parse(jsonString);
    } catch (e) {
      this._setFeedback('INVALID REPLAY DATA', '#ff3333');
      return false;
    }

    // ── Validate ──
    const validation = this._validateReplay(raw);
    if (!validation.valid) {
      console.warn('ReplayManager: validation failed:', validation.error);
      this._setFeedback('INVALID REPLAY DATA', '#ff3333');
      return false;
    }

    // ── Verify checksum ──
    const checksumValid = await this._verifyChecksum(raw);
    if (!checksumValid) {
      console.warn('ReplayManager: checksum mismatch');
      this._setFeedback('INVALID REPLAY DATA', '#ff3333');
      return false;
    }

    // ── Extract clean data (prevent prototype pollution) ──
    const cleanReplay = this._extractCleanData(raw);
    this._ghostData = cleanReplay;

    const levelCount = cleanReplay.levels.length;
    const totalStr = cleanReplay.totalTime.toFixed(1);
    this._setFeedback(`GHOST LOADED — ${levelCount} LEVELS, ${totalStr}s`, '#33ff66');
    return true;
  }

  /**
   * Validate replay data structure. Strict schema — reject unknown fields.
   * @param {Object} data Parsed JSON data
   * @returns {{valid: boolean, error: string}}
   */
  _validateReplay(data) {
    if (data === null || typeof data !== 'object' || Array.isArray(data)) {
      return { valid: false, error: 'Not an object' };
    }

    // Check required fields
    const allowedTopKeys = new Set(['format', 'version', 'timestamp', 'totalTime', 'levels', 'checksum']);
    for (const key of Object.keys(data)) {
      if (!allowedTopKeys.has(key)) {
        return { valid: false, error: `Unknown key: ${key}` };
      }
    }

    if (data.format !== REPLAY_FORMAT) {
      return { valid: false, error: `Bad format: ${data.format}` };
    }
    if (data.version !== 1) {
      return { valid: false, error: `Bad version: ${data.version}` };
    }
    if (typeof data.timestamp !== 'string' || data.timestamp.length > 40) {
      return { valid: false, error: 'Bad timestamp' };
    }
    // Validate timestamp format (ISO 8601)
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/.test(data.timestamp)) {
      return { valid: false, error: 'Invalid timestamp format' };
    }
    if (typeof data.totalTime !== 'number' || !Number.isFinite(data.totalTime) || data.totalTime < 0) {
      return { valid: false, error: 'Bad totalTime' };
    }
    if (typeof data.checksum !== 'string' || data.checksum.length > 128) {
      return { valid: false, error: 'Bad checksum' };
    }
    if (!Array.isArray(data.levels) || data.levels.length > MAX_LEVELS) {
      return { valid: false, error: 'Bad levels array' };
    }

    // Validate each level
    const allowedLevelKeys = new Set(['index', 'positions', 'duration']);
    for (let i = 0; i < data.levels.length; i++) {
      const level = data.levels[i];
      if (level === null || typeof level !== 'object' || Array.isArray(level)) {
        return { valid: false, error: `Level ${i}: not an object` };
      }

      for (const key of Object.keys(level)) {
        if (!allowedLevelKeys.has(key)) {
          return { valid: false, error: `Level ${i}: unknown key ${key}` };
        }
      }

      if (typeof level.index !== 'number' || !Number.isInteger(level.index) || level.index < 0 || level.index >= MAX_LEVELS) {
        return { valid: false, error: `Level ${i}: bad index` };
      }
      if (typeof level.duration !== 'number' || !Number.isFinite(level.duration) || level.duration < 0) {
        return { valid: false, error: `Level ${i}: bad duration` };
      }
      if (!Array.isArray(level.positions) || level.positions.length > MAX_POSITIONS_PER_LEVEL) {
        return { valid: false, error: `Level ${i}: bad positions` };
      }

      // Validate each position
      const allowedPosKeys = new Set(['f', 'x', 'y', 's', 'd']);
      for (let j = 0; j < level.positions.length; j++) {
        const pos = level.positions[j];
        if (pos === null || typeof pos !== 'object' || Array.isArray(pos)) {
          return { valid: false, error: `Level ${i} pos ${j}: not an object` };
        }

        for (const key of Object.keys(pos)) {
          if (!allowedPosKeys.has(key)) {
            return { valid: false, error: `Level ${i} pos ${j}: unknown key ${key}` };
          }
        }

        if (typeof pos.f !== 'number' || !Number.isInteger(pos.f) || pos.f < 0) {
          return { valid: false, error: `Level ${i} pos ${j}: bad f` };
        }
        if (typeof pos.x !== 'number' || !Number.isFinite(pos.x)) {
          return { valid: false, error: `Level ${i} pos ${j}: bad x` };
        }
        if (typeof pos.y !== 'number' || !Number.isFinite(pos.y)) {
          return { valid: false, error: `Level ${i} pos ${j}: bad y` };
        }
        if (typeof pos.s !== 'string' || !VALID_STATE_CHARS.has(pos.s)) {
          return { valid: false, error: `Level ${i} pos ${j}: bad s` };
        }
        if (pos.d !== 0 && pos.d !== 1) {
          return { valid: false, error: `Level ${i} pos ${j}: bad d` };
        }
      }
    }

    return { valid: true, error: '' };
  }

  /**
   * Extract a clean data object (prevents prototype pollution).
   * @param {Object} raw Validated raw data
   * @returns {Object} Clean replay object
   */
  _extractCleanData(raw) {
    const clean = Object.create(null);
    clean.format = REPLAY_FORMAT;
    clean.version = 1;
    clean.timestamp = String(raw.timestamp);
    clean.totalTime = Number(raw.totalTime);
    clean.checksum = String(raw.checksum);
    clean.levels = [];

    for (const level of raw.levels) {
      const cleanLevel = Object.create(null);
      cleanLevel.index = Number(level.index);
      cleanLevel.duration = Number(level.duration);
      cleanLevel.positions = [];

      for (const pos of level.positions) {
        cleanLevel.positions.push({
          f: Number(pos.f),
          x: Number(pos.x),
          y: Number(pos.y),
          s: String(pos.s),
          d: Number(pos.d),
        });
      }

      clean.levels.push(cleanLevel);
    }

    return clean;
  }

  /**
   * Compute HMAC-SHA256 checksum of level position data.
   * Falls back to simple CRC if SubtleCrypto unavailable.
   * @param {Array} levels Level data array
   * @returns {Promise<string>} Hex checksum string
   */
  async _computeChecksum(levels) {
    const payload = this._buildChecksumPayload(levels);

    if (typeof crypto !== 'undefined' && crypto.subtle) {
      try {
        const encoder = new TextEncoder();
        const keyData = encoder.encode(HMAC_SALT);
        const msgData = encoder.encode(payload);

        const key = await crypto.subtle.importKey(
          'raw', keyData,
          { name: 'HMAC', hash: 'SHA-256' },
          false, ['sign']
        );
        const sig = await crypto.subtle.sign('HMAC', key, msgData);
        return this._bufferToHex(sig);
      } catch (e) {
        console.warn('ReplayManager: SubtleCrypto HMAC failed, using fallback:', e);
      }
    }

    // Fallback: simple hash
    return this._simpleCRC(payload);
  }

  /**
   * Verify the checksum of an imported replay.
   * @param {Object} replay Validated replay data (with checksum field)
   * @returns {Promise<boolean>}
   */
  async _verifyChecksum(replay) {
    if (!replay.checksum || typeof replay.checksum !== 'string') return false;
    const computed = await this._computeChecksum(replay.levels);
    return computed === replay.checksum;
  }

  /**
   * Build a deterministic string payload from level positions for checksumming.
   * @param {Array} levels
   * @returns {string}
   */
  _buildChecksumPayload(levels) {
    const parts = [];
    for (const level of levels) {
      parts.push(`L${level.index}:${level.duration.toFixed(3)}`);
      for (const p of level.positions) {
        parts.push(`${p.f},${p.x},${p.y},${p.s},${p.d}`);
      }
    }
    return parts.join('|');
  }

  /**
   * Convert ArrayBuffer to hex string.
   * @param {ArrayBuffer} buffer
   * @returns {string}
   */
  _bufferToHex(buffer) {
    const bytes = new Uint8Array(buffer);
    let hex = '';
    for (let i = 0; i < bytes.length; i++) {
      hex += bytes[i].toString(16).padStart(2, '0');
    }
    return hex;
  }

  /**
   * Simple CRC32-like hash fallback when SubtleCrypto is unavailable.
   * @param {string} str
   * @returns {string} Hex hash string
   */
  _simpleCRC(str) {
    let hash = 0x811c9dc5; // FNV offset basis
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = (hash * 0x01000193) >>> 0; // FNV prime, keep as uint32
    }
    return hash.toString(16).padStart(8, '0');
  }

  // ═══════════════════════════════════════════════════
  // PERSISTENCE (localStorage best ghost)
  // ═══════════════════════════════════════════════════

  /** @type {string} localStorage key for best ghost */
  static BEST_GHOST_KEY = 'neonrift_best_ghost';

  /**
   * Load the best ghost from localStorage.
   * @returns {Object|null}
   */
  loadBestGhost() {
    try {
      const raw = localStorage.getItem(ReplayManager.BEST_GHOST_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      const validation = this._validateReplay(data);
      if (!validation.valid) {
        console.warn('ReplayManager: stored ghost invalid:', validation.error);
        return null;
      }
      return this._extractCleanData(data);
    } catch (e) {
      console.warn('ReplayManager: loadBestGhost failed:', e);
      return null;
    }
  }

  /**
   * Save the current run as best ghost if it's faster.
   * @param {number} totalTime Current run total time
   */
  async saveBestGhost(totalTime) {
    try {
      const existing = this.loadBestGhost();
      if (existing && existing.totalTime <= totalTime) return;

      const replay = this.getFullReplay();
      const checksum = await this._computeChecksum(replay.levels);
      replay.checksum = checksum;

      const json = JSON.stringify(replay);
      // Guard against excessively large data in localStorage
      if (json.length > MAX_IMPORT_SIZE) {
        console.warn('ReplayManager: ghost too large for localStorage');
        return;
      }
      localStorage.setItem(ReplayManager.BEST_GHOST_KEY, json);
    } catch (e) {
      console.warn('ReplayManager: saveBestGhost failed:', e);
    }
  }

  // ═══════════════════════════════════════════════════
  // FEEDBACK UI HELPERS
  // ═══════════════════════════════════════════════════

  /**
   * Set a feedback message for HUD display.
   * @param {string} message
   * @param {string} color Hex color
   */
  _setFeedback(message, color) {
    this.feedbackMessage = message;
    this.feedbackColor = color;
    this.feedbackTimer = 180; // 3 seconds at 60 FPS
  }

  /**
   * Update feedback timer. Call every frame.
   */
  updateFeedback() {
    if (this.feedbackTimer > 0) {
      this.feedbackTimer--;
      if (this.feedbackTimer <= 0) {
        this.feedbackMessage = null;
      }
    }
  }
}
