/**
 * @fileoverview Procedural sprite rendering using canvas primitives
 */

import { CONFIG } from '../data/config.js';

export class SpriteRenderer {
  /**
   * Draw the player character procedurally.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} facing 1=right, -1=left
   * @param {string} state Player state
   * @param {number} frame Animation frame counter
   * @param {boolean} invincible Flashing state
   */
  static drawPlayer(ctx, x, y, facing, state, frame, invincible) {
    if (invincible && Math.floor(frame / 3) % 2 === 0) return;

    const w = CONFIG.PLAYER.WIDTH;
    const h = CONFIG.PLAYER.HEIGHT;

    // ── Squash/stretch transforms ──
    let scaleX = 1, scaleY = 1, offsetY = 0;
    if (state === 'RUN') {
      const runCycle = Math.sin(frame * 0.4);
      scaleX = 1 + runCycle * 0.03;
      scaleY = 1 - runCycle * 0.03;
    } else if (state === 'JUMP') {
      scaleX = 0.9;
      scaleY = 1.12;
      offsetY = -2;
    } else if (state === 'FALL') {
      scaleX = 1.06;
      scaleY = 0.94;
      offsetY = 1;
    }

    // ── Death collapse ──
    if (state === 'DEAD') {
      const deathProg = Math.min(1, frame * 0.04);
      scaleY = 1 - deathProg * 0.6;
      scaleX = 1 + deathProg * 0.3;
      offsetY = h * deathProg * 0.5;
      ctx.globalAlpha = 1 - deathProg * 0.4;
    }

    ctx.save();
    ctx.translate(x + w / 2, y + h + offsetY);
    ctx.scale(facing * scaleX, scaleY);
    ctx.translate(-w / 2, -h);

    // ── Hurt flash ──
    if (state === 'HURT') {
      ctx.fillStyle = 'rgba(255,51,51,0.25)';
      ctx.fillRect(4, 0, 24, 48);
    }

    // Body (dark outfit)
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(6, 12, 20, 28);

    // Head
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(8, 0, 16, 14);

    // Visor/eye (magenta)
    ctx.fillStyle = CONFIG.COLORS.MAGENTA;
    ctx.fillRect(18, 4, 6, 4);

    // Visor glow
    ctx.fillStyle = 'rgba(255,45,123,0.3)';
    ctx.fillRect(16, 2, 10, 8);

    // Cyan accent lines on arms
    ctx.fillStyle = CONFIG.COLORS.CYAN;
    ctx.fillRect(4, 16, 2, 12);   // left arm accent
    ctx.fillRect(26, 16, 2, 12);  // right arm accent

    // ── Wall slide: arm grabbing wall + friction visual ──
    if (state === 'WALL_SLIDE') {
      ctx.fillStyle = CONFIG.COLORS.CYAN;
      ctx.fillRect(26, 8, 6, 4);  // arm extended to wall
      ctx.fillStyle = 'rgba(255,170,68,0.3)';
      ctx.fillRect(28, 12, 4, 8); // friction glow
    }

    // ── Climb: hand-over-hand motion ──
    if (state === 'CLIMB') {
      const handOff = Math.sin(frame * 0.3) * 6;
      ctx.fillStyle = CONFIG.COLORS.CYAN;
      ctx.fillRect(4, 10 + handOff, 4, 4);  // left hand
      ctx.fillRect(24, 10 - handOff, 4, 4); // right hand
    }

    // Legs
    ctx.fillStyle = '#1a1a2e';
    const legOffset = (state === 'RUN') ? Math.sin(frame * 0.4) * 6 : 0;
    const legTuck = (state === 'JUMP' && frame % 30 > 15) ? -3 : 0;
    ctx.fillRect(8, 40 + legTuck, 6, 8 + legOffset);
    ctx.fillRect(18, 40 + legTuck, 6, 8 - legOffset);

    // Leg cyan accents
    ctx.fillStyle = CONFIG.COLORS.CYAN;
    ctx.fillRect(8, 44 + legTuck, 2, 2);
    ctx.fillRect(22, 44 + legTuck, 2, 2);

    // Katana on back (amber)
    if (state !== 'ATTACK_LIGHT' && state !== 'ATTACK_HEAVY') {
      ctx.fillStyle = CONFIG.COLORS.AMBER;
      ctx.fillRect(2, 4, 2, 32);
      // Handle
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(2, 28, 2, 8);
    }

    // Attack slash visual + arc trail
    if (state === 'ATTACK_LIGHT' || state === 'ATTACK_HEAVY') {
      const isHeavy = state === 'ATTACK_HEAVY';
      const slashLen = isHeavy ? 40 : 28;
      const arcColor = isHeavy ? CONFIG.COLORS.MAGENTA : CONFIG.COLORS.CYAN;

      // Arm swing motion
      ctx.fillStyle = CONFIG.COLORS.AMBER;
      ctx.fillRect(24, 8, slashLen, 2);
      ctx.fillRect(24 + slashLen - 4, 4, 4, 10);

      // Slash arc afterimage trail
      const swingAngle = Math.sin(frame * 0.6) * 0.5;
      ctx.fillStyle = arcColor.replace ? `rgba(${isHeavy ? '255,45,123' : '0,240,255'},0.25)` : arcColor;
      ctx.fillRect(24, 4, slashLen, 10);
      // Arc highlight
      ctx.fillStyle = `rgba(${isHeavy ? '255,45,123' : '0,240,255'},0.15)`;
      ctx.fillRect(24, 0, slashLen + 4, 18);
    }

    // Block stance + shield glow
    if (state === 'BLOCK') {
      ctx.fillStyle = CONFIG.COLORS.AMBER;
      ctx.fillRect(24, 8, 4, 24);
      // Shield glow effect
      const shieldPulse = 0.2 + Math.sin(frame * 0.2) * 0.1;
      ctx.fillStyle = `rgba(255,170,0,${shieldPulse})`;
      ctx.fillRect(22, 4, 10, 32);
    }

    // Dodge visual — 3 ghost afterimage copies
    if (state === 'DODGE') {
      for (let gi = 1; gi <= 3; gi++) {
        ctx.globalAlpha = 0.15 / gi;
        ctx.fillStyle = CONFIG.COLORS.CYAN;
        ctx.fillRect(6 - gi * 6, 0, 20, 48);
      }
      ctx.globalAlpha = 1;
    }

    // Breathing animation for IDLE
    if (state === 'IDLE') {
      const breathe = Math.sin(frame * 0.08) * 1.0;
      ctx.fillStyle = 'rgba(0,240,255,0.15)';
      ctx.fillRect(10, 16 + breathe, 12, 4);
    }

    ctx.restore();
    if (state === 'DEAD') ctx.globalAlpha = 1;
  }

  /**
   * Draw sentinel drone enemy.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} facing 1=right, -1=left
   * @param {string} state Enemy state
   * @param {number} frame Animation frame counter
   * @param {boolean} hurt Flash when hurt
   * @param {number} [telegraphTimer=0] Telegraph wind-up timer (>0 = winding up)
   */
  static drawSentinelDrone(ctx, x, y, facing, state, frame, hurt, telegraphTimer = 0) {
    const w = 28;
    const h = 40;

    ctx.save();

    if (hurt && Math.floor(frame / 2) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }
    ctx.translate(x + w / 2, y);
    ctx.scale(facing, 1);
    ctx.translate(-w / 2, 0);

    // Body (dark red)
    ctx.fillStyle = '#2e1a1a';
    ctx.fillRect(4, 8, 20, 24);

    // Head
    ctx.fillStyle = '#2e1a1a';
    ctx.fillRect(6, 0, 16, 10);

    // Visor (red glow)
    ctx.fillStyle = CONFIG.COLORS.RED;
    ctx.fillRect(16, 2, 6, 4);

    // Glow
    ctx.fillStyle = 'rgba(255,51,51,0.3)';
    ctx.fillRect(14, 0, 10, 8);

    // Red accents
    ctx.fillStyle = CONFIG.COLORS.RED;
    ctx.fillRect(2, 12, 2, 10);
    ctx.fillRect(24, 12, 2, 10);

    // Legs — walk cycle with knee bend
    ctx.fillStyle = '#2e1a1a';
    const legOff = state === 'CHASE' ? Math.sin(frame * 0.5) * 4 : (state === 'PATROL' ? Math.sin(frame * 0.3) * 2 : 0);
    const kneeBend = state === 'CHASE' ? Math.abs(Math.sin(frame * 0.5)) * 2 : 0;
    ctx.fillRect(6, 32, 6, 8 + legOff + kneeBend);
    ctx.fillRect(16, 32, 6, 8 - legOff + kneeBend);

    // Attack weapon
    if (state === 'ATTACK') {
      ctx.fillStyle = CONFIG.COLORS.RED;
      ctx.fillRect(22, 12, 16, 2);
      ctx.fillStyle = 'rgba(255,51,51,0.3)';
      ctx.fillRect(22, 8, 16, 10);
    }

    // Telegraph wind-up (arm raise + orange flash)
    if (telegraphTimer > 0) {
      const flashAlpha = 0.3 + Math.sin(frame * 0.4) * 0.2;
      ctx.fillStyle = `rgba(255,170,0,${flashAlpha})`;
      ctx.fillRect(22, 6, 12, 14);
      // Raised weapon glow
      ctx.fillStyle = CONFIG.COLORS.AMBER;
      ctx.fillRect(24, 2, 8, 2);
      // Arm raised position
      ctx.fillStyle = '#2e1a1a';
      ctx.fillRect(22, 4, 6, 12);
    }

    // Death: crumple + spark effect
    if (state === 'DEAD') {
      ctx.globalAlpha = 0.5;
      // Spark flashes
      if (frame % 6 < 3) {
        ctx.fillStyle = CONFIG.COLORS.RED;
        ctx.fillRect(10 + (frame % 12), 20, 3, 3);
      }
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * Draw data shard collectible.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} frame
   */
  static drawDataShard(ctx, x, y, frame) {
    const bob = Math.sin(frame * 0.08) * 4;
    const cy = y + bob;

    // Glow
    ctx.fillStyle = 'rgba(0,240,255,0.15)';
    ctx.fillRect(x - 4, cy - 4, 24, 24);

    // Diamond shape
    ctx.fillStyle = CONFIG.COLORS.CYAN;
    ctx.beginPath();
    ctx.moveTo(x + 8, cy);
    ctx.lineTo(x + 16, cy + 8);
    ctx.lineTo(x + 8, cy + 16);
    ctx.lineTo(x, cy + 8);
    ctx.closePath();
    ctx.fill();

    // Center highlight
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 6, cy + 6, 4, 4);
  }

  /**
   * Draw life shard collectible — magenta diamond with white heart center.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} frame
   */
  static drawLifeShard(ctx, x, y, frame) {
    const bob = Math.sin(frame * 0.08) * 4;
    const cy = y + bob;
    const pulseAlpha = 0.8 + Math.sin(frame * 0.12) * 0.2;

    // Glow (pulsing)
    ctx.save();
    ctx.globalAlpha = pulseAlpha;
    ctx.fillStyle = 'rgba(255,45,123,0.15)';
    ctx.fillRect(x - 4, cy - 4, 24, 24);

    // Diamond shape
    ctx.fillStyle = CONFIG.COLORS.MAGENTA;
    ctx.beginPath();
    ctx.moveTo(x + 8, cy);
    ctx.lineTo(x + 16, cy + 8);
    ctx.lineTo(x + 8, cy + 16);
    ctx.lineTo(x, cy + 8);
    ctx.closePath();
    ctx.fill();

    // Heart center (two arcs + triangle)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + 6, cy + 6, 2, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 10, cy + 6, 2, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 4, cy + 6);
    ctx.lineTo(x + 12, cy + 6);
    ctx.lineTo(x + 8, cy + 11);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  /**
   * Draw health pack.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} frame
   */
  static drawHealthPack(ctx, x, y, frame) {
    const pulse = Math.sin(frame * 0.1) * 0.15 + 0.85;

    // Glow
    ctx.fillStyle = `rgba(51,255,102,${0.15 * pulse})`;
    ctx.fillRect(x - 2, y - 2, 20, 20);

    // Box
    ctx.fillStyle = '#1a2e1a';
    ctx.fillRect(x, y, 16, 16);

    // Cross
    ctx.fillStyle = CONFIG.COLORS.GREEN;
    ctx.fillRect(x + 6, y + 2, 4, 12);
    ctx.fillRect(x + 2, y + 6, 12, 4);
  }

  /**
   * Draw laser beam.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x1 Start X
   * @param {number} y1 Start Y
   * @param {number} x2 End X
   * @param {number} y2 End Y
   * @param {boolean} active Whether laser is on
   * @param {number} frame
   */
  static drawLaser(ctx, x1, y1, x2, y2, active, frame, flickerAlpha = 1.0, beamPulse = 0) {
    if (!active) {
      // Inactive — dim indicator
      ctx.globalAlpha = 0.2 * flickerAlpha;
      ctx.strokeStyle = CONFIG.COLORS.RED;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      return;
    }

    // Flicker modulation
    const fAlpha = flickerAlpha;

    // Glow
    ctx.save();
    ctx.shadowBlur = 16;
    ctx.shadowColor = CONFIG.COLORS.MAGENTA;
    ctx.strokeStyle = CONFIG.COLORS.MAGENTA;
    ctx.lineWidth = 6 + beamPulse * 2;
    ctx.globalAlpha = 0.4 * fAlpha;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();

    // Core beam with pulse
    ctx.globalAlpha = fAlpha;
    ctx.strokeStyle = CONFIG.COLORS.RED;
    ctx.lineWidth = 2 + beamPulse;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Endpoint sparks
    if (fAlpha > 0.5) {
      const sparkAlpha = 0.3 + Math.sin(frame * 0.4) * 0.2;
      ctx.fillStyle = `rgba(255,45,123,${sparkAlpha})`;
      ctx.fillRect(x1 - 2, y1 - 2, 4, 4);
      ctx.fillRect(x2 - 2, y2 - 2, 4, 4);
    }
  }

  /**
   * Draw spikes.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {boolean} extended Whether spikes are up
   * @param {number} frame
   * @param {boolean} [lockedOpen=false] Whether spikes are locked open (corpse stain)
   */
  static drawSpikes(ctx, x, y, extended, frame, lockedOpen = false, extensionProgress = 1.0) {
    const ts = CONFIG.TILE_SIZE;
    const prog = extended ? extensionProgress : 0;

    // Base
    ctx.fillStyle = '#2a2a3e';
    ctx.fillRect(x, y + ts - 8, ts, 8);

    // Locked-open blood/oil stain on base
    if (lockedOpen) {
      ctx.fillStyle = 'rgba(120,20,30,0.5)';
      ctx.fillRect(x + 4, y + ts - 6, ts - 8, 4);
    }

    // Rumble particles when extending (prog > 0 and < 1)
    if (prog > 0 && prog < 1) {
      const rumbleOff = Math.sin(frame * 1.5) * 2;
      ctx.fillStyle = 'rgba(100,100,140,0.3)';
      ctx.fillRect(x + 4 + rumbleOff, y + ts - 10, ts - 8, 2);
    }

    if (prog > 0.01) {
      // Spikes with smooth height based on extensionProgress
      const spikeMaxH = ts - 12; // 20 px at full extension
      const spikeH = spikeMaxH * prog;
      const tipY = y + ts - 8 - spikeH;

      for (let i = 0; i < 4; i++) {
        const sx = x + 2 + i * 8;
        ctx.fillStyle = '#666688';
        ctx.beginPath();
        ctx.moveTo(sx, y + ts - 8);
        ctx.lineTo(sx + 4, tipY);
        ctx.lineTo(sx + 8, y + ts - 8);
        ctx.closePath();
        ctx.fill();

        // Red tips (darker if locked open — blood stain)
        ctx.fillStyle = lockedOpen ? '#880020' : CONFIG.COLORS.RED;
        ctx.fillRect(sx + 2, tipY, 4, 4);
      }

      // Oil drip visual for locked-open spikes
      if (lockedOpen) {
        ctx.fillStyle = 'rgba(120,20,30,0.35)';
        ctx.fillRect(x + 6, tipY + 4, 2, spikeH - 4);
        ctx.fillRect(x + 22, tipY + 8, 2, Math.max(0, spikeH - 8));
      }
    }
  }

  /**
   * Draw hover drone — small flying drone.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} facing 1=right, -1=left
   * @param {string} state
   * @param {number} frame
   * @param {boolean} hurt
   * @param {number} [telegraphTimer=0] Telegraph charge glow timer
   */
  static drawHoverDrone(ctx, x, y, facing, state, frame, hurt, telegraphTimer = 0) {
    ctx.save();

    if (hurt && Math.floor(frame / 2) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }
    ctx.translate(x + 12, y);
    ctx.scale(facing, 1);
    ctx.translate(-12, 0);

    // Body (magenta)
    ctx.fillStyle = '#8b1a4a';
    ctx.fillRect(2, 4, 20, 10);

    // Canopy
    ctx.fillStyle = CONFIG.COLORS.MAGENTA;
    ctx.fillRect(6, 0, 12, 6);

    // Eye/sensor
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(16, 6, 4, 4);

    // Wings
    ctx.fillStyle = '#5a1a3a';
    ctx.fillRect(0, 6, 4, 2);
    ctx.fillRect(20, 6, 4, 2);

    // Cyan propulsion glow underneath — propeller spin effect
    const propPulse = Math.sin(frame * 0.3) * 0.2 + 0.8;
    const propSpin = frame % 4 < 2; // rapid alternation for spin
    ctx.fillStyle = `rgba(0,240,255,${0.6 * propPulse})`;
    if (propSpin) {
      ctx.fillRect(4, 14, 6, 4);
      ctx.fillRect(14, 14, 6, 4);
    } else {
      ctx.fillRect(2, 14, 8, 3);
      ctx.fillRect(14, 14, 8, 3);
    }

    // Propulsion trail
    ctx.fillStyle = `rgba(0,240,255,${0.3 * propPulse})`;
    ctx.fillRect(6, 18, 2, 2);
    ctx.fillRect(16, 18, 2, 2);

    // Telegraph charge glow (charging before firing)
    if (telegraphTimer > 0) {
      const chargeAlpha = 0.3 + Math.sin(frame * 0.5) * 0.25;
      ctx.fillStyle = `rgba(255,45,123,${chargeAlpha})`;
      ctx.fillRect(6, 10, 12, 6);
      // Emitter charging — engine flare
      ctx.fillStyle = CONFIG.COLORS.MAGENTA;
      ctx.fillRect(8, 12, 8, 3);
      // Engine side flares
      ctx.fillStyle = `rgba(255,45,123,${chargeAlpha + 0.1})`;
      ctx.fillRect(0, 8, 4, 6);
      ctx.fillRect(20, 8, 4, 6);
    }

    // Hurt wobble
    if (hurt) {
      const wobble = Math.sin(frame * 1.2) * 2;
      ctx.translate(wobble, 0);
    }

    // Death: spiral trail + fall
    if (state === 'DEAD') {
      ctx.globalAlpha = 0.5;
      // Spiral trail particles
      const spiralX = Math.sin(frame * 0.3) * 8;
      ctx.fillStyle = 'rgba(255,45,123,0.4)';
      ctx.fillRect(10 + spiralX, 4, 3, 3);
      ctx.fillStyle = 'rgba(0,240,255,0.3)';
      ctx.fillRect(10 - spiralX, 8, 2, 2);
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * Draw projectile — energy bolt with trail.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} vx Velocity X (for trail direction)
   * @param {number} frame
   */
  static drawProjectile(ctx, x, y, vx, frame) {
    // Glow
    ctx.fillStyle = 'rgba(255,45,123,0.3)';
    ctx.fillRect(x - 4, y - 4, 20, 16);

    // Core
    ctx.fillStyle = CONFIG.COLORS.MAGENTA;
    ctx.fillRect(x, y, 12, 8);

    // Bright center
    ctx.fillStyle = '#ffaacc';
    ctx.fillRect(x + 2, y + 2, 8, 4);

    // Trail
    const trailDir = vx > 0 ? -1 : 1;
    ctx.fillStyle = 'rgba(255,45,123,0.4)';
    ctx.fillRect(x + (trailDir > 0 ? 12 : -6), y + 2, 6, 4);
    ctx.fillStyle = 'rgba(255,45,123,0.2)';
    ctx.fillRect(x + (trailDir > 0 ? 18 : -10), y + 2, 4, 4);
  }

  /**
   * Draw enforcer mech — large armored enemy.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} facing
   * @param {string} state
   * @param {number} frame
   * @param {boolean} hurt
   * @param {boolean} armorBroken
   * @param {number} windupTimer
   */
  static drawEnforcerMech(ctx, x, y, facing, state, frame, hurt, armorBroken, windupTimer) {
    ctx.save();

    if (hurt && Math.floor(frame / 2) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }
    ctx.translate(x + 20, y);
    ctx.scale(facing, 1);
    ctx.translate(-20, 0);

    // Body (dark gray/brown, armored)
    ctx.fillStyle = armorBroken ? '#2a2020' : '#3a3030';
    ctx.fillRect(4, 12, 32, 32);

    // Head
    ctx.fillStyle = '#3a3030';
    ctx.fillRect(8, 0, 24, 16);

    // Visor (red)
    ctx.fillStyle = CONFIG.COLORS.RED;
    ctx.fillRect(24, 4, 8, 6);

    // Red glow
    ctx.fillStyle = 'rgba(255,51,51,0.4)';
    ctx.fillRect(22, 2, 12, 10);

    // Shoulder armor
    ctx.fillStyle = armorBroken ? '#1a1515' : '#4a3a3a';
    ctx.fillRect(0, 8, 8, 16);
    ctx.fillRect(32, 8, 8, 16);

    // Armor plates (if not broken)
    if (!armorBroken) {
      ctx.fillStyle = '#555544';
      ctx.fillRect(8, 16, 24, 4);
      ctx.fillRect(8, 28, 24, 4);
    }

    // Red accent lines
    ctx.fillStyle = CONFIG.COLORS.RED;
    ctx.fillRect(4, 36, 2, 8);
    ctx.fillRect(34, 36, 2, 8);

    // Legs — stomp cycle
    ctx.fillStyle = '#2a2020';
    const legOff = state === 'CHASE' ? Math.sin(frame * 0.3) * 4 : (state === 'PATROL' ? Math.sin(frame * 0.2) * 2 : 0);
    const stompSquash = state === 'ATTACK' ? 3 : 0;
    ctx.fillRect(6, 44, 10, 12 + legOff + stompSquash);
    ctx.fillRect(24, 44, 10, 12 - legOff + stompSquash);

    // Windup flash — enhanced with pulsing red glow
    if (state === 'WINDUP' && windupTimer > 0) {
      const flash = Math.sin(windupTimer * 0.3) * 0.3 + 0.3;
      ctx.fillStyle = `rgba(255,51,51,${flash})`;
      ctx.fillRect(0, 0, 40, 56);
      // Attack zone warning — pulsing red area in front
      const warnAlpha = 0.15 + Math.sin(windupTimer * 0.2) * 0.1;
      ctx.fillStyle = `rgba(255,51,51,${warnAlpha})`;
      ctx.fillRect(32, 10, 28, 36);
      // Red glow intensifies
      const glowAlpha = 0.2 + (45 - windupTimer) / 45 * 0.3;
      ctx.fillStyle = `rgba(255,51,51,${glowAlpha})`;
      ctx.fillRect(24, 4, 8, 6);
    }

    // Attack slam visual
    if (state === 'ATTACK') {
      ctx.fillStyle = CONFIG.COLORS.RED;
      ctx.fillRect(32, 16, 24, 6);
      ctx.fillStyle = 'rgba(255,51,51,0.3)';
      ctx.fillRect(32, 10, 24, 18);
      // Ground impact line
      ctx.fillStyle = 'rgba(255,51,51,0.2)';
      ctx.fillRect(-10, 52, 60, 4);
    }

    // Shield shimmer (armor intact)
    if (!armorBroken) {
      const shimmer = Math.sin(frame * 0.1) * 0.05 + 0.05;
      ctx.fillStyle = `rgba(200,200,255,${shimmer})`;
      ctx.fillRect(4, 12, 32, 32);
    }

    // Death: explosion effect with sparks
    if (state === 'DEAD') {
      ctx.globalAlpha = 0.5;
      // Explosion flash
      if (frame % 8 < 4) {
        ctx.fillStyle = CONFIG.COLORS.RED;
        ctx.fillRect(8 + (frame % 24), 16, 4, 4);
        ctx.fillRect(20 - (frame % 16), 28, 3, 3);
      }
      ctx.fillStyle = 'rgba(255,100,0,0.3)';
      ctx.fillRect(0, 8, 40, 48);
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * Draw Warden Frame — Act 1 boss.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} facing
   * @param {string} state
   * @param {number} frame
   * @param {number} phase 1-3
   * @param {string} action Current action
   * @param {number} actionTimer
   * @param {boolean} laserActive
   * @param {number} laserScreenY Laser Y in screen coords
   * @param {boolean} hurt
   */
  static drawWardanFrame(ctx, x, y, facing, state, frame, phase, action, actionTimer, laserActive, laserScreenY, hurt, telegraphTimer = 0) {
    ctx.save();

    if (hurt && Math.floor(frame / 2) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }
    ctx.translate(x + 32, y);
    ctx.scale(facing, 1);
    ctx.translate(-32, 0);

    // Core color based on phase
    const coreColor = phase === 1 ? CONFIG.COLORS.CYAN
      : phase === 2 ? CONFIG.COLORS.MAGENTA
        : CONFIG.COLORS.RED;

    // Main body frame (dark metal)
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(8, 16, 48, 52);

    // Head / cockpit
    ctx.fillStyle = '#222238';
    ctx.fillRect(16, 0, 32, 20);

    // Visor
    ctx.fillStyle = coreColor;
    ctx.fillRect(36, 4, 12, 8);

    // Visor glow
    ctx.fillStyle = coreColor.replace(')', ',0.3)').replace('rgb', 'rgba');
    ctx.fillRect(32, 0, 20, 16);

    // Shoulder plates
    ctx.fillStyle = '#2a2a3e';
    ctx.fillRect(0, 12, 12, 24);
    ctx.fillRect(52, 12, 12, 24);

    // Chest core (pulsing)
    const corePulse = Math.sin(frame * 0.1) * 0.2 + 0.8;
    ctx.fillStyle = coreColor;
    ctx.globalAlpha = corePulse;
    ctx.fillRect(24, 28, 16, 12);
    ctx.globalAlpha = 1;

    // Red accents
    ctx.fillStyle = '#660020';
    ctx.fillRect(8, 40, 48, 4);
    ctx.fillRect(8, 56, 48, 4);

    // Arms
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 32, 10, 28);
    ctx.fillRect(54, 32, 10, 28);

    // Legs
    ctx.fillStyle = '#161630';
    const legOff = action === 'CHARGE' ? Math.sin(frame * 0.4) * 6 : 0;
    ctx.fillRect(12, 68, 16, 12 + legOff);
    ctx.fillRect(36, 68, 16, 12 - legOff);

    // Phase-specific visuals — color shift per phase
    if (phase >= 2) {
      // Energy lines on arms (intensify with phase)
      ctx.fillStyle = coreColor;
      ctx.fillRect(2, 36, 2, 16);
      ctx.fillRect(60, 36, 2, 16);
      // Phase 2+ arm glow for melee telegraph
      if (action === 'MELEE' && actionTimer > 20) {
        const armGlow = 0.2 + Math.sin(frame * 0.4) * 0.15;
        ctx.fillStyle = `rgba(255,45,123,${armGlow})`;
        ctx.fillRect(54, 24, 12, 20);
      }
    }
    if (phase >= 3) {
      // Damage cracks with flickering energy
      ctx.fillStyle = CONFIG.COLORS.RED;
      ctx.fillRect(20, 20, 2, 12);
      ctx.fillRect(44, 24, 2, 16);
      // Red energy bleeding through cracks
      const crackGlow = 0.2 + Math.sin(frame * 0.3) * 0.1;
      ctx.fillStyle = `rgba(255,51,51,${crackGlow})`;
      ctx.fillRect(18, 20, 6, 14);
      ctx.fillRect(42, 24, 6, 18);
    }

    // Attack visuals
    if (action === 'MELEE' && actionTimer > 15 && actionTimer < 25) {
      ctx.fillStyle = coreColor;
      ctx.fillRect(56, 24, 32, 4);
      ctx.fillStyle = `rgba(255,45,123,0.3)`;
      ctx.fillRect(56, 16, 32, 20);
    }

    // Slam windup — ground rumble lines
    if (action === 'SLAM') {
      const slamFlash = Math.sin(frame * 0.5) * 0.3 + 0.3;
      ctx.fillStyle = `rgba(255,51,51,${slamFlash})`;
      ctx.fillRect(8, 16, 48, 52);
      // Ground rumble lines
      ctx.fillStyle = `rgba(255,51,51,${slamFlash + 0.1})`;
      ctx.fillRect(-12, 76, 88, 3);
      ctx.fillRect(-6, 80, 76, 2);
    }

    // Telegraph warning — red flash + ground rumble visual
    if (telegraphTimer > 0) {
      const tFlash = 0.2 + Math.sin(frame * 0.4) * 0.15;
      ctx.fillStyle = `rgba(255,51,51,${tFlash})`;
      ctx.fillRect(0, 0, 64, 80);
      // Ground rumble line below feet
      ctx.fillStyle = `rgba(255,51,51,${tFlash + 0.1})`;
      ctx.fillRect(-8, 76, 80, 4);
    }

    // Death: dramatic explosion cascade
    if (state === 'DEAD') {
      ctx.globalAlpha = 0.4;
      // Cascading explosion
      const dFrame = frame % 30;
      if (dFrame < 10) {
        ctx.fillStyle = CONFIG.COLORS.RED;
        ctx.fillRect(16 + dFrame * 3, 20, 6, 6);
      } else if (dFrame < 20) {
        ctx.fillStyle = CONFIG.COLORS.MAGENTA;
        ctx.fillRect(44 - dFrame * 2, 40, 5, 5);
      }
      ctx.fillStyle = 'rgba(255,100,0,0.25)';
      ctx.fillRect(0, 0, 64, 80);
    }

    ctx.restore();

    // Laser beam (drawn in world space, not entity-relative)
    if (laserActive) {
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = CONFIG.COLORS.RED;
      ctx.fillRect(0, laserScreenY - 6, CONFIG.WIDTH, 12);
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = CONFIG.COLORS.MAGENTA;
      ctx.fillRect(0, laserScreenY - 2, CONFIG.WIDTH, 4);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
  }

  /**
   * Draw AXIOM Core — final boss.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} facing
   * @param {string} state
   * @param {number} frame
   * @param {number} phase 1-4
   * @param {string} action
   * @param {number} actionTimer
   * @param {boolean} shieldActive
   * @param {boolean} teleporting
   * @param {boolean} hurt
   */
  static drawAxiomCore(ctx, x, y, facing, state, frame, phase, action, actionTimer, shieldActive, teleporting, hurt, telegraphTimer = 0) {
    if (teleporting) {
      // Teleport shimmer
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = CONFIG.COLORS.CYAN;
      ctx.fillRect(x + 16, y + 16, 48, 64);
      ctx.globalAlpha = 1;
      return;
    }

    ctx.save();

    if (hurt && Math.floor(frame / 2) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }

    // Outer shell — geometric, breaks across phases
    const shellColor = phase <= 2 ? '#2a2a4e' : '#3a2020';

    // Energy field glow
    const fieldPulse = Math.sin(frame * 0.06) * 0.15 + 0.25;
    const fieldColor = phase <= 1 ? CONFIG.COLORS.CYAN
      : phase === 2 ? CONFIG.COLORS.MAGENTA
        : phase === 3 ? CONFIG.COLORS.RED
          : '#ff6600';

    ctx.fillStyle = fieldColor.replace(')', `,${fieldPulse})`).replace('rgb', 'rgba').replace('#', '');
    // Convert hex to rgba for glow
    ctx.fillStyle = `rgba(${phase <= 1 ? '0,240,255' : phase === 2 ? '255,45,123' : phase === 3 ? '255,51,51' : '255,102,0'},${fieldPulse})`;
    ctx.fillRect(x - 4, y - 4, 88, 104);

    // Outer shell plates
    ctx.fillStyle = shellColor;
    if (phase <= 2) {
      // Full shell
      ctx.fillRect(x, y, 80, 96);
    } else if (phase === 3) {
      // Partially broken shell
      ctx.fillRect(x, y, 80, 40);
      ctx.fillRect(x, y + 56, 80, 40);
      ctx.fillRect(x, y + 40, 20, 16);
      ctx.fillRect(x + 60, y + 40, 20, 16);
    } else {
      // Mostly broken, core exposed
      ctx.fillRect(x, y, 30, 30);
      ctx.fillRect(x + 50, y, 30, 30);
      ctx.fillRect(x, y + 66, 30, 30);
      ctx.fillRect(x + 50, y + 66, 30, 30);
    }

    // Inner core
    const corePulse = Math.sin(frame * 0.08) * 0.3 + 0.7;
    ctx.fillStyle = fieldColor;
    ctx.globalAlpha = corePulse;
    ctx.fillRect(x + 24, y + 32, 32, 32);
    ctx.globalAlpha = 1;

    // Core bright center
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 32, y + 40, 16, 16);

    // Eye / sensor
    ctx.fillStyle = fieldColor;
    ctx.fillRect(x + 28, y + 12, 24, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 32, y + 14, 16, 4);

    // Geometric accent lines
    ctx.fillStyle = fieldColor;
    ctx.fillRect(x + 4, y + 24, 4, 48);
    ctx.fillRect(x + 72, y + 24, 4, 48);

    // Shield effect
    if (shieldActive) {
      const shieldPulse = Math.sin(frame * 0.15) * 0.2 + 0.4;
      ctx.strokeStyle = `rgba(68,136,255,${shieldPulse})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 8, y - 8, 96, 112);
      ctx.fillStyle = `rgba(68,136,255,${shieldPulse * 0.3})`;
      ctx.fillRect(x - 8, y - 8, 96, 112);
    }

    // Laser grid visual
    if (action === 'LASER_GRID' && actionTimer > 0) {
      const lAlpha = 0.4 + Math.sin(frame * 0.2) * 0.2;
      ctx.globalAlpha = lAlpha;
      ctx.fillStyle = fieldColor;
      // Horizontal beam
      ctx.fillRect(0, y + 48 - 4, CONFIG.WIDTH, 8);
      // Vertical beam
      ctx.fillRect(x + 36, 0, 8, CONFIG.HEIGHT);
      ctx.globalAlpha = 1;
    }

    // Telegraph — energy gathering visual with color shift
    if (telegraphTimer > 0) {
      const tPulse = 0.2 + Math.sin(frame * 0.5) * 0.15;
      // Converging energy lines to core center
      const cx = x + 40;
      const cy = y + 48;
      ctx.fillStyle = `rgba(255,51,51,${tPulse})`;
      ctx.fillRect(cx - 40, cy - 2, 80, 4);
      ctx.fillRect(cx - 2, cy - 40, 4, 80);
      // Core glow intensifies
      ctx.fillStyle = `rgba(255,102,0,${tPulse + 0.1})`;
      ctx.fillRect(x + 20, y + 28, 40, 40);
    }

    // Energy field pulse per phase (ring effect)
    const ringPulse = Math.sin(frame * 0.04) * 0.08 + 0.12;
    ctx.strokeStyle = `rgba(${phase <= 1 ? '0,240,255' : phase === 2 ? '255,45,123' : '255,51,51'},${ringPulse})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 12 - Math.sin(frame * 0.03) * 4, y - 12, 104, 120);

    // Teleport flash (when action is teleport)
    if (action === 'TELEPORT') {
      const tpAlpha = 0.5 + Math.sin(frame * 0.8) * 0.3;
      ctx.fillStyle = `rgba(0,240,255,${tpAlpha})`;
      ctx.fillRect(x - 4, y - 4, 88, 104);
    }

    // Death: cascading failure effect
    if (state === 'DEAD') {
      ctx.globalAlpha = 0.4;
      // Cascading segment failures
      const seg = frame % 40;
      for (let i = 0; i < 4; i++) {
        const failX = x + 10 + ((seg + i * 10) % 60);
        const failY = y + 10 + ((seg * 2 + i * 15) % 76);
        ctx.fillStyle = i % 2 === 0 ? CONFIG.COLORS.CYAN : CONFIG.COLORS.MAGENTA;
        ctx.fillRect(failX, failY, 4 + i, 4 + i);
      }
      // Energy discharge
      ctx.fillStyle = 'rgba(255,100,0,0.2)';
      ctx.fillRect(x, y, 80, 96);
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * Draw boss HP bar at top-center of screen.
   * @param {CanvasRenderingContext2D} ctx
   * @param {string} name Boss display name
   * @param {number} health Current health
   * @param {number} maxHealth Max health
   * @param {number} frame For pulsing effects
   * @param {number} [phase=0] Current phase (0 = no phase display)
   * @param {number} [maxPhase=0] Total number of phases
   */
  static drawBossHPBar(ctx, name, health, maxHealth, frame, phase = 0, maxPhase = 0) {
    const cx = CONFIG.WIDTH / 2;
    const barWidth = 320;
    const barHeight = 8;
    const barX = cx - barWidth / 2;
    const barY = 56;
    const hpRatio = health / maxHealth;

    // Boss name label
    ctx.save();
    ctx.font = '14px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#ff3333';
    ctx.fillStyle = '#ff3333';
    ctx.fillText(name, cx, 48);
    ctx.shadowBlur = 0;

    // Background
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(barX, barY, barWidth, barHeight);

    // Fill
    let fillColor;
    if (hpRatio > 0.6) {
      fillColor = '#00f0ff';
    } else if (hpRatio > 0.3) {
      fillColor = '#ffaa00';
    } else {
      const pulse = 0.7 + Math.sin(frame * 0.15) * 0.3;
      ctx.globalAlpha = pulse;
      fillColor = '#ff3333';
    }
    ctx.fillStyle = fillColor;
    ctx.fillRect(barX, barY, barWidth * hpRatio, barHeight);
    ctx.globalAlpha = 1;

    // Low HP glow
    if (hpRatio <= 0.3) {
      ctx.fillStyle = 'rgba(255,51,51,0.15)';
      ctx.fillRect(barX - 2, barY - 2, barWidth + 4, barHeight + 4);
    }

    // Border
    ctx.strokeStyle = '#333355';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barWidth, barHeight);

    // Phase indicator
    if (maxPhase > 1 && phase > 0) {
      ctx.font = '10px "Courier New", monospace';
      ctx.fillStyle = '#666688';
      ctx.textAlign = 'center';
      ctx.fillText(`PHASE ${phase}/${maxPhase}`, cx, 78);
    }

    ctx.restore();
  }

  /**
   * Draw a semi-transparent cyan ghost silhouette of the player.
   * Simplified shape — body + head outline, no detail.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x World X
   * @param {number} y World Y
   * @param {boolean} facingRight true=right, false=left
   * @param {string} state Player state name (IDLE, RUN, JUMP, etc.)
   * @param {number} frame Ghost frame counter (for run animation)
   * @param {number} camX Camera X offset
   * @param {number} camY Camera Y offset
   */
  static drawGhost(ctx, x, y, facingRight, state, frame, camX, camY) {
    const screenX = x - camX;
    const screenY = y - camY;

    // Cull if off-screen
    const w = CONFIG.PLAYER.WIDTH;
    const h = CONFIG.PLAYER.HEIGHT;
    if (screenX + w < 0 || screenX > CONFIG.WIDTH || screenY + h < 0 || screenY > CONFIG.HEIGHT) {
      return;
    }

    const facing = facingRight ? 1 : -1;

    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.shadowBlur = 4;
    ctx.shadowColor = '#00f0ff';

    ctx.translate(screenX + w / 2, screenY + h);
    ctx.scale(facing, 1);
    ctx.translate(-w / 2, -h);

    // Ghost body (single cyan silhouette)
    ctx.fillStyle = '#00f0ff';

    // Head
    ctx.fillRect(8, 0, 16, 14);

    // Body
    ctx.fillRect(6, 12, 20, 28);

    // Legs with run animation
    const legOffset = state === 'RUN' ? Math.sin(frame * 0.4) * 6 : 0;
    ctx.fillRect(8, 40, 6, 8 + legOffset);
    ctx.fillRect(18, 40, 6, 8 - legOffset);

    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }
}
