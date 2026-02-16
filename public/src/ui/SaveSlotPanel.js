/**
 * @fileoverview Save slot selection panel — 3-slot save/load UI
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';
import { LEVELS } from '../data/levels.js';

/** @type {string[]} Level names for display */
const LEVEL_NAMES = LEVELS.map(l => l.name);

export class SaveSlotPanel {
  constructor() {
    /** @type {number} Selected slot index 0-2 */
    this.selected = 0;
    /** @type {number} Frame counter */
    this.frame = 0;
    /** @type {'SAVE'|'LOAD'} Current mode */
    this._mode = 'LOAD';
    /** @type {Array<Object>} Slot data from SaveManager */
    this._slots = [];
    /** @type {boolean} Showing overwrite confirmation */
    this._confirming = false;
    /** @type {boolean} Showing delete confirmation */
    this._deleting = false;
    /** @type {number} Confirm selection: 0=YES, 1=NO */
    this._confirmSelected = 1; // Default to NO (safety)
    /** @type {string|null} Selected difficulty for new game (save mode) */
    this._newGameDifficulty = null;
  }

  /**
   * Open the panel in a given mode.
   * @param {'SAVE'|'LOAD'} mode
   * @param {Array<Object>} slots Slot data from SaveManager.getSlots()
   * @param {string|null} [difficulty=null] Difficulty for new-game save mode
   */
  open(mode, slots, difficulty = null) {
    this._mode = mode;
    this._slots = slots;
    this._newGameDifficulty = difficulty;
    this.selected = 0;
    this.frame = 0;
    this._confirming = false;
    this._deleting = false;
    this._confirmSelected = 1;

    // In LOAD mode, auto-select first occupied slot
    if (mode === 'LOAD') {
      for (let i = 0; i < slots.length; i++) {
        if (!slots[i].isEmpty) {
          this.selected = i;
          break;
        }
      }
    }
  }

  /**
   * Refresh slot data.
   * @param {Array<Object>} slots
   */
  refreshSlots(slots) {
    this._slots = slots;
  }

  /**
   * Update the save slot panel.
   * @param {import('../core/Input.js').Input} input
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @returns {{action: string, slotIndex?: number, difficulty?: string}|null}
   */
  update(input, audio) {
    this.frame++;

    // Handle overwrite/delete confirmation
    if (this._confirming || this._deleting) {
      return this._updateConfirmation(input, audio);
    }

    const slotCount = this._slots.length;

    // Navigation
    if (input.isKeyPressed('arrowup') || input.isKeyPressed('w')) {
      this.selected = (this.selected - 1 + slotCount) % slotCount;
      audio.playMenuMove();
    }
    if (input.isKeyPressed('arrowdown') || input.isKeyPressed('s')) {
      this.selected = (this.selected + 1) % slotCount;
      audio.playMenuMove();
    }

    // Delete key on occupied slot
    if (input.isKeyPressed('delete')) {
      const slot = this._slots[this.selected];
      if (slot && !slot.isEmpty) {
        this._deleting = true;
        this._confirmSelected = 1; // Default to NO
        audio.playMenuSelect();
        return null;
      }
    }

    // Select
    if (input.enter) {
      const slot = this._slots[this.selected];

      if (this._mode === 'LOAD') {
        // Can only load occupied slots
        if (!slot || slot.isEmpty) return null;
        audio.playMenuSelect();
        return { action: 'LOAD', slotIndex: this.selected };
      }

      if (this._mode === 'SAVE') {
        if (slot && !slot.isEmpty) {
          // Occupied slot — ask for overwrite confirmation
          this._confirming = true;
          this._confirmSelected = 1; // Default to NO
          audio.playMenuSelect();
          return null;
        }
        // Empty slot — save directly
        audio.playMenuSelect();
        return { action: 'SAVE', slotIndex: this.selected, difficulty: this._newGameDifficulty };
      }
    }

    // Back
    if (input.escape) {
      return { action: 'BACK' };
    }

    return null;
  }

  /**
   * Handle overwrite/delete confirmation sub-panel.
   * @param {import('../core/Input.js').Input} input
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @returns {{action: string, slotIndex?: number, difficulty?: string}|null}
   */
  _updateConfirmation(input, audio) {
    // Left/Right to toggle YES/NO
    if (input.isKeyPressed('arrowleft') || input.isKeyPressed('a')) {
      this._confirmSelected = 0; // YES
      audio.playMenuMove();
    }
    if (input.isKeyPressed('arrowright') || input.isKeyPressed('d')) {
      this._confirmSelected = 1; // NO
      audio.playMenuMove();
    }

    if (input.enter) {
      audio.playMenuSelect();
      if (this._confirmSelected === 0) {
        // YES
        if (this._deleting) {
          this._deleting = false;
          return { action: 'DELETE', slotIndex: this.selected };
        }
        // Overwrite confirmed
        this._confirming = false;
        return { action: 'SAVE', slotIndex: this.selected, difficulty: this._newGameDifficulty };
      }
      // NO — cancel
      this._confirming = false;
      this._deleting = false;
      return null;
    }

    if (input.escape) {
      this._confirming = false;
      this._deleting = false;
      return null;
    }

    return null;
  }

  /**
   * Render the save slot panel.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const cx = CONFIG.WIDTH / 2;

    // Dark overlay background
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    // Title
    BitmapFont.drawCentered(ctx, '// SELECT SLOT //', cx, 50, {
      color: CONFIG.COLORS.CYAN, size: 28, glow: true, glowBlur: 12,
    });

    // Mode label
    const modeColor = this._mode === 'SAVE' ? CONFIG.COLORS.AMBER : CONFIG.COLORS.CYAN;
    BitmapFont.drawCentered(ctx, this._mode, cx, 80, {
      color: modeColor, size: 14,
    });

    // Slot cards
    const cardWidth = 440;
    const cardHeight = 80;
    const startY = 110;
    const spacing = 16;

    for (let i = 0; i < this._slots.length; i++) {
      const slot = this._slots[i];
      const iy = startY + i * (cardHeight + spacing);
      const isSelected = i === this.selected;
      const isEmpty = !slot || slot.isEmpty;

      // In LOAD mode, empty slots are greyed/unselectable
      const isDisabled = this._mode === 'LOAD' && isEmpty;

      this._renderSlotCard(ctx, cx, iy, i, slot, isSelected, isEmpty, isDisabled, cardWidth, cardHeight);
    }

    // Footer
    let footerText = 'UP/DOWN SELECT / ENTER CONFIRM / ESC BACK';
    if (this._slots.some(s => s && !s.isEmpty)) {
      footerText = 'UP/DOWN SELECT / ENTER CONFIRM / DEL DELETE / ESC BACK';
    }
    BitmapFont.drawCentered(ctx, footerText, cx, CONFIG.HEIGHT - 36, {
      color: '#444466', size: 11,
    });

    // Confirmation overlay
    if (this._confirming || this._deleting) {
      this._renderConfirmation(ctx, cx);
    }
  }

  /**
   * Render a single slot card.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx Center X
   * @param {number} y Top Y of card
   * @param {number} index Slot index
   * @param {Object} slot Slot data
   * @param {boolean} isSelected
   * @param {boolean} isEmpty
   * @param {boolean} isDisabled
   * @param {number} cardWidth
   * @param {number} cardHeight
   */
  _renderSlotCard(ctx, cx, y, index, slot, isSelected, isEmpty, isDisabled, cardWidth, cardHeight) {
    const cardX = cx - cardWidth / 2;

    // Background
    if (isSelected && !isDisabled) {
      ctx.fillStyle = 'rgba(0,240,255,0.06)';
    } else {
      ctx.fillStyle = CONFIG.COLORS.PANEL_BG;
    }
    ctx.fillRect(cardX, y, cardWidth, cardHeight);

    // Border
    if (isDisabled) {
      ctx.strokeStyle = '#222233';
    } else if (isSelected) {
      ctx.strokeStyle = CONFIG.COLORS.CYAN;
    } else {
      ctx.strokeStyle = '#333355';
    }
    ctx.lineWidth = 1;
    ctx.strokeRect(cardX, y, cardWidth, cardHeight);

    // Slot label
    const slotLabel = `SLOT ${index + 1}`;
    const slotLabelColor = isSelected && !isDisabled ? CONFIG.COLORS.CYAN : '#888899';
    BitmapFont.draw(ctx, slotLabel, cardX + 10, y + 8, {
      color: slotLabelColor, size: 16,
    });

    if (isEmpty) {
      // Empty slot display
      const emptyText = this._mode === 'SAVE' ? 'START NEW GAME' : '\u2014 EMPTY \u2014';
      const emptyColor = isDisabled ? '#333344' : '#444466';
      BitmapFont.drawCentered(ctx, emptyText, cx, y + 32, {
        color: emptyColor, size: 14,
      });
      return;
    }

    // Occupied slot — Row 1: difficulty tag (right-aligned)
    const diffId = slot.difficulty || 'OPERATIVE';
    const diffPreset = CONFIG.DIFFICULTY[diffId];
    const diffLabel = diffPreset ? diffPreset.label : diffId;
    const diffColor = diffPreset && diffPreset.hardcore ? CONFIG.COLORS.RED : CONFIG.COLORS.AMBER;
    BitmapFont.draw(ctx, diffLabel, cardX + cardWidth - 10, y + 8, {
      color: diffColor, size: 12, align: 'right',
    });

    // Row 2: Level name + Score
    const levelIndex = slot.level || 0;
    const levelName = LEVEL_NAMES[levelIndex] || `LEVEL ${levelIndex + 1}`;
    const actNum = Math.floor(levelIndex / 4) + 1;
    const levelInAct = (levelIndex % 4) + 1;
    const levelDisplay = `ACT ${actNum} \u2014 ${levelName}`;
    BitmapFont.draw(ctx, levelDisplay, cardX + 10, y + 30, {
      color: '#aaaacc', size: 13,
    });
    BitmapFont.draw(ctx, `SCORE: ${slot.score || 0}`, cardX + cardWidth - 10, y + 30, {
      color: CONFIG.COLORS.AMBER, size: 13, align: 'right',
    });

    // Row 3: Shards + Play time + Date
    const shards = slot.shardsCollected || 0;
    const playTime = this._formatTime(slot.playTime || 0);
    const date = this._formatDate(slot.timestamp);
    BitmapFont.draw(ctx, `SHARDS: ${shards}   TIME: ${playTime}`, cardX + 10, y + 54, {
      color: '#666688', size: 11,
    });
    BitmapFont.draw(ctx, date, cardX + cardWidth - 10, y + 54, {
      color: '#666688', size: 11, align: 'right',
    });
  }

  /**
   * Render overwrite/delete confirmation panel.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx Center X
   */
  _renderConfirmation(ctx, cx) {
    const panelW = 360;
    const panelH = 100;
    const panelX = cx - panelW / 2;
    const panelY = CONFIG.HEIGHT / 2 - panelH / 2;

    // Darken background
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    // Panel
    ctx.fillStyle = CONFIG.COLORS.PANEL_BG;
    ctx.fillRect(panelX, panelY, panelW, panelH);
    ctx.strokeStyle = CONFIG.COLORS.AMBER;
    ctx.lineWidth = 1;
    ctx.strokeRect(panelX, panelY, panelW, panelH);

    // Confirmation text
    const actionText = this._deleting
      ? `DELETE SAVE IN SLOT ${this.selected + 1}?`
      : `OVERWRITE SAVE IN SLOT ${this.selected + 1}?`;
    BitmapFont.drawCentered(ctx, actionText, cx, panelY + 18, {
      color: CONFIG.COLORS.AMBER, size: 16,
    });

    // YES / NO options
    const yesX = cx - 60;
    const noX = cx + 40;
    const optY = panelY + 58;

    const yesColor = this._confirmSelected === 0 ? CONFIG.COLORS.AMBER : '#666688';
    const noColor = this._confirmSelected === 1 ? CONFIG.COLORS.AMBER : '#666688';
    const yesGlow = this._confirmSelected === 0;
    const noGlow = this._confirmSelected === 1;

    BitmapFont.draw(ctx, 'YES', yesX, optY, {
      color: yesColor, size: 18, glow: yesGlow, glowBlur: 6,
    });
    BitmapFont.draw(ctx, 'NO', noX, optY, {
      color: noColor, size: 18, glow: noGlow, glowBlur: 6,
    });
  }

  /**
   * Format seconds into HH:MM:SS.
   * @param {number} seconds
   * @returns {string}
   */
  _formatTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  /**
   * Format timestamp to date string.
   * @param {number} timestamp
   * @returns {string}
   */
  _formatDate(timestamp) {
    if (!timestamp) return '';
    const d = new Date(timestamp);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
}
