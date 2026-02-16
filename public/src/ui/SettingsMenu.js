/**
 * @fileoverview Settings menu — volume, scanlines toggle, etc.
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';

export class SettingsMenu {
  /**
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @param {import('../rendering/Effects.js').Effects} effects
   */
  constructor(audio, effects) {
    this.audio = audio;
    this.effects = effects;
    this.items = [
      { label: 'VOLUME', type: 'slider', getValue: () => audio.volume, setValue: (v) => audio.setVolume(v), step: 0.1 },
      { label: 'MUTE', type: 'toggle', getValue: () => audio.muted, toggle: () => audio.toggleMute() },
      { label: 'SCANLINES', type: 'toggle', getValue: () => effects.scanlinesEnabled, toggle: () => effects.toggleScanlines() },
      { label: 'BACK', type: 'action' },
    ];
    this.selected = 0;
    this.frame = 0;
  }

  reset() {
    this.selected = 0;
  }

  /**
   * Update settings menu.
   * @param {import('../core/Input.js').Input} input
   * @returns {string|null}
   */
  update(input) {
    this.frame++;

    if (input.isKeyPressed('arrowup') || input.isKeyPressed('w')) {
      this.selected = (this.selected - 1 + this.items.length) % this.items.length;
      this.audio.playMenuMove();
    }
    if (input.isKeyPressed('arrowdown') || input.isKeyPressed('s')) {
      this.selected = (this.selected + 1) % this.items.length;
      this.audio.playMenuMove();
    }

    const item = this.items[this.selected];

    if (item.type === 'slider') {
      if (input.isKeyPressed('arrowleft') || input.isKeyPressed('a')) {
        item.setValue(Math.max(0, item.getValue() - item.step));
        this.audio.playMenuMove();
      }
      if (input.isKeyPressed('arrowright') || input.isKeyPressed('d')) {
        item.setValue(Math.min(1, item.getValue() + item.step));
        this.audio.playMenuMove();
      }
    }

    if (input.enter) {
      if (item.type === 'toggle') {
        item.toggle();
        this.audio.playMenuSelect();
      } else if (item.type === 'action' && item.label === 'BACK') {
        this.audio.playMenuSelect();
        return 'BACK';
      }
    }

    if (input.escape) {
      return 'BACK';
    }

    return null;
  }

  /**
   * Render settings.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    const cx = CONFIG.WIDTH / 2;

    BitmapFont.drawCentered(ctx, '// SETTINGS //', cx, 80, {
      color: CONFIG.COLORS.AMBER, size: 28, glow: true, glowBlur: 12,
    });

    const menuY = 160;
    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      const iy = menuY + i * 48;
      const isSelected = i === this.selected;
      const color = isSelected ? CONFIG.COLORS.CYAN : '#666688';

      if (isSelected) {
        ctx.fillStyle = 'rgba(0,240,255,0.05)';
        ctx.fillRect(cx - 200, iy - 4, 400, 36);
      }

      if (item.type === 'slider') {
        BitmapFont.draw(ctx, item.label, cx - 180, iy, { color, size: 18 });
        // Slider bar
        const barX = cx + 20;
        const barW = 160;
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(barX, iy + 6, barW, 12);
        ctx.fillStyle = CONFIG.COLORS.AMBER;
        ctx.fillRect(barX, iy + 6, barW * item.getValue(), 12);
        ctx.strokeStyle = '#333355';
        ctx.strokeRect(barX, iy + 6, barW, 12);
        BitmapFont.draw(ctx, `${Math.round(item.getValue() * 100)}%`, barX + barW + 8, iy, {
          color: CONFIG.COLORS.WHITE, size: 16,
        });
      } else if (item.type === 'toggle') {
        BitmapFont.draw(ctx, item.label, cx - 180, iy, { color, size: 18 });
        const val = item.getValue() ? 'ON' : 'OFF';
        const valColor = item.getValue() ? CONFIG.COLORS.GREEN : CONFIG.COLORS.RED;
        BitmapFont.draw(ctx, val, cx + 80, iy, { color: valColor, size: 18 });
      } else {
        BitmapFont.drawCentered(ctx, item.label, cx, iy, { color, size: 20, glow: isSelected });
      }
    }
  }
}
