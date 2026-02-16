/**
 * @fileoverview Cutscene engine — dialog boxes, portraits, typewriter, transitions
 */

import { CONFIG } from '../data/config.js';
import { BitmapFont } from '../rendering/BitmapFont.js';
import { SpriteRenderer } from '../rendering/SpriteRenderer.js';
import { CUTSCENES } from './cutscenes.js';

// ─── Character portrait palette data ───────────────
const PORTRAITS = {
  KAEL: {
    skin: '#3a2e28',
    hair: '#1a1a2e',
    visor: CONFIG.COLORS.CYAN,
    scar: '#5a3e34',
    accent: CONFIG.COLORS.CYAN,
  },
  MIRA: {
    skin: '#c4a882',
    hair: '#2a2a3e',
    headset: CONFIG.COLORS.GREEN,
    accent: CONFIG.COLORS.GREEN,
  },
  DEKKER: {
    skin: '#6e5040',
    stubble: '#4a3a2e',
    cyberEye: CONFIG.COLORS.RED,
    accent: '#aa6633',
  },
  AXIOM: {
    primary: CONFIG.COLORS.CYAN,
    secondary: CONFIG.COLORS.MAGENTA,
  },
};

// ─── Speaker name colors ────────────────────────────
const SPEAKER_COLORS = {
  KAEL: CONFIG.COLORS.CYAN,
  MIRA: CONFIG.COLORS.GREEN,
  DEKKER: '#dd8844',
  AXIOM: CONFIG.COLORS.MAGENTA,
  NARRATOR: CONFIG.COLORS.WHITE,
};

export class CutsceneManager {
  constructor() {
    /** @type {Object|null} Current cutscene data */
    this._cutscene = null;
    /** @type {number} Current step index */
    this._stepIndex = 0;
    /** @type {Function|null} Callback on complete */
    this._onComplete = null;
    /** @type {boolean} Is active */
    this.active = false;

    // Typewriter state
    /** @type {number} Characters revealed so far */
    this._charIndex = 0;
    /** @type {number} Frame counter for typewriter pacing */
    this._typeTimer = 0;
    /** @type {boolean} Text fully revealed */
    this._textComplete = false;

    // Transition state
    /** @type {number} Transition progress (0-1) */
    this._transProgress = 0;
    /** @type {number} Transition duration in frames */
    this._transDuration = 0;
    /** @type {number} Transition frame counter */
    this._transFrame = 0;

    // Text display state (ending cards)
    /** @type {number} Text display timer */
    this._textDisplayTimer = 0;
    /** @type {number} Text display duration */
    this._textDisplayDuration = 0;

    // Skip state
    /** @type {number} Frames Escape has been held */
    this._escapeHeldFrames = 0;
    /** @type {number} Frames needed to skip (1.5s at 60fps) */
    this._skipThreshold = 90;

    // Scene description state
    /** @type {string} Current scene description */
    this._sceneDesc = '';
    /** @type {number} Scene description fade alpha */
    this._sceneAlpha = 0;

    // Visual state
    /** @type {number} Frame counter */
    this._frame = 0;
    /** @type {number} Fade overlay alpha */
    this._fadeAlpha = 1;
    /** @type {boolean} Glitching flag */
    this._glitching = false;

    // Rain particles for ambiance
    /** @type {{x:number,y:number,speed:number,len:number}[]} */
    this._rain = [];

    // Animated scene state
    /** @type {number} Animated scene total duration (frames) */
    this._sceneDuration = 0;
    /** @type {number} Animated scene elapsed frames */
    this._sceneFrame = 0;
    /** @type {Object|null} Scene camera pan config */
    this._sceneCamera = null;
    /** @type {Array} Scene actor definitions */
    this._sceneActors = [];
    /** @type {string|null} Scene particle type */
    this._sceneParticles = null;
    /** @type {Object|null} Scene background config */
    this._sceneBackground = null;
    for (let i = 0; i < 40; i++) {
      this._rain.push({
        x: Math.random() * CONFIG.WIDTH,
        y: Math.random() * CONFIG.HEIGHT,
        speed: 2 + Math.random() * 4,
        len: 4 + Math.random() * 10,
      });
    }
  }

  /**
   * Start playing a cutscene.
   * @param {string} id Cutscene id from CUTSCENES
   * @param {Function} onComplete Callback when cutscene finishes
   */
  play(id, onComplete) {
    const cutscene = CUTSCENES[id];
    if (!cutscene) {
      if (onComplete) onComplete();
      return;
    }
    this._cutscene = cutscene;
    this._stepIndex = 0;
    this._onComplete = onComplete;
    this.active = true;
    this._frame = 0;
    this._fadeAlpha = 0;
    this._sceneDesc = '';
    this._sceneAlpha = 0;
    this._escapeHeldFrames = 0;
    this._beginStep();
  }

  /**
   * Initialize current step state.
   */
  _beginStep() {
    if (!this._cutscene || this._stepIndex >= this._cutscene.steps.length) {
      this._finish();
      return;
    }

    const step = this._cutscene.steps[this._stepIndex];

    if (step.type === 'dialog') {
      this._charIndex = 0;
      this._typeTimer = 0;
      this._textComplete = false;
    } else if (step.type === 'transition') {
      this._transFrame = 0;
      this._transDuration = step.duration || 60;
      this._transProgress = 0;
      this._glitching = step.style === 'glitch';
    } else if (step.type === 'scene') {
      this._sceneDesc = step.description || '';
      this._sceneAlpha = 1;
      // Scene descriptions auto-advance after a brief pause
      this._textDisplayTimer = 0;
      this._textDisplayDuration = 90; // 1.5s
      this._textComplete = false;
    } else if (step.type === 'text') {
      this._textDisplayTimer = 0;
      this._textDisplayDuration = step.duration || 180;
      this._textComplete = false;
    } else if (step.type === 'animated_scene') {
      this._sceneDuration = step.duration || 180;
      this._sceneFrame = 0;
      this._sceneCamera = step.camera || null;
      this._sceneActors = step.actors || [];
      this._sceneParticles = step.particles || null;
      this._sceneBackground = step.background || null;
    }
  }

  /**
   * Advance to the next step.
   */
  _nextStep() {
    this._stepIndex++;
    this._beginStep();
  }

  /**
   * Finish the cutscene.
   */
  _finish() {
    this.active = false;
    this._cutscene = null;
    if (this._onComplete) {
      const cb = this._onComplete;
      this._onComplete = null;
      cb();
    }
  }

  /**
   * Update cutscene — called each frame from Game._update.
   * @param {import('../core/Input.js').Input} input
   */
  update(input) {
    if (!this.active || !this._cutscene) return;

    this._frame++;

    // Update rain
    for (const r of this._rain) {
      r.y += r.speed;
      if (r.y > CONFIG.HEIGHT) {
        r.y = -r.len;
        r.x = Math.random() * CONFIG.WIDTH;
      }
    }

    // ── Hold Escape to skip ──
    if (input.isKeyDown('escape')) {
      this._escapeHeldFrames++;
      if (this._escapeHeldFrames >= this._skipThreshold) {
        this._finish();
        return;
      }
    } else {
      this._escapeHeldFrames = 0;
    }

    const step = this._cutscene.steps[this._stepIndex];
    if (!step) {
      this._finish();
      return;
    }

    // ── Dialog step ──
    if (step.type === 'dialog') {
      if (!this._textComplete) {
        // Typewriter: ~30ms per char = every 2 frames at 60fps
        this._typeTimer++;
        if (this._typeTimer >= 2) {
          this._typeTimer = 0;
          this._charIndex++;
          if (this._charIndex >= step.text.length) {
            this._textComplete = true;
          }
        }
      }

      // Enter / Space to advance
      if (input.isKeyPressed('enter') || input.isKeyPressed(' ')) {
        if (this._textComplete) {
          this._nextStep();
        } else {
          // Reveal all text immediately
          this._charIndex = step.text.length;
          this._textComplete = true;
        }
      }
    }

    // ── Transition step ──
    else if (step.type === 'transition') {
      this._transFrame++;
      this._transProgress = Math.min(this._transFrame / this._transDuration, 1);

      if (step.style === 'fade_in') {
        this._fadeAlpha = 1 - this._transProgress;
      } else if (step.style === 'fade_out') {
        this._fadeAlpha = this._transProgress;
      } else if (step.style === 'glitch') {
        this._glitching = this._transProgress < 1;
      }

      if (this._transProgress >= 1) {
        this._glitching = false;
        this._nextStep();
      }
    }

    // ── Scene description step ──
    else if (step.type === 'scene') {
      this._textDisplayTimer++;
      if (this._textDisplayTimer >= this._textDisplayDuration) {
        this._nextStep();
      } else if (input.isKeyPressed('enter') || input.isKeyPressed(' ')) {
        this._nextStep();
      }
    }

    // ── Text display step (ending cards) ──
    else if (step.type === 'text') {
      this._textDisplayTimer++;
      if (this._textDisplayTimer >= this._textDisplayDuration) {
        this._nextStep();
      } else if (input.isKeyPressed('enter') || input.isKeyPressed(' ')) {
        this._nextStep();
      }
    }

    // ── Animated scene step ──
    else if (step.type === 'animated_scene') {
      this._sceneFrame++;
      const progress = Math.min(this._sceneFrame / this._sceneDuration, 1);
      if (step.onUpdate) step.onUpdate(progress);
      if (this._sceneFrame >= this._sceneDuration) {
        this._nextStep();
      } else if (input.isKeyPressed('enter') || input.isKeyPressed(' ')) {
        this._nextStep();
      }
    }
  }

  /**
   * Render cutscene — called each frame from Game._render.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (!this.active || !this._cutscene) return;

    const step = this._cutscene.steps[this._stepIndex];
    if (!step) return;

    // ── Dark cinematic background ──
    ctx.fillStyle = CONFIG.COLORS.DARK_BG;
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    // Rain ambience
    ctx.strokeStyle = 'rgba(0,240,255,0.08)';
    ctx.lineWidth = 1;
    for (const r of this._rain) {
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x, r.y + r.len);
      ctx.stroke();
    }

    // Subtle city silhouette
    ctx.fillStyle = '#06060c';
    const bldgs = [
      { x: 40, w: 70, h: 160 }, { x: 140, w: 50, h: 220 },
      { x: 220, w: 80, h: 140 }, { x: 340, w: 40, h: 260 },
      { x: 420, w: 70, h: 120 }, { x: 520, w: 60, h: 190 },
      { x: 620, w: 50, h: 240 }, { x: 720, w: 80, h: 150 },
      { x: 840, w: 60, h: 200 }, { x: 920, w: 30, h: 170 },
    ];
    for (const b of bldgs) {
      ctx.fillRect(b.x, CONFIG.HEIGHT - b.h, b.w, b.h);
    }

    // ── Cinematic bars (top & bottom) ──
    const barH = 40;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CONFIG.WIDTH, barH);
    ctx.fillRect(0, CONFIG.HEIGHT - barH, CONFIG.WIDTH, barH);

    // ── Scene description (top area) ──
    if (this._sceneDesc && this._sceneAlpha > 0) {
      ctx.globalAlpha = this._sceneAlpha * 0.7;
      BitmapFont.drawCentered(ctx, `[ ${this._sceneDesc} ]`, CONFIG.WIDTH / 2, barH + 16, {
        color: '#888899', size: 14,
      });
      ctx.globalAlpha = 1;
    }

    // ── Render based on step type ──
    if (step.type === 'dialog') {
      this._renderDialog(ctx, step);
    } else if (step.type === 'scene') {
      // Scene desc is already rendered above; show centered description
      BitmapFont.drawCentered(ctx, `[ ${step.description} ]`, CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 - 20, {
        color: '#7777aa', size: 16, glow: true, glowBlur: 8,
      });
    } else if (step.type === 'text') {
      this._renderTextCard(ctx, step);
    } else if (step.type === 'animated_scene') {
      this._renderAnimatedScene(ctx, step);
    }

    // ── Glitch overlay ──
    if (this._glitching) {
      this._renderGlitch(ctx);
    }

    // ── Fade overlay ──
    if (this._fadeAlpha > 0) {
      ctx.globalAlpha = this._fadeAlpha;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
      ctx.globalAlpha = 1;
    }

    // ── Skip progress bar ──
    if (this._escapeHeldFrames > 0) {
      this._renderSkipBar(ctx);
    }

    // ── Advance prompt ──
    if (step.type === 'dialog' && this._textComplete) {
      const blink = Math.sin(this._frame * 0.15) > 0;
      if (blink) {
        BitmapFont.draw(ctx, '\u25B6', CONFIG.WIDTH - 48, CONFIG.HEIGHT - barH - 28, {
          color: CONFIG.COLORS.CYAN, size: 16,
        });
      }
    }
  }

  // ─── Dialog rendering ───────────────────────────────

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} step
   */
  _renderDialog(ctx, step) {
    const panelW = 928;
    const panelH = 136;
    const panelX = (CONFIG.WIDTH - panelW) / 2;
    const panelY = CONFIG.HEIGHT - 40 - panelH; // above bottom cinematic bar

    // Panel background
    ctx.fillStyle = 'rgba(10,10,20,0.92)';
    ctx.fillRect(panelX, panelY, panelW, panelH);

    // Panel border
    ctx.strokeStyle = 'rgba(0,240,255,0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(panelX, panelY, panelW, panelH);

    // Accent line at top of panel
    ctx.fillStyle = SPEAKER_COLORS[step.speaker] || CONFIG.COLORS.WHITE;
    ctx.fillRect(panelX, panelY, panelW, 2);

    const isNarrator = step.speaker === 'NARRATOR';
    let textX, textY, textMaxW;

    if (!isNarrator) {
      // Portrait
      const portX = panelX + 12;
      const portY = panelY + 20;
      this._drawPortrait(ctx, step.speaker, portX, portY);

      // Speaker name
      const nameX = portX + 108;
      const nameY = panelY + 12;
      BitmapFont.draw(ctx, step.speaker, nameX, nameY, {
        color: SPEAKER_COLORS[step.speaker] || CONFIG.COLORS.WHITE,
        size: 16, glow: true, glowBlur: 6,
      });

      textX = nameX;
      textY = nameY + 28;
      textMaxW = panelW - 136;
    } else {
      // Narrator — centered text, no portrait
      textX = panelX + 24;
      textY = panelY + 24;
      textMaxW = panelW - 48;
    }

    // Typewriter text
    const visibleText = step.text.substring(0, this._charIndex);
    this._drawWrappedText(ctx, visibleText, textX, textY, textMaxW, 14, CONFIG.COLORS.WHITE);
  }

  // ─── Text card rendering (ending) ───────────────────

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} step
   */
  _renderTextCard(ctx, step) {
    const cx = CONFIG.WIDTH / 2;
    const startY = CONFIG.HEIGHT / 2 - (step.lines.length * 32) / 2;

    // Fade in/out within the card
    let alpha = 1;
    const fadeFrames = 40;
    if (this._textDisplayTimer < fadeFrames) {
      alpha = this._textDisplayTimer / fadeFrames;
    } else if (this._textDisplayTimer > this._textDisplayDuration - fadeFrames) {
      alpha = (this._textDisplayDuration - this._textDisplayTimer) / fadeFrames;
    }
    alpha = Math.max(0, Math.min(1, alpha));

    ctx.globalAlpha = alpha;
    for (let i = 0; i < step.lines.length; i++) {
      const isTitle = step.lines[i] === 'NEONRIFT: SHADOW PROTOCOL';
      BitmapFont.drawCentered(ctx, step.lines[i], cx, startY + i * 36, {
        color: isTitle ? CONFIG.COLORS.CYAN : CONFIG.COLORS.WHITE,
        size: isTitle ? 28 : 20,
        glow: true, glowBlur: isTitle ? 20 : 8,
      });
    }
    ctx.globalAlpha = 1;
  }

  // ─── Glitch effect ────────────────────────────────

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  _renderGlitch(ctx) {
    // Random horizontal line slices
    for (let i = 0; i < 5; i++) {
      const y = Math.random() * CONFIG.HEIGHT;
      const h = 2 + Math.random() * 6;
      const offset = (Math.random() - 0.5) * 40;
      ctx.drawImage(ctx.canvas, 0, y, CONFIG.WIDTH, h, offset, y, CONFIG.WIDTH, h);
    }
    // Color noise
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = Math.random() > 0.5 ? CONFIG.COLORS.CYAN : CONFIG.COLORS.MAGENTA;
    ctx.fillRect(0, Math.random() * CONFIG.HEIGHT, CONFIG.WIDTH, 4 + Math.random() * 12);
    ctx.globalAlpha = 1;
  }

  // ─── Skip bar ─────────────────────────────────────

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  _renderSkipBar(ctx) {
    const barW = 160;
    const barH = 12;
    const barX = CONFIG.WIDTH - barW - 24;
    const barY = 12;
    const progress = this._escapeHeldFrames / this._skipThreshold;

    // Label
    BitmapFont.draw(ctx, 'HOLD ESC TO SKIP', barX - 8, barY - 2, {
      color: '#666688', size: 10, align: 'right',
    });

    // Background
    ctx.fillStyle = 'rgba(30,30,50,0.8)';
    ctx.fillRect(barX, barY, barW, barH);

    // Fill
    ctx.fillStyle = CONFIG.COLORS.AMBER;
    ctx.fillRect(barX, barY, barW * progress, barH);

    // Border
    ctx.strokeStyle = '#444466';
    ctx.strokeRect(barX, barY, barW, barH);
  }

  // ─── Portrait drawing ─────────────────────────────

  /**
   * Draw a character portrait (48×48 pixel art).
   * @param {CanvasRenderingContext2D} ctx
   * @param {string} speaker
   * @param {number} x
   * @param {number} y
   */
  _drawPortrait(ctx, speaker, x, y) {
    const s = 96; // portrait size
    const p = 6; // pixel scale for detail

    // Background
    ctx.fillStyle = '#0a0a18';
    ctx.fillRect(x, y, s, s);

    // Border
    ctx.strokeStyle = SPEAKER_COLORS[speaker] || '#444466';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, s, s);

    switch (speaker) {
      case 'KAEL':
        this._drawKael(ctx, x, y, s, p);
        break;
      case 'MIRA':
        this._drawMira(ctx, x, y, s, p);
        break;
      case 'DEKKER':
        this._drawDekker(ctx, x, y, s, p);
        break;
      case 'AXIOM':
        this._drawAxiom(ctx, x, y, s, p);
        break;
    }
  }

  /** @param {CanvasRenderingContext2D} ctx */
  _drawKael(ctx, x, y, s, p) {
    const pal = PORTRAITS.KAEL;
    // Hair
    ctx.fillStyle = pal.hair;
    ctx.fillRect(x + 24, y + 8, 48, 20);
    ctx.fillRect(x + 20, y + 16, 56, 12);
    // Face
    ctx.fillStyle = pal.skin;
    ctx.fillRect(x + 28, y + 28, 40, 44);
    ctx.fillRect(x + 24, y + 32, 48, 36);
    // Visor (cyan band across eyes)
    ctx.fillStyle = pal.visor;
    ctx.fillRect(x + 20, y + 40, 56, 10);
    // Visor glow
    ctx.globalAlpha = 0.3 + Math.sin(this._frame * 0.08) * 0.15;
    ctx.fillStyle = pal.visor;
    ctx.fillRect(x + 16, y + 38, 64, 14);
    ctx.globalAlpha = 1;
    // Scar (left cheek)
    ctx.fillStyle = pal.scar;
    ctx.fillRect(x + 32, y + 52, 4, 12);
    // Mouth
    ctx.fillStyle = '#2a1e18';
    ctx.fillRect(x + 36, y + 64, 24, 4);
    // Neck
    ctx.fillStyle = pal.skin;
    ctx.fillRect(x + 36, y + 72, 24, 16);
    // Collar
    ctx.fillStyle = '#1a1a30';
    ctx.fillRect(x + 28, y + 80, 40, 16);
    ctx.fillStyle = pal.visor;
    ctx.fillRect(x + 28, y + 80, 40, 2);
  }

  /** @param {CanvasRenderingContext2D} ctx */
  _drawMira(ctx, x, y, s, p) {
    const pal = PORTRAITS.MIRA;
    // Short hair
    ctx.fillStyle = pal.hair;
    ctx.fillRect(x + 28, y + 8, 40, 16);
    ctx.fillRect(x + 24, y + 12, 48, 16);
    // Face
    ctx.fillStyle = pal.skin;
    ctx.fillRect(x + 28, y + 28, 40, 44);
    ctx.fillRect(x + 24, y + 32, 48, 36);
    // Eyes
    ctx.fillStyle = '#2a4a2a';
    ctx.fillRect(x + 32, y + 44, 10, 6);
    ctx.fillRect(x + 54, y + 44, 10, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 34, y + 44, 4, 4);
    ctx.fillRect(x + 56, y + 44, 4, 4);
    // Mouth
    ctx.fillStyle = '#8a6a5a';
    ctx.fillRect(x + 40, y + 64, 16, 4);
    // Headset (green band around right ear)
    ctx.fillStyle = pal.headset;
    ctx.fillRect(x + 68, y + 32, 8, 28);
    ctx.fillRect(x + 64, y + 44, 6, 8);
    // Headset mic
    ctx.fillRect(x + 60, y + 60, 12, 4);
    ctx.fillRect(x + 56, y + 64, 8, 6);
    // Neck & collar
    ctx.fillStyle = pal.skin;
    ctx.fillRect(x + 36, y + 72, 24, 12);
    ctx.fillStyle = '#2a2a3e';
    ctx.fillRect(x + 28, y + 80, 40, 16);
    ctx.fillStyle = pal.headset;
    ctx.fillRect(x + 28, y + 80, 40, 2);
  }

  /** @param {CanvasRenderingContext2D} ctx */
  _drawDekker(ctx, x, y, s, p) {
    const pal = PORTRAITS.DEKKER;
    // Hair (short, rough)
    ctx.fillStyle = '#3a2a1e';
    ctx.fillRect(x + 28, y + 12, 40, 12);
    ctx.fillRect(x + 24, y + 16, 48, 10);
    // Face - rugged
    ctx.fillStyle = pal.skin;
    ctx.fillRect(x + 28, y + 24, 40, 48);
    ctx.fillRect(x + 24, y + 28, 48, 40);
    // Stubble dots
    ctx.fillStyle = pal.stubble;
    for (let dy = 56; dy < 72; dy += 4) {
      for (let dx = 32; dx < 64; dx += 6) {
        ctx.fillRect(x + dx, y + dy, 2, 2);
      }
    }
    // Left eye (normal)
    ctx.fillStyle = '#3a3a2e';
    ctx.fillRect(x + 32, y + 40, 10, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 34, y + 42, 4, 4);
    // Right eye (cybernetic - red)
    ctx.fillStyle = pal.cyberEye;
    ctx.fillRect(x + 54, y + 40, 10, 8);
    // Red glow
    ctx.globalAlpha = 0.3 + Math.sin(this._frame * 0.1) * 0.2;
    ctx.fillStyle = pal.cyberEye;
    ctx.fillRect(x + 52, y + 38, 14, 12);
    ctx.globalAlpha = 1;
    // Mouth
    ctx.fillStyle = '#3a2a1e';
    ctx.fillRect(x + 38, y + 64, 20, 4);
    // Neck & jacket
    ctx.fillStyle = pal.skin;
    ctx.fillRect(x + 36, y + 72, 24, 12);
    ctx.fillStyle = '#2a2018';
    ctx.fillRect(x + 24, y + 80, 48, 16);
    ctx.fillStyle = pal.accent;
    ctx.fillRect(x + 24, y + 80, 48, 2);
  }

  /** @param {CanvasRenderingContext2D} ctx */
  _drawAxiom(ctx, x, y, s, p) {
    const pal = PORTRAITS.AXIOM;
    const shift = Math.sin(this._frame * 0.05);
    const col1 = shift > 0 ? pal.primary : pal.secondary;
    const col2 = shift > 0 ? pal.secondary : pal.primary;

    // Geometric pattern — no human features
    // Outer diamond
    ctx.fillStyle = col1;
    ctx.globalAlpha = 0.6 + shift * 0.2;
    // Center diamond
    const cx = x + s / 2;
    const cy = y + s / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 36);
    ctx.lineTo(cx + 36, cy);
    ctx.lineTo(cx, cy + 36);
    ctx.lineTo(cx - 36, cy);
    ctx.closePath();
    ctx.fill();

    // Inner diamond
    ctx.fillStyle = col2;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 20);
    ctx.lineTo(cx + 20, cy);
    ctx.lineTo(cx, cy + 20);
    ctx.lineTo(cx - 20, cy);
    ctx.closePath();
    ctx.fill();

    // Central dot
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.7 + Math.sin(this._frame * 0.15) * 0.3;
    ctx.fillRect(cx - 4, cy - 4, 8, 8);

    // Surrounding scan lines
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = col1;
    for (let ly = y + 8; ly < y + s; ly += 8) {
      ctx.fillRect(x + 4, ly, s - 8, 2);
    }

    ctx.globalAlpha = 1;
  }

  // ─── Animated scene rendering ─────────────────────

  /**
   * Smoothstep interpolation.
   * @param {number} t 0-1
   * @returns {number} Smoothed 0-1
   */
  _smoothstep(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }

  /**
   * Render an animated_scene step — actors on themed backgrounds with camera pan.
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} step
   */
  _renderAnimatedScene(ctx, step) {
    const progress = Math.min(this._sceneFrame / this._sceneDuration, 1);
    const sm = this._smoothstep(progress);

    // ── Background ──
    const bg = this._sceneBackground || {};
    if (bg.gradient) {
      // Custom gradient background
      const grd = ctx.createLinearGradient(0, 0, 0, CONFIG.HEIGHT);
      for (const stop of bg.gradient) {
        grd.addColorStop(stop[0], stop[1]);
      }
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    }

    if (bg.theme) {
      this._drawSceneParallax(ctx, bg.theme, sm);
    }

    // ── Camera pan offset ──
    let camOX = 0, camOY = 0;
    if (this._sceneCamera) {
      const c = this._sceneCamera;
      camOX = (c.fromX || 0) + ((c.toX || 0) - (c.fromX || 0)) * sm;
      camOY = (c.fromY || 0) + ((c.toY || 0) - (c.fromY || 0)) * sm;
    }

    // ── Scene particles ──
    if (this._sceneParticles === 'rain') {
      ctx.strokeStyle = 'rgba(0,240,255,0.12)';
      ctx.lineWidth = 1;
      for (const r of this._rain) {
        ctx.beginPath();
        ctx.moveTo(r.x - camOX * 0.2, r.y);
        ctx.lineTo(r.x - camOX * 0.2, r.y + r.len);
        ctx.stroke();
      }
    } else if (this._sceneParticles === 'sparks') {
      for (let i = 0; i < 6; i++) {
        const sx = ((this._sceneFrame * 7 + i * 131) % CONFIG.WIDTH);
        const sy = ((this._sceneFrame * 3 + i * 97) % CONFIG.HEIGHT);
        const sparkAlpha = 0.4 + Math.sin(this._sceneFrame * 0.2 + i) * 0.3;
        ctx.fillStyle = `rgba(255,170,0,${sparkAlpha})`;
        ctx.fillRect(sx, sy, 2, 2);
      }
    } else if (this._sceneParticles === 'energy') {
      for (let i = 0; i < 8; i++) {
        const ex = CONFIG.WIDTH / 2 + Math.sin(this._sceneFrame * 0.05 + i * 0.8) * 200;
        const ey = CONFIG.HEIGHT / 2 + Math.cos(this._sceneFrame * 0.04 + i * 0.6) * 100;
        const eA = 0.2 + Math.sin(this._sceneFrame * 0.15 + i) * 0.15;
        ctx.fillStyle = `rgba(0,240,255,${eA})`;
        ctx.fillRect(ex, ey, 3, 3);
      }
    }

    // ── Actors ──
    for (const actor of this._sceneActors) {
      const ax = (actor.x || 0) + ((actor.toX || actor.x || 0) - (actor.x || 0)) * sm - camOX;
      const ay = (actor.y || 0) + ((actor.toY || actor.y || 0) - (actor.y || 0)) * sm - camOY;
      const facing = (actor.toX != null && actor.toX > actor.x) ? 1 : (actor.toX != null && actor.toX < actor.x) ? -1 : (actor.facing || 1);
      const actorState = actor.action === 'walk' ? 'RUN' : actor.action === 'attack' ? 'ATTACK_LIGHT' : 'IDLE';

      if (actor.type === 'player') {
        SpriteRenderer.drawPlayer(ctx, ax, ay, facing, actorState, this._sceneFrame, false);
      } else if (actor.type === 'sentinel') {
        SpriteRenderer.drawSentinelDrone(ctx, ax, ay, facing, actorState === 'RUN' ? 'CHASE' : 'PATROL', this._sceneFrame, false, 0);
      } else if (actor.type === 'dekker') {
        // Draw Dekker NPC as a styled player-like figure
        this._drawDekkerActor(ctx, ax, ay, facing, actorState, this._sceneFrame);
      } else if (actor.type === 'axiom_text') {
        // AXIOM spoken text overlay
        const textAlpha = 0.7 + Math.sin(this._sceneFrame * 0.1) * 0.3;
        ctx.globalAlpha = textAlpha;
        BitmapFont.drawCentered(ctx, actor.text || 'AXIOM', CONFIG.WIDTH / 2, ay, {
          color: CONFIG.COLORS.MAGENTA, size: 22, glow: true, glowBlur: 16,
        });
        ctx.globalAlpha = 1;
      }
    }

    // ── Text overlay ──
    if (step.text) {
      const textAlpha = progress < 0.1 ? progress / 0.1 : progress > 0.9 ? (1 - progress) / 0.1 : 1;
      ctx.globalAlpha = Math.max(0, textAlpha);
      BitmapFont.drawCentered(ctx, step.text, CONFIG.WIDTH / 2, CONFIG.HEIGHT - 80, {
        color: CONFIG.COLORS.WHITE, size: 14,
      });
      ctx.globalAlpha = 1;
    }
  }

  /**
   * Draw simple parallax background for animated scenes.
   * @param {CanvasRenderingContext2D} ctx
   * @param {string} theme 'undergrid', 'midwire', 'spire'
   * @param {number} pan 0-1 progress for parallax offset
   */
  _drawSceneParallax(ctx, theme, pan) {
    const offset = pan * 100;

    if (theme === 'undergrid') {
      ctx.fillStyle = '#06060c';
      const bldgs = [
        { x: 40, w: 70, h: 160 }, { x: 140, w: 50, h: 220 },
        { x: 220, w: 80, h: 140 }, { x: 340, w: 40, h: 260 },
        { x: 420, w: 70, h: 120 }, { x: 520, w: 60, h: 190 },
        { x: 620, w: 50, h: 240 }, { x: 720, w: 80, h: 150 },
        { x: 840, w: 60, h: 200 }, { x: 920, w: 30, h: 170 },
      ];
      for (const b of bldgs) {
        ctx.fillRect(b.x - offset * 0.3, CONFIG.HEIGHT - b.h, b.w, b.h);
      }
      // Neon accent
      ctx.fillStyle = 'rgba(0,240,255,0.08)';
      ctx.fillRect(150 - offset * 0.2, CONFIG.HEIGHT - 200, 40, 2);
    } else if (theme === 'spire') {
      // Spire — tall building, energy beams
      ctx.fillStyle = '#08081a';
      ctx.fillRect(CONFIG.WIDTH / 2 - 60 - offset * 0.1, 0, 120, CONFIG.HEIGHT);
      // Energy lines
      ctx.fillStyle = 'rgba(0,240,255,0.06)';
      for (let ly = 20; ly < CONFIG.HEIGHT; ly += 30) {
        ctx.fillRect(CONFIG.WIDTH / 2 - 50 - offset * 0.1, ly, 100, 1);
      }
      // Red energy crackling
      const crackY = (this._sceneFrame * 3) % CONFIG.HEIGHT;
      ctx.fillStyle = 'rgba(255,51,51,0.15)';
      ctx.fillRect(CONFIG.WIDTH / 2 - 40, crackY, 80, 3);
    } else if (theme === 'midwire') {
      ctx.fillStyle = '#0a0816';
      const skyline = [
        { x: 0, w: 80, h: 240 }, { x: 100, w: 50, h: 320 },
        { x: 320, w: 60, h: 360 }, { x: 560, w: 40, h: 280 },
        { x: 800, w: 70, h: 310 }, { x: 920, w: 80, h: 170 },
      ];
      for (const b of skyline) {
        ctx.fillRect(b.x - offset * 0.2, CONFIG.HEIGHT - b.h, b.w, b.h);
      }
      // Neon signs
      ctx.fillStyle = 'rgba(255,45,123,0.12)';
      ctx.fillRect(110 - offset * 0.15, CONFIG.HEIGHT - 280, 30, 4);
      ctx.fillStyle = 'rgba(0,240,255,0.12)';
      ctx.fillRect(430 - offset * 0.15, CONFIG.HEIGHT - 170, 50, 4);
    }
  }

  /**
   * Draw Dekker NPC as cutscene actor (simple procedural body).
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x
   * @param {number} y
   * @param {number} facing
   * @param {string} state
   * @param {number} frame
   */
  _drawDekkerActor(ctx, x, y, facing, state, frame) {
    ctx.save();
    ctx.translate(x + 16, y);
    ctx.scale(facing, 1);
    ctx.translate(-16, 0);

    // Body — brown jacket
    ctx.fillStyle = '#2a2018';
    ctx.fillRect(6, 12, 20, 28);
    // Head
    ctx.fillStyle = '#6e5040';
    ctx.fillRect(8, 0, 16, 14);
    // Cyber eye (red)
    ctx.fillStyle = CONFIG.COLORS.RED;
    ctx.fillRect(18, 4, 4, 4);
    const glowA = 0.3 + Math.sin(frame * 0.1) * 0.15;
    ctx.fillStyle = `rgba(255,51,51,${glowA})`;
    ctx.fillRect(16, 2, 8, 8);
    // Legs
    ctx.fillStyle = '#2a2018';
    const legOff = state === 'RUN' ? Math.sin(frame * 0.4) * 4 : 0;
    ctx.fillRect(8, 40, 6, 8 + legOff);
    ctx.fillRect(18, 40, 6, 8 - legOff);

    ctx.restore();
  }

  // ─── Text wrapping ────────────────────────────────

  /**
   * Draw text with word wrapping.
   * @param {CanvasRenderingContext2D} ctx
   * @param {string} text
   * @param {number} x
   * @param {number} y
   * @param {number} maxWidth
   * @param {number} fontSize
   * @param {string} color
   */
  _drawWrappedText(ctx, text, x, y, maxWidth, fontSize, color) {
    const words = text.split(' ');
    let line = '';
    let lineY = y;
    const lineHeight = fontSize + 6;

    for (const word of words) {
      const testLine = line ? line + ' ' + word : word;
      const testWidth = BitmapFont.measure(ctx, testLine, fontSize);
      if (testWidth > maxWidth && line) {
        BitmapFont.draw(ctx, line, x, lineY, { color, size: fontSize });
        line = word;
        lineY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      BitmapFont.draw(ctx, line, x, lineY, { color, size: fontSize });
    }
  }
}
