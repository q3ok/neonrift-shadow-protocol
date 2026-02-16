/**
 * @fileoverview Achievement system — tracking, unlocking, notifications, progress
 */

import { CONFIG } from '../data/config.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

export class AchievementManager {
  constructor() {
    /** @type {Map<string, boolean>} */
    this.unlocked = new Map();
    /** @type {Map<string, number>} Unlock timestamps */
    this.unlockTimes = new Map();
    /** @type {Map<string, number>} Progress counters for progressive achievements */
    this.progress = new Map();

    // Notification queue
    /** @type {{name:string, timer:number}[]} */
    this._notifications = [];
    /** @type {number} Max notification display time (3s at 60fps) */
    this._notifyDuration = 180;

    this._load();
  }

  _load() {
    try {
      const data = localStorage.getItem('neonrift_achievements');
      if (data) {
        const parsed = JSON.parse(data);
        if (parsed.unlocked) {
          for (const [k, v] of Object.entries(parsed.unlocked)) {
            this.unlocked.set(k, v);
          }
        }
        if (parsed.unlockTimes) {
          for (const [k, v] of Object.entries(parsed.unlockTimes)) {
            this.unlockTimes.set(k, v);
          }
        }
        if (parsed.progress) {
          for (const [k, v] of Object.entries(parsed.progress)) {
            this.progress.set(k, v);
          }
        }
      }
    } catch (e) { /* ignore */ }
  }

  _save() {
    try {
      const obj = {
        unlocked: Object.fromEntries(this.unlocked),
        unlockTimes: Object.fromEntries(this.unlockTimes),
        progress: Object.fromEntries(this.progress),
      };
      localStorage.setItem('neonrift_achievements', JSON.stringify(obj));
    } catch (e) { /* ignore */ }
  }

  /**
   * Unlock an achievement.
   * @param {string} id
   * @returns {boolean} true if newly unlocked
   */
  unlock(id) {
    if (this.unlocked.get(id)) return false;
    const def = ACHIEVEMENTS.find(a => a.id === id);
    if (!def) return false;
    this.unlocked.set(id, true);
    this.unlockTimes.set(id, Date.now());
    // Set progress to max for progressive achievements
    if (def.maxProgress) {
      this.progress.set(id, def.maxProgress);
    }
    this._save();
    // Show notification
    this._notifications.push({ name: def.name, timer: this._notifyDuration });
    return true;
  }

  /**
   * Add progress to a progressive achievement, auto-unlock if threshold met.
   * @param {string} id
   * @param {number} amount
   * @returns {boolean} true if newly unlocked
   */
  addProgress(id, amount = 1) {
    if (this.unlocked.get(id)) return false;
    const def = ACHIEVEMENTS.find(a => a.id === id);
    if (!def || !def.maxProgress) return false;

    const current = (this.progress.get(id) || 0) + amount;
    this.progress.set(id, current);
    this._save();

    if (current >= def.maxProgress) {
      return this.unlock(id);
    }
    return false;
  }

  /**
   * Check if achievement is unlocked.
   * @param {string} id
   * @returns {boolean}
   */
  isUnlocked(id) {
    return this.unlocked.get(id) === true;
  }

  /**
   * Get all achievements with status.
   * @returns {Array<{id:string, name:string, desc:string, unlocked:boolean, unlockedAt:number|null, hidden:boolean, maxProgress:number|undefined, progress:number|undefined}>}
   */
  getAll() {
    return ACHIEVEMENTS.map(a => ({
      ...a,
      hidden: !!a.hidden,
      unlocked: this.isUnlocked(a.id),
      unlockedAt: this.unlockTimes.get(a.id) || null,
      progress: this.progress.get(a.id) || 0,
    }));
  }

  /**
   * Update notification timers.
   */
  update() {
    for (let i = this._notifications.length - 1; i >= 0; i--) {
      this._notifications[i].timer--;
      if (this._notifications[i].timer <= 0) {
        this._notifications.splice(i, 1);
      }
    }
  }

  /**
   * Render achievement unlock notifications (top of screen).
   * @param {CanvasRenderingContext2D} ctx
   */
  renderNotifications(ctx) {
    for (let i = 0; i < this._notifications.length; i++) {
      const notif = this._notifications[i];
      const ny = 4 + i * 20;

      // Fade in/out
      let alpha = 1;
      const fadeFrames = 30;
      const elapsed = this._notifyDuration - notif.timer;
      if (elapsed < fadeFrames) {
        alpha = elapsed / fadeFrames;
      } else if (notif.timer < fadeFrames) {
        alpha = notif.timer / fadeFrames;
      }

      ctx.globalAlpha = alpha;

      // Background panel
      const panelW = 200;
      const panelH = 16;
      const panelX = (CONFIG.WIDTH - panelW) / 2;
      ctx.fillStyle = 'rgba(20,15,0,0.85)';
      ctx.fillRect(panelX, ny, panelW, panelH);
      ctx.strokeStyle = CONFIG.COLORS.AMBER;
      ctx.lineWidth = 1;
      ctx.strokeRect(panelX, ny, panelW, panelH);

      // Icon + text
      BitmapFont.drawCentered(ctx, `\u2605 ${notif.name} UNLOCKED`, CONFIG.WIDTH / 2, ny + 3, {
        color: CONFIG.COLORS.AMBER, size: 7, glow: true, glowBlur: 4,
      });

      ctx.globalAlpha = 1;
    }
  }
}
